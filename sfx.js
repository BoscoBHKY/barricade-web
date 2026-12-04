(function(){
'use strict';
if(typeof SFX==='undefined')return;
var KEYS=['move','wall','bad','win','lose'].filter(function(k){return typeof SFX[k]==='function';});
var orig={},custom={},names={},playing={},timers={},ui={},vol=0.8,MAX=5*1024*1024;
var CAP={move:3,wall:3,bad:3,win:8,lose:8},FADE=300;
KEYS.forEach(function(k){orig[k]=SFX[k];});
var D={
title:['Custom sound effects','自訂音效','自定义音效'],
note:['Choose your own audio file for each sound (max 5 MB each). Long sounds are cut off automatically: 3 s for move, wall and illegal move, 8 s for win and lose. Files stay on your device and are not uploaded; they are cleared when you reload the page.','為每個音效選擇你自己的音訊檔案（每個最大 5 MB）。過長的音效會自動截短：移動、放牆、不合法操作最多 3 秒，勝利、落敗最多 8 秒。檔案只留在你的裝置上，不會上傳；重新載入頁面後會清除。','为每个音效选择你自己的音频文件（每个最大 5 MB）。过长的音效会自动截短：移动、放墙、不合法操作最多 3 秒，胜利、落败最多 8 秒。文件只保存在你的设备上，不会上传；重新加载页面后会清除。'],
move:['Move','移動','移动'],wall:['Place wall','放牆','放墙'],bad:['Illegal move','不合法的操作','不合法的操作'],win:['Win','勝利','胜利'],lose:['Lose','落敗','落败'],
choose:['Choose file','選擇檔案','选择文件'],test:['Test','試聽','试听'],clear:['Clear','清除','清除'],reset:['Reset all','全部重設','全部重置'],vol:['Volume','音量','音量'],def:['Default','預設','默认'],
errtype:['Please choose an audio file.','請選擇音訊檔案。','请选择音频文件。'],errsize:['File too large (max 5 MB).','檔案太大（上限 5 MB）。','文件太大（上限 5 MB）。']
};
function L(k){var l=(window.I18N&&window.I18N.lang)||'en',i=l==='zh-Hant'?1:(l==='zh-Hans'?2:0);return D[k][i];}
function stopOne(k){
  if(timers[k]){clearTimeout(timers[k]);timers[k]=null;}
  if(playing[k]){try{playing[k].pause();}catch(e){}playing[k]=null;}
}
function fadeOut(k,a){
  if(playing[k]!==a)return;
  var steps=6,n=0,v0=a.volume;
  var iv=setInterval(function(){
    if(playing[k]!==a){clearInterval(iv);return;}
    n++;
    try{a.volume=Math.max(0,v0*(1-n/steps));}catch(e){}
    if(n>=steps){clearInterval(iv);try{a.pause();}catch(e){}playing[k]=null;}
  },FADE/steps);
}
function playUrl(k){
  var u=custom[k];if(!u)return false;
  stopOne(k);
  try{
    var a=new Audio(u);a.volume=vol;playing[k]=a;
    var p=a.play();if(p&&p.catch)p.catch(function(){});
    timers[k]=setTimeout(function(){timers[k]=null;fadeOut(k,a);},Math.max(0,CAP[k]*1000-FADE));
  }catch(e){}
  return true;
}
KEYS.forEach(function(k){
  SFX[k]=function(){
    if(custom[k]){if(!(typeof muted!=='undefined'&&muted))playUrl(k);return;}
    return orig[k].apply(this,arguments);
  };
});
function setFile(k,f){
  if(!f)return;
  if(!/^audio\//.test(f.type)){alert(L('errtype'));return;}
  if(f.size>MAX){alert(L('errsize'));return;}
  stopOne(k);
  if(custom[k])URL.revokeObjectURL(custom[k]);
  custom[k]=URL.createObjectURL(f);names[k]=f.name;
  refresh();playUrl(k);
}
function clearOne(k){
  stopOne(k);
  if(custom[k])URL.revokeObjectURL(custom[k]);
  delete custom[k];delete names[k];
  refresh();
}
function refresh(){
  var box=ui.box;if(!box)return;
  ui.sum.textContent=L('title');ui.note.textContent=L('note');
  ui.volLabel.textContent=L('vol');ui.reset.textContent=L('reset');
  KEYS.forEach(function(k){
    var r=ui.rows[k];
    r.label.textContent=L(k);r.choose.textContent=L('choose');r.test.textContent=L('test');r.clear.textContent=L('clear');
    r.status.textContent=custom[k]?names[k]:L('def');
    r.clear.disabled=!custom[k];
  });
}
function el(tag,css,text){var e=document.createElement(tag);if(css)e.style.cssText=css;if(text)e.textContent=text;return e;}
function build(){
  var box=el('details','max-width:560px;margin:10px auto;text-align:left;background:rgba(0,0,0,.25);padding:8px 12px;border-radius:8px');
  box.id='sfxpanel';
  ui.box=box;ui.rows={};
  ui.sum=el('summary','cursor:pointer;font-weight:bold');box.appendChild(ui.sum);
  ui.note=el('p','font-size:13px;color:#bbb;margin:6px 0');box.appendChild(ui.note);
  KEYS.forEach(function(k){
    var row=el('div','display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:4px 0');
    var label=el('span','min-width:110px');
    var status=el('span','flex:1;min-width:80px;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#bbb;font-size:12px');
    var inp=el('input');inp.type='file';inp.accept='audio/*';inp.style.display='none';
    var choose=el('button'),test=el('button'),clear=el('button');
    choose.onclick=function(){inp.click();};
    inp.onchange=function(){setFile(k,inp.files&&inp.files[0]);inp.value='';};
    test.onclick=function(){if(!playUrl(k)){try{orig[k]();}catch(e){}}};
    clear.onclick=function(){clearOne(k);};
    [label,status,choose,test,clear,inp].forEach(function(x){row.appendChild(x);});
    box.appendChild(row);
    ui.rows[k]={label:label,status:status,choose:choose,test:test,clear:clear};
  });
  var vr=el('div','display:flex;gap:8px;align-items:center;margin:6px 0');
  ui.volLabel=el('span','min-width:110px');
  var rng=el('input');rng.type='range';rng.min='0';rng.max='1';rng.step='0.05';rng.value=String(vol);
  rng.oninput=function(){vol=+rng.value;};
  ui.reset=el('button');
  ui.reset.onclick=function(){KEYS.forEach(clearOne);};
  [ui.volLabel,rng,ui.reset].forEach(function(x){vr.appendChild(x);});
  box.appendChild(vr);
  var g=document.getElementById('guide');
  if(g&&g.parentNode)g.parentNode.insertBefore(box,g);else document.body.appendChild(box);
  refresh();
  var sel=document.getElementById('langsel');
  if(sel)sel.addEventListener('change',refresh);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
