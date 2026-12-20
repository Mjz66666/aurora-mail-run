// Pools of warm light, weathered timber and steep snow roofs mark the mail stops.
function drawCabin(p,item,time) {
  const s=p.scale*item.h/20;
  if(item.style===0) return drawPostOffice(p,s,time);
  if(item.style===1) return drawLodge(p,s,item);
  local(p.x,p.y,s);
  if(item.flip) c.scale(-1,1);
  glow(0,-1,39,'#ff9d32',.67,.36);
  oval(0,0,16,3,'#12254696');
  poly([-14,-12,-5,-20,5,-12,5,1,-14,0],item.paint,'#122039',.8);
  poly([5,-12,16,-15,16,-3,5,1],'#4e2a30');
  for(let i=0;i<4;i++) line([-14,-2-i*2,5,-1-i*2,16,-4-i*2],'#e99e7040',.55);
  box(7,-24,3.8,9,'#42283b');
  box(6,-25,5.7,2,'#a8ccdd');
  poly([-17,-11,-5,-22,7,-10,5,-9,-5,-18,-16,-9],'#e9f6ff');
  poly([-5,-22,8,-25,20,-14,7,-10],ramp(0,-23,0,-10,'#daeaff','#6990c8'));
  line([7,-10,20,-14],'#d3efff',1.5);
  box(-7,-7,4,7,'#231b2a');
  line([-8,-7,-2,-7],'#fac788',1);
  line([-8,1,-2,1],'#d0dbed',1.3);
  for(let i=0;i<8;i++) {
    const x=6+i*1.86;
    disc(x,-9-i*.53,.41,i%3?'#ffe196':'#ff7652');
  }
  for(const [x,y] of [[-11,-6],[1,-6],[-5,-13],[9,-7],[14,-8]]) {
    glow(x,y,6,'#ff8e23',.9);
    box(x-1.5,y-2,3,4,'#ffdd80');
    box(x-.18,y-2,.45,4,'#c16332');
  }
  if(s>1.1) for(let i=0;i<8;i++) {
    const k=wrap(i+time*2,8);
    disc(8+k*.82+sin(k),-26-k*2,.8+k*.52,'#d2ebff42');
  }
  c.restore();
}

function drawTower(p,time) {
  local(p.x,p.y,p.scale);
  const h=65;
  for(let i=0;i<8;i++) {
    const w=5-i*.49,y=-i*7;
    const col=i%2?'#ff614b':'#c9e4fd';
    line([-w,y,w-.49,y-7,-w+.49,y-7,w,y],col,.76);
    for(const side of [-1,1]) line([side*w,y,side*(w-.49),y-7],col,1.28);
  }
  line([0,-55,0,-h],'#b9cfff',1.7);
  line([-4,-46,5,-46],'#241b3c',2);
  flare(0,-h,1.95+.53*cos(time*6),'#ff3035');
  flare(0,-33,1.1,'#ff4136');
  c.restore();
}

function makeCabin(v,add,x,z,rng,postal=false) {
  add({type:'cabin',x,z,y:groundHeight(v.world,x,z),h:12+10*rng(),
    style:postal?0:1+floor(wrap(sin(x*53.4+z*2.81)*4563,5)),
    flip:rng()>.5, paint:rng()>.5?'#a44031':'#734030'});
}

function stringLights(v,x,z,u,w) {
  const a=groundPoint(v,x,z,5), b=groundPoint(v,u,w,5);
  if(!a || !b || a.d<12 || a.d>1250) return;
  if((a.x<0 && b.x<0) || (a.x>1280 && b.x>1280)) return;
  line([a.x,a.y,a.x,a.y+5*a.scale],'#19233a',1.4);
  let last=a;
  for(let j=1;j<=10;j++) {
    const t=j/10;
    const p=groundPoint(v,mix(x,u,t),mix(z,w,t),5-1.7*sin(t*Math.PI));
    line([last.x,last.y,p.x,p.y],'#132139',.9);
    disc(p.x,p.y,max(.85,.54*p.scale),j%4?'#ffe896':'#ff7856');
    if(j%3===1) glow(p.x,p.y,max(3,3*p.scale),'#ff9e39',.62);
    last=p;
  }
}

