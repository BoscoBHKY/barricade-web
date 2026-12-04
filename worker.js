importScripts('engine.js');
self.onmessage=function(e){
  const {id,s,sims}=e.data;
  const p=estimate(s,sims);
  self.postMessage({id,p,sims});
};
