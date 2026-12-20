// Etched bezels surround six analogue instruments. The compass card scrolls
// continuously through north while the numeric readout wraps at 360 degrees.
const dialBlue='#6dedff', dim='#8ba8bf';
function screw(x,y) {
  disc(x,y,4.1,'#06101e','#4d657e',1);
  disc(x,y,2.7,'#405267');
  line([x-1.8,y+1.7,x+1.8,y-1.7],'#081525',1.3);
}

function bezel(r) {
  disc(0,2,r+5,'#030914','#020816',2);
  disc(0,0,r+3,ramp(0,-r,0,r,'#788b9f','#26364d','#0a1221','#456078'));
  disc(0,0,r,ramp(0,-r,0,r,'#0d1423','#040b16','#16304a'),'#101b29',2.8);
  disc(0,0,r-4,'#071829','#47758a',.9);
  glow(0,-8,r*.93,'#1490bb',.16);
}

function needle(value,low,high,r,color) {
  const theta=mix(-2.28,2.28,clamp((value-low)/(high-low),0,1));
  local(0,0,1,theta);
  poly([-3.4,9,-1.4,-r+12,1,-r+8,2.3,9],color);
  disc(0,0,5,'#12233a','#cff4ff',1.3);
  disc(0,0,2.3,color);
  c.restore();
}

function dial(x,title,unit,value,low,high,color=dialBlue) {
  local(x,0);
  const r=48;
  bezel(r);
  for(let i=0;i<=40;i++) {
    const mark=i%5===0, a=mix(-2.28,2.28,i/40);
    const inner=mark?33:39;
    line([sin(a)*inner,-cos(a)*inner,sin(a)*43,-cos(a)*43],mark?white:color,mark?2:1.16);
  }
  if(title==='SPEED') arc(0,0,40,2.46,3.78,'#ff563e',3);
  if(title==='FUEL') arc(0,0,40,2.45,3.34,'#ff7937',3);
  if(title==='ICE') arc(0,0,40,-.48,.71,'#ff6843',3);
  needle(value,low,high,r,'#ffad52');
  const width=title.length*7+3;
  box(-width/2,-25,width,13,'#06192bf2');
  code(title,0,-18,11,color,'center');
  plate(-29,10,58,21,'#020a14','#27475e',3);
  code(round(value),0,20,19,white,'center');
  code(unit,0,38,10,color,'center');
  c.restore();
}

function attitude(p) {
  local(0,0);
  bezel(52);
  disc(0,0,44,'#071d34');
  c.clip();
  c.rotate(-p.bank);
  const y=p.pitch*105;
  box(-70,-96,140,96+y,ramp(0,-46,0,y,'#067aba','#57deef'));
  box(-70,y,140,92,ramp(0,y,0,50,'#ad603d','#482638'));
  line([-54,y,54,y],white,2);
  for(let j=-3;j<=3;j++) {
    if(!j) continue;
    const w=j%2?9:17;
    line([-w,y+10*j,w,y+10*j],'#fff6df',1.3);
  }
  c.restore();
  for(const s of [-1,1]) {
    const wing=[35*s,0,14*s,0,10*s,6,4*s,6];
    line(wing,ink,6);
    line(wing,gold,3);
  }
  disc(0,0,3.3,gold,ink);
  poly([-5,-43,5,-43,0,-33],gold);
}

function compass(p) {
  const degrees=wrap(p.heading/DEG,360);
  plate(-122,-48,244,96,'#050f1f','#4d657e');
  plate(-115,-42,230,84,'#0a2136','#102c40');
  glow(0,0,108,'#00c5ed',.14,.45);
  code('H E A D I N G',0,-31,11,dialBlue,'center');
  code(pad(round(degrees)%360,3)+'°',0,-8,32,white,'center');
  for(let k=floor(degrees/5)-5;k<=floor(degrees/5)+6;k++) {
    const x=(k*5-degrees)*3.7;
    if(abs(x)>107) continue;
    const major=k%3===0;
    box(x-1,17,major?2:1,major?9:5,major?white:dim);
    if (major) {
      const heading=wrap(k*5,360);
      const point=['N','E','S','W'][heading/90];
      code(point||pad(heading,3),x,34,11,point?gold:white,'center');
    }
  }
  poly([-5,11,5,11,0,20],gold);
}

function panel(run) {
  const p=run.plane;
  const approach=run.screen==='flight' && destination(run)===run.world.runway;
  const height=approach?640:660;
  const scale=approach?1.13:1;
  local(640,height,scale);
  const shape=[-660,-23,-567,-26,-534,-52,-166,-57,-137,-66,137,-66,
    166,-57,534,-52,567,-26,660,-23,660,95,-660,95];
  poly(shape,ramp(0,-66,0,70,'#3f516a','#132238','#08101d','#0c1829'),'#020814',8);
  line(shape.slice(0,24),'#7390a8',1.7);
  line([-520,-49,-162,-53,-138,-61,138,-61,162,-53,520,-49],'#0a1828',3);
  for(const s of [-1,1]) {
    screw(530*s,-37);
    screw(146*s,43);
    screw(146*s,-44);
    screw(530*s,43);
  }
  dial(-448,'SPEED','KT',p.speed,0,160);
  dial(-318,'ALTITUDE','FT',p.y*3.28084,0,1200);
  local(-191,0,.94);
  attitude(p);
  c.restore();
  compass(p);
  dial(191,'V/S','FT/M',p.climb*196.85,-2300,2300);
  dial(318,'FUEL','%',p.fuel,0,100,gold);
  dial(448,'ICE','%',p.ice*100,0,100,p.ice>.4?'#ff865e':mint);
  if (!approach) {
    code('THR',-581,-9,12,dim,'center');
    code(round(p.lever*100)+'%',-582,13,16,white,'center');
    for(let i=0;i<10;i++) box(-611+i*6,31,4,11,i<p.power*10?mint:'#2c4659');
    mailWings(580,0,.89,gold);
    code('AM-07',580,29,12,white,'center');
  } else {
    code('THR  '+round(p.lever*100)+'%',0,57,13,mint,'center');
  }
  c.restore();
}

