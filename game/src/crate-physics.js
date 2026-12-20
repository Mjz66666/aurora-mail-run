// Prediction and delivery share the same fixed step. The chute first catches the
// forward slipstream, then slows the parcel to the local speed of the air.
const STEP = 1/60;

function releaseParcel(p) {
  const v = p.speed*KNOT*cos(p.pitch);
  return {x:p.x, y:p.y-1, z:p.z, vx:sin(p.heading)*v, vz:cos(p.heading)*v,
    vy:p.climb-1, age:0, open:false};
}

function fall(world, box, time) {
  box.age += STEP;
  box.open = box.age>=1.05;
  const drift = windAt(world,box,time);
  const drag = box.open ? 1.15 : .09;
  box.vx += (drift.x-box.vx)*drag*STEP;
  box.vz += (drift.z-box.vz)*drag*STEP;
  box.vy += (-9.81-box.vy*(box.open?1.32:.06))*STEP;
  box.x += box.vx*STEP;
  box.z += box.vz*STEP;
  box.y += box.vy*STEP;
  return box.y<=groundHeight(world,box.x,box.z);
}

function forecast(world, box, time) {
  const ghost = {...box};
  for (let i=0; i<6000; i++) {
    if (fall(world,ghost,time+i*STEP)) break;
  }
  return ghost;
}

function gradeDrop(metres) {
  if (metres<=20) return {name:'Bullseye',points:1000};
  if (metres<=46) return {name:'Close',points:750};
  if (metres<=85) return {name:'Delivered',points:500};
  return {name:'Missed',points:0};
}
