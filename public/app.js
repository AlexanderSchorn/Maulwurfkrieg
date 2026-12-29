'use strict';
const $=selector=>document.querySelector(selector);
const canvas=$('#garden'),ctx=canvas.getContext('2d');
const colors=['#e9bc72','#9bc4c9','#ccadd0','#bfc979','#e6a592','#97bba2','#b9b3dc','#d6c295'];
const weaponArt={"sound": "<path d=\"M15 20h3v10h-3z\" fill=\"#819184\"/><rect x=\"11\" y=\"7\" width=\"12\" height=\"16\" rx=\"3\" fill=\"#dfb65b\"/><path d=\"M11 8h12M11 20h12M6 11q-5 5 0 10M27 11q5 5 0 10\" fill=\"none\"/>", "hair": "<path d=\"M8 5q10 9 2 22M13 4q-5 16 1 24M17 4q8 11 2 24M22 5q-5 10 2 21M7 10q5 2 2 14M26 9q-7 11-2 17\" fill=\"none\" stroke=\"#80613f\" stroke-width=\"2.5\"/><ellipse cx=\"16\" cy=\"19\" rx=\"9\" ry=\"3\" fill=\"#e6d3a1\"/>", "wall": "<rect x=\"5\" y=\"6\" width=\"23\" height=\"22\" rx=\"2\" fill=\"#839386\"/><path d=\"M9 8v17M14 8v17M19 8v17M24 8v17M7 12h19M7 18h19M7 24h19\" stroke=\"#e9e5c7\" fill=\"none\"/>", "gnome": "<rect x=\"4\" y=\"20\" width=\"24\" height=\"8\" rx=\"2\" fill=\"#947149\"/><rect x=\"8\" y=\"11\" width=\"16\" height=\"13\" rx=\"3\" fill=\"#ba7358\"/><rect x=\"13\" y=\"3\" width=\"6\" height=\"13\" rx=\"2\" fill=\"#93a394\"/><ellipse cx=\"16\" cy=\"4\" rx=\"3\" ry=\"2\" fill=\"#304b3d\"/><path d=\"M9 24h14\" stroke=\"#e4c673\" stroke-width=\"3\"/>", "sprinkler": "<path d=\"M14 23h4v7h-4z\" fill=\"#7b8d7e\"/><rect x=\"8\" y=\"7\" width=\"16\" height=\"18\" rx=\"3\" fill=\"#7398a1\"/><circle cx=\"16\" cy=\"16\" r=\"5\" fill=\"#e4dfc3\"/><circle cx=\"16\" cy=\"16\" r=\"2\" fill=\"#3e5b4c\"/><path d=\"M5 10q-5 5 0 11M27 10q5 5 0 11M23 7l2-5\" fill=\"none\"/>", "net": "<rect x=\"4\" y=\"23\" width=\"24\" height=\"6\" rx=\"2\" fill=\"#425b4b\"/><path d=\"M7 8v17M25 8v17\" stroke=\"#899d8c\" stroke-width=\"4\"/><path d=\"M8 9l5 3-5 3 5 3-5 3M24 9l-5 3 5 3-5 3 5 3\" fill=\"none\" stroke=\"#899d8c\" stroke-width=\"2\"/><ellipse cx=\"16\" cy=\"25\" rx=\"4\" ry=\"3\" fill=\"#dfbe6c\"/>", "foam": "<rect x=\"8\" y=\"9\" width=\"17\" height=\"21\" rx=\"4\" fill=\"#62854d\"/><rect x=\"11\" y=\"3\" width=\"11\" height=\"7\" rx=\"2\" fill=\"#e9e3ca\"/><rect x=\"12\" y=\"2\" width=\"9\" height=\"3\" rx=\"1\" fill=\"#3d5643\"/><rect x=\"11\" y=\"16\" width=\"11\" height=\"10\" rx=\"1\" fill=\"#f2e7c7\"/><path d=\"M14 23q-2-7 5-6 2 6-5 6\" fill=\"#89a361\"/>", "bell": "<rect x=\"4\" y=\"5\" width=\"24\" height=\"24\" rx=\"2\" fill=\"#d5b17b\"/><rect x=\"12\" y=\"16\" width=\"8\" height=\"7\" fill=\"#bd775b\"/><path d=\"M8 9v17h16V9M7 9h18\" fill=\"none\" stroke=\"#81978a\" stroke-width=\"3\"/>", "spade": "<path d=\"M12 3h8v6h-8z\" fill=\"none\" stroke-width=\"3\"/><path d=\"M16 9v13\" stroke=\"#b18c52\" stroke-width=\"4\"/><path d=\"M10 21h12v5l-6 5-6-5z\" fill=\"#8ea18e\"/>", "digger": "<rect x=\"3\" y=\"25\" width=\"18\" height=\"6\" rx=\"3\" fill=\"#405644\"/><rect x=\"5\" y=\"15\" width=\"13\" height=\"11\" fill=\"#e0b75b\"/><rect x=\"6\" y=\"7\" width=\"10\" height=\"10\" rx=\"1\" fill=\"#89a5a3\"/><path d=\"M17 17l7-10 5 15\" fill=\"none\" stroke=\"#d7ac4c\" stroke-width=\"4\"/><path d=\"M24 21h7v7h-5z\" fill=\"#839789\"/>"};
function weaponImage(kind){return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g stroke="#314b3d" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+weaponArt[kind]+'</g></svg>')+'")';}
function weaponIcon(kind){const icon=addText('span','','weapon-icon');icon.style.backgroundImage=weaponImage(kind);icon.setAttribute('aria-hidden','true');return icon;}
function weaponTitle(kind,text){const title=addText('b','');title.append(weaponIcon(kind),addText('span',text));return title;}
document.body.style.setProperty?.('--spade-icon',weaponImage('spade'));document.body.style.setProperty?.('--digger-icon',weaponImage('digger'));
const layerNames={underground:'U · unterirdisch',surface:'O · oberirdisch',tunnel:'Tunnelnetz',special:'★ · Rückkehrer'};
let state=null,me=null,token=window.gardenMaster?null:localStorage.getItem('freyse-token'),kind='sound',mode='build',hover=null,selected=null,busy=false,errorUntil=0;
let recoverKey='';
let toolsKey='',selectionKey='',rosterKey='',helpKey='',assignmentKey='',radialKey='';
let radialTowerId=null,wallStart=null,wallEnd=null,skipClick=0,lastClock=0,lastEventId=0;
let hoverTowerId=null,hoverSince=0,fieldLayoutKey='';
let errorSpot=null;
const eventSeen=new Map();let upgradeCandidate=null,contextKey='';

