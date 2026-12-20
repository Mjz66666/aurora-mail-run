// One manifest entry can be in transit at a time. A miss leaves the stop active
// for a second pass, so the last delivery always has to arrive before touchdown.
function newRun(routeIndex, seed) {
  const route = routes[routeIndex];
  return {
    world:makeWorld(seed,route), routeIndex, plane:newAircraft(), time:0,
    remaining:route.time, crates:route.stops+route.spares, log:[], box:null,
    message:'', flash:0, shake:0, landing:null, screen:'flight', reason:''
  };
}

function destination(run) {
  return run.world.stops[run.log.length] || run.world.runway;
}

function score(run) {
  const post = run.log.reduce((sum,item)=>sum+item.points,0);
  const skis = run.landing?.points || 0;
  const bonus = run.landing ? floor(run.remaining)*2 + round(run.plane.fuel)*3 : 0;
  return {post, skis, bonus, total:post+skis+bonus};
}

function notice(run, text) {
  run.message = text;
  run.flash = 3;
}

function drop(run) {
  if (run.box || !run.crates || destination(run)===run.world.runway) return;
  if (distance(run.plane,destination(run))>450) {
    notice(run,'MOVE WITHIN 450 M TO RELEASE');
    return;
  }
  run.crates--;
  run.box = releaseParcel(run.plane);
  run.shake = .16;
  run.flash = 0;
  sound.effect('drop');
}

function lose(run, reason) {
  run.reason = reason;
  run.screen = 'loss';
  run.shake = .5;
  sound.effect('crash');
}

function updateRun(run,input) {
  const {world,plane:p,box} = run;
  fly(world,p,input,run.time,STEP);
  run.remaining -= STEP;
  run.flash -= STEP;
  run.shake = max(0,run.shake-STEP);
  if (box) {
    const closed = !box.open;
    const landed = fall(world,box,run.time);
    if (closed && box.open) sound.effect('pop');
    if (landed) {
      const error = distance(box,destination(run));
      const grade = gradeDrop(error);
      run.box = null;
      if (grade.points) {
        run.log.push({...grade,error:round(error)});
        notice(run,grade.name.toUpperCase()+'   +'+grade.points+'   /   '+round(error)+' M');
        sound.effect('mail');
      } else {
        run.shake = .22;
        notice(run,'MISSED   /   TURN BACK FOR ANOTHER PASS');
        sound.effect('miss');
        if (run.crates < world.stops.length-run.log.length) return lose(run,'Out of parcels');
      }
    }
  }
  run.time += STEP;
  if (run.remaining<=0) return lose(run,'Time expired');
  if (!p.fuel) return lose(run,'Fuel exhausted');
  if (p.y<=groundHeight(world,p.x,p.z)) {
    p.y = groundHeight(world,p.x,p.z);
    if (destination(run)!==world.runway) return lose(run,'Terrain impact');
    run.landing = landingGrade(p,world.runway);
    if (!run.landing) return lose(run,'Unsafe touchdown');
    run.screen = 'win';
    p.bank = p.pitch = p.speed = p.power = p.lever = p.climb = 0;
    sound.effect('touchdown');
    sound.effect('win');
  }
}
