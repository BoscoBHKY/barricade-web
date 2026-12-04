/* UI layer. Game logic lives in engine.js */
const $=id=>document.getElementById(id);
const cv=$('board'),ctx=cv.getContext('2d');
const statusEl=$('status'),infoEl=$('info'),wpBox=$('wpbox'),wpBar=$('wpb'),wpTxt=$('wpt');
const muteBtn=$('mute'),levelSel=$('level'),coachEl=$('coach'),hintBtn=$('hintbtn'),wpToggle=$('wptoggle');
let S=newState(),hover=null,over=false,busy=false,hintAct=null;
let mode='ai',me=0;   // mode: 'ai' | 'net'. me: my player index (host=0, guest=1)

/* Board is always drawn so that "me" is the blue pawn at the bottom. Guest view = 180 degree rotation. */
const rot=()=>mode==='net'&&me===1;
const vc=(x,y)=>rot()?[8-x,8-y]:[x,y];
const vw=w=>rot()?{x:7-w.x,y:7-w.y,o:w.o}:w;   // involution: converts both ways

/* ---------- Workers: win probability + Expert AI + hints ---------- */
let wpWorker=null,aiWorker=null,reqId=0,aiId=0,hintId=0,pendingAi=null,pendingHint=null;
try{
  wpWorker=new Worker('worker.js');
  wpWorker.onmessage=e=>{if(e.data.type==='wp'&&e.data.id===reqId)showProb(e.data.p,e.data.sims);};
  wpWorker.onerror=()=>{wpWorker=null;};
  aiWorker=new Worker('worker.js');
  aiWorker.onmessage=e=>{
    const d=e.data;
    if(d.type==='ai'&&d.id===aiId&&pendingAi){const f=pendingAi;pendingAi=null;f(d.a);}
    else if(d.type==='hint'&&d.id===hintId&&pendingHint){const f=pendingHint;pendingHint=null;f(d.a);}
  };
  aiWorker.onerror=()=>{
    aiWorker=null;
    if(pendingAi){const f=pendingAi;pendingAi=null;f(aiExpert(S,500));}
    if(pendingHint){const f=pendingHint;pendingHint=null;f(aiExpert(S,500));}
  };
}catch(err){wpWorker=null;aiWorker=null;}

/* ---------- Win-probability bar (can be switched off to save CPU) ---------- */
let wpOn=true;
try{wpOn=localStorage.getItem('wpOn')!=='0';}catch(e){}
wpToggle.checked=wpOn;
const applyWp=()=>{wpBox.style.display=(wpOn&&mode==='ai')?'':'none';};
wpToggle.onchange=()=>{
  wpOn=wpToggle.checked;
  try{localStorage.setItem('wpOn',wpOn?'1':'0');}catch(e){}
  applyWp();
  if(wpOn)updateWinProb();
};
applyWp();
function showProb(p,sims){
  wpBar.style.width=(p*100).toFixed(0)+'%';
  if(sims===0){wpTxt.textContent='Game over: '+(p*100).toFixed(0)+'%';return;}
  const moe=1.96*Math.sqrt(Math.max(p*(1-p),0.0025)/sims)*100;
  wpTxt.textContent='Estimated win chance (you): '+(p*100).toFixed(0)+'% ± '+moe.toFixed(0)+' (95%, '+sims+' Monte Carlo playouts)';
}
function updateWinProb(){
  if(mode!=='ai'||!wpOn)return;
  const w=winner(S);
  if(w!==-1){showProb(w===0?1:0,0);return;}
  const id=++reqId;
  wpTxt.textContent='Calculating...';
  if(wpWorker)wpWorker.postMessage({id,s:S,sims:500});
  else setTimeout(()=>{if(id===reqId)showProb(estimate(S,80),80);},30);
}