function moneyText(value){return String(value).replace(/Maulwurfs?dollars?|M\$/g,'Kronkorken');}
window.gardenCurrency=moneyText;
function notice(message,error=false){
  message=moneyText(message);
  $('#notice').textContent=message;$('#notice').title=message;$('#notice').style.color=error?'#a84730':'';
  if(error){errorUntil=Date.now()+6500;$('#action-error-text').textContent=message;$('#action-error').hidden=false;}
  else if(Date.now()>errorUntil)$('#action-error').hidden=true;
}
function rejectAction(message,extra={}){notice(message,true);if(Number.isFinite(extra.x)&&Number.isFinite(extra.y))errorSpot={x:extra.x,y:extra.y,until:performance.now()+1400};gardenAudio.effect?.('denied');return null;}
function placementProblem(action,d){
  if(!state||!me||!['build','repair','collapse'].includes(action))return null;
  if(state.paused)return 'Spiel pausiert. Der Gastgeber setzt die Runde fort.';
  if(!['break','wave'].includes(state.phase))return 'Zuerst muss der Gastgeber die Familienrunde starten.';
  const b=biomeAt(d.x+.5,d.y+.5),owner=state.players.find(p=>p.id===state.assignments[b.id]);
  if(b.id!=='lawn'&&owner?.id!==me.id)return b.name+' ist '+(owner?.name||'einem anderen Familienmitglied')+' zugeteilt. '+(action==='repair'?'Dort kann nur diese Person reparieren.':'Dort kann nur diese Person arbeiten.')+' Der Gemeinschaftsrasen ist für alle frei.';
  if(action==='repair'&&!state.hills.some(h=>Math.floor(h.x)===d.x&&Math.floor(h.y)===d.y))return 'Hier liegt kein Maulwurfshügel. Wähle direkt einen beschädigten Hügel.';
  const length=action==='build'&&d.kind==='wall'?Math.abs((d.ex??d.x)-d.x)+Math.abs((d.ey??d.y)-d.y)+1:1,cost=action==='repair'?15:action==='collapse'?30:(state.catalog[d.kind]?.cost||0)*length;
  if(state.money<cost)return 'Nicht genug Geld: '+cost+' Kronkorken nötig, '+state.money+' Kronkorken in der Kasse. Es fehlen '+(cost-state.money)+' Kronkorken. Zuerst Einsatzmarken investieren.';
  return null;
}
const pendingActions=new Map();
const actionButton={start:'advance',next:'advance',resume:'advance',pause:'save-pause',reset:'reset',invest:'invest',waves:'set-waves',buy_beer:'buy-beer',buy_shovel:'buy-shovel'};
function textIfChanged(node,text){if(node.textContent!==text)node.textContent=text;}
function showPending(){for(const entry of pendingActions.values())if(entry.button){entry.button.disabled=true;entry.button.setAttribute('aria-busy','true');if(entry.label!==null)textIfChanged(entry.button,entry.label);for(const field of entry.fields)field.node.disabled=true;}}
function applyState(next){
  if(next.version!==7)throw Error('Bitte den neuen Server starten.');
  if(state&&next.server_instance===state.server_instance&&Number.isFinite(next.revision)&&next.revision<state.revision)return;
  state=next;me=window.gardenMaster?null:state.players.find(p=>p.id===localStorage.getItem('freyse-id'));
  if(me?.reconnect_required)me=null;
  $('#connection').textContent='● Im Garten verbunden';$('#connection').style.color='#477b43';
  const newest=state.events.at(-1)?.id||0;
  if(state.clock<lastClock||newest<lastEventId){eventSeen.clear();selected=null;radialTowerId=null;selectionKey='';radialKey='';}
  lastClock=state.clock;lastEventId=newest;
  const ids=new Set(state.events.map(e=>e.id));for(const id of eventSeen.keys())if(!ids.has(id))eventSeen.delete(id);
  for(const event of state.events)if(!eventSeen.has(event.id))eventSeen.set(event.id,performance.now());
  renderUI();window.gardenPlayerUI?.update(state,me);gardenAudio.update(state);renderRadial();window.gardenMaster?.update(state);
}
async function act(action,extra={}){
  if(window.gardenMaster)return null;
  const problem=placementProblem(action,extra);if(problem)return rejectAction(problem,extra);
  const key=['start','next','resume'].includes(action)?'advance':action+((action==='build')?':'+extra.x+':'+extra.y:action==='upgrade'?':'+extra.id:'');
  if(pendingActions.has(key))return null;
  const button=actionButton[action]?$('#'+actionButton[action]):null,entry={button,label:key==='advance'?'Wird gestartet …':['invest','waves'].includes(action)?null:'Wird ausgeführt …',originalText:button?.textContent,disabled:button?.disabled,fields:(action==='invest'?['investment']:action==='waves'?['wavecount']:action==='buy_shovel'?['spade-action']:[]).map(id=>({node:$('#'+id),disabled:$('#'+id).disabled}))};
  pendingActions.set(key,entry);showPending();
  try{
    const response=await fetch('/api/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,token,...extra})});
    const data=await response.json();if(!response.ok)throw Error(data.error);
    if(data.state)applyState(data.state);else await poll();
    if(data.save_ok===false)notice('Aktion ausgeführt, aber Speichern fehlgeschlagen. Server bitte noch nicht beenden.',true);return data;
  }catch(error){return rejectAction(error.message,extra);}
  finally{pendingActions.delete(key);if(button){button.disabled=!!entry.disabled;button.setAttribute('aria-busy','false');textIfChanged(button,entry.originalText);}for(const field of entry.fields)field.node.disabled=!!field.disabled;if(state){renderUI();window.gardenPlayerUI?.update(state,me);}showPending();}
}
async function poll(){
  if(busy)return;busy=true;
  try{const response=await fetch('/api/state');if(!response.ok)throw Error('Server nicht erreichbar');applyState(await response.json());}
  catch(error){window.gardenMaster?.offline();$('#connection').textContent='● '+(error.message==='Bitte den neuen Server starten.'?error.message:'Verbindung unterbrochen');$('#connection').style.color='#b84e34';}
  finally{busy=false;}
}
$('#joinform').onsubmit=async event=>{
  event.preventDefault();const joined=await act('join',{name:$('#name').value});
  if(joined){token=joined.token;localStorage.setItem('freyse-token',token);localStorage.setItem('freyse-id',joined.id);await poll();}
};
$('#investform').onsubmit=async event=>{event.preventDefault();await act('invest',{amount:Number($('#investment').value)});await poll();};
$('#wavesform').onsubmit=async event=>{event.preventDefault();await act('waves',{count:Number($('#wavecount').value)});};
$('#factorform').onsubmit=async event=>{event.preventDefault();await act('factor',{factor:Number($('#factor').value)});await poll();};
$('#advance').onclick=()=>act(state.paused?'resume':state.phase==='lobby'?'start':'next');
$('#save-pause').onclick=async()=>{await act('pause');await poll();};
$('#recoverform').onsubmit=async event=>{event.preventDefault();const result=await act('recover',{id:$('#recover-player').value,code:$('#recover-code').value});if(result){token=result.token;localStorage.setItem('freyse-token',token);localStorage.setItem('freyse-id',result.id);$('#recover-code').value='';await poll();}};
$('#reset').onclick=async()=>{if(confirm('Neue Runde für alle starten? Garten, Marken und Kasten werden zurückgesetzt.')){await act('reset');selected=null;radialTowerId=null;await poll();}};
$('#leave').onclick=async()=>{if(await act('leave')){localStorage.removeItem('freyse-token');localStorage.removeItem('freyse-id');token=null;await poll();}};
$('#audio').onclick=async()=>{try{const on=await gardenAudio.toggle();$('#audio').textContent=on?'♫ Ton an · stummschalten':'♫ Ton einschalten';$('#audio').setAttribute('aria-pressed',String(on));}catch(error){notice(error.message,true);}};
$('#buy-beer').onclick=async()=>{await act('buy_beer');await poll();};
async function activateSpade(){
  if(!me)return rejectAction('Bitte zuerst der Familie beitreten.');
  if(state.paused)return rejectAction('Spiel pausiert. Der Gastgeber setzt die Runde fort.');
  if(me.shovel_until<=state.clock){
    if(state.phase!=='wave')return rejectAction('Den Spaten gibt es während einer laufenden Angriffswelle.');
    if(!state.enemies.some(e=>e.layer==='surface'&&e.hp>0))return rejectAction('Kein oberirdischer Maulwurf zu sehen. Der Spaten trifft nur an der Oberfläche.');
    if(state.money<50)return rejectAction('Spaten kostet 50 Kronkorken. Es fehlen '+(50-state.money)+' Kronkorken in der gemeinsamen Kasse.');
    if(!await act('buy_shovel'))return;
  }
  mode='shovel';selected=null;radialTowerId=null;upgradeCandidate=null;renderRadial();renderSelection();window.gardenPlayerUI?.hideArsenal();renderUI();
}
$('#buy-shovel').onclick=activateSpade;$('#spade-action').onclick=activateSpade;
$('#dismiss-error').onclick=()=>{$('#action-error').hidden=true;errorUntil=0;};
$('#focus').onclick=()=>{const enabled=document.body.classList.toggle('focus-mode');$('#focus').textContent=enabled?'Fokus beenden':'Fokusmodus';$('#focus').setAttribute('aria-pressed',String(enabled));};
$('#volume').oninput=event=>gardenAudio.setVolume(Number(event.target.value)/100);
$('#buildtab').onclick=()=>switchTab(false);$('#caretab').onclick=()=>switchTab(true);
function switchTab(care){
  $('#buildtools').hidden=care;$('#caretools').hidden=!care;$('#buildtab').classList.toggle('active',!care);$('#caretab').classList.toggle('active',care);
  mode=care?'repair':'build';selected=null;radialTowerId=null;selectionKey='';updateActive();renderSelection();
}
document.querySelectorAll('.care-tool').forEach(button=>button.onclick=()=>{mode=button.dataset.action;selected=null;radialTowerId=null;renderRadial();selectionKey='';updateActive();renderSelection();});
function updateActive(){
  document.querySelectorAll('.tool').forEach(button=>button.classList.toggle('active',mode==='build'&&button.dataset.kind===kind));
  document.querySelectorAll('.care-tool').forEach(button=>button.classList.toggle('active',mode===button.dataset.action));
}
function point(event){const rect=canvas.getBoundingClientRect(),px=event.clientX-rect.left,py=event.clientY-rect.top;const picked=window.gardenWorld?.ready&&!window.gardenWorld.disabled?window.gardenWorld.pickPoint(px,py):null;return{x:picked?picked.x:Math.floor(px/rect.width*24),y:picked?picked.y:Math.floor(py/rect.height*16),px,py};}
canvas.onmousemove=event=>{
  hover=point(event);
  if(mode==='shovel'){if(window.gardenWorld?.ready&&!window.gardenWorld.disabled)hover.enemyId=window.gardenWorld.pickEnemy(hover.px,hover.py);$('#tooltip').hidden=true;return;}
  if(wallStart){wallEnd=wallEndpoint(wallStart,hover);return;}
  const tower=state?.towers.find(t=>t.x===hover.x&&t.y===hover.y);
  if(tower){if(hoverTowerId!==tower.id){hoverTowerId=tower.id;hoverSince=performance.now();if(!selected){radialTowerId=null;renderRadial();}}}
  else {hoverTowerId=null;}
  if(!tower&&radialTowerId&&!selected){const t=state.towers.find(t=>t.id===radialTowerId);if(!t||Math.hypot(t.x-hover.x,t.y-hover.y)>4){radialTowerId=null;renderRadial();}}
  renderTooltip();
};
canvas.parentElement.onmouseleave=()=>{if(!selected){radialTowerId=null;renderRadial();}};
document.addEventListener('keydown',event=>{if(event.key==='Escape'){selected=null;radialTowerId=null;renderRadial();}});
function maybeOpenHover(){
  if(!hoverTowerId||!hover||state?.paused||wallStart||mode==='shovel'||performance.now()-hoverSince<500)return;
  if(!state?.towers.some(t=>t.id===hoverTowerId&&t.x===hover.x&&t.y===hover.y)){hoverTowerId=null;return;}
  if(radialTowerId!==hoverTowerId){radialTowerId=hoverTowerId;renderRadial();}
}
function layoutField(){
  const view=canvas.parentElement,frame=view.parentElement;if(!frame?.getBoundingClientRect)return;
  const rect=frame.getBoundingClientRect(),is3d=window.gardenWorld?.ready&&!window.gardenWorld.disabled,key=[rect.width,rect.height,!!is3d].join(':');
  if(key===fieldLayoutKey)return;fieldLayoutKey=key;
  const width=is3d?rect.width:Math.min(rect.width,rect.height*1.5),height=is3d?rect.height:width/1.5;
  Object.assign(view.style,{width:width+'px',height:height+'px',left:(rect.width-width)/2+'px',top:(rect.height-height)/2+'px'});
}
function wallEndpoint(start,p){
  let dx=p.x-start.x,dy=p.y-start.y;
  if(Math.abs(dx)>=Math.abs(dy))dy=0;else dx=0;
  return {x:Math.max(0,Math.min(23,start.x+Math.sign(dx)*Math.min(4,Math.abs(dx)))),y:Math.max(0,Math.min(15,start.y+Math.sign(dy)*Math.min(4,Math.abs(dy))))};
}
canvas.onpointerdown=event=>{
  if(mode!=='build'||kind!=='wall'||!me||!state||state.paused||!['break','wave'].includes(state.phase))return;
  const p=point(event);if(p.x<0||p.x>23||p.y<0||p.y>15)return;if(state.towers.some(t=>t.x===p.x&&t.y===p.y))return;
  wallStart={x:p.x,y:p.y};wallEnd={...wallStart};canvas.setPointerCapture(event.pointerId);radialTowerId=null;renderRadial();event.preventDefault();
};
canvas.onpointermove=event=>{if(wallStart){hover=point(event);wallEnd=wallEndpoint(wallStart,hover);}};
canvas.onpointerup=async event=>{
  if(!wallStart)return;
  const start=wallStart,end=wallEndpoint(start,point(event));wallStart=null;wallEnd=null;skipClick=performance.now()+350;
  if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
  await act('build',{kind:'wall',x:start.x,y:start.y,ex:end.x,ey:end.y});await poll();
};
canvas.onpointercancel=()=>{wallStart=null;wallEnd=null;};
canvas.onmouseleave=()=>{hoverTowerId=null;hover=null;$('#tooltip').hidden=true;};
canvas.onclick=async event=>{
  if(performance.now()<skipClick){skipClick=0;return;}
  if(!me)return notice('Bitte zuerst der Familie beitreten.',true);
  if(state?.paused)return notice('Spiel pausiert. Der Gastgeber setzt es fort.',true);
  const p=point(event);
  if(mode==='shovel'){
    const hit3d=window.gardenWorld?.ready&&!window.gardenWorld.disabled?window.gardenWorld.pickEnemy(p.px,p.py):null;
    let target=hit3d?state.enemies.find(e=>e.id===hit3d):null;
    if(!target&&(!window.gardenWorld?.ready||window.gardenWorld?.disabled)){const x=p.px/canvas.clientWidth*24,y=p.py/canvas.clientHeight*16;target=state.enemies.filter(e=>e.layer==='surface'&&Math.hypot(e.x-x,e.y-y)<.65).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];}
    await act('shovel_hit',{id:target?.id||-1,x:target?.x||Math.max(0,Math.min(24,p.x+.5)),y:target?.y||Math.max(0,Math.min(16,p.y+.5))});await poll();return;
  }
  if(window.gardenWorld?.ready&&!window.gardenWorld.disabled&&window.gardenWorld.pickService(p.px,p.py)==='beer'){await act('buy_beer');await poll();return;}
  if(mode!=='build'){await act(mode,{x:p.x,y:p.y});await poll();return;}
  const tower=state.towers.find(t=>t.x===p.x&&t.y===p.y);
  if(tower){selected=tower.id;radialTowerId=tower.id;selectionKey='';renderSelection();renderRadial();return;}
  radialTowerId=null;renderRadial();const built=await act('build',{x:p.x,y:p.y,kind});if(built)selected=null;await poll();
};
function addText(tag,text,className){const el=document.createElement(tag);el.textContent=moneyText(text);if(className)el.className=className;return el;}
function renderTools(){
  const key=JSON.stringify([state.catalog,state.specials.length>0,state.paused]);if(key===toolsKey)return;toolsKey=key;
  const target=$('#buildtools');target.replaceChildren();
  for(const [id,c] of Object.entries(state.catalog)){
    const button=document.createElement('button');button.className='tool';button.dataset.kind=id;
    const icon=weaponIcon(id),body=document.createElement('div'),title=addText('b',c.name),price=addText('i',c.cost+(id==='wall'?' Kronkorken/Feld':' Kronkorken'));title.append(price);
    const subtitle=document.createElement('small'),layer=addText('span',layerNames[c.layer],'layer '+c.layer);subtitle.append(layer,document.createTextNode(moneyText(c.desc)));body.append(title,subtitle);button.append(icon,body);
    button.disabled=state.paused||id==='bell'&&!state.specials.length;
    button.onclick=()=>{kind=id;mode='build';selected=null;radialTowerId=null;renderRadial();selectionKey='';updateActive();renderSelection();};target.append(button);
  }
  updateActive();
}
function renderSelection(){
  if(!state)return;
  const tower=state.towers.find(t=>t.id===selected),own=tower&&canWork(tower.x,tower.y);
  const key=JSON.stringify([tower,own,mode,kind,state.money,tower?.expires?Math.ceil(tower.expires-state.clock):0,state.phase]);if(key===selectionKey)return;selectionKey=key;
  const panel=$('#selection');panel.replaceChildren();
  if(tower){
    const c=state.catalog[tower.kind];panel.append(addText('span',own?'HIER DARFST DU VERBESSERN':'ZUSTÄNDIGES FAMILIENBEET','selected-badge'),weaponTitle(tower.kind,c.name+' · Stufe '+tower.level));
    panel.append(addText('p',`Reichweite ${tower.range.toFixed(1)} · Schaden ${tower.damage} · ${layerNames[c.layer]}`));
    if(tower.kind==='wall')panel.append(addText('p','Haltbarkeit: '+Math.ceil(tower.hp)+' / '+tower.maxhp));
    if(tower.expires)panel.append(addText('p',Math.max(0,Math.ceil(tower.expires-state.clock))+' Spielsekunden übrig'+(state.phase==='break'?' · in Planung pausiert':'')));
    if(!own)panel.append(addText('p','Dieses Beet verbessert das zugeteilte Familienmitglied. Auf dem Rasen dürfen alle verbessern.'));
    else if(!tower.options.length)panel.append(addText('p','Höchste Stufe erreicht.'));
    else for(const option of tower.options){
      const button=addText('button',option.name+' · '+option.cost+' Kronkorken');button.append(addText('small',option.detail));button.disabled=state.money<option.cost;
      button.onclick=()=>chooseUpgrade(tower.id,option.id);panel.append(button);
    }
  }else if(mode==='shovel'){panel.append(weaponTitle('spade','Spatenhieb'),addText('p','Gezielt auf einen oberirdischen Maulwurf klicken. Ein Hieb verjagt ihn. Höchstens ein Versuch pro Sekunde, acht Kampfsekunden pro Kauf. Auch ein Fehlschlag benötigt eine Sekunde.'));}
  else if(mode==='repair'){panel.append(addText('b','♧ Hügel reparieren · 15 Kronkorken'),addText('p','Auf einen Hügel im Gemeinschaftsrasen oder im eigenen Beet klicken. Der dokumentierte Gartenschaden wird rückgängig gemacht. Gestohlene Flaschen kommen nicht zurück.'));}
  else if(mode==='collapse'){panel.append(weaponTitle('digger','Minibagger · Tunnel umgraben · 30 Kronkorken'),addText('p','Einen Tunnelknoten auf dem Gemeinschaftsrasen oder im eigenen Beet anklicken. Für 20 Sekunden gesperrt; Gegner suchen einen anderen Weg.'));}
  else{const c=state.catalog[kind];panel.append(weaponTitle(kind,c.name+' · '+c.cost+' Kronkorken'),addText('p',c.desc),addText('p','Freies Feld anklicken. Mouseover öffnet den Upgrade-Ring direkt an der Anlage.'));
    if(kind==='wall')panel.append(addText('p','Ziehen statt einzeln setzen: bis zu fünf Felder, 25 Kronkorken je Feld. Die Reihe muss einen Tunnel kreuzen. Nur unterirdische Wege werden gesperrt.'));
  }
}
function biomeAt(x,y){return state?.biomes.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)||{id:'lawn',name:'Gemeinschaftsrasen'};}
function canWork(x,y){if(!me||state?.paused)return false;const biome=biomeAt(x+.5,y+.5);return biome.id==='lawn'||state.assignments[biome.id]===me.id;}
function onTerrace(x,y){const t=state.terrace;return x>=t.x&&x<t.x+t.w&&y>=t.y&&y<t.y+t.h;}
function renderRadial(){
  renderUpgradeContext();
  const target=$('#radial'),tower=state?.towers.find(t=>t.id===radialTowerId);
  if(!tower){target.hidden=true;radialKey='';return;}
  const permitted=canWork(tower.x,tower.y),key=JSON.stringify([tower.id,tower.level,tower.options,permitted,tower.options.map(o=>state.money>=o.cost),canvas.clientWidth,canvas.clientHeight,window.gardenWorld?.cameraRevision||0,!!window.gardenWorld?.disabled]);
  if(key===radialKey){target.hidden=false;return;}radialKey=key;target.replaceChildren();target.hidden=false;
  const projected=window.gardenWorld?.ready&&!window.gardenWorld.disabled?window.gardenWorld.projectPoint(tower.x+.5,tower.y+.5,.65):null;const cx=projected?projected.x:(tower.x+.5)/24*canvas.clientWidth,cy=projected?projected.y:(tower.y+.5)/16*canvas.clientHeight;
  const ring=document.createElement('div');ring.className='radial-ring';ring.style.left=cx+'px';ring.style.top=cy+'px';target.append(ring);
  const label=addText('span',state.catalog[tower.kind].name+' · Stufe '+tower.level,'radial-caption');label.style.left=Math.max(90,Math.min(canvas.clientWidth-90,cx))+'px';label.style.top=Math.max(14,Math.min(canvas.clientHeight-14,cy+95))+'px';target.append(label);
  let positions=[[cx-94,cy-75],[cx+94,cy-75]];
  if(cx<145||cx>canvas.clientWidth-145){const px=cx<145?cx+115:cx-115,d=Math.min(75,(canvas.clientHeight-80)/2),base=Math.max(40+d,Math.min(canvas.clientHeight-40-d,cy));positions=[[px,base-d],[px,base+d]];}
  else if(cy<115)positions=[[cx-94,cy+85],[cx+94,cy+85]];
  tower.options.forEach((option,index)=>{
    const button=addText('button',option.name,'radial-option');button.append(addText('strong',option.cost+' Kronkorken'),addText('small',option.detail));
    button.title=option.detail;button.setAttribute('aria-label',option.name+' für '+option.cost+' Kronkorken. '+option.detail);
    button.style.left=Math.max(65,Math.min(canvas.clientWidth-65,positions[index][0]))+'px';button.style.top=Math.max(40,Math.min(canvas.clientHeight-40,positions[index][1]))+'px';
    button.disabled=!permitted||state.money<option.cost;button.onclick=event=>{event.stopPropagation();chooseUpgrade(tower.id,option.id);};button.onmouseenter=()=>{if(!upgradeCandidate||upgradeCandidate.tower!==tower.id)renderUpgradeContext();};target.append(button);
  });
  if(!tower.options.length){label.textContent+=' · MAX';}
  if(!permitted)label.textContent='Zuständigkeit: '+(state.players.find(p=>p.id===state.assignments[biomeAt(tower.x+.5,tower.y+.5).id])?.role||'Familienbeet');
  const close=addText('button','×','radial-close');close.setAttribute('aria-label','Upgrade-Ring schließen');close.style.left=Math.max(14,Math.min(canvas.clientWidth-14,cx))+'px';close.style.top=Math.max(14,Math.min(canvas.clientHeight-14,cy-105))+'px';close.onclick=()=>{selected=null;radialTowerId=null;renderRadial();};target.append(close);
}
function chooseUpgrade(id,choice){selected=id;radialTowerId=id;upgradeCandidate={tower:id,choice};contextKey='';renderUpgradeContext();}
function upgradePreview(t,option){
  const c=option.id;
  if(c==='power')return 'Trefferschaden: '+t.damage+' → '+(t.damage+(t.kind==='sound'?9:12));
  if(c==='reach')return 'Reichweite: '+t.range.toFixed(1)+' → '+(t.range+1.2).toFixed(1)+' Felder';
  if(c==='speed')return 'Feuerpause: '+t.cooldown.toFixed(2)+' → '+(t.cooldown*.65).toFixed(2)+' Sekunden';
  if(c==='armor')return 'Haltbarkeit: '+Math.ceil(t.hp)+'/'+t.maxhp+' → '+Math.ceil(t.hp+180)+'/'+(t.maxhp+180);
  if(c==='fast')return 'Bau sofort fertig, maximale Haltbarkeit: '+t.maxhp+' → '+(t.maxhp+70);
  if(c==='duration')return 'Restlaufzeit: '+Math.max(0,Math.ceil(t.expires-state.clock))+' → '+(Math.max(0,Math.ceil(t.expires-state.clock))+25)+' Kampfsekunden';
  if(c==='hold'){const base=t.kind==='net'?2:t.kind==='foam'?5:1.6,extra=t.kind==='net'?1.5:t.kind==='foam'?3:2;return 'Wirkdauer: '+(base+t.hold).toFixed(1)+' → '+(base+t.hold+extra).toFixed(1)+' Sekunden';}
  return option.detail;
}
function renderUpgradeContext(){
  const panel=$('#upgrade-context'),tower=state?.towers.find(t=>t.id===radialTowerId);
  if(!tower){panel.hidden=true;contextKey='';return;}
  const allowed=canWork(tower.x,tower.y),option=tower.options.find(o=>upgradeCandidate?.tower===tower.id&&o.id===upgradeCandidate.choice),key=JSON.stringify([tower.id,tower.level,tower.options,option?.id,allowed,state.money,canvas.clientWidth,canvas.clientHeight,window.gardenWorld?.cameraRevision,window.gardenWorld?.disabled]);
  if(key===contextKey){panel.hidden=false;return;}contextKey=key;panel.replaceChildren();panel.hidden=false;
  const projected=window.gardenWorld?.ready&&!window.gardenWorld.disabled?window.gardenWorld.projectPoint(tower.x+.5,tower.y+.5,.65):{x:(tower.x+.5)/24*canvas.clientWidth,y:(tower.y+.5)/16*canvas.clientHeight};
  const left=projected.x+150+280<canvas.clientWidth?projected.x+145:projected.x-425;panel.style.left=Math.max(8,Math.min(canvas.clientWidth-288,left))+'px';panel.style.top=Math.max(8,Math.min(canvas.clientHeight-330,projected.y-140))+'px';
  panel.append(addText('h3',state.catalog[tower.kind].name+' · Stufe '+tower.level),addText('p','Aktuell: Schaden '+tower.damage+' · Reichweite '+tower.range.toFixed(1)+' Felder · '+layerNames[state.catalog[tower.kind].layer],'upgrade-current'));
  const close=addText('button','×','upgrade-close');close.setAttribute('aria-label','Upgrade-Kontext schließen');close.onclick=()=>{selected=null;radialTowerId=null;upgradeCandidate=null;renderRadial();};panel.append(close);
  if(!allowed){const owner=state.players.find(p=>p.id===state.assignments[biomeAt(tower.x+.5,tower.y+.5).id]);panel.append(addText('p','Dieses Beet verwaltet '+(owner?.name||'ein anderes Familienmitglied')+'. Auf dem Rasen dürfen alle verbessern.'));return;}
  if(!tower.options.length){panel.append(addText('p','Maximale Ausbaustufe erreicht.'));return;}
  if(tower.options.length&&state.money<Math.min(...tower.options.map(o=>o.cost)))panel.append(addText('p','Nicht genug Geld: mindestens '+Math.min(...tower.options.map(o=>o.cost))+' Kronkorken nötig, '+state.money+' Kronkorken vorhanden.'));
  panel.append(addText('p','Erst eine Verbesserung auswählen. Geld wird erst mit der Bestätigung ausgegeben.'));
  for(const o of tower.options){const b=addText('button',o.name+' · '+o.cost+' Kronkorken','upgrade-choice'+(o.id===option?.id?' chosen':''));b.append(addText('small','Stufe '+tower.level+' → '+(tower.level+1)+' · '+upgradePreview(tower,o)),addText('small',o.detail));b.disabled=state.money<o.cost;b.onclick=()=>chooseUpgrade(tower.id,o.id);panel.append(b);}
  if(option)panel.append(addText('p',upgradePreview(tower,option),'upgrade-preview'));
  const buy=addText('button',option?'Für '+option.cost+' Kronkorken ausbauen':'Verbesserung auswählen','upgrade-confirm');buy.disabled=!option||state.money<option.cost;buy.onclick=async()=>{if(!option)return;await act('upgrade',{id:tower.id,choice:option.id});upgradeCandidate=null;contextKey='';radialKey='';selectionKey='';await poll();};panel.append(buy);const height=Math.min(panel.scrollHeight||370,canvas.clientHeight-16);panel.style.top=Math.max(8,Math.min(canvas.clientHeight-height-8,projected.y-140))+'px';
}
function renderAssignments(){
  const host=me?.id===state.host,key=JSON.stringify([state.players,state.assignments,state.phase,host]);if(key===assignmentKey)return;assignmentKey=key;
  const target=$('#assignments');target.replaceChildren();target.append(addText('b','Beet-Zuständigkeiten'),addText('p','Gemeinschaftsrasen: alle dürfen bauen, verbessern und reparieren.','common-note'));
  for(const biome of state.biomes){const row=document.createElement('div');row.className='area-row';const label=addText('label',biome.name);row.append(label);
    if(host&&state.phase==='lobby'){const select=document.createElement('select');select.setAttribute('aria-label',biome.name+' zuständig');for(const player of state.players){const option=addText('option',player.role);option.value=player.id;option.selected=state.assignments[biome.id]===player.id;select.append(option);}select.onchange=async()=>{await act('assign',{biome:biome.id,owner:select.value});await poll();};row.append(select);}
    else row.append(addText('span',state.players.find(p=>p.id===state.assignments[biome.id])?.role||'Wird beim Beitritt zugeteilt'));target.append(row);
  }
}
function renderTooltip(){
  const tooltip=$('#tooltip');if(!hover||!state){tooltip.hidden=true;return;}
  if(window.gardenWorld?.ready&&!window.gardenWorld.disabled&&window.gardenWorld.pickService(hover.px,hover.py)==='beer'){tooltip.replaceChildren(addText('b','Tankstelle · +1 Bier'),addText('span','150 Kronkorken · maximal 20 Flaschen. Zum Nachkaufen anklicken.'));tooltip.style.left=Math.min(hover.px+10,Math.max(0,canvas.clientWidth-265))+'px';tooltip.style.top=Math.max(0,hover.py-90)+'px';tooltip.hidden=false;return;}
  const tower=state.towers.find(t=>t.x===hover.x&&t.y===hover.y);
  const hill=state.hills.find(h=>Math.floor(h.x)===hover.x&&Math.floor(h.y)===hover.y);
  if(!tower&&!hill){tooltip.hidden=true;return;}
  if(tower){tooltip.hidden=true;return;}
  tooltip.replaceChildren();
  if(tower){
    tooltip.append(addText('b',state.catalog[tower.kind].name+' · Stufe '+tower.level),addText('span','Reichweite '+tower.range.toFixed(1)+' · '+layerNames[state.catalog[tower.kind].layer]));
    for(const option of tower.options)tooltip.append(addText('span',option.name+' · '+option.cost+' Kronkorken — '+option.detail));
    tooltip.append(addText('span',tower.options.length?'Anklicken, dann Upgrade auswählen.':'Höchste Stufe erreicht.'));
  }else tooltip.append(addText('b','Maulwurfshügel · '+hill.biome),addText('span','Schaden: '+hill.damage+' Gartenleben. Reparatur: 15 Kronkorken.'),addText('span','Gartenpflege → Hügel reparieren auswählen.'));
  tooltip.style.left=Math.min(hover.px+15,Math.max(0,canvas.clientWidth-265))+'px';tooltip.style.top=Math.max(0,hover.py-100)+'px';tooltip.hidden=false;
}
function renderUI(){
  const s=state,host=me?.id===s.host,n=s.players.length;$('#join').hidden=!!me;
  const recovery=s.players.filter(p=>p.reconnect_required),recoveryKey=JSON.stringify(recovery.map(p=>[p.id,p.name]));
  $('#recoverform').hidden=!!me||!recovery.length;$('#joinform').hidden=!!recovery.length||s.phase!=='lobby';
  if(recoveryKey!==recoverKey){recoverKey=recoveryKey;const select=$('#recover-player');select.replaceChildren();for(const p of recovery){const option=addText('option',p.name+' · '+p.role);option.value=p.id;option.selected=p.id===localStorage.getItem('freyse-id');select.append(option);}}
  $('#pause-banner').hidden=!s.paused;$('#save-pause').hidden=!host||s.paused;$('#save-status').textContent=s.save_status?.error?'Speichern fehlgeschlagen':s.save_status?.last_saved?'Automatisch gespeichert · '+new Date(s.save_status.last_saved*1000).toLocaleTimeString('de-DE'):'Autosave nach Serveraktualisierung verfügbar';
  const phaseText={lobby:'Die Familie versammelt sich',break:s.wave===(s.total_waves||5)?'Nachspiel vorbereiten':s.wave?'Durchatmen & Garten pflegen':'Die erste Bauphase',wave:s.finale?'Nachspiel: die letzten Bierdiebe':s.wave===1?'Rekrutenrunde · Verteidigung erproben':'Unter dem Garten wird marschiert',won:'Garten und Bier gerettet!',lost:s.bottles===0?'Der Kasten ist leer!':'Der Garten ist umgegraben!'};
  $('#phase').textContent=(s.paused?'PAUSIERT · ':'')+phaseText[s.phase];$('#phase').title=phaseText[s.phase];$('#health').textContent=s.health+' ♥';$('#money').textContent=s.money+' Kronkorken';$('#bottles').textContent=s.bottles+' / 20';$('#wave').textContent=s.finale?'NACHSPIEL':s.wave+' / '+(s.total_waves||5);$('#count').textContent=n+' / 8';
  $('#marks').textContent=me?me.marks+' / 50 Marken übrig · '+me.invested+' eingesetzt':'50 Einsatzmarken pro Person';$('#rate').textContent='1 Marke = '+s.factor+' Kronkorken';
  $('#investment').max=me?.marks||0;$('#investment').disabled=s.paused||!me||!['break','wave'].includes(s.phase)||me.marks===0;$('#invest').disabled=$('#investment').disabled;
  $('#wavesform').hidden=s.phase!=='lobby';$('#wavecount').disabled=!host||s.paused;$('#set-waves').hidden=!host;$('#set-waves').disabled=!host||s.paused;if(document.activeElement!==$('#wavecount')&&!pendingActions.has('waves'))$('#wavecount').value=s.total_waves||5;
  $('#factorform').hidden=!host||s.phase!=='lobby';if(document.activeElement!==$('#factor'))$('#factor').value=s.factor;
  const areas=s.biomes.filter(b=>s.assignments[b.id]===me?.id).map(b=>b.name);$('#ownership').textContent=me?'Rasen: alle · Deine Beete: '+(areas.join(', ')||'keine, dafür Gemeinschaftsrasen'):'Rasen für alle · Beet-Zuteilung in der Lobby';
  $('#advance').hidden=!host||!s.paused&&!['lobby','break'].includes(s.phase);$('#advance').disabled=!s.paused&&s.phase==='lobby'&&n<2;textIfChanged($('#advance'),s.paused?'Spielstand fortsetzen':s.phase==='lobby'?'Familienrunde starten':s.wave===(s.total_waves||5)?'Nachspiel starten':`Welle ${s.wave+1} starten`);
  $('#reset').hidden=!host||s.phase==='lobby';$('#leave').hidden=!me||s.phase!=='lobby';
  if(Date.now()>errorUntil)notice(s.log);
  const banner=$('#special'),plan=s.phase==='wave'&&s.wave>=2?s.attack_plan:null;banner.hidden=!s.specials.length&&!plan;const messages=[];if(plan)messages.push('MANÖVER · '+plan.name+' — '+plan.hint);if(s.specials.length){const v=s.specials[0];messages.push('★ RÜCKKEHRER · '+v.name+' — '+v.hint);}if(messages.length){banner.textContent=messages.join(' · ');banner.title=banner.textContent;}
  $('#focus').disabled=!me;
  const below=s.towers.filter(t=>t.kind==='sound').length,above=s.towers.filter(t=>['gnome','net'].includes(t.kind)).length;$('#defense-check').textContent='Abwehrcheck: '+below+' unterirdisch · '+above+' oberirdisch'+(!below?' — Vibrationsgerät ergänzen.':!above?' — Selbstschuss- oder Zangenfallen ergänzen.':' — beide Ebenen abgedeckt.');$('#defense-check').classList.toggle('warning',!below||!above);
  const fight=!s.paused&&['break','wave'].includes(s.phase),active=me&&me.shovel_until>s.clock,canShovel=!s.paused&&s.phase==='wave'&&s.enemies.some(e=>e.layer==='surface'&&e.hp>0);
  $('#buy-beer').disabled=!me||!fight||s.bottles>=20||s.money<150;
  $('#buy-shovel').disabled=!me||s.paused;$('#buy-shovel').setAttribute('aria-disabled',String(!active&&(!canShovel||s.money<50)));
  $('#spade-action').hidden=!me;$('#spade-action').disabled=!!s.paused;$('#spade-action').setAttribute('aria-pressed',String(mode==='shovel'&&!!active));$('#spade-action').classList.toggle('spade-ready',!!active&&me.shovel_next<=s.clock);
  $('#spade-label').textContent=active?'Spaten · '+Math.max(0,me.shovel_until-s.clock).toFixed(1)+' s':'Spaten · 50 Kronkorken';$('#spade-hint').textContent=active?(me.shovel_next>s.clock?'Nächster Hieb in '+Math.ceil(me.shovel_next-s.clock)+' s':mode==='shovel'?'Bereit · Maulwurf anklicken':'Aktiv · zum Auswählen klicken'):'Nur oberirdische Gegner';
  $('#spade-action').title=active?'Gezielt auf einen oberirdischen Maulwurf klicken.':'8 Kampfsekunden, höchstens ein Hieb pro Sekunde.';$('#buy-shovel').classList.toggle('shovel-active',!!active);textIfChanged($('#buy-shovel'),active?'Spaten wählen · aktiv':'Spaten kaufen · 50 Kronkorken');
  $('#shovel-status').textContent=active?Math.max(0,me.shovel_until-s.clock).toFixed(1)+' s übrig · '+(me.shovel_next>s.clock?'nächster Hieb in '+Math.ceil(me.shovel_next-s.clock)+' s':'Hieb bereit'):'8 Kampfsekunden · maximal ein Hieb pro Sekunde';
  if(mode==='shovel'&&!active){mode='build';selectionKey='';}
  canvas.style.cursor=mode==='shovel'?(me?.shovel_next>s.clock?'not-allowed':weaponImage('spade')+' 16 28, crosshair'):'crosshair';

  $('#dockstatus').textContent=s.paused?'Spielstand pausiert · '+(host?'Mit Fortsetzen geht es weiter.':'Der Gastgeber setzt die Runde fort.'):host?(s.phase==='wave'?'Welle läuft · '+s.enemies.length+' Maulwürfe im Garten':s.phase==='break'?'Bereit zum Planen · Verbrauchsmittel pausieren':'Du steuerst die Familienrunde'):'Die Wellen steuert der Gastgeber.';
  renderTools();renderSelection();renderAssignments();
  const rkey=JSON.stringify([s.players,me?.id,s.phase]);
  if(rkey!==rosterKey){
    rosterKey=rkey;const roster=$('#players');roster.replaceChildren();
    s.players.forEach((p,i)=>{const row=document.createElement('div');row.className='person';const avatar=addText('span',p.name.slice(0,1).toUpperCase(),'avatar');avatar.style.background=colors[i];const info=document.createElement('div');info.append(addText('b',p.name+(p.id===me?.id?' (du)':'')),addText('small',p.role+(p.id===s.host?' · Gastgeber':'')));
      const award=['won','lost'].includes(s.phase)?(p.repaired?'♧ Rasenretter':p.assists?'🤝 Nachbarschaftsheld':p.marks>=20?'🐷 Sparfuchs':'♟ Gartenarchitekt'):'🔧 '+p.built+' gebaut';
      const badge=addText('span',award+' · '+p.kills+' abgewehrt · '+p.repaired+' repariert','badge');row.append(avatar,info,badge);roster.append(row);});
  }
  showPending();
  const hkey=JSON.stringify([me?.id,Math.max(0,Math.ceil((me?.help_at||0)-s.clock)),s.phase,s.players.length,s.paused]);
  if(hkey!==helpKey){helpKey=hkey;const help=$('#help');help.replaceChildren();if(me&&['break','wave'].includes(s.phase)){const i=s.players.indexOf(me);s.players.map((_,j)=>j).filter(j=>j!==i).forEach(j=>{const cd=Math.ceil(me.help_at-s.clock),b=addText('button',cd>0?'Nachbarschaftshilfe in '+cd+' s':'☞ '+s.players[j].role+' unterstützen');b.disabled=s.paused||cd>0;b.onclick=()=>act('help',{lane:j});help.append(b);});}}
}

