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
const structural={};
const document={querySelector:s=>s.startsWith('#')?ids[s.slice(1)]:(structural[s]||(structural[s]=new Node())),querySelectorAll:s=>nodes.filter(n=>n.className.split(' ').includes(s.slice(1))),createElement:create,createTextNode:s=>String(s),addEventListener(){},activeElement:null,body:new Node('body')};
const storage=new Map([['freyse-token',fixture.token],['freyse-id',fixture.id]]),requests=[];
document.body.dataset={};document.documentElement=new Node();
let now=1000;

const sandbox={document,location:{pathname:'/master',search:''},URLSearchParams,window:{},performance:{now:()=>now},localStorage:{getItem:k=>storage.get(k)},gardenAudio:{update(){},toggle:async()=>true,setVolume(){}},requestAnimationFrame(){},setInterval(){},confirm:()=>false,Math,Date,Map,Set,console,
fetch:async(url,options)=>{assert(!options,'TV must never send commands');return {ok:true,json:async()=>fixture.state};}};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(__dirname+'/public/master.js','utf8'),sandbox);
vm.runInContext(fs.readFileSync(__dirname+'/public/app.js','utf8'),sandbox);
(async()=>{
 await new Promise(resolve=>setImmediate(resolve));
 assert(document.body.className.includes('master-mode'));assert(document.body.className.includes('master-compact'));assert.equal(ids.viewmode.value,'3d');const toggle=nodes.find(n=>n.attrs['aria-pressed']==='true'&&n.textContent==='Alle Statistiken');assert(toggle);toggle.onclick();assert(!document.body.className.includes('master-compact'));toggle.onclick();assert(document.body.className.includes('master-compact'));
 assert.equal(vm.runInContext('me',sandbox),null,'Viewer must not adopt stored player identity');
 assert.equal(vm.runInContext('token',sandbox),null);
 await vm.runInContext("act('reset')",sandbox);
 assert.equal(structural['.game-body'].children.length,1);
 const master=sandbox.window.gardenMaster;
 fixture.state.bottles=13;fixture.state.players[0].name='<img src=x onerror=alert(1)>';master.update(fixture.state);
 const bottleNodes=nodes.filter(n=>n.className.split(' ').includes('tv-bottle'));
 assert.equal(bottleNodes.length,20);assert.equal(bottleNodes.filter(n=>n.className.includes('empty')).length,7);
 assert(nodes.some(n=>n.textContent==='<img src=x onerror=alert(1)>'),'Names rendered as text');
 master.offline();assert.equal(nodes.find(n=>n.className==='tv-stale').hidden,false);master.update(fixture.state);assert.equal(nodes.find(n=>n.className==='tv-stale').hidden,true);
 assert.equal(structural['.game-shell'].children[0].children.length,2);
 fixture.state.phase='lobby';fixture.state.clock=0;fixture.state.players=[];fixture.state.log='Neue Runde';master.update(fixture.state);
 assert(nodes.some(n=>n.textContent==='Neue Runde'));
 console.log('Master view: read-only identity, zero commands, live stats, bottle slots, safe text, reconnection and reset passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});
