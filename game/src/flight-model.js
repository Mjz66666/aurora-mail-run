// A coordinated turn converts bank to heading rate. Speed stays in knots on the panel.
const KNOT = .514444;
function newAircraft() {
  return {
    x:0, y:100, z:0, heading:0, bank:0, pitch:0, speed:96, climb:0,
    lever:.61, power:.61, fuel:100, ice:0, stall:false, storm:0
  };
}

function windAt(world, p, time) {
  const w = world.route.wind;
  return {
    x:w*(.65*cos(p.z*.002)+.38*sin(time*.46)+.18*cos(p.x*.008)),
    z:w*(.43*sin(p.z*.003+time*.12)-.16)
  };
}

function updateIce(world, p, dt) {
  p.storm = 0;
  for (const cell of world.cells) {
    p.storm = max(p.storm, clamp((cell.radius-distance(cell,p))/90,0,1));
  }
  const cold = p.y>65 ? p.storm : 0;
  p.ice = clamp(p.ice + dt*(cold*world.route.ice - (1-cold)*(p.y<65?.065:.012)),0,1);
}

function fly(world, p, input, time, dt) {
  updateIce(world,p,dt);
  p.lever = clamp(p.lever + input.throttle*dt*.38,0,1);
  p.power = mix(p.power,p.lever,1-Math.exp(-dt*1.7));
  p.fuel = max(0,p.fuel-dt*(.128+p.power*.324));
  const response = 1-.54*p.ice;
  const turbulence = sin(time*4.1)*p.storm*.044;
  p.bank = mix(p.bank,input.roll*.86+turbulence,1-Math.exp(-dt*3.5*response));
  p.stall = p.speed < 47+15*p.ice+6*abs(p.bank);
  const nose = p.stall ? -.31 : input.pitch*.265;
  p.pitch = mix(p.pitch,nose,1-Math.exp(-dt*3.3*response));
  const cruise = 34+102*p.power-85*p.pitch-9*abs(p.bank)-13*p.ice;
  p.speed = mix(p.speed,cruise,1-Math.exp(-dt*.37));
  const airspeed = p.speed*KNOT;
  p.heading = wrap(p.heading + dt*12*Math.tan(p.bank)/max(21,airspeed),TAU);
  p.climb = airspeed*sin(p.pitch) - p.ice*1.5 - max(0,69-p.speed)*.125;
  if (p.stall) p.climb = min(-9,p.climb);
  p.y = min(640,p.y + p.climb*dt);
  const wind = windAt(world,p,time);
  p.x += (airspeed*cos(p.pitch)*sin(p.heading)+wind.x)*dt;
  p.z += (airspeed*cos(p.pitch)*cos(p.heading)+wind.z)*dt;
}

function landingGrade(p, field) {
  const sink = max(0,-p.climb);
  if (abs(p.x-field.x)>45 || p.z<field.z || p.z>field.z+runwayLength) return null;
  if (abs(angle(p.heading))>20*DEG || abs(p.bank)>.38 || p.speed<48 || p.speed>86 || sink>6) return null;
  if (sink<1.1 && abs(p.x-field.x)<12) return {name:'Feather',points:600};
  if (sink<2.6) return {name:'Smooth',points:450};
  if (sink<4.1) return {name:'Firm',points:300};
  return {name:'Hard',points:150};
}
