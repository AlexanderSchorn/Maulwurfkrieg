/* Offline DOM/Canvas contract test: no real browser, origin, screenshot or network. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process');
const python=`import json
from server import Game
g=Game();a=g.command(dict(action='join',name='Anna'));b=g.command(dict(action='join',name='Ben'));g.command(dict(action='start',token=a['token']));g.command(dict(action='invest',token=a['token'],amount=50));g.pending=1;g.begin_wave()
for i,kind in enumerate(g.public()['catalog']):g.command(dict(action='build',token=a['token'],kind=kind,x=i,y=8))
g.spawn(dict(x=1.5,y=6.5,kind='column',variant=None));g.spawn(dict(x=3.5,y=6.5,kind='party',variant='dancer'));g.emerge(g.enemies[-1]);g.event('fire',1.5,8.5,weapon='sound',tx=1.5,ty=6.5,radius=3);g.event('hit',1.5,6.5,damage=13,weapon='sound');g.event('infrastructure',2.5,8.5,damage=5);g.towers[2]['hp']=50
print(json.dumps(dict(state=g.public(),token=a['token'],id=a['id'])))`;
const fixture=JSON.parse(cp.execFileSync('python3',['-B','-c',python],{cwd:__dirname,encoding:'utf8'}));
const nodes=[];
class Node{
  constructor(tag='div'){this.tagName=tag;this.children=[];this.style={};this.attrs={};this.className='';this._text='';this.hidden=false;this.value='5';this.disabled=false;this.clientWidth=1000;this.clientHeight=666;this.classList={toggle:(c,force)=>{const set=new Set(this.className.split(' ').filter(Boolean));const on=force===undefined?!set.has(c):force;on?set.add(c):set.delete(c);this.className=[...set].join(' ');return on;},add:c=>{this.className+=' '+c;}};nodes.push(this);}
  append(...items){this.children.push(...items);}
  replaceChildren(...items){this.children=items;this._text='';}
  set textContent(text){this._text=String(text);this.children=[];}
  get textContent(){return this._text+this.children.map(n=>typeof n==='string'?n:n.textContent).join('');}
  setAttribute(k,v){this.attrs[k]=String(v);}
  getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight};}
  setPointerCapture(){this.captured=true;}
  hasPointerCapture(){return !!this.captured;}
  releasePointerCapture(){this.captured=false;}
}
const html=fs.readFileSync(__dirname+'/public/index.html','utf8'),ids={};
for(const [,id] of html.matchAll(/id="([^"]+)"/g)){assert(!ids[id],'Duplicate ID');ids[id]=new Node();}
const canvas=ids.garden;canvas.width=1200;canvas.height=800;canvas.parentElement=new Node();
let drawCalls=0;
const gradient={addColorStop(){}};
const drawing=new Proxy({measureText(t){return {width:String(t).length*6};},createLinearGradient(){return gradient;}},{get(t,k){if(k in t)return t[k];return (...args)=>{for(const a of args)if(typeof a==='number')assert(Number.isFinite(a),'Non-finite canvas coordinate');drawCalls++;};},set(t,k,v){t[k]=v;return true;}});
canvas.getContext=()=>drawing;
const care=[new Node('button'),new Node('button')];care[0].dataset={action:'repair'};care[1].dataset={action:'collapse'};care.forEach(n=>n.className='care-tool');
// dataset is needed on dynamically created tool buttons too.
const create=tag=>{const n=new Node(tag);n.dataset={};return n;};
const document={querySelector:s=>ids[s.slice(1)],querySelectorAll:s=>nodes.filter(n=>n.className.split(' ').includes(s.slice(1))),createElement:create,createTextNode:s=>String(s),addEventListener(){},activeElement:null,body:new Node('body')};
const storage=new Map([['freyse-token',fixture.token],['freyse-id',fixture.id]]),requests=[];
let now=1000;
const sandbox={document,window:{},performance:{now:()=>now},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},gardenAudio:{update(){},toggle:async()=>true,setVolume(){}},requestAnimationFrame(){},setInterval(){},confirm:()=>false,Math,Date,Map,Set,console,
fetch:async(url,options)=>{if(options){const action=JSON.parse(options.body);requests.push(action);if(action.action==='buy_shovel'){fixture.state.players[0].shovel_until=fixture.state.clock+8;fixture.state.players[0].shovel_next=fixture.state.clock;}if(action.action==='buy_beer')fixture.state.bottles++;return {ok:true,json:async()=>({})};}return {ok:true,json:async()=>fixture.state};}};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(__dirname+'/public/app.js','utf8'),sandbox);
const run=code=>vm.runInContext(code,sandbox);
const event=(x,y)=>({clientX:x,clientY:y,pointerId:1,preventDefault(){},stopPropagation(){}});
(async()=>{
  await new Promise(resolve=>setImmediate(resolve));
  ids.focus.onclick();assert(document.body.className.includes('focus-mode'));assert.equal(ids.focus.attrs['aria-pressed'],'true');ids.focus.onclick();assert(!document.body.className.includes('focus-mode'));
  assert.equal(run("moneyText('12 M$ / Maulwurfdollars')"),'12 Kronkorken / Kronkorken');
  assert.match(ids.marks.textContent,/50/);assert.match(ids.ownership.textContent,/Rasen: alle/);
  assert.equal(run('canWork(1,8)'),true);assert.equal(run('canWork(3,12)'),false);
  run('draw()');assert(drawCalls>1000);
  const tower=fixture.state.towers.find(t=>t.kind==='sound');
  canvas.onmousemove(event((tower.x+.5)/24*1000,(tower.y+.5)/16*666));
  now+=499;run('maybeOpenHover()');assert(ids.radial.hidden,'Hover must wait 500ms');now+=1;run('maybeOpenHover()');
  let options=ids.radial.children.filter(n=>n.className==='radial-option');assert.equal(options.length,2);assert.match(options[0].textContent,/30 Kronkorken/);assert.match(options[0].attrs['aria-label'],/Trefferschaden/);
  await options[0].onclick(event(0,0));assert(!requests.some(r=>r.action==='upgrade'),'Preview must not purchase');const confirmUpgrade=ids['upgrade-context'].children.find(n=>n.className==='upgrade-confirm');assert(confirmUpgrade&&!confirmUpgrade.disabled);assert.match(ids['upgrade-context'].textContent,/13 → 22/);await confirmUpgrade.onclick();assert(requests.some(r=>r.action==='upgrade'&&r.choice==='power'&&r.id===tower.id));
  for(const [x,y] of [[0,0],[23,0],[0,15],[23,15],[12,1]]){
    tower.x=x;tower.y=y;canvas.onmousemove(event((x+.5)/24*1000,(y+.5)/16*666));options=ids.radial.children.filter(n=>n.className==='radial-option');assert.equal(options.length,2);
    const positions=options.map(n=>[parseFloat(n.style.left),parseFloat(n.style.top)]);
    for(const [px,py] of positions){assert(px>=65&&px<=935);assert(py>=40&&py<=626);}
    assert(Math.abs(positions[0][0]-positions[1][0])>=118||Math.abs(positions[0][1]-positions[1][1])>=66,'Upgrade options overlap');
  }
  fixture.state.money=500;await ids['buy-shovel'].onclick();const surfaced=fixture.state.enemies.find(e=>e.layer==='surface');await canvas.onclick(event(surfaced.x/24*1000,surfaced.y/16*666));assert(requests.some(r=>r.action==='shovel_hit'&&r.id===surfaced.id));fixture.state.bottles=19;await ids['buy-beer'].onclick();assert.equal(fixture.state.bottles,20);assert(requests.some(r=>r.action==='buy_beer'));
  tower.x=0;tower.y=8;
  run("kind='wall';mode='build';selected=null;radialTowerId=null;");
  const from=event(1.5/24*1000,1.5/16*666),to=event(12.5/24*1000,1.5/16*666);
  canvas.onpointerdown(from);canvas.onpointermove(to);run('draw()');await canvas.onpointerup(to);
  const roll=requests.find(r=>r.kind==='wall');assert(roll);assert.equal(roll.x,1);assert.equal(roll.ex,5);assert.equal(roll.ey,1);
  now+=2000;run('draw()'); // Transient events age on local time even during planning.
  assert.match(html,/<nav class="command-dock"[\s\S]*id="advance"[\s\S]*id="reset"/);
  assert.match(fs.readFileSync(__dirname+'/public/style.css','utf8'),/\.command-dock\{position:fixed/);
  const originalFetch=sandbox.fetch;let releaseStart,starts=0;
  fixture.state.phase='break';fixture.state.paused=false;fixture.state.wave=0;fixture.state.total_waves=8;fixture.state.revision=100;fixture.state.server_instance='buttons';sandbox.incoming=structuredClone(fixture.state);run('applyState(incoming)');
  sandbox.fetch=async(url,options)=>{if(options){starts++;return new Promise(resolve=>{releaseStart=resolve;});}return originalFetch(url,options);};
  const first=ids.advance.onclick();const duplicates=Array.from({length:4},()=>ids.advance.onclick());
  assert.equal(starts,1,'Five clicks issue one wave request');assert.equal(ids.advance.attrs['aria-busy'],'true');assert(ids.advance.disabled);run('renderUI()');assert(ids.advance.disabled,'Poll must not re-enable a pending control');
  const accepted={...structuredClone(fixture.state),phase:'wave',wave:1,revision:101};releaseStart({ok:true,json:async()=>({state:accepted})});await first;await Promise.all(duplicates);
  assert.equal(run('state.wave'),1);assert.equal(run('state.phase'),'wave');assert(ids.advance.hidden,'Accepted start appears immediately');
  run('applyState(incoming)');assert.equal(run('state.phase'),'wave','An older poll cannot undo the accepted action');sandbox.fetch=originalFetch;
  for(const [action,buttonId,inputId,label,phase]of [['invest','invest','investment','Investieren','break'],['waves','set-waves','wavecount','Übernehmen','lobby']]){
    const before={...structuredClone(accepted),phase,revision:run('state.revision')+1};before.players[0].marks=20;sandbox.formState=before;run('applyState(formState)');ids[buttonId].textContent=label;ids[inputId].value='7';
    let release,posts=0;sandbox.fetch=async(url,options)=>{if(options){posts++;return new Promise(resolve=>release=resolve);}return originalFetch(url,options);};
    const request=run(action==="invest"?"act('invest',{amount:7})":"act('waves',{count:7})");
    assert.equal(ids[buttonId].textContent,label,'Form button retains its label during request');assert(ids[inputId].disabled);assert(ids[buttonId].disabled);run('renderUI()');assert(ids[inputId].disabled);assert.equal(ids[buttonId].textContent,label);assert.equal(ids[inputId].value,'7');
    const duplicate=run(action==="invest"?"act('invest',{amount:7})":"act('waves',{count:7})");assert.equal(posts,1);
    release({ok:true,json:async()=>({state:{...before,total_waves:action==='waves'?7:8,revision:before.revision+1}})});await request;await duplicate;
    assert.equal(ids[buttonId].textContent,label,'Form button label remains after success');assert(!ids[inputId].disabled);assert(!ids[buttonId].disabled);
    const rejected=run(action==="invest"?"act('invest',{amount:7})":"act('waves',{count:7})");release({ok:false,json:async()=>({error:'Testfehler'})});await rejected;assert.equal(ids[buttonId].textContent,label,'Label also survives a failed request');assert(!ids[inputId].disabled);
  }
  sandbox.fetch=originalFetch;
  const feedback={...structuredClone(accepted),phase:'wave',money:0,revision:run('state.revision')+1};feedback.players[0].shovel_until=feedback.clock+8;feedback.players[0].shovel_next=feedback.clock;sandbox.feedback=feedback;run('applyState(feedback)');
  assert(!ids['spade-action'].hidden);assert.match(ids['spade-label'].textContent,/8.0 s/);await ids['spade-action'].onclick();assert.equal(ids['spade-action'].attrs['aria-pressed'],'true');
  const priorRequests=requests.length;await run("act('build',{kind:'sound',x:1,y:1})");assert.equal(requests.length,priorRequests,'Insufficient funds explain the error before issuing a command');assert(!ids['action-error'].hidden);assert.match(ids['action-error-text'].textContent,/Es fehlen 35 Kronkorken/);
  await run("act('repair',{x:3,y:12})");assert.match(ids['action-error-text'].textContent,/zugeteilt/);assert.match(ids['action-error-text'].textContent,/reparieren/);assert(run('errorSpot.until>performance.now()'));
  ids['dismiss-error'].onclick();assert(ids['action-error'].hidden);
  console.log('Offline frontend contracts passed: drawing calls, shared permissions, radial upgrades, corner layout, wall drag and fixed command dock. No browser visual test.');
})().catch(error=>{console.error(error);process.exitCode=1;});
