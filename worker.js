importScripts('engine.js');
self.onmessage=function(e){
  const d=e.data;
  if(d.type==='ai'){
    self.postMessage({type:'ai',id:d.id,a:aiExpert(d.s,d.ms)});
    return;
  }
  const p=estimate(d.s,d.sims);
  self.postMessage({type:'wp',id:d.id,p,sims:d.sims});
};
