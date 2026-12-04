'use strict';
const N=9,CELL=50,GAP=10,PITCH=60,M=10;
const GOAL=[0,8];
const DIRS=[[0,-1],[0,1],[-1,0],[1,0]];
const inb=(x,y)=>x>=0&&y>=0&&x<N&&y<N;

function newState(){return {p:[{x:4,y:8,w:10},{x:4,y:0,w:10}],walls:[],turn:0};}
function clone(s){return {p:s.p.map(q=>({...q})),walls:s.walls.slice(),turn:s.turn};}

function blocked(walls,x,y,dx,dy){
  for(const w of walls){
    if(dy!==0&&w.o==='h'){
      const ly=dy>0?y:y-1;
      if(w.y===ly&&(w.x===x||w.x===x-1))return true;
    }else if(dx!==0&&w.o==='v'){
      const lx=dx>0?x:x-1;
      if(w.x===lx&&(w.y===y||w.y===y-1))return true;
    }
  }
  return false;
}

function bfs(walls,sx,sy,gy){
  const prev=new Array(N*N).fill(-2);
  const start=sy*N+sx;prev[start]=-1;
  const q=[start];
  for(let h=0;h<q.length;h++){
    const c=q[h],x=c%N,y=(c-x)/N;
    if(y===gy){
      const path=[];let k=c;
      while(k!==-1){path.push([k%N,Math.floor(k/N)]);k=prev[k];}
      return path.reverse();
    }
    for(const[dx,dy]of DIRS){
      const nx=x+dx,ny=y+dy;
      if(!inb(nx,ny)||blocked(walls,x,y,dx,dy))continue;
      const n=ny*N+nx;
      if(prev[n]===-2){prev[n]=c;q.push(n);}
    }
  }
  return null;
}
const dist=(s,i)=>{const p=bfs(s.walls,s.p[i].x,s.p[i].y,GOAL[i]);return p?p.length-1:99;};

function legalMoves(s,i){
  const me=s.p[i],op=s.p[1-i],res=[];
  for(const[dx,dy]of DIRS){
    const nx=me.x+dx,ny=me.y+dy;
    if(!inb(nx,ny)||blocked(s.walls,me.x,me.y,dx,dy))continue;
    if(nx===op.x&&ny===op.y){
      const jx=nx+dx,jy=ny+dy;
      if(inb(jx,jy)&&!blocked(s.walls,nx,ny,dx,dy)){res.push([jx,jy]);}
      else{
        for(const[sx,sy]of[[dy,dx],[-dy,-dx]]){
          const ax=nx+sx,ay=ny+sy;
          if(inb(ax,ay)&&!blocked(s.walls,nx,ny,sx,sy))res.push([ax,ay]);
        }
      }
    }else res.push([nx,ny]);
  }
  return res;
}

function wallLegal(s,w){
  if(w.x<0||w.y<0||w.x>7||w.y>7)return false;
  for(const e of s.walls){
    if(e.x===w.x&&e.y===w.y)return false;
    if(e.o===w.o){
      if(w.o==='h'&&e.y===w.y&&Math.abs(e.x-w.x)===1)return false;
      if(w.o==='v'&&e.x===w.x&&Math.abs(e.y-w.y)===1)return false;
    }
  }
  const ws=s.walls.concat([w]);
  for(let i=0;i<2;i++){if(!bfs(ws,s.p[i].x,s.p[i].y,GOAL[i]))return false;}
  return true;
}

function apply(s,a){
  const n=clone(s),me=n.p[n.turn];
  if(a.t==='m'){me.x=a.x;me.y=a.y;}
  else{n.walls.push({x:a.x,y:a.y,o:a.o});me.w--;}
  n.turn=1-n.turn;
  return n;
}
const winner=s=>s.p[0].y===GOAL[0]?0:s.p[1].y===GOAL[1]?1:-1;

