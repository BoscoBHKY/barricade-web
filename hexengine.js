'use strict';
/* Hex Barricade engine: hexagonal board (radius HR), 2-4 players, edge walls. */
const HR=4;
const HDIR=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
const hon=(q,r)=>Math.abs(q)<=HR&&Math.abs(r)<=HR&&Math.abs(q+r)<=HR;
const ck=(q,r)=>q+','+r;
const HCELLS=[];
for(let q=-HR;q<=HR;q++)for(let r=Math.max(-HR,-q-HR);r<=Math.min(HR,-q+HR);r++)HCELLS.push([q,r]);
function ekey(a,b){
  return (a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1]))?ck(a[0],a[1])+'|'+ck(b[0],b[1]):ck(b[0],b[1])+'|'+ck(a[0],a[1]);
}
/* sides 0..5; side k runs from corner k to corner k+1; opposite side is k+3 */
const HSIDE=[];
for(let k=0;k<6;k++){
  const c=[HDIR[k][0]*HR,HDIR[k][1]*HR],st=HDIR[(k+2)%6],arr=[];
  for(let t=0;t<=HR;t++)arr.push([c[0]+st[0]*t,c[1]+st[1]*t]);
  HSIDE.push(arr);
}
const HGOAL=HSIDE.map(a=>new Set(a.map(c=>ck(c[0],c[1]))));
const HSIDES={2:[0,3],3:[0,2,4],4:[0,1,3,4]};
const HWALLS={2:10,3:7,4:5};
/* a wall = one lattice vertex (3 mutually adjacent cells) minus one of its 3 edges => blocks 2 edges */
const HTRI=[];
for(const [q,r] of HCELLS){
  for(const t of [[[q,r],[q+1,r],[q+1,r-1]],[[q,r],[q+1,r],[q,r+1]]]){
    if(t.every(c=>hon(c[0],c[1])))HTRI.push({cells:t,edges:[ekey(t[0],t[1]),ekey(t[1],t[2]),ekey(t[2],t[0])]});
  }
}
const HEDGETRI=new Map();
HTRI.forEach((t,ti)=>t.edges.forEach((e,idx)=>{if(!HEDGETRI.has(e))HEDGETRI.set(e,[]);HEDGETRI.get(e).push([ti,idx]);}));

function hNew(n){
  return {n,turn:0,edges:[],walls:[],p:HSIDES[n].map(k=>{const c=HSIDE[k][2];return {q:c[0],r:c[1],w:HWALLS[n],side:k,goal:(k+3)%6};})};
}
function hClone(s){return {n:s.n,turn:s.turn,edges:s.edges.slice(),walls:s.walls.slice(),p:s.p.map(x=>({...x}))};}
function hset(s){if(!s._set)s._set=new Set(s.edges);return s._set;}
function hPath(bl,q,r,goal){
  const start=ck(q,r);
  if(goal.has(start))return [[q,r]];
  const prev=new Map([[start,null]]);let fr=[[q,r]];
  while(fr.length){
    const nx=[];
    for(const [a,b] of fr){
      for(const [dq,dr] of HDIR){
        const x=a+dq,y=b+dr;
        if(!hon(x,y))continue;
        const k=ck(x,y);
        if(prev.has(k)||bl.has(ekey([a,b],[x,y])))continue;
        prev.set(k,[a,b]);
        if(goal.has(k)){const path=[[x,y]];let c=[a,b];while(c){path.push(c);c=prev.get(ck(c[0],c[1]));}return path.reverse();}
        nx.push([x,y]);
      }
    }
    fr=nx;
  }
  return null;
}
function hDistBl(bl,q,r,goal){const p=hPath(bl,q,r,goal);return p?p.length-1:99;}
const hDist=(s,i)=>hDistBl(hset(s),s.p[i].q,s.p[i].r,HGOAL[s.p[i].goal]);

