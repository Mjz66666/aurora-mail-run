// Fixed exhibition states use the same terrain, physics, HUD and result renderer
// as a live route. No assets, clocks or animation callbacks need to settle.
function makeScene(name,seed,index=0) {
  const r=newRun(name==='drop'||name==='win'?1:index,seed);
  const p=r.plane;
  const field=r.world.runway;
  r.time=3.6;
  if(name==='title') {
    r.screen='title';
    Object.assign(p,{speed:112,y:142,bank:-.18,power:.74,lever:.74,fuel:96,ice:.07,climb:1.2});
  } else if(name==='drop') {
    r.log.push({...gradeDrop(11),error:11});
    const goal=destination(r);
    r.time=44;
    r.remaining-=44;
    r.crates--;
    Object.assign(p,{x:goal.x-26,z:goal.z-88,y:107,fuel:81,speed:101,ice:.16});
    drop(r);
    for(let i=0;i<428;i++) updateRun(r,{pitch:0,roll:i>380?-.45:0,throttle:0});
  } else if(name==='cockpit' || name==='win') {
    r.log=r.world.stops.map((s,i)=>({...gradeDrop([9,32,14][i]),error:[9,32,14][i]}));
    r.crates-=r.log.length;
    r.time=123;
    r.remaining-=123;
    Object.assign(p,{x:2,z:field.z-155,y:23,speed:71,pitch:-.046,climb:-1.8,
      fuel:59,ice:.03,lever:.34,power:.35});
    if(name==='win') {
      r.screen='win';
      Object.assign(p,{z:field.z+107,y:0,pitch:0,speed:0,power:0,lever:0,climb:0,ice:0});
      r.landing={name:'Feather',points:600};
    }
  }
  return r;
}

function render(run) {
  const v=camera(run);
  const shake=run.shake*8;
  local(sin(run.time*71)*shake,cos(run.time*99)*shake);
  drawLandscape(v,run);
  landingLights(v,run);
  drawSkiplane(run);
  if(run.box) {
    const b=run.box;
    const q=project(v,b.x,b.y,b.z);
    if(q) drawParcel(q.x,q.y,clamp(q.scale*.71,.54,1.45),b.open,sin(b.age*2)*.11);
  }
  weather(run);
  c.restore();
  if(run.screen==='title') titleScreen(run);
  else if(run.screen==='win'||run.screen==='loss') debrief(run);
  else if(run.screen==='flight') flightOverlay(run,v);
  panel(run);
  if(run.screen==='pause'||run.screen==='help') guide(run);
}

const params=new URLSearchParams(location.search);
const requested=params.get('shot');
const fixed=['title','drop','cockpit','win'].includes(requested);
const seed=Number(params.get('seed')??7) || 7;
let run=makeScene(fixed?requested:'title',seed);
let last=0, accumulator=0;
function frame(now) {
  const elapsed=last?min(.15,(now-last)/1000):0;
  last=now;
  accumulator+=elapsed;
  while(accumulator>=STEP) {
    if(run.screen==='flight') updateRun(run,controls());
    else if(run.screen==='title') run.time+=STEP;
    else if(run.screen==='loss' && run.shake>0) {
      run.time+=STEP;
      run.shake-=STEP;
    }
    accumulator-=STEP;
  }
  window.__shot=run.screen;
  sound.update(run);
  render(run);
  requestAnimationFrame(frame);
}

render(run);
window.__shot=fixed?requested:run.screen;
if(!fixed) {
  bindInput();
  requestAnimationFrame(frame);
}