/* ---------- Sound effects (synthesized with Web Audio, no files) ---------- */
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
function muteLabel(){muteBtn.textContent=muted?'SFX: OFF':'SFX: ON';}
muteBtn.onclick=()=>{
  muted=!muted;
  try{localStorage.setItem('muted',muted?'1':'0');}catch(e){}
  muteLabel();
  if(!muted)sfx('move');
};
muteLabel();

/* ---------- Background music (your own audio file, stays on this device) ---------- */
const bgm=$('bgm'),musicInput=$('musicfile'),musicBtn=$('musicbtn'),musicVol=$('musicvol'),musicName=$('musicname');
let musicUrl=null;
function setMusicBtn(){musicBtn.textContent=(musicUrl&&!bgm.paused)?'Music: ON':'Music: OFF';}
musicInput.onchange=()=>{
  const f=musicInput.files&&musicInput.files[0];
  if(!f)return;
  if(!f.type.startsWith('audio/')){alert('Please choose an audio file 請選擇音樂檔');musicInput.value='';return;}
  if(f.size>100*1024*1024){alert('File too large (max 100 MB) 檔案太大');musicInput.value='';return;}
  if(musicUrl)URL.revokeObjectURL(musicUrl);
  musicUrl=URL.createObjectURL(f);
  bgm.src=musicUrl;bgm.loop=true;bgm.volume=+musicVol.value;
  musicName.textContent=f.name;
  const p=bgm.play();
  if(p&&p.then)p.then(setMusicBtn,()=>{musicBtn.textContent='Music: OFF';});
  else setMusicBtn();
};
musicBtn.onclick=()=>{
  if(!musicUrl)return;
  if(bgm.paused){const p=bgm.play();if(p&&p.catch)p.catch(()=>{});musicBtn.textContent='Music: ON';}
  else{bgm.pause();musicBtn.textContent='Music: OFF';}
};
musicVol.oninput=()=>{bgm.volume=+musicVol.value;};

/* ---------- Coaching: hints and move review ---------- */
function describe(a){
  const col=a.x+1,row=9-a.y;
  return a.t==='m'?'move to column '+col+', row '+row:'place a '+(a.o==='h'?'horizontal':'vertical')+' wall';
}
function explain(a){
  const dm0=dist(S,me),do0=dist(S,1-me),n=apply(S,a),dm=dist(n,me),dop=dist(n,1-me);
  let t='Suggested 建議: '+describe(a)+'. Your path 你的路徑 '+dm0+' → '+dm+', opponent 對手 '+do0+' → '+dop+'.';
  if(a.t==='m'&&dm0-dm>=2)t+=' (a jump 跳躍!)';
  return t;
}
function review(a){
  const dm0=dist(S,me),do0=dist(S,1-me),n=apply(S,a),dm=dist(n,me),dop=dist(n,1-me);
  let t='Last move 上一步: your path '+dm0+' → '+dm+', opponent '+do0+' → '+dop+'. ';
  if(a.t==='m'){
    if(dm0-dm>=2)t+='Nice jump! 跳躍省了一步。';
    else if(dm0-dm<=0)t+='This step did not shorten your path (detour) 這步沒有縮短路徑。';
  }else{
    const g=dop-do0;
    if(g>=3)t+='Strong wall! 好牆,對手多走 '+g+' 步。';
    else if(g<=1)t+='Weak wall: only +'+g+' step. Save walls for later 這道牆效果小,留到後面用。';
  }
  return t;
}
function requestHint(){
  if(mode!=='ai'||over||busy||S.turn!==me)return;
  const id=++hintId;
  coachEl.textContent='Thinking... 思考中';
  const done=a=>{
    if(id!==hintId)return;
    hintAct=a;
    coachEl.textContent=a?explain(a):'No suggestion available.';
    kick();
  };
  if(aiWorker){pendingHint=done;aiWorker.postMessage({type:'hint',id,s:S,ms:800});}
  else setTimeout(()=>done(aiExpert(S,500)),30);
}
hintBtn.onclick=requestHint;

