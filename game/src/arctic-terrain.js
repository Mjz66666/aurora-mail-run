// Metres east and north. The runway is cut straight into the frozen river mouth.
const routes = [
  { name:'Frostvale', level:'EASY', wind:2, ice:0.016, time:300, stops:2, spares:3 },
  { name:'Lantern Pass', level:'NORMAL', wind:5, ice:0.032, time:270, stops:3, spares:2 },
  { name:'Whiteout', level:'EXPERT', wind:9, ice:0.049, time:245, stops:4, spares:1 }
];
const villages = ['Pinehaven', 'Starfall', 'Driftwood', 'Northwatch'];
const runwayLength = 820;

function makeWorld(seed, route) {
  const rng = randomStream(seed);
  const stops = villages.slice(0, route.stops).map((name, i) => ({
    name, z:900 + i*1470,
    x:i ? [0, -190, 240, -160][i] + rng()*60 : 0
  }));
  const runway = { x:0, z:stops.at(-1).z + 1830, name:'Aurora Field' };
  const cells = stops.map((v, i) => ({
    x:v.x + (i%2 ? 150 : -140), z:v.z+690, radius:370 + i*20
  }));
  return { seed, route, stops, runway, cells, tiles:new Map() };
}

function channel(world, z) {
  const ocean = clamp((z-world.runway.z+1000)/800, 0, 1);
  return {
    x:mix(-280 + 104*sin(z*.004 + world.seed*.2) + 70*cos(z*.007), 0, ocean),
    width:mix(110 + 36*cos(z*.006), 295, ocean)
  };
}

function groundHeight(world, x, z) {
  const bank = channel(world, z);
  const shore = clamp((abs(x-bank.x)-bank.width)/55, 0, 1);
  const slope = max(0, abs(x)-480);
  const drift = 4 + 2*sin(x*.018 + z*.011) + cos(z*.028);
  return shore * (drift + slope*(.19+.065*sin(z*.009+world.seed)+.03*cos(x*.02)));
}

// A bounded cache of 200 m squares follows the aircraft, including on a go-around.
function terrainTile(world, i, j) {
  const key = i+','+j;
  if (world.tiles.has(key)) return world.tiles.get(key);
  const rng = randomStream(world.seed ^ Math.imul(i,73856093) ^ Math.imul(j,19349663));
  const items = [];
  for (let k=0; k<4; k++) {
    const cx = (i+rng())*200, cz = (j+rng())*200;
    const count = 6+floor(rng()*18);
    for (let n=0; n<count; n++) {
      const x = cx + (rng()+rng()-1)*83;
      const z = cz + (rng()+rng()-1)*79;
      const river = channel(world,z);
      if (abs(x-river.x)<river.width+6 || abs(x)<65 && z>world.runway.z-330) continue;
      if (world.stops.some(v=>hypot(x-v.x,z-v.z)<112)) continue;
      items.push({ type:'pine', x,z, y:groundHeight(world,x,z), h:8+rng()*21, style:floor(rng()*8) });
    }
  }
  for (let k=0;k<18;k++) {
    const x=(i+rng())*200, z=(j+rng())*200;
    const y=groundHeight(world,x,z);
    items.push({type:y===0?'crack':'drift',x,z,y,h:3+rng()*23,style:rng()});
  }
  if (world.tiles.size>320) world.tiles.delete(world.tiles.keys().next().value);
  world.tiles.set(key,items);
  return items;
}
