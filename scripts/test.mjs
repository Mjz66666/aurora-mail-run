// Run the exact local script order and state machine, with a no-op Canvas surface.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const game = new URL('../game/',import.meta.url);
const read = name => readFileSync(new URL(name,game),'utf8');
const files = [...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(match=>match[1]);
const sources = files.map(path=>[path,read(path)]);
const noop=()=>{};
const brush={addColorStop:noop};
function load(query) {
  const context = new Proxy({globalAlpha:1}, {
    get(obj,key) {
      if(key in obj) return obj[key];
      if(key.startsWith('create')) return ()=>brush;
      return noop;
    }
  });
  const canvas={getContext:()=>context,addEventListener:noop};
  const env={
    document:{createElement:()=>canvas,getElementById:()=>canvas},
    location:{search:query},URLSearchParams,addEventListener:noop,requestAnimationFrame:noop
  };
  env.window=env;
  createContext(env);
  for(const [filename,source] of sources) runInContext(source,env,{filename});
  return expression=>runInContext(expression,env);
}

let count=0;
function check(title,condition) {
  assert.ok(condition,title);
  count++;
  console.log('ok',count,'-',title);
}
for(const shot of ['title','drop','cockpit','win']) {
  const readState=load('?shot='+shot+'&seed=7');
  check(shot+' renders synchronously',readState('window.__shot')===shot);
}
const evaluate=load('');
evaluate(`
  const level={pitch:0,roll:0,throttle:0};
  const world=makeWorld(7,routes[1]);
  function exercise(p,controls,n) {
    for(let i=0;i<n;i++) fly(world,p,controls,i*STEP,STEP);
    return p;
  }
`);
function test(name,body) {
  check(name,evaluate('(()=>{'+body+'})()'));
}
test('coordinated bank turns right',`
  const p=exercise(newAircraft(),{...level,roll:.8},120);
  return p.heading>.2 && p.heading<1 && p.x>0;`);
test('stall lowers the nose',`
  const p=newAircraft();
  p.speed=41;
  exercise(p,level,3);
  return p.stall && p.pitch<0 && p.climb<0;`);
test('propeller governor spools behind throttle',`
  const p=exercise(newAircraft(),{...level,throttle:1},45);
  return p.lever>p.power && p.power>.61 && p.speed>96;`);
test('pitch trades speed for height',`
  const p=exercise(newAircraft(),{...level,pitch:1},120);
  return p.y>115 && p.speed<95;`);
test('storm icing accumulates and melts low or clear',`
  const p={...newAircraft(),...world.cells[0]};
  updateIce(world,p,10);
  const high=p.ice;
  p.y=45;
  updateIce(world,p,1);
  const low=p.ice;
  p.y=175;
  p.z=0;
  updateIce(world,p,1);
  return high>.2 && high>low && low>p.ice;`);
test('prediction matches parachute drift to touchdown',`
  const b=releaseParcel(newAircraft());
  const expected=forecast(world,b,0);
  let i=0;
  while(!fall(world,b,i++*STEP) && i<1800) {}
  return b.open && i<1800 && abs(b.x)>5 && b.z>60 && distance(expected,b)<1e-7;`);
test('four delivery bands include boundary hits',`
  return [20,46,85,86].map(n=>gradeDrop(n).name).join()==='Bullseye,Close,Delivered,Missed';`);
test('sink rate grades and runway limits',`
  const p={...newAircraft(),...world.runway,speed:64};
  const grades=[.9,2,4,5].map(rate=>landingGrade({...p,climb:-rate},world.runway).name);
  const bad=[{x:50},{heading:.61},{climb:-7},{speed:110},{bank:.5},{speed:41}];
  return grades.join()==='Feather,Smooth,Firm,Hard' && bad.every(o=>!landingGrade({...p,...o},world.runway));`);
test('seeded forest repeats across cold caches',`
  const tile=seed=>JSON.stringify(terrainTile(makeWorld(seed,routes[1]),1,3));
  return tile(7)===tile(7) && tile(7)!==tile(8);`);
test('receipt reconciles deliveries, landing, time and fuel',`
  const r=makeScene('win',7);
  return score(r).total===2750+600+147*2+59*3;`);
test('route selection, pause, help and restart',`
  act('arrowdown');act('enter');act('p');act('h');act('escape');
  if(run.screen!=='pause') return false;
  act('r');
  return run.routeIndex===1 && run.screen==='flight' && run.time===0;`);
test('fuel, clock and impact end a flight',`
  return ['fuel','remaining','y'].every((key,i)=>{
    const r=newRun(0,7);
    (i===1?r:r.plane)[key]=0;
    updateRun(r,level);
    return r.screen==='loss' && r.reason;
  });`);
test('first delivery plays through from takeoff',`
  const r=newRun(0,7);
  for(let n=0;n<2100;n++) {
    if(n===975) drop(r);
    updateRun(r,level);
  }
  return r.screen==='flight' && r.log.length===1 && r.crates===4 && !r.box;`);
// A reference pilot uses only stick, throttle and release. It must get the
// ordinary route from the starting state to a graded landing without a teleport.
for(let routeIndex=0;routeIndex<3;routeIndex++) {
  const result=evaluate(`(()=>{
    const r=newRun(${routeIndex},7);
    const p=r.plane, field=r.world.runway;
    let command=level;
    for(let frame=0;frame<18000 && r.screen==='flight';frame++) {
      if(frame%12===0) {
        const goal=destination(r);
        const target=r.box?(r.world.stops[r.log.length+1]||field):goal;
        const final=target===field;
        const wind=windAt(r.world,p,r.time);
        const dx=target.x-p.x, dz=target.z-p.z;
        const course=atan2(dx,max(final?240:180,dz));
        const heading=course-wind.x/(p.speed*KNOT);
        const height=final?clamp((dz+220)*.055,-2,82):82;
        const power=final && dz<770?.31:.65;
        const trim=clamp((height-p.y)*.025,-.22,.22);
        command={
          roll:clamp(angle(heading-p.heading)*2.3,-.85,.85),
          pitch:trim, throttle:clamp((power-p.lever)*10,-1,1)
        };
        if(!r.box && !final && distance(p,goal)<180) {
          const parcel=forecast(r.world,releaseParcel(p),r.time);
          if(distance(parcel,goal)<47) drop(r);
        }
      }
      updateRun(r,command);
    }
    return [r.screen,r.reason,r.log.length,r.landing?.name,r.time,r.plane.x,r.plane.z,r.plane.y];
  })()`);
  console.log(result);
  check('route '+(routeIndex+1)+' completed with a graded approach',result[0]==='win');
}
console.log(count+' checks passed');
