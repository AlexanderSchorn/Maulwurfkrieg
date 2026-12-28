/* Shared monotonic server clock, estimated from low-RTT request midpoints.
   No reliance on device date/time settings; AudioContext schedules the actual samples. */
'use strict';
class ServerAudioClock{
  constructor(){this.offset=null;this.samples=[];this.rtt=null;this.lastSample=0;this.timer=null;this.busy=false;}
  localNow(){return performance.now();}
  now(){return this.offset===null?null:this.localNow()+this.offset;}
  async sample(){
    const start=this.localNow();
    const options={cache:'no-store'};if(typeof AbortSignal!=='undefined'&&AbortSignal.timeout)options.signal=AbortSignal.timeout(2500);
    const response=await fetch('/api/time',options);if(!response.ok)throw Error('Zeitserver nicht erreichbar');
    const data=await response.json(),end=this.localNow(),rtt=end-start;
    if(!Number.isFinite(data.server_ms)||rtt<0||rtt>1500)throw Error('Zeitmessung ungenau');
    this.samples=this.samples.filter(s=>end-s.at<30000);this.samples.push({at:end,rtt,offset:data.server_ms-(start+end)/2});this.samples=this.samples.slice(-12);
    const best=this.samples.reduce((a,b)=>a.rtt<=b.rtt?a:b);this.offset=best.offset;this.rtt=best.rtt;this.lastSample=end;return true;
  }
  async resync(count=4){
    if(this.busy)return false;this.busy=true;let ok=false;
    try{for(let i=0;i<count;i++){try{await this.sample();ok=true;}catch(error){break;}}}finally{this.busy=false;}return ok;
  }
  async start(){if(!this.timer)this.timer=setInterval(()=>this.resync(1),5000);await this.resync();}
  outputLatency(ctx){return Math.max(0,Number(ctx.outputLatency)||0)+Math.max(0,Number(ctx.baseLatency)||0);}
  contextTime(ctx,serverMs){
    const localTarget=serverMs-this.offset,now=this.localNow();
    if(ctx.getOutputTimestamp){const t=ctx.getOutputTimestamp();if(t.contextTime>0&&Number.isFinite(t.performanceTime)&&Math.abs(now-t.performanceTime)<2000)return t.contextTime+(localTarget-t.performanceTime)/1000;}
    return ctx.currentTime+(localTarget-now)/1000-this.outputLatency(ctx);
  }
  serverAtContext(ctx,contextTime){
    const now=this.localNow();
    if(ctx.getOutputTimestamp){const t=ctx.getOutputTimestamp();if(t.contextTime>0&&Number.isFinite(t.performanceTime)&&Math.abs(now-t.performanceTime)<2000)return t.performanceTime+(contextTime-t.contextTime)*1000+this.offset;}
    return now+this.offset+(contextTime-ctx.currentTime+this.outputLatency(ctx))*1000;
  }
}
window.ServerAudioClock=ServerAudioClock;