function hMoves(s,i){
  const bl=hset(s),me=s.p[i],occ=new Set();
  s.p.forEach((p,j)=>{if(j!==i)occ.add(ck(p.q,p.r));});
  const res=[];
  for(let d=0;d<6;d++){
    const a=me.q+HDIR[d][0],b=me.r+HDIR[d][1];
    if(!hon(a,b)||bl.has(ekey([me.q,me.r],[a,b])))continue;
    if(!occ.has(ck(a,b))){res.push([a,b]);continue;}
    const jq=a+HDIR[d][0],jr=b+HDIR[d][1];
    if(hon(jq,jr)&&!bl.has(ekey([a,b],[jq,jr]))&&!occ.has(ck(jq,jr))){res.push([jq,jr]);}
    else{
      for(const e of [(d+1)%6,(d+5)%6]){
        const tq=a+HDIR[e][0],tr=b+HDIR[e][1];
        if(hon(tq,tr)&&!bl.has(ekey([a,b],[tq,tr]))&&!occ.has(ck(tq,tr)))res.push([tq,tr]);
      }
    }
  }
  return res;
}
function hWallLegal(s,ti,skip){
  const t=HTRI[ti];
  if(!t||skip<0||skip>2||!Number.isInteger(ti)||!Number.isInteger(skip))return false;
  if(s.p[s.turn].w<=0)return false;
  const es=t.edges.filter((e,i)=>i!==skip),bl=hset(s);
  if(es.some(e=>bl.has(e)))return false;
  const bl2=new Set(bl);es.forEach(e=>bl2.add(e));
  return s.p.every(p=>hDistBl(bl2,p.q,p.r,HGOAL[p.goal])<99);
}
function hApply(s,a){
  const n=hClone(s),me=n.p[n.turn];
  if(a.t==='m'){me.q=a.q;me.r=a.r;}
  else if(a.t==='w'){
    HTRI[a.ti].edges.forEach((e,i)=>{if(i!==a.skip)n.edges.push(e);});
    n.walls.push({ti:a.ti,skip:a.skip});me.w--;
  }
  n.turn=(n.turn+1)%n.n;
  return n;
}
function hWinner(s){
  for(let i=0;i<s.n;i++)if(HGOAL[s.p[i].goal].has(ck(s.p[i].q,s.p[i].r)))return i;
  return -1;
}
function hActions(s){
  const i=s.turn,list=[];
  for(const [q,r] of hMoves(s,i))list.push({t:'m',q,r});
  if(s.p[i].w>0){
    let lead=-1,ld=1e9;
    for(let j=0;j<s.n;j++)if(j!==i){const d=hDist(s,j);if(d<ld){ld=d;lead=j;}}
    const path=hPath(hset(s),s.p[lead].q,s.p[lead].r,HGOAL[s.p[lead].goal])||[];
    const seen=new Set();
    for(let k=0;k+1<path.length;k++){
      const e=ekey(path[k],path[k+1]);
      for(const [ti,idx] of (HEDGETRI.get(e)||[])){
        for(let skip=0;skip<3;skip++){
          if(skip===idx)continue;
          const key=ti+':'+skip;
          if(seen.has(key))continue;seen.add(key);
          if(hWallLegal(s,ti,skip))list.push({t:'w',ti,skip});
        }
      }
    }
  }
  return list;
}
function hScore(s,me){
  const w=hWinner(s);
  if(w===me)return 1000;
  if(w!==-1)return -1000;
  const mine=hDist(s,me),opp=[];
  for(let j=0;j<s.n;j++)if(j!==me)opp.push(hDist(s,j));
  const mn=Math.min(...opp),avg=opp.reduce((a,b)=>a+b,0)/opp.length;
  return (mn-mine)+0.25*(avg-mine)+0.05*s.p[me].w;
}
function hAI(s,level){
  const me=s.turn,acts=hActions(s);
  if(!acts.length)return null;
  const noise=level===1?1.5:0.1;
  let best=null,bs=-Infinity;
  for(const a of acts){
    const v=hScore(hApply(s,a),me)+Math.random()*noise;
    if(v>bs){bs=v;best=a;}
  }
  return best;
}
