/* UI layer. Game logic lives in engine.js */
const cv=document.getElementById('board'),ctx=cv.getContext('2d');
const statusEl=document.getElementById('status'),infoEl=document.getElementById('info');
const wpBar=document.getElementById('wpb'),wpTxt=document.getElementById('wpt');
const muteBtn=document.getElementById('mute');
let S=newState(),hover=null,over=false,busy=false;

/* ---------- Win probability (Web Worker) ---------- */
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
  wpTxt.textContent='Estimated win chance (you): '+(p*100).toFixed(0)+'% ± '+moe.toFixed(0)+' (95%, '+sims+' Monte Carlo playouts)';
}
function updateWinProb(){
  const w=winner(S);
  if(w!==-1){showProb(w===0?1:0,0);return;}
  const id=++reqId;
  wpTxt.textContent='Calculating...';
  if(worker)worker.postMessage({id,s:S,sims:500});
  else setTimeout(()=>{if(id===reqId)showProb(estimate(S,80),80);},30);
}

/* ---------- Sound (synthesized with Web Audio, no files) ---------- */
let actx=null,muted=false;
try{muted=localStorage.getItem('muted')==='1';}catch(e){}
function audio(){
  if(!actx){try{actx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}
  if(actx&&actx.state==='suspended')actx.resume();
  return actx;
}
function tone(f,d,type,vol,delay,slide){
  if(muted)return;
  const c=audio();if(!c)return;
  const t0=c.currentTime+(delay||0);
  const o=c.createOscillator(),g=c.createGain();
  o.type=type||'sine';
  o.frequency.setValueAtTime(f,t0);
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+d);
  g.gain.setValueAtTime(vol||0.15,t0);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
  o.connect(g);g.connect(c.destination);
  o.start(t0);o.stop(t0+d+0.02);
}
const SFX={
  move:()=>tone(520,.09,'sine',.15,0,780),
  wall:()=>{tone(160,.14,'square',.1,0,70);tone(900,.04,'triangle',.08,0);},
  bad:()=>tone(130,.16,'sawtooth',.08),
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.2,'triangle',.18,i*.12)),
  lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.22,'triangle',.15,i*.14))
};
const sfx=n=>{if(SFX[n])SFX[n]();};
function muteLabel(){muteBtn.textContent=muted?'Sound: OFF':'Sound: ON';}
muteBtn.onclick=()=>{
  muted=!muted;
  try{localStorage.setItem('muted',muted?'1':'0');}catch(e){}
  muteLabel();
  if(!muted)sfx('move');
};
muteLabel();

/* ---------- Animation ---------- */
const cc=(x,y)=>[M+x*PITCH+CELL/2,M+y*PITCH+CELL/2];
let pawnPx=S.p.map(p=>cc(p.x,p.y));
const wallBorn=new Map();
let winFx=null,raf=0;
const wkey=w=>w.x+','+w.y+w.o;
const noteWall=w=>wallBorn.set(wkey(w),performance.now());
function kick(){if(!raf)raf=requestAnimationFrame(loop);}
function loop(){
  raf=0;
  let again=false;
  S.p.forEach((p,i)=>{
    const[tx,ty]=cc(p.x,p.y),a=pawnPx[i];
    const dx=tx-a[0],dy=ty-a[1];
    if(Math.abs(dx)<.5&&Math.abs(dy)<.5){a[0]=tx;a[1]=ty;}
    else{a[0]+=dx*.3;a[1]+=dy*.3;again=true;}
  });
  const now=performance.now();
  for(const t of wallBorn.values())if(now-t<300)again=true;
  if(winFx&&now-winFx.t<1500)again=true;
  draw();
  if(again)kick();
}
function finishCheck(){
  const w=winner(S);
  if(w===-1)return;
  winFx={t:performance.now(),who:w};
  setTimeout(()=>sfx(w===0?'win':'lose'),250);
  kick();
}

/* ---------- Input helpers ---------- */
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

