/* Independent virtual devices with unrelated clocks, network latencies and audio outputs. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function device({wall=200000,perfOffset=0,contextOrigin=0,latency=.05,rtt=20}={}){
 const d={wall,perfOffset,contextOrigin,latency,rtt,nodes:[],logs:[],drift:0};
 class Param{constructor(){this.value=0;}setValueAtTime(v,t){this.value=v;}setTargetAtTime(v,t){this.value=v;}exponentialRampToValueAtTime(v,t){this.value=v;}}
 function node(type){const n={kind:type,type,connect(){},disconnect(){},gain:new Param(),frequency:new Param(),start(at,offset=0){this.started={at,offset};d.logs.push(this);},stop(at){this.stopped=at;}};d.nodes.push(n);return n;}
 class AudioContext{
  constructor(){this.state='running';this.sampleRate=8000;this.destination={};this.baseLatency=.01;this.outputLatency=latency-.01;d.ctx=this;}
  get currentTime(){return (d.wall-contextOrigin)/1000+d.drift;}
  resume(){return Promise.resolve();}
  getOutputTimestamp(){return{contextTime:this.currentTime-latency,performanceTime:d.wall+perfOffset};}
  createGain(){return node('gain');}createBufferSource(){return node('buffer');}createOscillator(){return node('oscillator');}createBiquadFilter(){return node('filter');}
  createBuffer(channels,size){return{getChannelData(){return new Float32Array(size);}};}
  decodeAudioData(){return Promise.resolve({duration:31.4});}
 }
 const sandbox={window:{AudioContext},performance:{now:()=>d.wall+perfOffset},Math,Float32Array,console,setInterval(){return 1;},clearInterval(){},fetch:async(url)=>{
  if(url==='/api/time'){const stamp=d.wall+d.rtt/2;d.wall+=d.rtt;return {ok:true,json:async()=>({server_ms:stamp})};}
  return {ok:true,arrayBuffer:async()=>new ArrayBuffer(16)};
 }};
 vm.createContext(sandbox);for(const file of ['audio-sync.js','audio.js'])vm.runInContext(fs.readFileSync(__dirname+'/public/'+file,'utf8'),sandbox);
 d.audio=sandbox.window.gardenAudio;return d;
}
function state(phase='lobby',epoch=190000){return{phase,audio_epoch_ms:epoch,wave:2,clock:10,enemies:[{}],remaining:2,specials:[],events:[]};}
function positionAt(d,server){const a=d.audio;const ctxAt=a.clock.contextTime(d.ctx,server);return ((a.lobbyStart.offset+ctxAt-a.lobbyStart.at)%31.4+31.4)%31.4;}
async function settle(){await new Promise(r=>setImmediate(r));}
(async()=>{
 const a=device({perfOffset:-150000,contextOrigin:100000,latency:.035,rtt:8}),b=device({wall:205000,perfOffset:850000,contextOrigin:180000,latency:.18,rtt:70});
 for(const d of [a,b]){d.audio.update(state());await d.audio.toggle();await settle();assert(d.audio.lobbySource);assert(Math.abs(d.audio.clock.now()-d.wall)<.001);}
 assert(Math.abs(positionAt(a,210000)-positionAt(b,210000))<1e-8,'Late joiners have identical playheads despite unrelated device clocks and output latencies');
 assert.notEqual(a.audio.lobbyStart.offset,b.audio.lobbyStart.offset,'Late join starts at the shared offset, not zero');
 const oldOffset=a.audio.clock.offset;a.rtt=400;await a.audio.clock.sample();assert.equal(a.audio.clock.offset,oldOffset,'Slow network samples do not displace a better measurement');
 a.audio.setSyncDelay(200);await settle();const shifted=positionAt(a,210000);assert(Math.abs(((positionAt(b,210000)-shifted+31.4)%31.4)-.2)<1e-8,'Positive correction delays this device');
 a.audio.setSyncDelay(0);await settle();
 for(const d of [a,b]){d.wall=210000;d.logs=[];d.audio.update(state('wave'));d.audio.lastBeat=-1;for(let i=0;i<13;i++){d.wall=210000+i*25;d.audio.pump();}}
 const notesA=a.logs.filter(n=>n.kind==='oscillator'),notesB=b.logs.filter(n=>n.kind==='oscillator');assert(notesA.length>0&&notesB.length>0);
 const beatTimeA=a.audio.clock.serverAtContext(a.ctx,notesA[0].started.at),beatTimeB=b.audio.clock.serverAtContext(b.ctx,notesB[0].started.at);
 // Pump at the same audible horizon: device latency may select the following beat; their grid is identical.
 assert(Math.abs((beatTimeA-beatTimeB)%250)<.001);assert(Math.abs((beatTimeA-190350)%250)<.001);
 const count=a.logs.length;a.audio.pump();assert.equal(a.logs.length,count,'Repeated scheduler pump must not duplicate a beat');
 // The same server effect is rendered at the same audible instant.
 for(const d of [a,b]){d.wall=211000;d.logs=[];d.audio.lastEffect=-100;d.audio.update({...state('wave'),clock:11,events:[{id:1,at:11,audio_at_ms:211000,kind:'refill',x:12,y:8}]});}
 for(const d of [a,b]){const n=d.logs.find(n=>n.kind==='oscillator');assert(n);assert(Math.abs(d.audio.clock.serverAtContext(d.ctx,n.started.at)-211350)<.001);}
 // Recorded building/battle cues share the same loop playhead and replace procedural music.
 for(const d of [a,b]){d.audio.update({...state('break'),audio_track:'building',audio_track_at_ms:211000});await settle();assert.equal(d.audio.scoreKey,'building');assert(!d.audio.lobbySource);}
 function scoreAt(d,server){const a=d.audio,duration=a.scoreSource.buffer.duration;return ((a.scoreStart.offset+a.clock.contextTime(d.ctx,server)-a.scoreStart.at)%duration+duration)%duration;}
 assert(Math.abs(scoreAt(a,215000)-scoreAt(b,215000))<1e-8);
 for(const d of [a,b]){
  const building={...state('break'),audio_track:'building',audio_track_at_ms:211000},high={...state('wave'),audio_track:'battle-high',audio_track_at_ms:211200};
  d.audio.update(high);d.audio.update(building);await settle();assert.equal(d.audio.scoreKey,'building','Fast changes cancel obsolete pending loads');
  d.audio.update(high);await settle();assert.equal(d.audio.scoreKey,'battle-high');d.logs=[];d.audio.pump();assert(!d.logs.some(n=>n.kind==='oscillator'),'No duplicate procedural score');
 }
 assert(Math.abs(scoreAt(a,215000)-scoreAt(b,215000))<1e-8);
 // Reconnection / wake: skip old beats, never replay a backlog.
 a.wall+=60000;a.logs=[];a.audio.pump();assert(a.logs.length<20);
 a.audio.update(state('lobby',a.wall));await settle();assert(a.audio.lobbySource);const before=a.audio.lobbySource;a.drift=.1;a.wall+=2500;a.audio.pump();await settle();assert.notEqual(a.audio.lobbySource,before,'Clock drift triggers playhead correction');
 const resetEpoch=a.wall+1;a.audio.update(state('lobby',resetEpoch));await settle();assert.equal(a.audio.state.audio_epoch_ms,resetEpoch);assert(a.audio.lobbySource);
 a.audio.setSyncDelay(-9999);assert.equal(a.audio.syncDelay,-500);a.audio.setSyncDelay(NaN);assert.equal(a.audio.syncDelay,-500);
 console.log('Audio sync passed: two independent devices, late join, network jitter, shared loop phase, output latency, common beat/event timestamps, calibration, wake, drift and reset. No physical speaker test.');
})().catch(e=>{console.error(e);process.exitCode=1;});