/* ---------- Animation ---------- */
const cc=(x,y)=>{const[vx,vy]=vc(x,y);return [M+vx*PITCH+CELL/2,M+vy*PITCH+CELL/2];};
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
  setTimeout(()=>sfx(w===me?'win':'lose'),250);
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

/* ---------- Drawing (walls passed in VIEW coordinates) ---------- */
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
  const myTurn=!over&&!busy&&S.turn===me;
  const legal=myTurn?legalMoves(S,me):[];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    ctx.fillStyle=y===0?'rgba(58,74,106,.92)':y===8?'rgba(106,58,58,.92)':'rgba(68,68,79,.88)';
    ctx.fillRect(M+x*PITCH,M+y*PITCH,CELL,CELL);
  }
  const pulse=0.35+0.15*Math.sin(now/200);
  ctx.fillStyle='rgba(120,255,160,'+pulse+')';
  for(const[x,y]of legal){const[vx,vy]=vc(x,y);ctx.fillRect(M+vx*PITCH,M+vy*PITCH,CELL,CELL);}
  for(const w of S.walls){
    const born=wallBorn.get(wkey(w));
    let k=1;
    if(born!==undefined){const t=Math.min(1,(now-born)/250);k=1-Math.pow(1-t,3);}
    drawWall(vw(w),'#e8b04a',k);
  }
  if(hover&&hover.t==='w'&&myTurn&&S.p[me].w>0){
    const c=vw(hover);
    drawWall(hover,wallLegal(S,{x:c.x,y:c.y,o:c.o})?'rgba(255,255,255,.6)':'rgba(255,60,60,.6)',1);
  }
  if(hintAct&&myTurn){
    if(hintAct.t==='m'){
      const[vx,vy]=vc(hintAct.x,hintAct.y);
      ctx.save();ctx.strokeStyle='#ffd54a';ctx.lineWidth=4;
      ctx.strokeRect(M+vx*PITCH+2,M+vy*PITCH+2,CELL-4,CELL-4);ctx.restore();
    }else drawWall(vw(hintAct),'rgba(255,213,74,.9)',1);
  }
  S.p.forEach((p,i)=>{
    const[px,py]=pawnPx[i];
    ctx.fillStyle='rgba(0,0,0,.35)';
    ctx.beginPath();ctx.ellipse(px,py+14,16,6,0,0,7);ctx.fill();
    ctx.fillStyle=i===me?'#4aa3ff':'#ff6b6b';
    ctx.beginPath();ctx.arc(px,py,18,0,7);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=2;ctx.stroke();
  });
  if(winFx){
    const age=now-winFx.t;
    if(age<1500){
      const[px,py]=pawnPx[winFx.who];
      ctx.save();
      ctx.globalAlpha=1-age/1500;
      ctx.strokeStyle=winFx.who===me?'#4aa3ff':'#ff6b6b';
      ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(px,py,18+age/1500*70,0,7);ctx.stroke();
      ctx.restore();
    }
  }
  const w=winner(S);
  statusEl.textContent=w===me?'You win! 你贏了'
    :w!==-1?(mode==='net'?'Opponent wins 對手贏了':'AI wins 電腦贏了')
    :S.turn===me?'Your turn 你的回合'
    :(mode==='net'?"Opponent's turn 等待對手":'AI thinking...');
  infoEl.textContent='Walls left: You '+S.p[me].w+' | '+(mode==='net'?'Opponent ':'AI ')+S.p[1-me].w+'  ·  Shortest path: You '+dist(S,me)+' | '+dist(S,1-me);
}

