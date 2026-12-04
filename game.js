/* UI layer. Game logic lives in engine.js */
const cv=document.getElementById('board'),ctx=cv.getContext('2d');
const statusEl=document.getElementById('status'),infoEl=document.getElementById('info');
const wpBar=document.getElementById('wpb'),wpTxt=document.getElementById('wpt');
let S=newState(),hover=null,over=false,busy=false;

let worker=null,reqId=0;
try{
  worker=new Worker('worker.js');
  worker.onmessage=e=>{if(e.data.id===reqId)showProb(e.data.p,e.data.sims);};
  worker.onerror=()=>{worker=null;};
}catch(err){worker=null;}

function showProb(p,sims){
  wpBar.style.width=(p*100).toFixed(0)+'%';
  if(sims===0){wpTxt.textContent='Game over: '+(p*100).toFixed(0)+'%';return;}
  const moe=1.96*Math.sqrt(Math.max(p*(1-p),0.0025)/sims)*100;
  wpTxt.textContent='Estimated win chance (you): '+(p*100).toFixed(0)+'% \u00b1 '+moe.toFixed(0)+' (95%, '+sims+' Monte Carlo playouts)';
}
function updateWinProb(){
  const w=winner(S);
  if(w!==-1){showProb(w===0?1:0,0);return;}
  const id=++reqId;
  wpTxt.textContent='Calculating...';
  if(worker)worker.postMessage({id,s:S,sims:500});
  else setTimeout(()=>{if(id===reqId)showProb(estimate(S,80),80);},30);
}

function pos(e){
  const r=cv.getBoundingClientRect(),k=cv.width/r.width;
  return [(e.clientX-r.left)*k-M,(e.clientY-r.top)*k-M];
}
function locate(rx,ry){
  const cx=Math.floor(rx/PITCH),cy=Math.floor(ry/PITCH);
  const fx=rx-cx*PITCH,fy=ry-cy*PITCH;
  if(fx<CELL&&fy<CELL&&inb(cx,cy))return {t:'m',x:cx,y:cy};
  const ax=Math.round((rx+GAP/2)/PITCH)-1,ay=Math.round((ry+GAP/2)/PITCH)-1;
  const dx=rx-(PITCH*(ax+1)-GAP/2),dy=ry-(PITCH*(ay+1)-GAP/2);
  return {t:'w',x:ax,y:ay,o:Math.abs(dy)<Math.abs(dx)?'h':'v'};
}

function draw(){
  ctx.clearRect(0,0,cv.width,cv.height);
  const legal=(!over&&S.turn===0)?legalMoves(S,0):[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    ctx.fillStyle=y===0?'#3a4a6a':y===8?'#6a3a3a':'#44444f';
    ctx.fillRect(M+x*PITCH,M+y*PITCH,CELL,CELL);
  }
  ctx.fillStyle='rgba(120,255,160,.45)';
  for(const[x,y]of legal)ctx.fillRect(M+x*PITCH,M+y*PITCH,CELL,CELL);
  const drawWall=(w,col)=>{
    ctx.fillStyle=col;
    if(w.o==='h')ctx.fillRect(M+w.x*PITCH,M+w.y*PITCH+CELL,CELL*2+GAP,GAP);
    else ctx.fillRect(M+w.x*PITCH+CELL,M+w.y*PITCH,GAP,CELL*2+GAP);
  };
  for(const w of S.walls)drawWall(w,'#e8b04a');
  if(hover&&hover.t==='w'&&!over&&S.turn===0&&S.p[0].w>0){
    drawWall(hover,wallLegal(S,hover)?'rgba(255,255,255,.6)':'rgba(255,60,60,.6)');
  }
  const cols=['#4aa3ff','#ff6b6b'];
  S.p.forEach((p,i)=>{
    ctx.fillStyle=cols[i];ctx.beginPath();
    ctx.arc(M+p.x*PITCH+CELL/2,M+p.y*PITCH+CELL/2,18,0,7);ctx.fill();
  });
  const w=winner(S);
  statusEl.textContent=w===0?'You win! \u4f60\u8d0f\u4e86':w===1?'AI wins \u96fb\u8166\u8d0f\u4e86':S.turn===0?'Your turn \u4f60\u7684\u56de\u5408':'AI thinking...';
  infoEl.textContent='Walls left: You '+S.p[0].w+' | AI '+S.p[1].w+'  \u00b7  Shortest path: You '+dist(S,0)+' | AI '+dist(S,1);
}

function aiTurn(){
  if(over)return;
  busy=true;draw();
  setTimeout(()=>{
    const lv=+document.getElementById('level').value;
    const a=aiChoose(S,lv);
    if(a)S=apply(S,a);
    over=winner(S)!==-1;busy=false;draw();
    updateWinProb();
  },80);
}

cv.addEventListener('mousemove',e=>{const[x,y]=pos(e);hover=locate(x,y);draw();});
cv.addEventListener('mouseleave',()=>{hover=null;draw();});
cv.addEventListener('click',e=>{
  if(over||busy||S.turn!==0)return;
  const[x,y]=pos(e),a=locate(x,y);
  if(a.t==='m'){
    if(!legalMoves(S,0).some(m=>m[0]===a.x&&m[1]===a.y))return;
  }else{
    if(S.p[0].w<=0||!wallLegal(S,a)){hover=a;draw();return;}
  }
  S=apply(S,a);
  over=winner(S)!==-1;
  draw();
  if(over)updateWinProb();else aiTurn();
});
document.getElementById('restart').onclick=()=>{S=newState();over=false;busy=false;draw();updateWinProb();};
draw();
updateWinProb();
