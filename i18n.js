
(function(){
'use strict';
var S=[ // [key, English (html), Traditional Chinese (html)]
['nav_hex','Hex multiplayer &rarr;','六角形多人版 &rarr;'],
['nav_sq','&larr; Square game','&larr; 正方形版'],
['nav_poly','n-gon 3-6 players &rarr;','多邊形 3–6 人 &rarr;'],
['nav_hex2','Hex 2-4 players','六角形 2–4 人'],
['t_hex','Hex Barricade','六角形 Barricade'],
['t_poly','Polygon Barricade','多邊形 Barricade'],
['ai','AI','AI'],['easy','Easy','簡單'],['medium','Medium','中等'],['hard','Hard','困難'],['expert','Expert','專家'],
['restart','Restart','重新開始'],['hint','Hint','提示'],['winbar','Win bar','勝率條'],
['bg','Background','背景'],['bgreset','Reset BG','重設背景'],['music','Music','音樂'],['vol','Music volume','音樂音量'],
['g_sum','Strategy guide','策略指南'],
['g1','Every turn compare shortest paths. If yours is shorter, just walk; if longer, think about a wall.','每回合比較雙方的最短路徑。你的較短就直接走；較長才考慮放牆。'],
['g2','A wall is worth it only if it adds 2 or more steps to the opponent.','一道牆至少要讓對手多走 2 步才划算。'],
['g3','Keep 2-3 walls for the end game when the opponent is close to the goal.','留 2–3 道牆給終盤，對手接近終點時使用。'],
['g4','Two walls end to end leave a gap; a vertical wall through it builds a long corridor.','兩道牆首尾相接會留下縫隙；穿過縫隙的直牆可以做出長走廊。'],
['g5','Jumping over the opponent saves one step; do not leave empty space behind you.','跳過對手可省 1 步；別在自己身後留下空位讓對手跳。'],
['g6','Use the Hint button (Expert-level search) and read the review after each move.','善用提示按鈕（專家級搜尋），並查看每步之後的評語。'],
['n_sum','Online 2-player (peer-to-peer, no server)','網路雙人對戰（點對點，不經伺服器）'],
['n1','Host: press <b>Host</b>, copy the code and send it to your friend.','主持人：按<b>主持</b>，複製代碼傳給朋友。'],
['n2','Friend: paste that code in the lower box, press <b>Join</b>, copy the reply code back to the host.','朋友：把代碼貼進下方輸入框，按<b>加入</b>，再把回覆代碼傳回給主持人。'],
['n3','Host: paste the reply in the lower box and press <b>Connect</b>.','主持人：把回覆貼進下方輸入框，按<b>連線</b>。'],
['ph_local','Your code appears here (click to select all)','你的代碼會顯示在這裡（點擊可全選）'],
['ph_remote',"Paste the other player's code here",'在此貼上對方的代碼'],
['b_host','Host','主持'],['b_join','Join','加入'],['b_connect','Connect','連線'],['b_back','Back to AI','返回 AI'],
['hint_p','Click a highlighted cell to move. Hover over the gap between cells to preview a wall, then click to place it. Reach the opposite row first. You are blue (bottom) and move upward. The bar shows your estimated win chance (Monte Carlo playouts, not an exact value). Background and music files stay on your device and are not uploaded.','點擊亮起的格子移動。把滑鼠移到格子之間的縫隙可預覽牆，再點擊放置。先到達對面那一排者勝。你是藍色（下方），向上走。勝率條顯示你的估計勝率（蒙地卡羅模擬，並非精確值）。背景和音樂檔案只留在你的裝置上，不會上傳。'],
['players','Players','人數'],['mode','Mode','模式'],['m_ai','You vs AI','你對電腦'],['m_hot','Hot-seat','輪流（同一裝置）'],['newgame','New game','新遊戲'],
['r_sum','Rules','規則'],
['h1','Hexagonal board, 61 cells. Each player starts in the middle of one side and must reach the opposite side (tinted in their colour).','六角形棋盤，共 61 格。每位玩家從一邊的中間出發，必須到達對邊（以該玩家的顏色標示）。'],
['h2','Each turn: move to an adjacent cell, or place a wall. A wall blocks two cell edges meeting at one corner.','每回合：移到相鄰格子，或放一道牆。一道牆會擋住交於同一頂點的兩條格邊。'],
['h3','Jump over an adjacent pawn in a straight line; if blocked, step to a side cell next to it.','可沿直線跳過相鄰的棋子；若被擋住，則可斜跳到它旁邊的格子。'],
['h4','A wall may never cut anyone off completely.','牆不能把任何人完全封死。'],
['h5','Walls: 10 each (2 players), 7 (3 players), 5 (4 players). Hover between cells to preview a wall (white = legal, red = illegal).','牆數：2 人每人 10 道，3 人每人 7 道，4 人每人 5 道。滑鼠移到格子之間可預覽牆（白色＝合法，紅色＝不合法）。'],
['h6','Multi-player AI is a simple 1-ply heuristic (no Monte Carlo), so it is fast but not strong.','多人 AI 只看一步（不用蒙地卡羅），速度快但不算強。'],
['ngon','n-gon / players','n 邊形／人數'],['o3','3 (triangle)','3（三角形）'],['o4','4 (rhombus)','4（菱形）'],['o5','5 (pentagon)','5（五邊形）'],['o6','6 (hexagon)','6（六邊形）'],['bots','Bots','電腦'],
['p1','An n-gon board with n players, one per side. Choose how many of them are bots (0 to n-1); the rest are humans who take turns on this device. Humans are P1, P2, ... and bots (marked with a gear) come after.','n 邊形棋盤，n 位玩家，每邊一位。可選擇其中幾位是電腦（0 到 n−1 位），其餘為真人，在同一部裝置上輪流下。真人是 P1、P2……，電腦（以齒輪標示）排在後面。'],
['p2','Boards are cut from a hex-cell lattice: triangle (45 cells), rhombus (49), pentagon (71), hexagon (61).','棋盤由六角格網切出：三角形 45 格、菱形 49 格、五邊形 71 格、六邊形 61 格。'],
['p3','Start in the middle of your side. Even n: reach the opposite side. Odd n (3, 5): reach the far corner zone (tinted in your colour).','從自己那一邊的中間出發。n 為偶數：到達對邊。n 為奇數（3、5）：到達對面頂點區域（以你的顏色標示）。'],
['p4','When a player reaches the goal they finish with the next rank and leave the board; the others keep playing.','玩家到達目標後取得下一個名次並離開棋盤，其他人繼續。'],
['p5','With at least one bot, the game continues until every human has finished (only bots remain), even if just one human is left. With no bots (all humans), the game ends when only one player is left, who comes last.','只要有至少一個電腦，即使只剩一位真人，遊戲也會繼續，直到所有真人都完成（只剩電腦）才結束。沒有電腦（全是真人）時，只剩一位玩家就結束，該玩家為最後一名。'],
['p6','Each turn: step to an adjacent cell or place a wall (blocks two cell edges meeting at one corner). Walls may never cut anyone off completely.','每回合：走到相鄰格子，或放一道牆（擋住交於同一頂點的兩條格邊）。牆不能把任何人完全封死。'],
['p8','Walls each: 7 (triangle), 5 (rhombus), 4 (pentagon), 3 (hexagon).','每人牆數：三角形 7、菱形 5、五邊形 4、六邊形 3。'],
['p9','The pentagon is irregular on this lattice, so its goal zones are sized to make start distances nearly equal. Bots use a simple 1-ply heuristic.','五邊形在這種格網上並不規則，因此調整了目標區的大小，讓各人的起點距離接近相等。電腦只看一步。']
];
var DICT={};S.forEach(function(r){DICT[r[0]]={en:r[1],hant:r[2]};});

var COL={Blue:'藍色',Red:'紅色',Green:'綠色',Yellow:'黃色',Purple:'紫色',Pink:'粉紅色'};
var C='(?:Blue 藍|Red 紅|Green 綠|Yellow 黃|Purple 紫|Pink 粉)';
function col(s,L){var w=s.split(' ')[0];return L==='en'?w:COL[w];}
function tagS(m,i,L){ // m[i]=num, m[i+1]=colour pair, m[i+2]=human|bot
  var k=m[i+2];
  return L==='en'?'P'+m[i]+' ('+col(m[i+1],L)+', '+k+')':'P'+m[i]+'（'+col(m[i+1],L)+'，'+(k==='human'?'真人':'電腦')+'）';
}
var TAG='P(\\d+) \\(('+C+'), (human|bot)\\)';
var RULES=[];
function R(re,en,zh){RULES.push({re:new RegExp(re,'g'),en:en,zh:zh});}
function F(re,en,zh){RULES.push({re:new RegExp(re,'g'),fn:true,en:en,zh:zh});}
// status / info (square)
R('You win! 你贏了','You win!','你贏了！');
R('Opponent wins 對手贏了','Opponent wins','對手贏了');
R('AI wins 電腦贏了','AI wins','電腦贏了');
R('Your turn 你的回合','Your turn','你的回合');
R("Opponent's turn 等待對手","Opponent's turn",'等待對手');
R('AI thinking\\.\\.\\.','AI thinking...','電腦思考中…');
F('Walls left: You (\\d+) \\| (Opponent |AI )(\\d+)  ·  Shortest path: You (\\d+) \\| (\\d+)',
  function(m){return 'Walls left: You '+m[1]+' | '+m[2]+m[3]+'  ·  Shortest path: You '+m[4]+' | '+m[5];},
  function(m){var o=m[2]==='AI '?'電腦':'對手';return '剩餘牆數：你 '+m[1]+' | '+o+' '+m[3]+'  ·  最短路徑：你 '+m[4]+' | '+o+' '+m[5];});
R('Game over: (\\d+)%','Game over: $1%','遊戲結束：$1%');
R('Estimated win chance \\(you\\): (\\d+)% ± (\\d+) \\(95%, (\\d+) Monte Carlo playouts\\)','Estimated win chance (you): $1% ± $2 (95%, $3 Monte Carlo playouts)','你的估計勝率：$1% ± $2（95%，$3 次蒙地卡羅模擬）');
R('Calculating\\.\\.\\.','Calculating...','計算中…');
// coach
R('Thinking\\.\\.\\. 思考中','Thinking...','思考中…');
R('No suggestion available\\.','No suggestion available.','沒有可用的建議。');
R('Suggested 建議: ','Suggested: ','建議：');
R('move to column (\\d+), row (\\d+)\\.','move to column $1, row $2.','移到第 $1 欄、第 $2 列。');
R('place a horizontal wall\\.','place a horizontal wall.','放一道橫牆。');
R('place a vertical wall\\.','place a vertical wall.','放一道直牆。');
R(' Your path 你的路徑 (\\d+) → (\\d+), opponent 對手 (\\d+) → (\\d+)\\.',' Your path $1 → $2, opponent $3 → $4.','你的最短路徑 $1 → $2，對手 $3 → $4。');
R(' \\(a jump 跳躍!\\)',' (a jump!)','（跳躍！）');
R('Last move 上一步: your path (\\d+) → (\\d+), opponent (\\d+) → (\\d+)\\. ','Last move: your path $1 → $2, opponent $3 → $4. ','上一步：你的路徑 $1 → $2，對手 $3 → $4。');
R('Nice jump! 跳躍省了一步。','Nice jump!','跳得好！省了一步。');
R('This step did not shorten your path \\(detour\\) 這步沒有縮短路徑。','This step did not shorten your path (detour).','這一步沒有縮短你的路徑（繞路）。');
R('Strong wall! 好牆,對手多走 (\\d+) 步。','Strong wall! The opponent must walk $1 more steps.','好牆！對手要多走 $1 步。');
R('Weak wall: only \\+(\\d+) step\\. Save walls for later 這道牆效果小,留到後面用。','Weak wall: only +$1 step. Save walls for later.','這道牆效果不大，只多 $1 步。把牆留到後面用。');
// online
R('Opponent disconnected 對手已離線\\. Press "Back to AI" to play the computer\\.','Opponent disconnected. Press "Back to AI" to play the computer.','對手已離線。按「返回 AI」可改和電腦對戰。');
R('Hints are off in online games 網路對戰不提供提示','Hints are off in online games.','網路對戰不提供提示。');
R('Connected 已連線! Host \\(blue, moves first\\) / Guest \\(board rotated so you are always at the bottom\\)\\.','Connected! Host (blue, moves first) / Guest (board rotated so you are always at the bottom).','已連線！主持人（藍色，先走）／訪客（棋盤已旋轉，讓你永遠在下方）。');
R('1\\) Send the code above to your friend\\. 3\\) When they send a reply code, paste it in the lower box and press Connect\\.','1) Send the code above to your friend. 3) When they send a reply code, paste it in the lower box and press Connect.','1) 把上方代碼傳給朋友。3) 收到對方的回覆代碼後，貼進下方輸入框並按「連線」。');
R('2\\) Send the reply code above back to the host\\. The game starts automatically once the host presses Connect\\.','2) Send the reply code above back to the host. The game starts automatically once the host presses Connect.','2) 把上方的回覆代碼傳回給主持人。主持人按「連線」後遊戲會自動開始。');
R('Press Host first\\.','Press Host first.','請先按「主持」。');
R('Connecting\\.\\.\\. 連線中','Connecting...','連線中…');
R('^Error: ','Error: ','錯誤：');
R('^SFX: ON$','SFX: ON','音效：開');R('^SFX: OFF$','SFX: OFF','音效：關');
R('^Music: ON$','Music: ON','音樂：開');R('^Music: OFF$','Music: OFF','音樂：關');
R('Please choose an audio file 請選擇音樂檔','Please choose an audio file.','請選擇音訊檔案。');
R('Please choose an image or a video 請選擇圖片或影片','Please choose an image or a video.','請選擇圖片或影片。');
R('File too large \\(max (\\d+) MB\\) 檔案太大','File too large (max $1 MB).','檔案太大（上限 $1 MB）。');
// hex
F('Player (\\d+) \\(('+C+')\\) wins! 勝利',function(m,L){return 'Player '+m[1]+' ('+col(m[2],'en')+') wins!';},function(m){return m[1]+' 號玩家（'+col(m[2],'zh')+'）獲勝！';});
F('Player (\\d+) \\(('+C+')\\) - your turn 輪到你',function(m){return 'Player '+m[1]+' ('+col(m[2],'en')+') - your turn';},function(m){return m[1]+' 號玩家（'+col(m[2],'zh')+'）— 輪到你';});
F('Player (\\d+) \\(('+C+')\\) - AI thinking\\.\\.\\.',function(m){return 'Player '+m[1]+' ('+col(m[2],'en')+') - AI thinking...';},function(m){return m[1]+' 號玩家（'+col(m[2],'zh')+'）— 電腦思考中…';});
R('P(\\d+)(⚙?): walls (\\d+), path (\\d+)','P$1$2: walls $3, path $4','P$1$2：牆 $3，路徑 $4');
R('P(\\d+)(⚙?): finished #(\\d+)','P$1$2: finished #$3','P$1$2：第 $3 名');
R('Hot-seat: everyone plays on this device 同一部裝置輪流','Hot-seat: everyone plays on this device.','輪流模式：所有人在同一部裝置上輪流下。');
R('You are Player 1 \\(blue\\)\\. Others are AI 你是 1 號\\(藍\\)','You are Player 1 (blue). The others are AI.','你是 1 號玩家（藍色），其他是電腦。');
R('Player (\\d+) has no legal move and is skipped 無法行動,跳過','Player $1 has no legal move and is skipped.','$1 號玩家無法行動，已跳過。');
// poly
F(TAG+' - your turn 輪到你',function(m){return tagS(m,1,'en')+' - your turn';},function(m){return tagS(m,1,'zh')+'：輪到你';});
F(TAG+' - thinking\\.\\.\\.',function(m){return tagS(m,1,'en')+' - thinking...';},function(m){return tagS(m,1,'zh')+'：思考中…';});
R('Game over 遊戲結束 — ','Game over — ','遊戲結束 — ');
F('#(\\d+) '+TAG,function(m){return '#'+m[1]+' '+tagS(m,2,'en');},function(m){return '第 '+m[1]+' 名 '+tagS(m,2,'zh');});
R(' \\(not finished, (\\d+) steps left\\)',' (not finished, $1 steps left)','（未完成，還差 $1 步）');
F(TAG+' finished #(\\d+)!',function(m){return tagS(m,1,'en')+' finished #'+m[4]+'!';},function(m){return tagS(m,1,'zh')+'完成，第 '+m[4]+' 名！';});
F(TAG+' has no legal move and is skipped 無法行動,跳過',function(m){return tagS(m,1,'en')+' has no legal move and is skipped.';},function(m){return tagS(m,1,'zh')+'無法行動，已跳過。';});
R('Triangle 三角形','Triangle','三角形');
R('Rhombus 菱形 \\(4-gon\\)','Rhombus (4-gon)','菱形（4 邊形）');
R('Pentagon 五邊形','Pentagon','五邊形');
R('Hexagon 六邊形','Hexagon','六邊形');
R(' — (\\d+) players: P1-P(\\d+) humans \\(take turns on this device\\)',' — $1 players: P1-P$2 humans (take turns on this device)','：$1 位玩家，P1–P$2 為真人（在同一部裝置上輪流）');
R(' — (\\d+) players: P1-P1 human',' — $1 players: P1 is human','：$1 位玩家，P1 為真人');
F(', P(\\d+)-P(\\d+) bots\\. The game continues until every human has finished\\.',
  function(m){return (m[1]===m[2]?', P'+m[1]+' is a bot':', P'+m[1]+'-P'+m[2]+' are bots')+'. The game continues until every human has finished.';},
  function(m){return '，'+(m[1]===m[2]?'P'+m[1]:'P'+m[1]+'–P'+m[2])+' 為電腦。遊戲會持續到所有真人都完成為止。';});
R('\\. No bots: the game ends when one player is left\\.','. No bots: the game ends when one player is left.','。沒有電腦：只剩一位玩家時遊戲結束。');
R(' A finished player leaves the board\\.',' A finished player leaves the board.','完成的玩家會離開棋盤。');
F('(\\d+) bots? / (\\d+) humans?',function(m){return m[1]+(m[1]==='1'?' bot':' bots')+' / '+m[2]+(m[2]==='1'?' human':' humans');},function(m){return m[1]+' 個電腦 / '+m[2]+' 位真人';});

// Traditional -> Simplified (only characters used above)
var H2S={"個":"个","傳":"传","兩":"两","別":"别","則":"则","動":"动","勝":"胜","區":"区","單":"单","圖":"图","專":"专","尋":"寻","對":"对","幾":"几","強":"强","後":"后","徑":"径","慮":"虑","戰":"战","戲":"戏","擇":"择","擊":"击","擋":"挡","擬":"拟","數":"数","於":"于","時":"时","會":"会","條":"条","樂":"乐","標":"标","橫":"横","檔":"档","欄":"栏","沒":"没","為":"为","無":"无","牆":"墙","獲":"获","發":"发","盤":"盘","確":"确","碼":"码","種":"种","簡":"简","紅":"红","級":"级","終":"终","結":"结","給":"给","經":"经","綠":"绿","網":"网","線":"线","縫":"缝","縮":"缩","繞":"绕","繼":"继","續":"续","羅":"罗","腦":"脑","藍":"蓝","號":"号","裝":"装","裡":"里","製":"制","複":"复","規":"规","覽":"览","計":"计","訪":"访","設":"设","評":"评","該":"该","語":"语","誤":"误","調":"调","請":"请","議":"议","讓":"让","貼":"贴","贏":"赢","躍":"跃","較":"较","輪":"轮","輸":"输","轉":"转","這":"这","連":"连","進":"进","遊":"游","過":"过","達":"达","遠":"远","選":"选","還":"还","邊":"边","鄰":"邻","鈕":"钮","錯":"错","長":"长","開":"开","間":"间","關":"关","雙":"双","離":"离","難":"难","電":"电","頂":"顶","須":"须","預":"预","顏":"颜","顯":"显","餘":"余","體":"体","黃":"黄","點":"点","齒":"齿","訊":"讯","團":"团","麼":"么","戶":"户","並":"并","從":"从"};
function toHans(s){var o='';for(var i=0;i<s.length;i++){var c=s.charAt(i);o+=H2S.hasOwnProperty(c)?H2S[c]:c;}return o;}

var LANGS=[['zh-Hant','繁體中文'],['zh-Hans','简体中文'],['en','English']];
var lang='en';
(function(){
  var v=null;try{v=localStorage.getItem('lang');}catch(e){}
  if(!v){var n=((navigator.languages&&navigator.languages[0])||navigator.language||'en').toLowerCase();
    v=/^zh/.test(n)?(/hans|cn|sg/.test(n)?'zh-Hans':'zh-Hant'):'en';}
  lang=v;
})();
function pick(x,L,m){var r=typeof x==='function'?x(m,L):null;return r;}
function T(s,L){
  L=L||lang;
  for(var i=0;i<RULES.length;i++){
    var r=RULES[i];r.re.lastIndex=0;
    if(!r.re.test(s))continue;
    r.re.lastIndex=0;
    if(r.fn){
      s=s.replace(r.re,function(){var m=Array.prototype.slice.call(arguments);return L==='en'?r.en(m,L):(L==='zh-Hans'?toHans(r.zh(m,L)):r.zh(m,L));});
    }else{
      var t=L==='en'?r.en:(L==='zh-Hans'?toHans(r.zh):r.zh);
      s=s.replace(r.re,t);
    }
  }
  return s;
}
function ST(key,L){var d=DICT[key];if(!d)return null;return L==='en'?d.en:(L==='zh-Hans'?toHans(d.hant):d.hant);}
var nodes=new Set(),srcOf=new WeakMap(),lastOut=new WeakMap();
function fixNode(n){
  if(lastOut.get(n)===n.data)return;
  var src=n.data,out=T(src,lang);
  srcOf.set(n,src);nodes.add(n);if(nodes.size>400)nodes.forEach(function(x){if(!x.isConnected)nodes.delete(x);});
  if(out!==src){lastOut.set(n,out);n.data=out;}else lastOut.set(n,src);
}
function walk(root){
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n;
  while((n=w.nextNode())){
    var p=n.parentNode;if(!p||p.nodeName==='SCRIPT'||p.nodeName==='STYLE')continue;
    if(p.closest&&p.closest('[data-i18n]'))continue;
    if(n.data.trim())fixNode(n);
  }
}
function applyStatic(){
  document.documentElement.lang=lang;
  var els=document.querySelectorAll('[data-i18n]');
  for(var i=0;i<els.length;i++){var v=ST(els[i].getAttribute('data-i18n'),lang);if(v!==null)els[i].innerHTML=v;}
  var a=document.querySelectorAll('[data-i18n-ph]');
  for(i=0;i<a.length;i++){v=ST(a[i].getAttribute('data-i18n-ph'),lang);if(v!==null)a[i].setAttribute('placeholder',v);}
  a=document.querySelectorAll('[data-i18n-title]');
  for(i=0;i<a.length;i++){v=ST(a[i].getAttribute('data-i18n-title'),lang);if(v!==null)a[i].setAttribute('title',v);}
}
function retranslate(){
  nodes.forEach(function(n){
    if(!n.isConnected){nodes.delete(n);return;}
    var src=srcOf.get(n),out=T(src,lang);
    if(n.data!==out){lastOut.set(n,out);n.data=out;}
  });
}
function setLang(L){
  lang=L;try{localStorage.setItem('lang',L);}catch(e){}
  applyStatic();retranslate();
  var sel=document.getElementById('langsel');if(sel)sel.value=L;
}
function init(){
  var sel=document.createElement('select');sel.id='langsel';sel.setAttribute('aria-label','Language');
  sel.style.cssText='position:fixed;top:8px;right:8px;z-index:10;padding:4px 8px';
  LANGS.forEach(function(l){var o=document.createElement('option');o.value=l[0];o.textContent=l[1];sel.appendChild(o);});
  sel.value=lang;sel.onchange=function(){setLang(sel.value);};
  document.body.appendChild(sel);
  applyStatic();walk(document.body);
  new MutationObserver(function(ms){
    ms.forEach(function(m){
      if(m.type==='characterData'){var p=m.target.parentNode;if(p&&!(p.closest&&p.closest('[data-i18n]'))&&m.target.data.trim())fixNode(m.target);}
      else m.addedNodes.forEach(function(n){
        if(n.nodeType===3){var p=n.parentNode;if(p&&p.nodeName!=='SCRIPT'&&!(p.closest&&p.closest('[data-i18n]'))&&n.data.trim())fixNode(n);}
        else if(n.nodeType===1&&n.id!=='langsel')walk(n);
      });
    });
  }).observe(document.body,{childList:true,characterData:true,subtree:true});
  var oa=window.alert;window.alert=function(msg){oa.call(window,T(String(msg),lang));};
}
window.I18N={T:T,setLang:setLang,get lang(){return lang;}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