/* ---------- Drawing ---------- */
function drawWall(w,col,k){
  const s=0.5+0.5*k;
  let x,y,wd,ht;
  if(w.o==='h'){x=M+w.x*PITCH;y=M+w.y*PITCH+CELL;wd=CELL*2+GAP;ht=GAP;}
  else{x=M+w.x*PITCH+CELL;y=M+w.y*PITCH;wd=GAP;ht=CELL*2+GAP;}
  const cx=x+wd/2,cy=y+ht/2;
  ctx.save();
  ctx.globalAlpha=k;
  ctx.fillStyle=col;
  ctx.fillRect(cx-wd*s/2,cy-ht*s/2,wd*s,ht*s);
  ctx.restore();
}
function draw(){
  const now=performance.now();
  ctx.clearRect(0,0,cv.width,cv.height);
  const legal=(!over&&S.turn===0)?legalMoves(S,0):[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    ctx.fillStyle=y===0?'#3a4a6a':y===8?'#6a3a3a':'#44444f';
    ctx.fillRect(M+x*PITCH,M+y*PITCH,CELL,CELL);
  }
  const pulse=0.35+0.15*Math.sin(now/200);
  ctx.fillStyle='rgba(120,255,160,'+pulse+')';
  for(const[x,y]of legal)ctx.fillRect(M+x*PITCH,M+y*PITCH,CELL,CELL);
  for(const w of S.walls){
    const born=wallBorn.get(wkey(w));
    let k=1;
    if(born!==undefined){const t=Math.min(1,(now-born)/250);k=1-Math.pow(1-t,3);}
    drawWall(w,'#e8b04a',k);
  }
  if(hover&&hover.t==='w'&&!over&&S.turn===0&&S.p[0].w>0){
    drawWall(hover,wallLegal(S,hover)?'rgba(255,255,255,.6)':'rgba(255,60,60,.6)',1);
  }
  const cols=['#4aa3ff','#ff6b6b'];
  S.p.forEach((p,i)=>{
    const[px,py]=pawnPx[i];
    ctx.fillStyle='rgba(0,0,0,.35)';
    ctx.beginPath();ctx.ellipse(px,py+14,16,6,0,0,7);ctx.fill();
    ctx.fillStyle=cols[i];
    ctx.beginPath();ctx.arc(px,py,18,0,7);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;ctx.stroke();
  });
  if(winFx){
    const age=now-winFx.t;
    if(age<1500){
      const[px,py]=pawnPx[winFx.who];
      ctx.save();
      ctx.globalAlpha=1-age/1500;
      ctx.strokeStyle=winFx.who===0?'#4aa3ff':'#ff6b6b';
      ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(px,py,18+age/1500*70,0,7);ctx.stroke();
      ctx.restore();
    }
  }
  const w=winner(S);
  statusEl.textContent=w===0?'You win! 你贏了':w===1?'AI wins 電腦贏了':S.turn===0?'Your turn 你的回合':'AI thinking...';
  infoEl.textContent='Walls left: You '+S.p[0].w+' | AI '+S.p[1].w+'  ·  Shortest path: You '+dist(S,0)+' | AI '+dist(S,1);
}

/* ---------- Game flow ---------- */
function aiTurn(){
  if(over)return;
  busy=true;kick();
  setTimeout(()=>{
    const lv=+document.getElementById('level').value;
    const a=aiChoose(S,lv);
    if(a){
      S=apply(S,a);
      if(a.t==='w')noteWall(a);
      sfx(a.t==='w'?'wall':'move');
    }
    over=winner(S)!==-1;busy=false;
    kick();finishCheck();
    updateWinProb();
  },250);
}

cv.addEventListener('mousemove',e=>{const[x,y]=pos(e);hover=locate(x,y);if(!raf)draw();});
cv.addEventListener('mouseleave',()=>{hover=null;if(!raf)draw();});
cv.addEventListener('click',e=>{
  audio();
  if(over||busy||S.turn!==0)return;
  const[x,y]=pos(e),a=locate(x,y);
  if(a.t==='m'){
    if(!legalMoves(S,0).some(m=>m[0]===a.x&&m[1]===a.y)){sfx('bad');return;}
  }else{
    if(S.p[0].w<=0||!wallLegal(S,a)){sfx('bad');hover=a;draw();return;}
  }
  S=apply(S,a);
  if(a.t==='w')noteWall(a);
  sfx(a.t==='w'?'wall':'move');
  over=winner(S)!==-1;
  kick();
  if(over){finishCheck();updateWinProb();}else aiTurn();
});
document.getElementById('restart').onclick=()=>{
  S=newState();over=false;busy=false;
  pawnPx=S.p.map(p=>cc(p.x,p.y));
  wallBorn.clear();winFx=null;
  kick();updateWinProb();
};
draw();
updateWinProb();