function drawVillage(v,stop,add,index) {
  const rng=randomStream(v.world.seed+index*912);
  const {x,z}=stop;
  for(let row=0;row<4;row++) {
    for(let i=-6;i<=6;i++) {
      const u=x+i*39+rng()*9, w=z+row*41+86+rng()*19;
      if(rng()>.19 || (i===0 && row===0)) makeCabin(v,add,u,w,rng,i===0 && row===0);
      if(i<6 && row%2===0) stringLights(v,u,w-16,u+39,w-16);
    }
  }
  for(const side of [-1,1]) for(let i=0;i<5;i++) {
    const u=x+side*(116+rng()*32), w=z+57-i*37;
    makeCabin(v,add,u,w,rng);
    stringLights(v,x+side*95,w,x+side*95,w-37);
  }
  add({type:'tower',x:x+97,z:z+57,y:groundHeight(v.world,x+97,z+57),h:65});
}

function flarePot(v,x,z,color,radius=1.15) {
  const p=groundPoint(v,x,z,1);
  if(!p || p.d<8 || p.x< -60 || p.x>1340 || p.y>760) return;
  const r=clamp(p.scale*radius,.8,10);
  glow(p.x,p.y+r,r*9,color,.67,.26);
  box(p.x-r,p.y,r*2,r*1.33,'#191c2c');
  flare(p.x,p.y,r*1.11,color);
  if(r>2) {
    const s=sin(v.time*9+x);
    poly([p.x-r*.8,p.y,p.x+s*r*.5,p.y-r*(2.5+s),p.x+r*.75,p.y],'#ffedd0');
  }
}

function drawDropZone(v,stop,done) {
  const {x,z}=stop;
  const p=groundPoint(v,x,z);
  if(!p || p.d<16) return;
  const hue=done?'#34ffbc':'#ff932e';
  glow(p.x,p.y,p.scale*103,hue,.44,clamp(v.y/p.d,.06,.85));
  for(const radius of [79,69,30]) {
    const pts=[];
    for(let j=0;j<64;j++) {
      const a=TAU*j/64;
      pts.push([x+cos(a)*radius,z+sin(a)*radius,.4]);
    }
    footprint(v,pts,radius===79?'#42283e96':radius===69?'#f9962b68':'#ffb34775',
      radius===69?hue:'#fff5bb',max(1,p.scale*(radius===79?1.3:1.9)));
  }
  for(let j=0;j<20;j++) {
    const a=TAU*j/20;
    flarePot(v,x+cos(a)*74,z+sin(a)*74,hue,1.48);
  }
  const cross=[[-7,-44],[7,-44],[7,-7],[44,-7],[44,7],[7,7],[7,44],[-7,44],[-7,7],[-44,7],[-44,-7],[-7,-7]];
  footprint(v,cross.map(([a,b])=>[x+a,z+b,.9]),'#fff9c6','#ffbd46',2);
}

function drawAirfield(v,add) {
  const {z}=v.world.runway;
  if(v.z<z-2400 || v.z>z+2500) return;
  const rng=randomStream(839);
  for(let j=0;j<runwayLength;j+=20) {
    const a=z+j;
    const strip=(left,right,from,to,col)=>footprint(v,[[left,from],[right,from],[right,to],[left,to]],col);
    strip(-45,45,a,a+20.1,'#173354ba');
    for(const side of [-1,1]) {
      for(const k of [6,9,18,21]) strip(k*side,k*side+.72,a,a+20,'#07193078');
      strip(side*42,side*43.2,a,a+20,'#c4eeff');
      flarePot(v,side*45,a,j%60?'#ffd276':'#ff541b',1.1);
      if(j%40===0) makeCabin(v,add,side*(100+80*rng()),a+30,rng);
    }
    if(j%40===0 && j>80) strip(-1.55,1.55,a,a+16,'#e3faff');
    if(j===0 || j===800) for(let k=-4;k<=4;k++) {
      strip(k*8-2,k*8+2,a+3,a+16,'#deffff');
      flarePot(v,k*10,a,j?'#ff3848':'#40ffb7');
    }
  }
  for(let k=1;k<=8;k++) {
    flarePot(v,-11,z-k*27,'#ffab34',.73);
    flarePot(v,11,z-k*27,'#ffab34',.73);
  }
  drawRunwayNumber(v,z);
  if(v.z>z-920 && v.z<z+400) drawWindsock(v,z+58);
  for(const side of [-1,1]) {
    add({type:'tower',x:side*87,y:0,z:z+96,h:65});
    for(let j=0;j<8;j++) {
      makeCabin(v,add,side*(112+rng()*63),z-120+j*39,rng,side===1 && j===4);
      stringLights(v,side*93,z-120+j*39,side*93,z-81+j*39);
    }
  }
}