function flightReadouts(run) {
  const p=run.plane;
  const hdg=pad(round(wrap(p.heading/DEG,360))%360,3);
  const info=[['SPEED',round(p.speed),'KT'],['ALTITUDE',round(p.y*3.28084),'FT'],['HEADING',hdg+'°','']];
  local(640,50);
  plate(-217,-34,434,69,'#061529d9','#6089a5',10);
  for(let i=0;i<3;i++) {
    const x=(i-1)*140;
    if(i) line([x-70,-21,x-70,22],'#3a536e');
    code(info[i][0],x,-16,12,dialBlue,'center');
    code(info[i][1],x-(i<2?10:0),10,29,white,'center');
    code(info[i][2],x+35,14,13,dim);
  }
  c.restore();
}

function flightClock(n) {
  n=max(0,Math.ceil(n));
  return pad(floor(n/60))+':'+pad(n%60);
}

function manifest(run) {
  const {world,log}=run;
  const h=81+world.stops.length*27;
  plate(22,20,211,h,'#04132aec','#426a85',9);
  envelope(47,42,21,gold);
  code('MANIFEST',69,42,15,gold);
  code(log.length+'/'+world.stops.length,213,42,14,white,'right');
  line([37,61,218,61],'#3d5873');
  world.stops.forEach((v,i)=>{
    const y=81+i*27,done=i<log.length,active=i===log.length;
    const color=done?mint:active?white:dim;
    if(active) poly([41,y-6,50,y,41,y+6],gold);
    else if(done) line([38,y,43,y+5,51,y-6],mint,2.6);
    else disc(45,y,5,null,dim,1.3);
    label(v.name,63,y,16,color);
    if(done) code('+'+log[i].points,217,y,12,mint,'right');
  });
  code('CRATES   '+pad(run.crates),42,h-1,13,dialBlue);
  for(let j=0;j<run.crates;j++) envelope(213-j*14,h,11,gold);
}

function routeInstruments(run) {
  const {world,plane:p}=run;
  // Advance the banner with the manifest only after the parcel touches down.
  const stop=destination(run);
  const field=stop===world.runway && !run.box;
  const onStrip=field && p.z>stop.z && p.z<stop.z+runwayLength;
  const aim=onStrip?{x:0,z:stop.z+runwayLength}:stop;
  const to=angle(bearing(p,aim)-p.heading);
  const d=distance(p,aim);
  const range=d>1000?(d/1000).toFixed(1)+' KM':round(d)+' M';
  const wind=windAt(world,p,run.time);
  local(640,117);
  plate(-136,-19,272,38,'#061629de','#8a8362');
  local(-112,0,1,to);
  poly([0,-12,9,9,0,5,-9,9],gold);
  c.restore();
  code(stop.name.toUpperCase(),-91,0,16,gold);
  code(range,121,0,15,white,'right');
  c.restore();
  plate(1042,20,215,106,'#04132ae3','#466e87');
  code('SCORE',1060,44,14,dim);
  code(pad(score(run).total,5),1238,44,23,white,'right');
  code('TIME',1060,73,14,dim);
  code(flightClock(run.remaining),1238,73,21,run.remaining<60?'#ff7265':gold,'right');
  code('WIND',1060,104,14,dim);
  local(1144,104,1,atan2(wind.x,wind.z)-p.heading);
  line([0,9,0,-9,-6,-2,0,-9,6,-2],mint,2);
  c.restore();
  code(round(hypot(wind.x,wind.z)/KNOT)+' KT',1238,104,16,mint,'right');
  if(field) {
    const alt=round(p.y*3.28084);
    const glide=max(0,world.runway.z+240-p.z)*.062;
    const message=p.z>world.runway.z+runwayLength ? 'GO AROUND' :
      onStrip ? 'FLARE   /   SINK < 6 M/S' :
      p.y>glide+8?'DESCEND':p.y<glide-8?'HOLD ALTITUDE':'ON GLIDE';
    plate(431,149,418,33,'#07172bd9','#57b7bf');
    code('RWY 36  /  48–86 KT  /  '+message,640,166,14,mint,'center');
    const slope=clamp((p.y-glide)*1.2,-65,65);
    line([914,255,914,397],'#c1f6ff',2);
    for(let i=-2;i<=2;i++) box(908,325+i*33,12,2,white);
    poly([898,326-slope,908,318-slope,918,326-slope,908,334-slope],gold);
    code(alt+' FT',916,420,14,white,'center');
    approachLights(p,world.runway);
  }
}

// A three-lamp landing checklist uses exactly the limits enforced on contact.
function approachLights(p,runway) {
  const alignment = abs(angle(p.heading))<=20*DEG && abs(p.bank)<=.38;
  const config = [
    ['SPEED',p.speed>=48 && p.speed<=86],
    ['SINK',p.climb>=-6],
    ['ALIGN',alignment && abs(p.x-runway.x)<=45]
  ];
  local(640,525);
  plate(-162,-17,324,34,'#041326df','#51778d',6);
  config.forEach(([name,ok],i)=>{
    const x=(i-1)*103;
    const col=ok?mint:gold;
    glow(x-30,0,12,col,.55);
    disc(x-30,0,4,col);
    code(name,x+6,0,13,col,'center');
  });
  c.restore();
}
