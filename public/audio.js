/* Original procedural score and cartoon foley. No external samples or tracking. */
'use strict';
class GardenAudio {
  constructor(){this.ctx=null;this.master=null;this.enabled=false;this.volume=.35;this.step=0;this.state=null;this.lastEvent=0;this.eventReady=false;this.timer=null;this.lastPhase=null;this.lastEffect=0;this.effectPan=0;}
  async toggle(){
    if(!this.ctx){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Dieser Browser unterstützt den Spielton nicht.');this.ctx=new Audio();this.master=this.ctx.createGain();this.master.connect(this.ctx.destination);}
    this.enabled=!this.enabled;
    if(this.enabled){await this.ctx.resume();this.master.gain.setTargetAtTime(this.volume*.25,this.ctx.currentTime,.05);if(!this.timer)this.timer=setInterval(()=>this.beat(),250);this.effect('start');}
    else{this.master.gain.setTargetAtTime(0,this.ctx.currentTime,.05);if(this.timer)clearInterval(this.timer);this.timer=null;}
    return this.enabled;
  }
  setVolume(v){this.volume=v;if(this.ctx&&this.enabled)this.master.gain.setTargetAtTime(v*.25,this.ctx.currentTime,.05);}
  connect(node){
    if(this.ctx.createStereoPanner){const panner=this.ctx.createStereoPanner();panner.pan.value=this.effectPan||0;node.connect(panner);panner.connect(this.master);}else node.connect(this.master);
  }
  tone(freq,duration=.12,type='sine',level=.2,delay=0,end=null){
    if(!this.enabled||!this.ctx||this.ctx.state!=='running')return;
    const at=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.setValueAtTime(Math.max(20,freq),at);if(end)o.frequency.exponentialRampToValueAtTime(Math.max(20,end),at+duration);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,level),at+.012);g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g);this.connect(g);o.start(at);o.stop(at+duration+.02);
  }
  noise(duration=.13,level=.2,lowpass=1200,delay=0){
    if(!this.enabled||!this.ctx||this.ctx.state!=='running')return;
    const at=this.ctx.currentTime+delay,buffer=this.ctx.createBuffer(1,Math.floor(this.ctx.sampleRate*duration),this.ctx.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(1-i/data.length);
    const source=this.ctx.createBufferSource(),filter=this.ctx.createBiquadFilter(),gain=this.ctx.createGain();source.buffer=buffer;filter.type='lowpass';filter.frequency.value=lowpass;gain.gain.value=level;source.connect(filter);filter.connect(gain);this.connect(gain);source.start(at);
  }
  update(s){
    if(this.state&&s.clock<this.state.clock){this.lastEvent=0;this.eventReady=false;}
    this.state=s;
    if(!this.eventReady){this.lastEvent=s.events.at(-1)?.id||0;this.eventReady=true;return;}
    for(const e of s.events){if(e.id>this.lastEvent&&s.clock-e.at<1.5)this.effect(e.kind,e.weapon,e.x,e.y);this.lastEvent=Math.max(this.lastEvent,e.id);}
  }
  beat(){
    const s=this.state;if(!s||!this.enabled)return;
    const i=this.step++,wave=s.wave||1,boss=s.specials.length>0;
    if(s.phase==='lobby'){if(i%16===0)this.tone(196,.45,'triangle',.08);return;}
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
  effect(kind,weapon,x=12,y=8){
    if(!this.enabled)return;
    const now=this.ctx.currentTime;
    if(['fire','hit','spawn','burrow'].includes(kind)&&now-this.lastEffect<.12)return;
    this.lastEffect=now;this.effectPan=window.gardenWorld?.ready&&!window.gardenWorld.disabled?window.gardenWorld.panFor(x,y):Math.max(-.8,Math.min(.8,(x/24-.5)*1.6));
    if(kind==='fire'){if(weapon==='sound')this.tone(340,.2,'sine',.15,0,180);else this.tone(500,.06,'triangle',.08,0,300);}
    else if(kind==='shovel_hit'){this.noise(.11,.2,600);this.tone(220,.18,'sine',.2,0,720);this.tone(900,.12,'sine',.12,.1,1300);}
    else if(kind==='shovel_miss'){this.noise(.12,.12,450);this.tone(170,.1,'triangle',.08,0,100);}
    else if(kind==='refill'){[660,880,1100].forEach((f,i)=>this.tone(f,.14,'sine',.13,i*.09));}
    else if(kind==='shovel_ready')this.tone(420,.22,'triangle',.15,0,660);
    else if(kind==='hit')this.tone(650,.07,'triangle',.12,0,270);
    else if(kind==='repelled'){this.tone(900,.16,'sine',.22,0,1450);this.tone(1200,.12,'sine',.12,.1,480);}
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
