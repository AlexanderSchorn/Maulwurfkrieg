/* Original local music recordings, synchronized playback, procedural fallback and cartoon foley. */
'use strict';
class GardenAudio {
  constructor(){this.scoreBuffers=new Map();this.scoreLoads=new Map();this.scoreFailed=new Set();this.scoreSource=null;this.scoreGain=null;this.scoreKey=null;this.scoreEpoch=0;this.scoreRequest=null;this.clock=window.ServerAudioClock?new window.ServerAudioClock():null;this.syncDelay=0;this.sharedBufferMs=350;this.lastBeat=-1;this.localBeat=-1;this.soundAt=null;this.noiseSeed=null;this.syncCheckAt=0;this.lobbyBuffer=null;this.lobbyLoading=null;this.lobbySource=null;this.lobbyGain=null;this.lobbyEpoch=0;this.ctx=null;this.master=null;this.enabled=false;this.volume=.35;this.step=0;this.state=null;this.lastEvent=0;this.eventReady=false;this.timer=null;this.lastPhase=null;this.lastEffect=0;this.lastHitAt=-100;this.effectPan=0;}
  async toggle(){
    if(!this.ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Dieser Browser unterstützt den Spielton nicht.');this.ctx=new Audio();this.master=this.ctx.createGain();this.master.connect(this.ctx.destination);}
    this.enabled=!this.enabled;
    if(this.enabled){await this.ctx.resume();if(this.clock)await this.clock.start();if(!this.enabled)return false;this.lastBeat=-1;this.localBeat=-1;this.syncLobby();this.syncScore();this.master.gain.setTargetAtTime(this.volume*.25,this.ctx.currentTime,.05);if(!this.timer)this.timer=setInterval(()=>this.pump(),25);}
    else{this.stopLobby();this.stopScore(.06);this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.05);if(this.timer)clearInterval(this.timer);this.timer=null;}
    return this.enabled;
  }
  async syncLobby(force=false){
    if(!this.enabled||this.state?.paused||this.state?.phase!=='lobby'){this.stopLobby();return;}
    if(this.lobbyFailed||this.lobbySource&&!force)return;
    if(force)this.stopLobby();
    const epoch=this.lobbyEpoch;
    try{
      if(!this.lobbyBuffer){
        if(!this.lobbyLoading)this.lobbyLoading=fetch('/audio/lobby.wav').then(r=>{if(!r.ok)throw Error('Lobbymusik fehlt');return r.arrayBuffer();}).then(data=>this.ctx.decodeAudioData(data)).then(buffer=>this.lobbyBuffer=buffer).catch(error=>{this.lobbyLoading=null;throw error;});
        await this.lobbyLoading;
      }
      if(epoch!==this.lobbyEpoch||!this.enabled||this.state?.paused||this.state?.phase!=='lobby'||this.lobbySource)return;
      // +18 dB over the former lobby mix; measured WAV peak stays below 0.47 at full volume.
      const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();source.buffer=this.lobbyBuffer;source.loop=true;source.connect(gain);gain.connect(this.master);gain.gain.setValueAtTime(0,this.ctx.currentTime);gain.gain.setTargetAtTime(6.4,this.ctx.currentTime,.35);let when=this.ctx.currentTime,offset=0;
      if(this.clock&&this.clock.now()!==null&&Number.isFinite(this.state.audio_epoch_ms)){
        const target=Math.max(this.clock.now()+this.clock.outputLatency(this.ctx)*1000+120,this.state.audio_epoch_ms+this.sharedBufferMs+this.syncDelay);
        when=Math.max(this.ctx.currentTime+.02,this.clock.contextTime(this.ctx,target));offset=this.loopPosition(this.clock.serverAtContext(this.ctx,when));
      }
      source.start(when,offset);this.lobbyStart={at:when,offset};this.lobbySource=source;this.lobbyGain=gain;
    }catch(error){if(!this.lobbyFailed){console.warn('Lobbymusik konnte nicht geladen werden:',error.message);this.lobbyFailed=true;}}
  }
  stopLobby(){
    this.lobbyEpoch++;
    if(!this.lobbySource)return;
    const source=this.lobbySource,gain=this.lobbyGain,at=this.ctx.currentTime;
    gain.gain.setTargetAtTime(0,at,.12);source.stop(at+.7);source.onended=()=>{source.disconnect();gain.disconnect();};this.lobbySource=null;this.lobbyGain=null;
  }
  loadScore(key){
    if(this.scoreBuffers.has(key))return Promise.resolve(this.scoreBuffers.get(key));
    if(!this.scoreLoads.has(key))this.scoreLoads.set(key,fetch('/audio/'+key+'.wav').then(r=>{if(!r.ok)throw Error('Musikdatei fehlt');return r.arrayBuffer();}).then(data=>this.ctx.decodeAudioData(data)).then(buffer=>{this.scoreBuffers.set(key,buffer);return buffer;}).catch(error=>{this.scoreFailed.add(key);console.warn('Musik konnte nicht geladen werden:',key,error.message);return null;}));
    return this.scoreLoads.get(key);
  }
  stopScore(fade=.22){
    this.scoreEpoch++;this.scoreRequest=null;
    if(!this.scoreSource)return;
    const source=this.scoreSource,gain=this.scoreGain,at=this.ctx.currentTime;gain.gain.setTargetAtTime(0,at,fade);source.stop(at+fade*6);source.onended=()=>{source.disconnect();gain.disconnect();};this.scoreSource=null;this.scoreGain=null;this.scoreKey=null;
  }
  scorePosition(serverMs,buffer){return ((serverMs-this.state.audio_epoch_ms-this.sharedBufferMs-this.syncDelay)/1000%buffer.duration+buffer.duration)%buffer.duration;}
  async syncScore(force=false){
    const key=this.state?.audio_track;
    if(!this.enabled||this.state?.paused||!key||key==='lobby'){if(this.scoreSource||this.scoreRequest)this.stopScore();return;}
    if(this.scoreFailed.has(key)||!force&&this.scoreRequest===key)return;
    if(!force&&this.scoreKey===key){if(this.scoreRequest){this.scoreEpoch++;this.scoreRequest=null;}return;}
    const generation=++this.scoreEpoch;this.scoreRequest=key;
    const buffer=await this.loadScore(key);
    if(!buffer||generation!==this.scoreEpoch||!this.enabled||this.state?.audio_track!==key)return;
    this.stopScore();this.scoreRequest=null;
    const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(this.master);
    let when=this.ctx.currentTime,offset=0;
    if(this.clock&&this.clock.now()!==null){
      const target=Math.max(this.clock.now()+this.clock.outputLatency(this.ctx)*1000+120,(this.state.audio_track_at_ms||this.state.audio_epoch_ms)+this.sharedBufferMs+this.syncDelay);
      when=Math.max(this.ctx.currentTime+.02,this.clock.contextTime(this.ctx,target));offset=this.scorePosition(this.clock.serverAtContext(this.ctx,when),buffer);
    }
    gain.gain.setValueAtTime(0,when);gain.gain.setTargetAtTime(2.4,when,.22);source.start(when,offset);this.scoreSource=source;this.scoreGain=gain;this.scoreKey=key;this.scoreStart={at:when,offset};
    const next={building:'battle-low','battle-low':'battle-medium','battle-medium':'battle-high'}[key];if(next)this.loadScore(next);
  }
  loopPosition(serverMs){const duration=this.lobbyBuffer.duration;return ((serverMs-this.state.audio_epoch_ms-this.sharedBufferMs-this.syncDelay)/1000%duration+duration)%duration;}
  setSyncDelay(ms){
    const value=Number(ms);if(!Number.isFinite(value))return;
    this.syncDelay=Math.max(-500,Math.min(500,value));this.lastBeat=-1;
    if(this.enabled&&this.state?.phase==='lobby')this.syncLobby(true);else if(this.enabled)this.syncScore(true);
  }
  async resync(){if(this.clock)await this.clock.resync();this.lastBeat=-1;if(this.enabled&&this.state?.phase==='lobby')await this.syncLobby(true);else if(this.enabled)await this.syncScore(true);}
  atTime(when,seed,fn){this.soundAt=when;this.noiseSeed=seed;try{fn();}finally{this.soundAt=null;this.noiseSeed=null;}}
  pump(){
    if(!this.enabled||!this.state||this.state.paused||this.ctx.state!=='running')return;
    if(!this.clock||this.clock.now()===null||!Number.isFinite(this.state.audio_epoch_ms)){
      const beat=Math.floor(this.ctx.currentTime/.25);if(beat!==this.localBeat){this.localBeat=beat;this.beat(beat);}return;
    }
    const now=this.clock.now(),audibleNow=this.clock.serverAtContext(this.ctx,this.ctx.currentTime);
    if(this.state.phase==='lobby'){
      if(now-this.syncCheckAt>2000){
        this.syncCheckAt=now;
        if(!this.lobbySource)this.syncLobby();
        else if(this.ctx.currentTime>=this.lobbyStart.at){
          const duration=this.lobbyBuffer.duration,actual=(this.lobbyStart.offset+this.ctx.currentTime-this.lobbyStart.at)%duration,expected=this.loopPosition(audibleNow);
          const error=((actual-expected+duration*1.5)%duration)-duration/2;if(Math.abs(error)>.035)this.syncLobby(true);
        }
      }return;
    }
    if(this.scoreSource){
      if(now-this.syncCheckAt>2000&&this.ctx.currentTime>=this.scoreStart.at){
        this.syncCheckAt=now;const buffer=this.scoreSource.buffer,duration=buffer.duration,actual=(this.scoreStart.offset+this.ctx.currentTime-this.scoreStart.at)%duration,expected=this.scorePosition(audibleNow,buffer);
        const error=((actual-expected+duration*1.5)%duration)-duration/2;if(Math.abs(error)>.035)this.syncScore(true);
      }return;
    }
    const epoch=this.state.audio_epoch_ms+this.sharedBufferMs+this.syncDelay;
    const first=Math.max(0,Math.ceil((audibleNow+20-epoch)/250)),last=Math.floor((audibleNow+150-epoch)/250);
    if(this.lastBeat<first-1)this.lastBeat=first-1;
    for(let i=Math.max(first,this.lastBeat+1);i<=last;i++){
      const when=Math.max(this.ctx.currentTime+.005,this.clock.contextTime(this.ctx,epoch+i*250));
      this.atTime(when,i+1,()=>this.beat(i));this.lastBeat=i;
    }
  }
  setVolume(v){this.volume=v;if(this.ctx&&this.enabled)this.master.gain.setTargetAtTime(v*.25,this.ctx.currentTime,.05);}
  connect(node){
    if(this.ctx.createStereoPanner){const panner=this.ctx.createStereoPanner();panner.pan.value=this.effectPan||0;node.connect(panner);panner.connect(this.master);}else node.connect(this.master);
  }
  tone(freq,duration=.12,type='sine',level=.2,delay=0,end=null){
    if(!this.enabled||!this.ctx||this.ctx.state!=='running')return;
    const at=(this.soundAt??this.ctx.currentTime)+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(Math.max(20,freq),at);if(end)o.frequency.exponentialRampToValueAtTime(Math.max(20,end),at+duration);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,level),at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g);this.connect(g);o.start(at);o.stop(at+duration+.02);
  }
  noise(duration=.13,level=.2,lowpass=1200,delay=0){
    if(!this.enabled||!this.ctx||this.ctx.state!=='running')return;
    const at=(this.soundAt??this.ctx.currentTime)+delay,buffer=this.ctx.createBuffer(1,Math.floor(this.ctx.sampleRate*duration),this.ctx.sampleRate),data=buffer.getChannelData(0);
    let seed=this.noiseSeed;
    for(let i=0;i<data.length;i++){if(seed!==null)seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=((seed===null?Math.random():seed/4294967296)*2-1)*(1-i/data.length);}
    const source=this.ctx.createBufferSource(),filter=this.ctx.createBiquadFilter(),gain=this.ctx.createGain();source.buffer=buffer;filter.type='lowpass';filter.frequency.value=lowpass;gain.gain.value=level;source.connect(filter);filter.connect(gain);this.connect(gain);source.start(at);
  }
  update(s){
    if(this.state&&s.clock<this.state.clock){this.lastEvent=0;this.eventReady=false;}
    const reset=this.state&&s.audio_epoch_ms!==this.state.audio_epoch_ms;
    const scoreChanged=this.state?.audio_track!==s.audio_track;
    const changed=this.state?.phase!==s.phase||this.state?.paused!==s.paused;this.state=s;
    if(reset){this.stopLobby();this.stopScore();this.lastBeat=-1;this.lastEvent=0;this.eventReady=false;}
    if(changed||reset||this.enabled&&s.phase==='lobby'&&!this.lobbySource&&!this.lobbyLoading)this.syncLobby();
    if(changed||scoreChanged||reset)this.syncScore();
    if(!this.eventReady){this.lastEvent=s.events.at(-1)?.id||0;this.eventReady=true;return;}
    for(const e of s.events){
      if(e.id>this.lastEvent&&s.clock-e.at<1.5){
        if(this.clock&&this.clock.now()!==null&&Number.isFinite(e.audio_at_ms)&&this.ctx&&this.enabled){
          const target=e.audio_at_ms+this.sharedBufferMs+this.syncDelay,at=this.clock.contextTime(this.ctx,target);
          if(at>=this.ctx.currentTime-.15)this.atTime(Math.max(this.ctx.currentTime+.005,at),e.id,()=>this.effect(e.kind,e.weapon,e.x,e.y));
        }else this.effect(e.kind,e.weapon,e.x,e.y);
      }
      this.lastEvent=Math.max(this.lastEvent,e.id);
    }
  }
  beat(index=null){
    const s=this.state;if(!s||s.paused||!this.enabled||this.scoreSource)return;
    const i=index??this.step++,wave=s.wave||1,boss=s.specials.length>0;
    if(s.phase==='lobby')return;
    if(s.phase==='won'||s.phase==='lost')return;
    const building=s.phase==='break'||(s.phase==='wave'&&s.enemies.length===0&&s.remaining>0);
    if(building){
      // A deeper, busier rumble as later waves approach.
      if(i%4===0){this.noise(.8,.07+wave*.018,110+wave*35);this.tone(40+wave*3,.7,'sine',.08+wave*.012);}
      if(i%Math.max(2,10-wave)===0)this.tone(82.4,.18,'triangle',.08,null,61.7);
      return;
    }
    const bass=[73.42,73.42,110,98,73.42,82.41,65.41,73.42];
    if(i%2===0){this.tone(bass[(i/2|0)%bass.length],.19,'triangle',.18);this.tone(110,.09,'sine',.26,0,38);}
    if(i%4===2)this.noise(.12,.22,2200);
    if(i%2===1)this.noise(.035,.07,5200);
    const melody=boss?[293.66,311.13,369.99,293.66,440,415.3,311.13,246.94]:[293.66,0,293.66,329.63,349.23,329.63,293.66,220,246.94,0,246.94,261.63,293.66,246.94,220,0];
    const note=melody[i%melody.length];if(note)this.tone(note,.13,boss?'sawtooth':'triangle',boss?.075:.11);
    if(boss&&i%8===0){this.tone(146.83,.42,'sawtooth',.06);this.tone(174.61,.42,'sawtooth',.05);this.tone(220,.42,'sawtooth',.04);}
    if(i%8===0&&wave>=2){this.tone(146.83,.3,'triangle',.06);this.tone(220,.27,'square',.018,.02);}
    if(wave>=4&&i%4===3)this.noise(.08,.1,1600);
  }
  moleVoice(exit=false){
    const variant=(this.noiseSeed||0)%3,base=exit?1450:1150+variant*110;
    if(exit){this.tone(base,.26,'sine',.72,0,350);this.tone(base*.7,.13,'triangle',.28,.13,220);}
    else{this.tone(base,.12,'sine',.68,0,base*1.5);this.tone(base*1.5,.11,'sine',.32,.08,base*.65);}
  }
  effect(kind,weapon,x=12,y=8){
    if(!this.enabled)return;
    const now=this.soundAt??this.ctx.currentTime;
    if(['fire','spawn','burrow'].includes(kind)&&now-this.lastEffect<.12)return;
    if(kind==='hit'){if(now-this.lastHitAt<.07)return;this.lastHitAt=now;}
    this.lastEffect=now;this.effectPan=window.gardenWorld?.ready&&!window.gardenWorld.disabled?window.gardenWorld.panFor(x,y):Math.max(-.8,Math.min(.8,(x/24-.5)*1.6));
    if(kind==='fire'){if(weapon==='sound')this.tone(340,.2,'sine',.15,0,180);else this.tone(500,.06,'triangle',.08,0,300);}
    else if(kind==='shovel_hit'){this.noise(.11,.2,600);this.tone(220,.18,'sine',.2,0,720);this.tone(900,.12,'sine',.12,.1,1300);}
    else if(kind==='denied'){this.tone(240,.09,'triangle',.25,0,170);this.tone(170,.09,'triangle',.18,.1,130);}
    else if(kind==='shovel_miss'){this.noise(.12,.12,450);this.tone(170,.1,'triangle',.08,0,100);}
    else if(kind==='refill'){[660,880,1100].forEach((f,i)=>this.tone(f,.14,'sine',.13,i*.09));}
    else if(kind==='shovel_ready')this.tone(420,.22,'triangle',.15,0,660);
    else if(kind==='hit'){this.tone(650,.045,'triangle',.15,0,270);this.moleVoice(false);}
    else if(kind==='repelled'){this.moleVoice(true);this.noise(.08,.14,700,.12);}
    else if(kind==='emerge'){this.noise(.24,.15,480);this.tone(540,.14,'sine',.14,.06,890);}
    else if(kind==='burrow'||kind==='spawn')this.noise(.16,.08,260);
    else if(kind==='party'){[520,780,640,1040].forEach((f,i)=>this.tone(f,.11,'triangle',.16,i*.09,f*1.18));}
    else if(kind==='steal'){[740,587,440].forEach((f,i)=>this.tone(f,.13,'triangle',.18,i*.13));this.tone(160,.22,'sine',.2,.1,80);}
    else if(kind==='warning'){this.tone(146.83,.7,'sawtooth',.06);this.tone(155.56,.7,'sawtooth',.045);this.noise(.7,.12,180);}
    else if(kind==='foam'){this.noise(.55,.15,700);this.tone(410,.4,'sine',.07,0,810);}
    else if(kind==='bell'){[784,988,1175].forEach((f,i)=>this.tone(f,.28,'sine',.2,i*.08));}
    else if(kind==='infrastructure'||kind==='destroyed'){this.noise(.2,.14,420);}
    else if(kind==='collapse'){this.noise(.45,.27,350);this.tone(70,.4,'sine',.2,0,30);}
    else if(['build','upgrade','repair'].includes(kind)){this.noise(.06,.2,700);this.tone(kind==='repair'?523:330,.12,'triangle',.16,.06,kind==='repair'?784:440);}
    else if(kind==='coin')this.tone(1100,.18,'sine',.13,0,1600);
    else if(['won','clear','start','help'].includes(kind)){[261.63,329.63,392,523.25].forEach((f,i)=>this.tone(f,.22,'triangle',.15,i*.13));}
    else if(kind==='lost'){[293.66,261.63,220,146.83].forEach((f,i)=>this.tone(f,.35,'triangle',.16,i*.22));}
    else if(kind==='repel')this.tone(310,.2,'sine',.13,0,900);
    this.effectPan=0;
  }
}
window.gardenAudio=new GardenAudio();