function actions(s){
  const i=s.turn,list=[];
  for(const[x,y]of legalMoves(s,i))list.push({t:'m',x,y});
  if(s.p[i].w>0){
    const path=bfs(s.walls,s.p[1-i].x,s.p[1-i].y,GOAL[1-i])||[];
    const seen=new Set();
    for(const[cx,cy]of path){
      for(let ax=cx-1;ax<=cx;ax++)for(let ay=cy-1;ay<=cy;ay++)for(const o of['h','v']){
        const k=ax+','+ay+o;
        if(seen.has(k))continue;seen.add(k);
        const w={x:ax,y:ay,o};
        if(wallLegal(s,w))list.push({t:'w',...w});
      }
    }
  }
  return list;
}

function evalState(s,me){
  const w=winner(s);
  if(w===me)return 1000;
  if(w===1-me)return -1000;
  return dist(s,1-me)-dist(s,me)+0.15*(s.p[me].w-s.p[1-me].w);
}

function aiChoose(s,level){
  const me=s.turn,acts=actions(s);
  let best=null,bestScore=-Infinity;
  for(const a of acts){
    const n=apply(s,a);
    let sc;
    if(level===1||winner(n)!==-1)sc=evalState(n,me)+Math.random()*1.5;
    else{
      let worst=Infinity;
      for(const b of actions(n)){
        const v=evalState(apply(n,b),me);
        if(v<worst)worst=v;
      }
      sc=worst+Math.random()*0.1;
    }
    if(sc>bestScore){bestScore=sc;best=a;}
  }
  return best;
}

/* ---------- Monte Carlo win probability ---------- */
function bestStep(s,i){
  let best=null,bl=1e9;
  for(const[x,y]of legalMoves(s,i)){
    const p=bfs(s.walls,x,y,GOAL[i]);
    const l=p?p.length:99;
    if(l<bl){bl=l;best={t:'m',x,y};}
  }
  return best;
}
function playout(s0){
  let s=s0;
  for(let t=0;t<90;t++){
    const w=winner(s);
    if(w!==-1)return w;
    const i=s.turn;
    let a=null;
    if(s.p[i].w>0&&Math.random()<0.2){
      const op=bfs(s.walls,s.p[1-i].x,s.p[1-i].y,GOAL[1-i]);
      const old=op.length-1;
      for(let k=0;k<3&&!a;k++){
        const c=op[Math.floor(Math.random()*Math.min(op.length,6))];
        const w2={x:c[0]-(Math.random()<.5?1:0),y:c[1]-(Math.random()<.5?1:0),o:Math.random()<.5?'h':'v'};
        if(wallLegal(s,w2)){
          const n=apply(s,{t:'w',...w2});
          if(dist(n,1-i)>old)a={t:'w',...w2};
        }
      }
    }
    if(!a)a=bestStep(s,i);
    s=apply(s,a);
  }
  return dist(s,0)<=dist(s,1)?0:1;
}
function estimate(s,sims){
  let w0=0;
  for(let k=0;k<sims;k++)if(playout(s)===0)w0++;
  return w0/sims;
}
function updateWinProb(){
  const bar=document.getElementById('wpb'),txt=document.getElementById('wpt');
  setTimeout(()=>{
    const w=winner(S);
    const p=w===0?1:w===1?0:estimate(S,80);
    bar.style.width=(p*100).toFixed(0)+'%';
    txt.textContent='Estimated win chance (you, 80 Monte Carlo playouts): '+(p*100).toFixed(0)+'%';
  },30);
}

/* ---------- UI ---------- */
const cv=document.getElementById('board'),ctx=cv.getContext('2d');
const statusEl=document.getElementById('status'),infoEl=document.getElementById('info');
let S=newState(),hover=null,over=false,busy=false;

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
  statusEl.textContent=w===0?'You win! 你贏了':w===1?'AI wins 電腦贏了':S.turn===0?'Your turn 你的回合':'AI thinking...';
  infoEl.textContent='Walls left: You '+S.p[0].w+' | AI '+S.p[1].w+'  ·  Shortest path: You '+dist(S,0)+' | AI '+dist(S,1);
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
