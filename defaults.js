(function(){
'use strict';
if(typeof musicBtn==='undefined'||typeof musicInput==='undefined'||typeof musicVol==='undefined'||typeof bgm==='undefined')return;
var clickOrig=musicBtn.onclick,changeOrig=musicInput.onchange;
var ctx=null,master=null,timer=null,on=false,step=0;
var NOTES=[261.63,293.66,329.63,392.0,440.0,523.25];
var CHORDS=[[0,2,4],[1,3,5],[0,3,4],[2,4,5]];
function audioCtx(){
  if(!ctx){
    var C=window.AudioContext||window.webkitAudioContext;
    if(!C)return null;
    ctx=new C();master=ctx.createGain();master.connect(ctx.destination);
  }
  master.gain.value=0.5*(+musicVol.value);
  if(ctx.state==='suspended')ctx.resume();
  return ctx;
}
function tone(f,t,dur,vol,type){
  var o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(0.0001,t);
  g.gain.linearRampToValueAtTime(vol,t+Math.min(0.4,dur/3));
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.05);
}
function tick(){
  if(!on||!ctx)return;
  var t=ctx.currentTime+0.05,bar=Math.floor(step/8),ch=CHORDS[bar%CHORDS.length],s=step%8;
  if(s===0){ch.forEach(function(n){tone(NOTES[n]/2,t,5.4,0.12,'sine');});}
  tone(NOTES[ch[s%3]]*(s%4===3?2:1),t,1.4,0.1,'triangle');
  step++;
}
function label(){musicBtn.textContent=(on||(musicUrl&&!bgm.paused))?'Music: ON':'Music: OFF';}
function startDefault(){
  if(!audioCtx())return;
  on=true;step=0;tick();timer=setInterval(tick,600);label();
}
function stopDefault(){
  on=false;if(timer){clearInterval(timer);timer=null;}
  if(master&&ctx){try{master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(master.gain.value,ctx.currentTime);master.gain.linearRampToValueAtTime(0.0001,ctx.currentTime+0.3);}catch(e){}}
  label();
}
musicBtn.onclick=function(){
  if(musicUrl){stopDefault();return clickOrig.apply(this,arguments);}
  if(on)stopDefault();else startDefault();
};
musicInput.onchange=function(){
  var before=musicUrl;
  var r=changeOrig.apply(this,arguments);
  if(musicUrl!==before)stopDefault();
  return r;
};
musicVol.addEventListener('input',function(){if(master)master.gain.value=0.5*(+musicVol.value);});
label();
})();