/* ---------- Game flow ---------- */
function doAction(a){
  S=apply(S,a);
  hintAct=null;hintId++;pendingHint=null;
  if(a.t==='w')noteWall(a);
  sfx(a.t==='w'?'wall':'move');
  over=winner(S)!==-1;
  kick();
  if(over)finishCheck();
}
function resetGame(){
  S=newState();over=false;busy=false;hover=null;hintAct=null;
  aiId++;hintId++;pendingAi=null;pendingHint=null;
  coachEl.textContent='';
  pawnPx=S.p.map(p=>cc(p.x,p.y));
  wallBorn.clear();winFx=null;
  kick();updateWinProb();
}
function aiTurn(){
  if(over||mode!=='ai')return;
  busy=true;kick();
  const id=++aiId,lv=+levelSel.value;
  const commit=a=>{
    if(id!==aiId)return;
    busy=false;
    if(a)doAction(a);
    updateWinProb();
  };
  if(lv===3&&aiWorker){
    pendingAi=commit;
    aiWorker.postMessage({type:'ai',id,s:S,ms:800});
  }else{
    setTimeout(()=>{
      if(id!==aiId)return;
      commit(lv===3?aiExpert(S,500):aiChoose(S,lv));
    },250);
  }
}

cv.addEventListener('mousemove',e=>{const[x,y]=pos(e);hover=locate(x,y);if(!raf)draw();});
cv.addEventListener('mouseleave',()=>{hover=null;if(!raf)draw();});
cv.addEventListener('click',e=>{
  audio();
  if(over||busy||S.turn!==me)return;
  const[x,y]=pos(e),v=locate(x,y);
  let a;
  if(v.t==='m'){
    const[cx,cy]=vc(v.x,v.y);
    a={t:'m',x:cx,y:cy};
    if(!legalMoves(S,me).some(m=>m[0]===cx&&m[1]===cy)){sfx('bad');return;}
  }else{
    const w=vw(v);
    a={t:'w',x:w.x,y:w.y,o:w.o};
    if(S.p[me].w<=0||!wallLegal(S,a)){sfx('bad');hover=v;draw();return;}
  }
  if(mode==='ai')coachEl.textContent=review(a);
  doAction(a);
  if(mode==='net')sendNet(a);
  else if(over)updateWinProb();
  else aiTurn();
});
$('restart').onclick=()=>{
  resetGame();
  if(mode==='net')sendRaw({t:'restart'});
};

