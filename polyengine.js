'use strict';
/* Polygon Barricade engine: n-gon boards (n=3,4,5,6) cut from a hex-cell lattice, n players, one per side.
   Players who reach their goal are finished and leave the board; the game goes on for the others. */
const PDIR=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
const pck=(q,r)=>q+','+r;
function pekey(a,b){
  return (a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1]))?pck(a[0],a[1])+'|'+pck(b[0],b[1]):pck(b[0],b[1])+'|'+pck(a[0],a[1]);
}
const PSPEC={
  3:{name:'Triangle 三角形',walls:7,b:{xmin:0,zmin:0,ymin:-8}},
  4:{name:'Rhombus 菱形 (4-gon)',walls:5,b:{xmin:0,xmax:6,zmin:0,zmax:6}},
  5:{name:'Pentagon 五邊形',walls:4,b:{xmin:-4,xmax:4,ymin:-4,ymax:4,zmax:4}},
  6:{name:'Hexagon 六邊形',walls:3,b:{xmin:-4,xmax:4,ymin:-4,ymax:4,zmin:-4,zmax:4}}
};
const pxu=(q,r)=>[Math.sqrt(3)*(q+r/2),1.5*r];

function makePoly(n){
  const spec=PSPEC[n],b=spec.b;
  const inR=(q,r)=>{
    const x=q,z=r,y=-q-r;
    return (b.xmax===undefined||x<=b.xmax)&&(b.xmin===undefined||x>=b.xmin)&&
           (b.ymax===undefined||y<=b.ymax)&&(b.ymin===undefined||y>=b.ymin)&&
           (b.zmax===undefined||z<=b.zmax)&&(b.zmin===undefined||z>=b.zmin);
  };
  const cells=[];
  for(let q=-14;q<=14;q++)for(let r=-14;r<=14;r++)if(inR(q,r))cells.push([q,r]);
  const cset=new Set(cells.map(c=>pck(c[0],c[1])));
  const on=(q,r)=>cset.has(pck(q,r));
  let cxs=0,cys=0;
  for(const [q,r] of cells){const p=pxu(q,r);cxs+=p[0];cys+=p[1];}
  const cen=[cxs/cells.length,cys/cells.length];
  const tight={
    xmax:(q,r)=>q===b.xmax,xmin:(q,r)=>q===b.xmin,
    ymax:(q,r)=>-q-r===b.ymax,ymin:(q,r)=>-q-r===b.ymin,
    zmax:(q,r)=>r===b.zmax,zmin:(q,r)=>r===b.zmin
  };
  let sides=[];
  for(const key of Object.keys(tight)){
    if(b[key]===undefined)continue;
    const cs=cells.filter(c=>tight[key](c[0],c[1]));
    cs.sort((A,B)=>{const a=pxu(A[0],A[1]),c=pxu(B[0],B[1]);return a[0]-c[0]||a[1]-c[1];});
    let sx=0,sy=0;for(const c of cs){const p=pxu(c[0],c[1]);sx+=p[0];sy+=p[1];}
    const ang=Math.atan2(sy/cs.length-cen[1],sx/cs.length-cen[0]);
    sides.push({key,cells:cs,ang});
  }
  sides.sort((a,c)=>a.ang-c.ang);
  const starts=sides.map(s=>s.cells[(s.cells.length-1)>>1]);
  const corner=(s1,s2)=>{
    const set2=new Set(s2.cells.map(c=>pck(c[0],c[1])));
    return s1.cells.filter(c=>set2.has(pck(c[0],c[1])));
  };
  const goals=sides.map((s,i)=>{
    const g=new Set();
    if(n%2===0){
      for(const c of sides[(i+n/2)%n].cells)g.add(pck(c[0],c[1]));
    }else{
      const A=sides[(i+(n-1)/2)%n],B=sides[(i+(n+1)/2)%n],cc=corner(A,B);
      for(const c of cc){
        g.add(pck(c[0],c[1]));
        for(const [dq,dr] of PDIR){if(on(c[0]+dq,c[1]+dr))g.add(pck(c[0]+dq,c[1]+dr));}
      }
    }
    return g;
  });
  const tri=[];
  for(const [q,r] of cells){
    for(const t of [[[q,r],[q+1,r],[q+1,r-1]],[[q,r],[q+1,r],[q,r+1]]]){
      if(t.every(c=>on(c[0],c[1])))tri.push({cells:t,edges:[pekey(t[0],t[1]),pekey(t[1],t[2]),pekey(t[2],t[0])]});
    }
  }
  const edgeTri=new Map();
  tri.forEach((t,ti)=>t.edges.forEach((e,idx)=>{if(!edgeTri.has(e))edgeTri.set(e,[]);edgeTri.get(e).push([ti,idx]);}));

  const G={n,spec,cells,tri,edgeTri,starts,goals,sides,cen,on};
  G.newState=()=>({n,turn:0,edges:[],walls:[],order:[],p:starts.map((c,i)=>({q:c[0],r:c[1],w:spec.walls,done:false}))});
  G.clone=s=>({n:s.n,turn:s.turn,edges:s.edges.slice(),walls:s.walls.slice(),order:s.order.slice(),p:s.p.map(x=>({...x}))});
  G.set=s=>{if(!s._set)s._set=new Set(s.edges);return s._set;};
  G.active=s=>{const a=[];s.p.forEach((p,i)=>{if(!p.done)a.push(i);});return a;};
  G.next=(s,t)=>{
    for(let k=1;k<=s.n;k++){const j=(t+k)%s.n;if(!s.p[j].done)return j;}
    return t;
  };
  G.path=(bl,q,r,goal)=>{
    const start=pck(q,r);
    if(goal.has(start))return [[q,r]];
    const prev=new Map([[start,null]]);let fr=[[q,r]];
    while(fr.length){
      const nx=[];
      for(const [a,c] of fr){
        for(const [dq,dr] of PDIR){
          const x=a+dq,y=c+dr;
          if(!on(x,y))continue;
          const k=pck(x,y);
          if(prev.has(k)||bl.has(pekey([a,c],[x,y])))continue;
          prev.set(k,[a,c]);
          if(goal.has(k)){const path=[[x,y]];let cur=[a,c];while(cur){path.push(cur);cur=prev.get(pck(cur[0],cur[1]));}return path.reverse();}
          nx.push([x,y]);
        }
      }
      fr=nx;
    }
    return null;
  };
  G.distBl=(bl,q,r,goal)=>{const p=G.path(bl,q,r,goal);return p?p.length-1:99;};
  G.dist=(s,i)=>s.p[i].done?0:G.distBl(G.set(s),s.p[i].q,s.p[i].r,goals[i]);
  G.moves=(s,i)=>{
    if(s.p[i].done)return [];
    const bl=G.set(s),me=s.p[i],occ=new Set();
    s.p.forEach((p,j)=>{if(j!==i&&!p.done)occ.add(pck(p.q,p.r));});
    const res=[];
    for(let d=0;d<6;d++){
      const a=me.q+PDIR[d][0],c=me.r+PDIR[d][1];
      if(!on(a,c)||bl.has(pekey([me.q,me.r],[a,c])))continue;
      if(!occ.has(pck(a,c))){res.push([a,c]);continue;}
      const jq=a+PDIR[d][0],jr=c+PDIR[d][1];
      if(on(jq,jr)&&!bl.has(pekey([a,c],[jq,jr]))&&!occ.has(pck(jq,jr))){res.push([jq,jr]);}
      else{
        for(const e of [(d+1)%6,(d+5)%6]){
          const tq=a+PDIR[e][0],tr=c+PDIR[e][1];
          if(on(tq,tr)&&!bl.has(pekey([a,c],[tq,tr]))&&!occ.has(pck(tq,tr)))res.push([tq,tr]);
        }
      }
    }
    return res;
  };
  G.wallLegal=(s,ti,skip)=>{
    if(!Number.isInteger(ti)||!Number.isInteger(skip)||skip<0||skip>2)return false;
    const t=tri[ti];
    if(!t)return false;
    if(s.p[s.turn].done||s.p[s.turn].w<=0)return false;
    const es=t.edges.filter((e,i)=>i!==skip),bl=G.set(s);
    if(es.some(e=>bl.has(e)))return false;
    const bl2=new Set(bl);es.forEach(e=>bl2.add(e));
    return s.p.every((p,i)=>p.done||G.distBl(bl2,p.q,p.r,goals[i])<99);
  };
  G.apply=(s,a)=>{
    const m=G.clone(s),me=m.p[m.turn],who=m.turn;
    if(a.t==='m'){
      me.q=a.q;me.r=a.r;
      if(goals[who].has(pck(me.q,me.r))){me.done=true;m.order.push(who);}
    }else if(a.t==='w'){
      tri[a.ti].edges.forEach((e,i)=>{if(i!==a.skip)m.edges.push(e);});
      m.walls.push({ti:a.ti,skip:a.skip});me.w--;
    }
    m.turn=G.next(m,who);
    return m;
  };
  /* first finisher, or -1 (kept for compatibility) */
  G.winner=s=>s.order.length?s.order[0]:-1;
  G.actions=s=>{
    const i=s.turn,list=[];
    if(s.p[i].done)return list;
    for(const [q,r] of G.moves(s,i))list.push({t:'m',q,r});
    if(s.p[i].w>0){
      let lead=-1,ld=1e9;
      for(let j=0;j<s.n;j++)if(j!==i&&!s.p[j].done){const d=G.dist(s,j);if(d<ld){ld=d;lead=j;}}
      if(lead>=0){
        const path=G.path(G.set(s),s.p[lead].q,s.p[lead].r,goals[lead])||[];
        const seen=new Set();
        for(let k=0;k+1<path.length;k++){
          const e=pekey(path[k],path[k+1]);
          for(const [ti,idx] of (edgeTri.get(e)||[])){
            for(let skip=0;skip<3;skip++){
              if(skip===idx)continue;
              const key=ti+':'+skip;
              if(seen.has(key))continue;seen.add(key);
              if(G.wallLegal(s,ti,skip))list.push({t:'w',ti,skip});
            }
          }
        }
      }
    }
    return list;
  };
  G.score=(s,me)=>{
    if(s.p[me].done)return 1000-20*s.order.indexOf(me);
    const opp=[];
    for(let j=0;j<s.n;j++)if(j!==me&&!s.p[j].done)opp.push(G.dist(s,j));
    const mine=G.dist(s,me);
    if(!opp.length)return -mine;
    const mn=Math.min(...opp),avg=opp.reduce((a,c)=>a+c,0)/opp.length;
    return (mn-mine)+0.25*(avg-mine)+0.05*s.p[me].w;
  };
  G.ai=(s,level)=>{
    const me=s.turn,acts=G.actions(s);
    if(!acts.length)return null;
    const noise=level===1?1.5:0.1;
    let best=null,bs=-Infinity;
    for(const a of acts){
      const v=G.score(G.apply(s,a),me)+Math.random()*noise;
      if(v>bs){bs=v;best=a;}
    }
    return best;
  };
  /* game over rule. isHuman(i) tells who is human; hasBots says whether this game has any bot at all.
     With at least one bot: the game goes on until no human is left racing (only bots remain), even if one human is left.
     With no bots (all humans): the game ends when only one player is left (that player comes last). */
  G.over=(s,isHuman,hasBots)=>{
    const act=G.active(s);
    if(hasBots)return !act.some(isHuman);
    return act.length<=1;
  };
  /* final ranking: finishers in order, then the rest by remaining distance */
  G.ranking=s=>{
    const rest=G.active(s).map(i=>({i,d:G.dist(s,i)})).sort((a,c)=>a.d-c.d||a.i-c.i);
    return {finished:s.order.slice(),rest};
  };
  if(n%2===1){
    const empty=new Set();
    const d0=starts.map((c,i)=>G.distBl(empty,c[0],c[1],goals[i]));
    const T=Math.min(...d0);
    starts.forEach((c,i)=>{
      for(let k=0;k<3&&G.distBl(empty,c[0],c[1],goals[i])>T+1;k++){
        const add=[];
        for(const key of goals[i]){
          const [q,r]=key.split(',').map(Number);
          for(const [dq,dr] of PDIR)if(on(q+dq,r+dr))add.push(pck(q+dq,r+dr));
        }
        add.forEach(x=>goals[i].add(x));
      }
    });
  }
  return G;
}
