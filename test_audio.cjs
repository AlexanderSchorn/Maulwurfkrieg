/* Offline audio scheduling smoke test. No browser, audio device or network used. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
let oscillators=0,buffers=0;const sources=[];let loads=0;const pans=[];
class Param{
  constructor(){this.value=0;}
  valid(v,t){assert(Number.isFinite(v));assert(Number.isFinite(t));assert(t>=0);}
  setValueAtTime(v,t){this.valid(v,t);}
  exponentialRampToValueAtTime(v,t){this.valid(v,t);assert(v>0);}
  setTargetAtTime(v,t,c){this.valid(v,t);assert(c>0);this.value=v;}
}
function audioNode(){return {connect(){},start(t){assert(Number.isFinite(t));},stop(t){assert(Number.isFinite(t));},gain:new Param(),frequency:new Param()};}
class AudioContext{
  constructor(){this.currentTime=1;this.sampleRate=8000;this.state='running';this.destination={};}
  resume(){this.state='running';return Promise.resolve();}
  createGain(){return audioNode();}
  createOscillator(){oscillators++;return audioNode();}
  createBuffer(channels,size){assert(size>0);buffers++;const data=new Float32Array(size);return {getChannelData(){return data;}};}
  decodeAudioData(){return Promise.resolve({duration:31.4});}
  createBufferSource(){const n=audioNode();n.disconnect=()=>{};sources.push(n);return n;}
  createBiquadFilter(){return audioNode();}
  createStereoPanner(){const n=audioNode();n.pan={set value(v){assert(v>=-1&&v<=1);pans.push(v);}};return n;}
}
const sandbox={console,fetch:async()=>{loads++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)};},window:{AudioContext},setInterval(){return 1;},clearInterval(){},Math,Float32Array};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(__dirname+'/public/audio.js','utf8'),sandbox);
(async()=>{
  const audio=sandbox.window.gardenAudio;assert.equal(await audio.toggle(),true);audio.setVolume(.5);
  for(const kind of ['shovel_ready','shovel_hit','shovel_miss','refill','fire','infrastructure','destroyed','hit','repelled','emerge','burrow','party','steal','warning','foam','bell','collapse','build','upgrade','repair','coin','won','clear','help','lost','repel']){audio.lastEffect=-100;audio.effect(kind);}
  for(const phase of ['lobby','break','wave','won','lost']){
    audio.update({phase,wave:5,clock:10,enemies:[{}],remaining:1,specials:[],events:[]});
    for(let i=0;i<20;i++)audio.beat();
    audio.state.specials=[{id:'sprinter'}];for(let i=0;i<20;i++)audio.beat();
  }
  audio.update({phase:'lobby',wave:0,clock:0,enemies:[],remaining:0,specials:[],events:[]});
  await audio.syncLobby();assert(audio.lobbySource?.loop);assert.equal(audio.lobbyGain.gain.value,6.4);
  const wav=fs.readFileSync(__dirname+'/public/audio/lobby.wav');let peak=0;for(let offset=12;offset+8<=wav.length;){const length=wav.readUInt32LE(offset+4);if(wav.toString('ascii',offset,offset+4)==='data'){for(let i=offset+8;i<offset+8+length;i+=2)peak=Math.max(peak,Math.abs(wav.readInt16LE(i))/32768);break;}offset+=8+length+(length%2);}
  assert(peak>0);assert(peak*audio.lobbyGain.gain.value*.25<.5,'Lobby keeps headroom at full volume');assert.equal(loads,1);const lobby=audio.lobbySource;
  await audio.syncLobby();assert.equal(audio.lobbySource,lobby,'Only one loop may play');
  const lobbyOsc=oscillators;audio.beat();assert.equal(oscillators,lobbyOsc,'No procedural lobby drone');
  audio.setVolume(.2);audio.update({...audio.state,phase:'break'});assert.equal(audio.lobbySource,null,'Leaving lobby stops loop');
  audio.update({...audio.state,phase:'lobby'});await audio.syncLobby();assert(audio.lobbySource);assert.equal(loads,1,'Decoded music reused');
  await audio.toggle();assert.equal(audio.lobbySource,null);await audio.toggle();await audio.syncLobby();assert(audio.lobbySource);
  audio.lastEffect=-100;audio.effect('fire','sound',0,8);audio.lastEffect=-100;audio.effect('fire','sound',24,8);assert(pans.includes(-.8));assert(pans.includes(.8));assert.equal(audio.effectPan,0);
  audio.lastEffect=-100;audio.lastHitAt=-100;audio.effect('fire','sound');const afterShot=oscillators;audio.effect('hit','sound');assert(oscillators>=afterShot+3,'Shot must not suppress the impact squeak');
  const afterHit=oscillators;audio.effect('repelled');assert(oscillators>=afterHit+2,'Exit has a distinct vocal cue');
  assert(oscillators>50);assert(buffers>10);
  audio.state={...audio.state,clock:10};audio.lastEvent=500;audio.update({phase:'lobby',wave:0,clock:0,enemies:[],remaining:0,specials:[],events:[]});assert.equal(audio.lastEvent,0);
  assert.equal(await audio.toggle(),false);const before=oscillators;audio.effect('won');audio.beat();assert.equal(oscillators,before);
  console.log('Audio scheduling passed: effects, march, boss score, buildup, volume, mute and round reset.');
})().catch(error=>{console.error(error);process.exitCode=1;});