/* ---------- Online play: WebRTC peer-to-peer, manual code exchange (no server) ---------- */
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
let pc=null,dc=null,role=null;
const netStatus=$('netstatus'),localCode=$('localcode'),remoteCode=$('remotecode');
const setNet=t=>{netStatus.textContent=t;};
const enc=d=>btoa(JSON.stringify({type:d.type,sdp:d.sdp}));
const dec=t=>JSON.parse(atob(t.trim()));
function waitIce(conn){
  return new Promise(res=>{
    if(conn.iceGatheringState==='complete')return res();
    const done=()=>{
      if(conn.iceGatheringState==='complete'){conn.removeEventListener('icegatheringstatechange',done);res();}
    };
    conn.addEventListener('icegatheringstatechange',done);
    setTimeout(res,5000);
  });
}
function closeNet(){
  try{if(dc)dc.close();}catch(e){}
  try{if(pc)pc.close();}catch(e){}
  dc=null;pc=null;
}
function sendRaw(m){if(dc&&dc.readyState==='open')dc.send(JSON.stringify(m));}
function sendNet(a){sendRaw({t:a.t,x:a.x,y:a.y,o:a.o});}
function bindChannel(ch){
  dc=ch;
  ch.onopen=()=>startNet();
  ch.onclose=()=>{if(mode==='net')setNet('Opponent disconnected 對手已離線. Press "Back to AI" to play the computer.');};
  ch.onmessage=ev=>{try{onNetMsg(JSON.parse(ev.data));}catch(e){}};
}
function startNet(){
  mode='net';me=role==='host'?0:1;
  levelSel.disabled=true;hintBtn.disabled=true;applyWp();
  resetGame();
  coachEl.textContent='Hints are off in online games 網路對戰不提供提示';
  setNet('Connected 已連線! Host (blue, moves first) / Guest (board rotated so you are always at the bottom).');
}
function leaveNet(){
  closeNet();
  mode='ai';me=0;role=null;
  levelSel.disabled=false;hintBtn.disabled=false;applyWp();
  localCode.value='';remoteCode.value='';
  setNet('');
  resetGame();
}
function onNetMsg(m){
  if(m.t==='restart'){resetGame();return;}
  if(mode!=='net'||over||S.turn===me)return;
  const i=S.turn;
  let a=null;
  if(m.t==='m'&&Number.isInteger(m.x)&&Number.isInteger(m.y)&&legalMoves(S,i).some(v=>v[0]===m.x&&v[1]===m.y)){
    a={t:'m',x:m.x,y:m.y};
  }else if(m.t==='w'&&Number.isInteger(m.x)&&Number.isInteger(m.y)&&(m.o==='h'||m.o==='v')&&S.p[i].w>0){
    const w={x:m.x,y:m.y,o:m.o};
    if(wallLegal(S,w))a={t:'w',...w};
  }
  if(a)doAction(a);
}
async function hostGame(){
  try{
    closeNet();role='host';
    pc=new RTCPeerConnection(ICE);
    bindChannel(pc.createDataChannel('game'));
    await pc.setLocalDescription(await pc.createOffer());
    await waitIce(pc);
    localCode.value=enc(pc.localDescription);
    setNet('1) Send the code above to your friend. 3) When they send a reply code, paste it in the lower box and press Connect.');
  }catch(e){setNet('Error: '+e.message);}
}
async function joinGame(){
  try{
    const offer=dec(remoteCode.value);
    closeNet();role='guest';
    pc=new RTCPeerConnection(ICE);
    pc.ondatachannel=e=>bindChannel(e.channel);
    await pc.setRemoteDescription(offer);
    await pc.setLocalDescription(await pc.createAnswer());
    await waitIce(pc);
    localCode.value=enc(pc.localDescription);
    setNet('2) Send the reply code above back to the host. The game starts automatically once the host presses Connect.');
  }catch(e){setNet('Error: '+e.message);}
}
async function connectHost(){
  try{
    if(!pc||role!=='host'){setNet('Press Host first.');return;}
    await pc.setRemoteDescription(dec(remoteCode.value));
    setNet('Connecting... 連線中');
  }catch(e){setNet('Error: '+e.message);}
}
$('hostbtn').onclick=hostGame;
$('joinbtn').onclick=joinGame;
$('connectbtn').onclick=connectHost;
$('leavebtn').onclick=leaveNet;

/* ---------- Custom background (image or video, stays on this device) ---------- */
const bgInput=$('bgfile'),bgVideo=$('bgvideo');
let bgUrl=null;
function clearBg(){
  if(bgUrl){URL.revokeObjectURL(bgUrl);bgUrl=null;}
  document.body.style.backgroundImage='';
  try{bgVideo.pause();}catch(e){}
  bgVideo.removeAttribute('src');
  bgVideo.style.display='none';
  document.body.classList.remove('hasbg');
}
bgInput.onchange=()=>{
  const f=bgInput.files&&bgInput.files[0];
  if(!f)return;
  if(f.size>200*1024*1024){alert('File too large (max 200 MB) 檔案太大');bgInput.value='';return;}
  const isImg=f.type.startsWith('image/'),isVid=f.type.startsWith('video/');
  if(!isImg&&!isVid){alert('Please choose an image or a video 請選擇圖片或影片');bgInput.value='';return;}
  clearBg();
  bgUrl=URL.createObjectURL(f);
  if(isImg)document.body.style.backgroundImage='url("'+bgUrl+'")';
  else{bgVideo.src=bgUrl;bgVideo.style.display='block';const p=bgVideo.play();if(p&&p.catch)p.catch(()=>{});}
  document.body.classList.add('hasbg');
};
$('bgreset').onclick=()=>{clearBg();bgInput.value='';};

draw();
updateWinProb();
