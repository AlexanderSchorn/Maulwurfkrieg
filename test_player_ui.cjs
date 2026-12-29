/* Offline DOM integration: moves real HTML controls, verifies navigation and player/TV separation. No browser used. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.style={};this.events={};this.hidden=false;this.open=false;this._text='';this.className='';this.classList={add:c=>this.classList.toggle(c,true),toggle:(c,force)=>{const a=new Set(this.className.split(' ').filter(Boolean)),v=force??!a.has(c);v?a.add(c):a.delete(c);this.className=[...a].join(' ');return v;}};}
 append(...items){for(const node of items){if(node.parentElement)node.parentElement.children=node.parentElement.children.filter(n=>n!==node);node.parentElement=this;this.children.push(node);}}
 replaceChildren(...items){this.children=[];this.append(...items);}
 set textContent(s){this._text=String(s);this.children=[];}get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
 setAttribute(k,v){if(k==='id')this.id=v;if(k==='class')this.className=v;this.attrs[k]=String(v);}getAttribute(k){return this.attrs[k]??null;}
 addEventListener(type,fn){this.events[type]=fn;}
 getBoundingClientRect(){return {left:20,top:20,right:660,bottom:540};}
 showModal(){this.open=true;}close(){this.open=false;}focus(){doc.activeElement=this;}click(){this.onclick?.();}
 matches(s){return s[0]==='#'?this.id===s.slice(1):s[0]==='.'?this.className.split(' ').includes(s.slice(1)):this.tagName===s;}
 querySelectorAll(selector){const parts=selector.split(' '),all=[];function walk(n){for(const c of n.children){all.push(c);walk(c);}}walk(this);return all.filter(n=>{if(!n.matches(parts.at(-1)))return false;let p=n.parentElement;for(let i=parts.length-2;i>=0;i--){while(p&&!p.matches(parts[i]))p=p.parentElement;if(!p)return false;p=p.parentElement;}return true;});}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
 cloneNode(deep){const n=new Element(this.tagName);n._text=this._text;n.className=this.className;if(deep)for(const c of this.children)n.append(c.cloneNode(true));return n;}
}
function makeDocument(){const root=new Element('root'),stack=[root];const html=fs.readFileSync(__dirname+'/public/index.html','utf8');for(const m of html.matchAll(/<\/?([a-z][a-z0-9-]*)([^>]*)>|([^<]+)/gi)){if(m[3]){stack.at(-1)._text+=m[3];continue;}const [token,tag,attributes]=m;if(token.startsWith('</')){while(stack.length>1&&stack.at(-1).tagName!==tag)stack.pop();if(stack.length>1)stack.pop();continue;}const n=new Element(tag);for(const [,key,value]of attributes.matchAll(/([\w-]+)(?:="([^"]*)")?/g)){n.setAttribute(key,value??'');if(key==='hidden')n.hidden=true;}stack.at(-1).append(n);if(!['meta','link','input','br','hr','img'].includes(tag))stack.push(n);}root.body=root.querySelector('body');root.createElement=tag=>new Element(tag);return root;}
let doc=makeDocument();const original={};for(const id of ['audio','volume','viewmode','quality','tunnelview','factorform','players','assignments','help','leave','investment','buildtools','caretools','garden'])original[id]=doc.querySelector('#'+id);
const window={innerHeight:900,matchMedia:()=>({matches:false}),addEventListener(){}};
vm.runInNewContext(fs.readFileSync(__dirname+'/public/player-ui.js','utf8'),{document:doc,window});
assert.equal(original.viewmode.value,'2d');
for(const [id,node]of Object.entries(original))assert.equal(doc.querySelector('#'+id),node,'Control identity retained: '+id);
assert.equal(original.buildtools.parentElement.id,'weapon-scroll');assert.equal(original.caretools.parentElement.id,'weapon-scroll');
assert.equal(original.volume.parentElement.parentElement.id,'settings-page-audio');assert.equal(original.viewmode.parentElement.parentElement.id,'settings-page-graphics');assert.equal(original.factorform.parentElement.id,'settings-page-beds');
const quick=doc.querySelector('.quick-view');let switched=false;original.viewmode.onchange=()=>switched=true;original.viewmode.value='3d';quick.children[1].click();assert(switched);assert.equal(original.viewmode.value,'2d');assert.equal(quick.children[1].getAttribute('aria-pressed'),'true');
const dialog=doc.querySelector('#settings-dialog');doc.querySelector('#settings-open').click();assert(dialog.open);doc.querySelector('#settings-close').click();assert(!dialog.open);
const tab=doc.querySelector('#settings-tab-team');tab.click();assert.equal(tab.getAttribute('aria-selected'),'true');assert(!doc.querySelector('#settings-page-team').hidden);assert(doc.querySelector('#settings-page-audio').hidden);
tab.focus();let prevented=false;doc.querySelector('.settings-tabs').events.keydown({key:'ArrowRight',preventDefault(){prevented=true;}});assert(prevented);assert.equal(doc.activeElement.id,'settings-tab-beds');
const arsenal=doc.querySelector('#arsenal-toggle');arsenal.click();assert.equal(arsenal.getAttribute('aria-expanded'),'false');arsenal.click();assert.equal(arsenal.getAttribute('aria-expanded'),'true');
for(let i=0;i<8;i++)original.players.append(new Element('div'));window.gardenPlayerUI.update({players:new Array(8)},{});assert.equal(original.players.children.filter(n=>!n.hidden).length,4);const pager=doc.querySelector('#settings-page-team .settings-pager');pager.children[2].click();assert(original.players.children[0].hidden);assert(!original.players.children[7].hidden);
window.innerHeight=600;window.gardenPlayerUI.update({players:new Array(8)},{});assert.equal(original.players.children.filter(n=>!n.hidden).length,3);
window.innerHeight=400;window.gardenPlayerUI.update({players:new Array(8)},{});assert.equal(original.players.children.filter(n=>!n.hidden).length,1);
window.gardenAudio={enabled:false,syncDelay:0,setSyncDelay(v){this.syncDelay=Math.max(-500,Math.min(500,Number(v)));},async resync(){this.resynced=true;}};
vm.runInNewContext(fs.readFileSync(__dirname+'/public/audio-sync-ui.js','utf8'),{document:doc,window,localStorage:{getItem:()=>null,setItem(){}},setInterval(){}});
const correction=doc.querySelector('#audio-sync-delay');assert(correction);correction.value='120';correction.onchange();assert.equal(window.gardenAudio.syncDelay,120);assert(doc.querySelector('#settings-page-audio .audio-sync-controls'));
const masterDoc=makeDocument(),masterWindow={gardenMaster:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/public/player-ui.js','utf8'),{document:masterDoc,window:masterWindow});assert(!masterWindow.gardenPlayerUI);assert(!masterDoc.querySelector('#settings-dialog'));
console.log('Player HUD integration passed: original controls, arsenal-only scroll container, settings pages, modal controls, keyboard tabs, roster pagination and TV separation. Layout/GPU not visually tested.');
