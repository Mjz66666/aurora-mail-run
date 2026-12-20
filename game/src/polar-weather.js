// Snow in the slipstream moves radially away from the vanishing point.
// Using particle index and flight time also freezes every flake when paused.
function driftingSnow(run) {
  const rng=randomStream(62);
  const p=run.plane;
  const intensity=p.storm;
  if(intensity) {
    c.save();
    c.globalAlpha=intensity;
    box(0,0,1280,625,'#92b6d943');
    glow(623,202,755,'#c6ebff',.35,.59);
    c.restore();
  }
  for(let n=0;n<235+intensity*555;n++) {
    const size=.35+rng()**4*1.8;
    const x=wrap(rng()*1280-run.time*size*(11+p.bank*63),1280);
    const y=wrap(rng()*720+run.time*size*17,720);
    const speed=p.speed*.000023*size;
    line([x,y,x+(x-640)*speed,y+size+(y-320)*speed],
      n%3?'#ddfeff86':'#a0d9ffc4',size*.68);
  }
}

function frostCrystals(ice,seed) {
  if(ice<.21) return;
  const rng=randomStream(seed+19);
  const buildup=clamp((ice-.21)*1.4,0,1);
  for(let i=0;i<180*buildup;i++) {
    const edge=i%2===0;
    const x=edge?1280:0;
    const y=rng()*640;
    local(x,y,1,edge?Math.PI:0);
    c.rotate((rng()-.5)*1.6);
    const length=(29+rng()*125)*buildup;
    const color=i%2?'#7de1ff63':'#e5ffff83';
    line([0,0,length,0],color,1.3);
    for(let j=1;j<7;j++) {
      const stem=length*j/8;
      const tip=stem+length*(8-j)*.031;
      line([tip,tip-stem,stem,0,tip,stem-tip],color,.84);
    }
    c.restore();
  }
}

function landingLights(v,run) {
  if(run.screen!=='flight' || run.box) return;
  const p=run.plane;
  const y=p.y-groundHeight(v.world,p.x,p.z);
  if(y>118) return;
  const reach=clamp(y*2.4,70,190);
  const u=p.x+sin(p.heading)*reach;
  const w=p.z+cos(p.heading)*reach;
  const hit=groundPoint(v,u,w);
  if(!hit || hit.y>720) return;
  c.save();
  c.globalCompositeOperation='lighter';
  c.globalAlpha=.65*clamp(1-y/119,0,1);
  const base=v.approach?640:425;
  for(const side of [-1,1]) {
    const x=base+side*91;
    const dest=hit.x+side*36;
    const fog=ramp(x,414,dest,hit.y,'#ffe8a652','#c3faff12');
    poly([x-4,414,x+5,414,dest+55,hit.y,dest-55,hit.y],fog);
    glow(dest,hit.y,99,'#ffdd8d',.44,.24);
  }
  c.restore();
}

function weather(run) {
  driftingSnow(run);
  frostCrystals(run.plane.ice,run.world.seed);
  const shade=c.createRadialGradient(640,340,260,640,340,780);
  shade.addColorStop(0,'#010a2000');
  shade.addColorStop(.7,'#02102c22');
  shade.addColorStop(1,'#02091caa');
  box(0,0,1280,720,shade);
}
