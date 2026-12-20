// All sound is generated on the first gesture. Slight detuning makes the two
// engines beat against one another as their governors spool up.
const sound = {
  muted:false,
  nextAlarm:0,
  start() {
    if(this.ctx) {
      if(this.ctx.state==='suspended') this.ctx.resume();
      return;
    }
    if(!window.AudioContext) return;
    const ctx=this.ctx=new AudioContext();
    const output=this.output=ctx.createGain();
    output.gain.value=this.muted?0:.32;
    output.connect(ctx.destination);
    this.motors=[0,1].map(()=>{
      const osc=ctx.createOscillator();
      osc.type='triangle';
      const gain=ctx.createGain();
      gain.gain.value=0;
      osc.connect(gain).connect(output);
      osc.start();
      return {osc,gain};
    });
    this.buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const samples=this.buffer.getChannelData(0);
    const noise=randomStream(179);
    for(let i=0;i<samples.length;i++) samples[i]=noise()*2-1;
    this.wind=this.noise(0,750);
  },

  noise(level,frequency,duration) {
    const ctx=this.ctx;
    const source=ctx.createBufferSource();
    const filter=ctx.createBiquadFilter();
    const gain=ctx.createGain();
    filter.frequency.value=frequency;
    gain.gain.value=level;
    source.buffer=this.buffer;
    source.loop=!duration;
    source.connect(filter).connect(gain).connect(this.output);
    source.start();
    if(duration) {
      gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);
      source.stop(ctx.currentTime+duration);
    }
    return gain;
  },

  tone(frequency,delay,duration,volume=.23) {
    const ctx=this.ctx;
    const t=ctx.currentTime+delay;
    const osc=ctx.createOscillator(), g=ctx.createGain();
    osc.frequency.value=frequency;
    g.gain.setValueAtTime(.001,t);
    g.gain.linearRampToValueAtTime(volume,t+.012);
    g.gain.exponentialRampToValueAtTime(.001,t+duration);
    osc.connect(g).connect(this.output);
    osc.start(t);
    osc.stop(t+duration);
  },

  effect(name) {
    if(!this.ctx) return;
    if(name==='drop') this.noise(.84,1550,.56);
    if(name==='pop') this.noise(1.6,470,.25);
    if(name==='crash') this.noise(2.2,970,1.6);
    if(name==='touchdown') {
      this.noise(1.5,205,.7);
      this.tone(65,0,.45,.55);
    }
    const notes={
      mail:[523,659,784,1046], miss:[293,207],
      win:[392,523,659,784,659,784,1046,1318]
    }[name];
    notes?.forEach((n,i)=>this.tone(n,i*.136,.48));
  },

  toggle() {
    this.muted=!this.muted;
    if(this.ctx) this.output.gain.value=this.muted?0:.32;
  },

  update(run) {
    if(!this.ctx) return;
    const t=this.ctx.currentTime, p=run.plane, live=run.screen==='flight';
    this.motors.forEach(({osc,gain},i)=>{
      osc.frequency.setTargetAtTime(50+77*p.power+i*2.15,t,.1);
      gain.gain.setTargetAtTime(live?.12+p.power*.12:0,t,.08);
    });
    this.wind.gain.setTargetAtTime(live?.0016*p.speed+p.storm*.16:0,t,.16);
    if(live && t>this.nextAlarm && (p.stall || p.ice>.48)) {
      this.tone(p.stall?870:580,0,.22);
      this.nextAlarm=t+(p.stall?.36:1.35);
    }
  }
};