// Canvas illustration uses deterministic patterns: the garden looks the same to every client.
const sx=50,sy=50;
function ellipse(x,y,rx,ry,fill,angle=0){ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.fill();}
function roundRect(x,y,w,h,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function flower(x,y,color,size=4){for(let j=0;j<5;j++){const a=j*Math.PI*2/5;ellipse(x+Math.cos(a)*size,y+Math.sin(a)*size,size*.6,size*.6,color);}ellipse(x,y,size*.5,size*.5,'#e8c369');}
function drawTerrain(){
  ctx.fillStyle='#c5d49a';ctx.fillRect(0,0,1200,800);
  for(let y=0;y<16;y++)for(let x=0;x<24;x++){ctx.fillStyle=(x+y)%2?'#bdce913a':'#dfebad30';ctx.fillRect(x*50,y*50,50,50);}
  for(let i=0;i<600;i++){const x=(i*173+23)%1200,y=(i*97+30)%800;ctx.strokeStyle=i%3?'#6b944a30':'#e9efb83d';ctx.beginPath();ctx.moveTo(x-2,y+3);ctx.lineTo(x,y-3);ctx.lineTo(x+2,y+3);ctx.stroke();}
  for(const b of state?.biomes||[]){
    const x=b.x*sx,y=b.y*sy,w=b.w*sx,h=b.h*sy;
    roundRect(x-7,y-7,w+14,h+14,14,'#4b653429');
    roundRect(x-3,y-3,w+6,h+6,12,b.id==='veg'?'#aa8959':b.id==='rose'?'#a2b375':b.id==='flower'?'#b2bf83':'#9eaf77');
    roundRect(x+3,y+3,w-6,h-6,9,b.id==='veg'?'#8b6b44':b.id==='rose'?'#aabd7a':b.id==='flower'?'#bcc98e':'#a7bc81');
    if(b.id==='veg'){
      for(let row=0;row<4;row++){ctx.strokeStyle='#6d523d';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(x+18,y+26+row*44);ctx.lineTo(x+w-18,y+26+row*44);ctx.stroke();
        for(let col=0;col<9;col++){const px=x+25+col*36,py=y+25+row*44;ellipse(px,py,10,5,'#435c35');ellipse(px-3,py-4,4,8,row%2?'#93ad59':'#6e984e',-.5);ellipse(px+3,py-4,4,8,'#abc976',.5);}}
      ctx.lineWidth=1;
    }else if(b.id==='rose'){
      for(let j=0;j<24;j++){const px=x+24+(j%8)*43,py=y+34+Math.floor(j/8)*58;ellipse(px,py,16,11,'#5f7e45');flower(px-4,py-5,j%3?'#d48d93':'#f2c5ac',7);flower(px+10,py+1,'#ba6c7e',5);}
    }else if(b.id==='flower'){
      for(let j=0;j<65;j++){const px=x+12+(j*71)%(w-24),py=y+12+(j*47)%(h-24);flower(px,py,['#efe2a5','#be9bc8','#efb38c','#f6f1d7'][j%4],4+j%3);}
    }else{
      for(let j=0;j<6;j++){const px=x+60+(j%3)*95,py=y+50+Math.floor(j/3)*95;ellipse(px+5,py+14,36,16,'#51673f25');ctx.fillStyle='#8d7353';ctx.fillRect(px-4,py,8,25);ellipse(px,py-6,30,25,'#6d8c51');ellipse(px-8,py-15,19,17,'#91ac67');for(let k=0;k<4;k++)ellipse(px-18+k*10,py-2+(k%2)*9,4,4,'#d9a369');}
    }
    ctx.font='bold 11px system-ui';const owner=state.players.find(p=>p.id===state.assignments[b.id]);const color=colors[Math.max(0,state.players.indexOf(owner))];ctx.strokeStyle=color;ctx.lineWidth=3;ctx.strokeRect(x-3,y-3,w+6,h+6);ctx.lineWidth=1;

  }
  // A low fence frames the scene without hiding the entry points.
  ctx.strokeStyle='#ded5a2';ctx.lineWidth=5;ctx.strokeRect(7,7,1186,786);ctx.lineWidth=1;
  for(let i=0;i<24;i++){ctx.fillStyle='#d0bf8c';ctx.fillRect(i*50+21,1,7,15);ctx.fillRect(i*50+21,784,7,15);}
}
function drawTunnels(){
  if(!state)return;
  if($('#tunnelview').checked){
    ctx.strokeStyle='#6e805b70';ctx.lineWidth=11;ctx.lineCap='round';
    for(const [ax,ay,bx,by] of state.traces||[]){ctx.beginPath();ctx.moveTo((ax+.5)*50,(ay+.5)*50);ctx.lineTo((bx+.5)*50,(by+.5)*50);ctx.stroke();}
    ctx.strokeStyle='#cfdb9a9c';ctx.lineWidth=3;
    for(const [ax,ay,bx,by] of state.traces||[]){ctx.beginPath();ctx.moveTo((ax+.5)*50,(ay+.5)*50-3);ctx.lineTo((bx+.5)*50,(by+.5)*50-3);ctx.stroke();}
  }
  ctx.lineWidth=1;ctx.lineCap='butt';
  if(mode==='collapse'||mode==='build'&&kind==='wall')for(const [x,y] of state.tunnels)ellipse((x+.5)*50,(y+.5)*50,4,4,'#4f8f9c78');
  for(const c of state.collapsed){const x=(c.x+.5)*50,y=(c.y+.5)*50;ellipse(x,y,21,15,'#665949');ctx.strokeStyle='#ceb98d';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x-10,y-8);ctx.lineTo(x+10,y+8);ctx.moveTo(x+10,y-8);ctx.lineTo(x-10,y+8);ctx.stroke();ctx.lineWidth=1;}
}
function drawOwners(){

}
function drawTerrace(){
  if(!state)return;const t=state.terrace,x=t.x*50,y=t.y*50,w=t.w*50,h=t.h*50;
  roundRect(x-8,y-8,w+16,h+16,12,'#827f6d');roundRect(x-3,y-3,w+6,h+6,8,'#d8d1b8');
  for(let row=0;row<t.h;row++)for(let col=0;col<t.w;col++){roundRect(x+col*50+2,y+row*50+2,46,46,3,(row+col)%2?'#c4beaa':'#d2cbb4');ctx.strokeStyle='#b2ac99';ctx.beginPath();ctx.moveTo(x+col*50+7,y+row*50+38);ctx.lineTo(x+col*50+35,y+row*50+38);ctx.stroke();}

}
function drawHill(h){
  const x=h.x*50,y=h.y*50;ellipse(x+4,y+15,32,12,'#36503124');
  const g=ctx.createLinearGradient(x,y-23,x,y+19);g.addColorStop(0,'#bd9569');g.addColorStop(.55,'#95704c');g.addColorStop(1,'#715339');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-31,y+10);ctx.quadraticCurveTo(x-19,y+1,x-15,y-11);ctx.quadraticCurveTo(x-5,y-33,x+10,y-18);ctx.quadraticCurveTo(x+24,y-2,x+32,y+12);ctx.quadraticCurveTo(x,y+28,x-31,y+10);ctx.fill();
  ellipse(x+2,y-8,8,5,'#4b4030');ctx.strokeStyle='#d7b68a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-19,y+5);ctx.lineTo(x-13,y-7);ctx.moveTo(x+16,y+5);ctx.lineTo(x+12,y-4);ctx.stroke();ctx.lineWidth=1;
  for(let k=0;k<4;k++)ellipse(x-24+k*15,y+15+(k%2)*3,3,2,'#896442');
}
function drawCrate(){
  if(!state)return;const x=12.5*50,y=8.5*50;ctx.save();ctx.translate(x,y);
  ellipse(4,38,92,27,'#40533425');roundRect(-87,-57,174,121,16,'#ebdfb2');roundRect(-76,-51,152,104,8,'#554d32');
  for(let i=0;i<20;i++){
    const px=-60+(i%5)*30,py=-34+Math.floor(i/5)*22;ellipse(px,py+5,10,6,'#302f24');
    if(i<state.bottles){roundRect(px-6,py-10,12,21,3,'#547044');ctx.fillStyle='#375434';ctx.fillRect(px-3,py-16,6,8);ctx.fillStyle='#dfbb60';ctx.fillRect(px-4,py-17,8,3);ctx.fillStyle='#eddb9d';ctx.fillRect(px-5,py,10,6);ctx.fillStyle='#9aba70';ctx.fillRect(px-4,py-8,2,8);}
    else{ctx.strokeStyle='#a69562';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(px,py+1,8,9,0,0,7);ctx.stroke();ctx.lineWidth=1;}
  }
  ctx.fillStyle='#b9813e';ctx.fillRect(-78,35,156,23);ctx.fillRect(-81,-50,8,108);ctx.fillRect(73,-50,8,108);ctx.fillStyle='#f5df9d';ctx.textAlign='center';ctx.font='bold 13px system-ui';
  ctx.textAlign='left';ctx.restore();
}
function drawTower(t){
  const x=(t.x+.5)*50,y=(t.y+.5)*50;ctx.save();ctx.translate(x,y);ctx.globalAlpha=t.ready>state.clock?.45:1;ellipse(3,16,22,8,'#3d553b28');
  const snap=Math.max(0,Math.min(1,1-(state.clock-t.fired_at)/.28));
  if(t.kind==='sound'){
    roundRect(-3,-8,6,30,2,'#6d8176');roundRect(-10,-30,20,30,5,'#dfba58');roundRect(-11,-33,22,6,3,'#334d42');roundRect(-11,-7,22,4,2,'#334d42');ellipse(0,-35,3,2,'#ffe7a2');
  }else if(t.kind==='hair'){
    ellipse(0,4,20,12,'#745a3e');ctx.strokeStyle='#6b4d34';ctx.lineWidth=2;for(let k=-4;k<=4;k++){ctx.beginPath();ctx.moveTo(k*3-5,-14);ctx.quadraticCurveTo(k*5+5,0,k*3-2,16);ctx.stroke();}ctx.strokeStyle='#e2d5a5';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(0,3,14,5,0,0,7);ctx.stroke();ctx.lineWidth=1;
  }else if(t.kind==='wall'){
    roundRect(-23,-14,46,30,4,'#7d8b85');ctx.strokeStyle='#d4d9c1';for(let k=-17;k<23;k+=8){ctx.beginPath();ctx.moveTo(k,-14);ctx.lineTo(k,16);ctx.stroke();}ctx.fillStyle='#314b3c';ctx.fillRect(-23,20,46,4);ctx.fillStyle='#e4c577';ctx.fillRect(-23,20,46*Math.max(0,t.hp/t.maxhp),4);
  }else if(t.kind==='gnome'){
    roundRect(-21,-7,42,30,4,'#715637');roundRect(-16,-14,32,28,5,'#ba7358');roundRect(-6,-30,12,25,3,'#8e9b90');ellipse(0,-30,6,3,'#263d33');roundRect(-12,10,24,7,2,'#dfba58');ctx.strokeStyle='#314b3d';ctx.lineWidth=3;for(let i=-1;i<=1;i++){ctx.beginPath();ctx.moveTo(i*7-3,11);ctx.lineTo(i*7+1,16);ctx.stroke();}ctx.lineWidth=1;
  }else if(t.kind==='sprinkler'){
    roundRect(-10,6,20,12,5,'#3f5a46');roundRect(-3,-6,6,23,2,'#7b8d7e');roundRect(-17,-31,34,30,4,'#7398a1');ellipse(0,-16,11,10,'#294b40');ellipse(0,-16,6,5,'#ddd7b8');ctx.strokeStyle='#73887a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(12,-30);ctx.lineTo(15,-43);ctx.stroke();ellipse(15,-43,3,3,'#bd7459');ctx.lineWidth=1;
  }else if(t.kind==='net'){
    roundRect(-22,-13,44,31,5,'#3e594b');ellipse(0,3,8,7,'#a9b5a3');roundRect(-6,-2,12,10,2,'#ddbc68');ctx.strokeStyle='#c2c9b6';ctx.lineWidth=5;const spread=19-snap*12;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(side*spread,-17);ctx.lineTo(side*spread,15);ctx.stroke();for(let j=-1;j<=1;j++){ctx.beginPath();ctx.moveTo(side*spread,j*10);ctx.lineTo(side*(spread-6),j*10+3);ctx.stroke();}}ctx.lineWidth=1;
  }else if(t.kind==='foam'){
    roundRect(-12,-19,24,38,7,'#567849');roundRect(-8,-27,16,10,3,'#e1ddc2');roundRect(-7,-32,14,7,2,'#344e3f');roundRect(-9,-7,18,17,2,'#eee5c8');ellipse(0,1,4,6,'#789957',.5);
  }else if(t.kind==='bell'){
    roundRect(-23,-22,46,44,4,'#c7a46e');roundRect(-8,1,16,13,2,'#b8765c');ctx.strokeStyle='#72867b';ctx.lineWidth=5;const height=19-snap*16;ctx.beginPath();ctx.moveTo(-16,-14);ctx.lineTo(-16,height);ctx.lineTo(16,height);ctx.lineTo(16,-14);ctx.stroke();ctx.lineWidth=1;for(let k=-2;k<=2;k++){ellipse(k*5,-15,3,4,'#425b4d');}
  }
  if(t.level>1){ctx.strokeStyle='#e2c478';ctx.lineWidth=2;ctx.strokeRect(-22,-21,44,43);ctx.lineWidth=1;}
  if(t.ready>state.clock){ctx.font='bold 12px system-ui';ctx.fillStyle='#364a35';ctx.fillText('⌛ '+Math.ceil(t.ready-state.clock),-15,-31);}
  else{ctx.font='bold 10px system-ui';ctx.fillStyle='#fff6d4';ctx.shadowColor='#405035';ctx.shadowBlur=3;ctx.fillText('★'.repeat(t.level),-10,-30);ctx.shadowBlur=0;}
  if(t.hp<t.maxhp){
    ctx.strokeStyle='#473d37';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-12,-12);ctx.lineTo(-3,-3);ctx.lineTo(-7,5);ctx.lineTo(4,13);if(t.hp/t.maxhp<.5){ctx.moveTo(13,-8);ctx.lineTo(4,0);ctx.lineTo(10,8);}ctx.stroke();ctx.lineWidth=1;
    ctx.fillStyle='#593b34';ctx.fillRect(-24,30,48,6);ctx.fillStyle=t.hp/t.maxhp<.35?'#cb6c49':'#e0bb60';ctx.fillRect(-24,30,48*Math.max(0,t.hp/t.maxhp),6);
    ctx.fillStyle='#fff3cf';ctx.font='bold 9px system-ui';ctx.fillText(Math.max(0,Math.ceil(t.hp))+' / '+t.maxhp+' HP',-25,46);
  }
  if(t.expires){ctx.fillStyle='#304d3c';ctx.fillRect(-20,26,40,3);ctx.fillStyle='#dfbc69';ctx.fillRect(-20,26,Math.min(40,(t.expires-state.clock)/50*40),3);}
  ctx.restore();
}
function drawEnemy(e){
  const x=e.x*50,y=e.y*50,wobble=Math.sin(Date.now()/100+e.id),party=e.kind==='party';ctx.save();ctx.translate(x,y);
  if(e.layer==='underground'){
    ctx.rotate(e.angle);ellipse(-12,4,27,11,'#74894b45');const g=ctx.createLinearGradient(0,-12,0,13);g.addColorStop(0,'#dde6ad');g.addColorStop(.35,'#b1c27f');g.addColorStop(1,'#78964e');ellipse(0,wobble,22,12,g);ctx.strokeStyle='#e3ebbc';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(-2,-4+wobble,15,5,0,Math.PI,2*Math.PI);ctx.stroke();ctx.lineWidth=1;
    if(party){ctx.fillStyle='#af81b5';ctx.beginPath();ctx.moveTo(3,-10);ctx.lineTo(11,-21);ctx.lineTo(17,-9);ctx.fill();}
  }else{
    ellipse(3,16,24,8,'#40533626');if(Math.cos(e.angle)<0)ctx.scale(-1,1);
    ellipse(-2,wobble,20,15,e.flash>state.clock?'#f4dca0':party?'#8e7d9b':'#8e7c64');ellipse(18,4+wobble,10,6,'#d2af97');ellipse(10,-3+wobble,2,2,'#2e352d');ellipse(-15,12,6,4,'#bea08a');ellipse(6,14,6,4,'#bea08a');
    ctx.fillStyle=party?'#9c68ae':e.kind==='officer'?'#bb9258':'#58734f';ctx.beginPath();ctx.ellipse(-3,-10,18,10,0,Math.PI,Math.PI*2);ctx.fill();ctx.fillRect(-23,-10,39,4);ellipse(-3,-17,3,3,'#e5ca77');
    if(party){ctx.font='17px system-ui';ctx.fillStyle=e.sober?'#e3d8ad':'#f0d27b';ctx.fillText(e.sober?'✓':'✦',-6,-31);if(!e.sober){ctx.rotate(Math.sin(Date.now()/240+e.id)*.09);ctx.strokeStyle='#cfabc8';ctx.setLineDash([2,5]);ctx.beginPath();ctx.ellipse(-2,-27,22,7,0,0,7);ctx.stroke();ctx.setLineDash([]);}}
  }
  ctx.restore();
  if(e.stun>state.clock){ctx.fillStyle='#fcf1bc';ctx.font='bold 20px system-ui';ctx.fillText('✦',x-8,y-26);}
  if(e.slow>state.clock){ctx.strokeStyle='#bde0e0';ctx.beginPath();ctx.ellipse(x,y+7,26,13,0,0,7);ctx.stroke();}
  if(e.hp<e.maxhp){ctx.fillStyle='#596e43';ctx.fillRect(x-18,y+26,36,3);ctx.fillStyle='#f2d494';ctx.fillRect(x-18,y+26,36*e.hp/e.maxhp,3);}
}
function drawEffects(){
  if(!state)return;const now=performance.now();
  for(const event of state.events){const seen=eventSeen.get(event.id);if(seen===undefined)continue;const age=(now-seen)/1000;if(age<0||age>1.1)continue;const x=event.x*50,y=event.y*50;
    ctx.save();ctx.globalAlpha=1-age/1.1;
    if(event.kind==='fire'){
      const tx=event.tx*50,ty=event.ty*50;
      if(event.weapon==='sound'||event.weapon==='bell'){
        ctx.strokeStyle=event.weapon==='sound'?'#fff6bb':'#e3c4f3';ctx.lineWidth=3;
        for(let i=0;i<3;i++){const radius=((age+i*.18)%1)*event.radius*50;if(radius>5){ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.stroke();}}
        ctx.strokeStyle='#f4db7e';ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();ctx.setLineDash([]);
      }else if(event.weapon==='sprinkler'){
        ctx.strokeStyle='#d8bd70';ctx.fillStyle='#edda9b24';ctx.beginPath();ctx.arc(x,y,event.radius*50*Math.min(1,age*2+.2),0,Math.PI*2);ctx.fill();ctx.stroke();
      }else if(event.weapon==='net'){
        ctx.strokeStyle='#c6d0bc';ctx.lineWidth=5;const spread=Math.max(5,20-age*28);for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(tx+side*spread,ty-17);ctx.lineTo(tx+side*spread,ty+17);ctx.stroke();}
      }else if(event.weapon==='foam'){
        for(let j=0;j<5;j++)ellipse(x+Math.cos(j*1.3)*age*event.radius*35,y+Math.sin(j*1.3)*age*event.radius*35,20+age*18,15+age*12,'#b8cf9b66');
      }else{
        ctx.strokeStyle=event.weapon==='hair'?'#d0aa74':'#f9df9a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();
        if(event.weapon==='gnome'){ellipse(x+(tx-x)*Math.min(1,age*5),y+(ty-y)*Math.min(1,age*5),6,6,'#ffefb5');}
      }
    }
    if(event.kind==='collapse'){
      ctx.save();ctx.translate(x,y);roundRect(-21,6,39,12,5,'#344c3e');roundRect(-15,-11,28,20,3,'#dbb353');roundRect(-10,-23,18,15,3,'#7398a1');ctx.strokeStyle='#dbb353';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(8,-6);ctx.lineTo(28,-27);ctx.lineTo(42,0);ctx.stroke();roundRect(35,-2,18,12,3,'#71867b');ctx.restore();
    }
    if(event.kind==='shovel_hit'||event.kind==='shovel_miss'){ctx.fillStyle='#ffe8a2';ctx.font='bold 24px system-ui';ctx.fillText(event.kind==='shovel_hit'?'PLÖPP!':'DANEBEN',x-25,y-35-age*20);ctx.save();ctx.translate(x,y);ctx.rotate(-.8+Math.sin(Math.min(1,age*3)*Math.PI)*1.1);roundRect(-4,-68,8,70,3,'#d7b984');roundRect(-13,0,26,30,4,'#a9b9a2');ctx.strokeStyle='#fff0bb';ctx.lineWidth=3;ctx.strokeRect(-13,0,26,30);ctx.beginPath();ctx.ellipse(0,-75,10,9,0,0,7);ctx.stroke();ctx.restore();}
    if(event.kind==='hit'||event.kind==='miss'){
      ctx.fillStyle=event.kind==='hit'?'#fff6c9':'#e4e4d3';ctx.font='bold 15px system-ui';ctx.shadowColor='#35513a';ctx.shadowBlur=4;ctx.fillText(event.kind==='hit'?'−'+event.damage:'DANEBEN',x-12,y-28-age*25);ctx.shadowBlur=0;
    }
    if(event.kind==='infrastructure'||event.kind==='destroyed'){
      ctx.fillStyle=event.kind==='destroyed'?'#a34f39':'#e9b16e';ctx.font='bold 13px system-ui';ctx.fillText(event.kind==='destroyed'?'BARRIERE DURCHBROCHEN':'WIRD UNTERGRABEN',x-62,y-35-age*22);
      for(let i=0;i<5;i++)ellipse(x+Math.cos(i)*age*30,y+Math.sin(i)*age*20,5,3,'#b6976e');
    }
    if(['emerge','collapse','repair','foam','repelled','steal','bell'].includes(event.kind)){
      ctx.strokeStyle=event.kind==='repair'?'#eff8be':event.kind==='foam'?'#c5dda7':'#f8e6b5';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,12+age*25,7+age*13,0,0,7);ctx.stroke();
      if(event.kind==='steal'){ctx.fillStyle='#a84c39';ctx.font='bold 20px system-ui';ctx.fillText('−1 BIER',x-35,y-65-age*20);}
      if(event.kind==='repair'){ctx.fillStyle='#ecf8d0';ctx.font='bold 16px system-ui';ctx.fillText('REPARIERT',x-42,y-35-age*20);}
      if(event.kind==='repelled'||event.kind==='bell')for(let j=0;j<7;j++){ctx.fillStyle=['#e7b268','#b38dbb','#d4dfae'][j%3];ctx.fillRect(x+Math.cos(j)*age*40,y-8+Math.sin(j)*age*35,5,3);}
    }
    ctx.restore();
  }
}
function drawWarnings(){
  for(const w of state?.warnings||[]){const x=Math.max(24,Math.min(1176,w.x*50)),y=Math.max(28,Math.min(772,w.y*50));ctx.fillStyle=Math.sin(Date.now()/130)>0?(w.party?'#9965a6':'#bb563b'):'#edba6d';ctx.beginPath();ctx.moveTo(x,y-18);ctx.lineTo(x-16,y+12);ctx.lineTo(x+16,y+12);ctx.closePath();ctx.fill();ctx.fillStyle='#fff8df';ctx.textAlign='center';ctx.font='bold 18px system-ui';ctx.fillText(w.party?'★':'!',x,y+7);ctx.textAlign='left';}
}
function drawHover(){
  if(!me||!state||!['break','wave'].includes(state.phase))return;
  const active=state.towers.find(t=>t.id===(radialTowerId||selected));
  if(active?.range){ctx.strokeStyle='#fff6c2';ctx.fillStyle='#fff8ce0b';ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc((active.x+.5)*50,(active.y+.5)*50,active.range*50,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.setLineDash([]);}
  if(wallStart&&wallEnd){
    const dx=Math.sign(wallEnd.x-wallStart.x),dy=Math.sign(wallEnd.y-wallStart.y),length=Math.abs(wallEnd.x-wallStart.x)+Math.abs(wallEnd.y-wallStart.y)+1;
    let valid=true,hasTunnel=false;
    for(let i=0;i<length;i++){const x=wallStart.x+i*dx,y=wallStart.y+i*dy,free=canWork(x,y)&&!onTerrace(x+.5,y+.5)&&!state.towers.some(t=>t.x===x&&t.y===y)&&!state.hills.some(h=>Math.floor(h.x)===x&&Math.floor(h.y)===y);valid=valid&&free;hasTunnel=hasTunnel||state.tunnels.some(p=>p[0]===x&&p[1]===y);ctx.fillStyle=free?'#fff1a77a':'#c564497a';ctx.fillRect(x*50+2,y*50+2,46,46);}
    valid=valid&&hasTunnel&&state.money>=length*25;
    const x=(wallEnd.x+.5)*50,y=(wallEnd.y+.5)*50;roundRect(Math.max(5,Math.min(1020,x-50)),Math.max(20,y-57),175,25,6,valid?'#284f3c':'#994f3b');ctx.fillStyle='#fff3cf';ctx.font='bold 12px system-ui';ctx.fillText(length+' FELD'+(length===1?'':'ER')+' · '+(length*25)+' Kronkorken',Math.max(15,Math.min(1030,x-40)),Math.max(37,y-40));return;
  }
  if(!hover)return;
  if(mode==='shovel'){const x=hover.px/canvas.clientWidth*24,y=hover.py/canvas.clientHeight*16,target=state.enemies.find(e=>e.layer==='surface'&&Math.hypot(e.x-x,e.y-y)<.65);if(target){ctx.strokeStyle=me.shovel_next<=state.clock?'#ffe7a0':'#be7657';ctx.lineWidth=3;ctx.beginPath();ctx.arc(target.x*50,target.y*50,29,0,Math.PI*2);ctx.stroke();ctx.lineWidth=1;}return;}
  const tower=state.towers.find(t=>t.x===hover.x&&t.y===hover.y),free=canWork(hover.x,hover.y)&&!onTerrace(hover.x+.5,hover.y+.5)&&!state.hills.some(h=>Math.floor(h.x)===hover.x&&Math.floor(h.y)===hover.y);
  ctx.fillStyle=free?'#fff5c45a':'#bb6c5540';ctx.fillRect(hover.x*50,hover.y*50,50,50);
  const range=tower?.range||(mode==='build'?state.catalog[kind].range:0);
  if(range){ctx.strokeStyle='#fffbe4';ctx.fillStyle='#fff6d20b';ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc((hover.x+.5)*50,(hover.y+.5)*50,range*50,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.setLineDash([]);}
}
function draw(){
  requestAnimationFrame(draw);layoutField();maybeOpenHover();ctx.clearRect(0,0,1200,800);
  if(window.gardenWorld?.ready&&!window.gardenWorld.disabled&&state){
    window.gardenWorld.draw(state,{hover,selected,radialTowerId,kind,mode,wallStart,wallEnd,previewChoice:upgradeCandidate,errorSpot,shovelReady:me?.shovel_next<=state.clock,eventSeen,meId:me?.id,tunnelView:$('#tunnelview').checked});return;
  }
  drawTerrain();drawTunnels();drawOwners();drawTerrace();
  if(!state)return;
  for(const h of state.hills)drawHill(h);
  drawCrate();for(const t of state.towers)drawTower(t);
  for(const e of [...state.enemies].sort((a,b)=>a.y-b.y))drawEnemy(e);
  drawEffects();drawWarnings();drawHover();
  if(errorSpot&&errorSpot.until>performance.now()){ctx.strokeStyle='#c94f35';ctx.lineWidth=4;ctx.strokeRect(errorSpot.x*50+2,errorSpot.y*50+2,46,46);ctx.lineWidth=1;}
  if(['won','lost'].includes(state.phase)){
    roundRect(280,290,640,155,15,'#213e33e5');ctx.textAlign='center';ctx.fillStyle='#f7edce';ctx.font='bold 31px Georgia';
    ctx.fillText(state.phase==='lobby'?'Die FREYSE-Gartenwache':state.phase==='won'?'Garten und Bier gerettet!':state.bottles===0?'Der Kasten ist leer!':'Der Rasen braucht Urlaub.',600,351);
    ctx.font='13px system-ui';ctx.fillText(state.phase==='lobby'?'Tunnel, Rosen, Marschmusik. Gemeinsam den Untergrund aufmischen.':'Neue Runde? Der Gastgeber kann das Manöver neu starten.',600,387);ctx.textAlign='left';
  }
}
poll();setInterval(poll,180);draw();