// A two-storey post house with a backlit clock and copper spire.
function drawPostOffice(p,s,time) {
  local(p.x,p.y,s);
  glow(0,-5,46,'#ff9632',.66,.39);
  oval(0,0,21,4,'#08183380');
  box(-16,-21,33,21,'#803430');
  box(-14,-19,29,19,'#9a4531');
  box(-16,-13,33,1,'#5a2230');
  poly([-21,-19,-13,-28,12,-28,21,-19],
    ramp(0,-28,0,-19,'#d8f2fd','#7198cc'));
  line([-21,-19,21,-19],white,1.5);
  for(const x of [-12,-7,7,12]) {
    for(const y of [-16,-8]) {
      box(x-1.4,y-1.8,2.8,4,'#ffda6e');
      glow(x,y,5,'#ff9232',.76);
      line([x-2,y,x+2,y],'#c44b31',.6);
    }
  }
  box(-5,-33,10,33,'#5b2932');
  box(-4,-32,8,14,'#b34833');
  disc(0,-27,3.8,'#ffdf85','#4a2640',.83);
  line([0,-30,0,-27,2,-26],ink,.8);
  poly([-8,-33,0,-46,7,-33],'#34637a');
  poly([-8,-33,0,-46,-2,-34],'#caeafa');
  line([-8,-33,7,-33],white,1.3);
  flare(0,-46,.88+.19*sin(time*4),'#ffba41');
  envelope(0,-14,7,gold);
  box(-3,-9,6,9,'#f69d42');
  box(-.6,-9,1.2,9,'#682337');
  line([-5,0,5,0],'#d2e5fc',1.8);
  c.restore();
}

function drawLodge(p,s,item) {
  local(p.x,p.y,s);
  if(item.flip) c.scale(-1,1);
  glow(0,0,41,'#ff9b2e',.7,.36);
  poly([-19,-3,-20,-11,9,-15,19,-12,19,0,-3,1],'#552e2c');
  poly([6,1,6,-14,12,-19,19,-13,19,0],item.paint);
  poly([-23,-10,-14,-21,13,-21,5,-11],
    ramp(0,-21,0,-10,'#eaffff','#87afd4'));
  line([-22,-10,5,-11,13,-21,21,-11],'#e6faff',1.75);
  for(let i=0;i<5;i++) {
    const x=-16+4*i;
    box(x,-8,3,4,'#ffd064');
    glow(x,-6,4,'#ffa23f',.65);
  }
  box(10,-8,5,8,'#331e2a');
  box(10,-15,5,4,'#ffe997');
  line([-22,-2,5,0,20,-1],'#859bbf',1);
  c.restore();
}

// Threshold paint follows the ice plane, so it foreshortens on short final.
function drawRunwayNumber(v,z) {
  const p=groundPoint(v,0,z+65);
  if(!p || p.d>800 || p.d<55) return;
  const digits=[
    ['111','001','111','001','111'],
    ['111','100','111','101','111']
  ];
  digits.forEach((digit,index)=>{
    digit.forEach((row,j)=>{
      for(let i=0;i<3;i++) {
        if(row[i]!=='1') continue;
        const x=-17+i*4.5+index*20;
        const a=z+76-j*8;
        footprint(v,[[x,a],[x+4.6,a],[x+4.6,a+8.1],[x,a+8.1]],'#f0fbffe8');
      }
    });
  });
}

function drawWindsock(v,z) {
  const p=groundPoint(v,-62,z);
  if(!p || p.d<30 || p.x< -80 || p.x>1360) return;
  const wind=windAt(v.world,{x:-62,z},v.time);
  local(p.x,p.y,p.scale);
  line([0,0,0,-16],'#182340',1.6);
  line([-.4,0,-.4,-16],'#d2e9ea',.6);
  const sign=wind.x>0?1:-1;
  for(let i=0;i<6;i++) {
    const x=i*sign*1.8, u=x+sign*1.8;
    const off=sin(i*.8-v.time*5)*.38;
    const y=-15+i*.41+off;
    const h=1.9-i*.18;
    poly([x,y-h,x,y+h,u,y+h+.27,u,y-h+.53],i%2?'#fff5d1':'#fa492c');
  }
  flare(0,-18,.61,'#ff583e');
  c.restore();
}
