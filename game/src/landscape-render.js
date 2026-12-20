// A pinhole camera sees metres of snow, ice and forest. Each object uses the
// same perspective scale as its footprint, including the flare pots and skis.
function camera(run) {
  const p=run.plane, title=run.screen==='title', won=run.screen==='win';
  const approach=destination(run)===run.world.runway;
  const range=distance(p,destination(run));
  const close=clamp((700-range)/450,0,1);
  const trail=approach?67:164+close*clamp(p.y*1.7,100,395);
  const view={
    x:p.x-sin(p.heading)*trail, z:p.z-cos(p.heading)*trail,
    y:p.y+(approach?23:26), heading:p.heading, time:run.time,
    horizon:256+p.pitch*292, center:approach?640:755, f:755, world:run.world, approach
  };
  if (title) Object.assign(view,{x:-167,y:105,z:560,horizon:267,center:640});
  if (won) Object.assign(view,{x:-5,y:12,z:run.world.runway.z+26,heading:0,center:845,horizon:290});
  // Swing alongside the parcel so its canopy stays clear of the tail.
  if (run.box) {
    const t=clamp(run.box.age/3.4,0,1);
    const orbit=t*t*(3-2*t);
    view.heading+=orbit*1.12;
    // Once aft of the tail, ease the camera back to keep the landing visible.
    const separation=distance(run.box,p);
    const behind=mix(trail,max(540,separation*1.67),orbit);
    view.x=p.x-sin(view.heading)*behind;
    view.z=p.z-cos(view.heading)*behind;
    view.y-=orbit*8;
    view.center-=orbit*306;
  }
  view.sin=sin(view.heading);
  view.cos=cos(view.heading);
  return view;
}

function project(view,x,y,z) {
  const dx=x-view.x, dz=z-view.z;
  const d=dx*view.sin+dz*view.cos;
  if(d<3) return null;
  const scale=view.f/d;
  return {x:view.center+(dx*view.cos-dz*view.sin)*scale,
    y:view.horizon+(view.y-y)*scale, scale, d};
}

function groundPoint(view,x,z,lift=0) {
  return project(view,x,groundHeight(view.world,x,z)+lift,z);
}

function footprint(view,points,fill,edge,width) {
  const flat=[];
  for(const point of points) {
    const p=groundPoint(view,...point);
    if(!p) return;
    flat.push(p.x,p.y);
  }
  poly(flat,fill,edge,width);
}

// Sample across camera space to keep the near plane continuous during a turn.
function drawSnowbanks(v) {
  const sky=v.horizon;
  box(0,sky,1280,720-sky,ramp(0,sky,0,660,'#496897','#7597bb','#476f9c','#25477a'));
  const ice=ramp(0,sky,0,700,'#5ca6c8','#185180','#0e3660','#082247');
  const rows=[];
  for(let d=3000;d>8;d*=.905) {
    const row=[];
    for(let k=-16;k<=16;k++) {
      const side=k*d/12;
      const x=v.x+v.sin*d+v.cos*side;
      const z=v.z+v.cos*d-v.sin*side;
      const y=groundHeight(v.world,x,z);
      const p=project(v,x,y,z);
      row.push([p.x,p.y]);
    }
    rows.push(row);
    if(d<max(12,v.y*.79)) break;
  }
  const snow=ramp(0,sky-95,0,705,'#253759','#476998','#7098bf','#6487b3','#385d8c');
  for(let i=1;i<rows.length;i++) {
    const strip=[...rows[i-1].flat(),...rows[i].slice().reverse().flat()];
    poly(strip,snow,snow,1.2);
  }
  const banks=[[],[]];
  // Clip shoreline triangles at the camera near plane in world space.
  const start=floor(v.z/22)*22;
  for(let z=start-2244;z<=start+2244;z+=22) {
    const river=channel(v.world,z);
    for(let side=0;side<2;side++) {
      const x=river.x+(side?1:-1)*river.width;
      banks[side].push({x,z,d:(x-v.x)*v.sin+(z-v.z)*v.cos});
    }
  }
  const loop=banks[0].concat(banks[1].reverse());
  const coords=[];
  for(let i=0;i<loop.length;i++) {
    const a=loop[i],b=loop[(i+1)%loop.length];
    if(a.d>=5) {
      const p=project(v,a.x,0,a.z);
      coords.push(p.x,p.y);
    }
    if((a.d>=5)!==(b.d>=5)) {
      const t=(5-a.d)/(b.d-a.d);
      const p=project(v,mix(a.x,b.x,t),0,mix(a.z,b.z,t));
      coords.push(p.x,p.y);
    }
  }
  if(coords.length>=6) {
    c.save();
    poly(coords,ice,'#a9e2fb',4);
    c.clip();
    drawIceReflections(v);
    c.restore();
  }
}

function drawIceReflections(v) {
  const rng=randomStream(v.world.seed+63);
  const y=v.horizon, dx=angle(v.heading)*395;
  for(let i=-1;i<6;i++) {
    const x=wrap(112+i*203-dx,1500)-70;
    glow(x,y+140,115,i%3?'#26f3c4':'#9170ff',.43,2.25);
  }
  glow(1104-dx,y+203,81,'#dbfaff',.8,3);
  for(let i=0;i<1450;i++) {
    const x=rng()*1280, depth=rng(), h=y+depth*470;
    const w=1+rng()*depth*100;
    const light=abs(x-1104+dx)<rng()*66;
    box(x,h,w,.38+depth*1.12,light?'#c7fbffb8':i%3?'#8eefff33':'#10193c44');
  }
}

function drawSurfaceMark(item,p) {
  const r=item.h*p.scale;
  if(item.type==='crack') {
    local(p.x,p.y);
    c.scale(r,.31*r);
    if(item.style>.7) {
      // A crushed ridge of overlapping ice slabs stands proud of the cracks.
      poly([-.9,0,-.36,-.52,-.1,-.11,.48,-.28,.91,.14,-.15,.26],'#95d0e590');
      poly([-.88,.04,-.36,-.51,-.43,-.09,-.12,-.12,-.13,.2],'#274b78');
      line([-.9,0,-.36,-.52,-.1,-.11,.48,-.28,.91,.14],'#c2f7ffb2',1.4/r);
    }
    line([-1,-.1,-.56,-.19,-.4,-.35,.26,.16,.63,.23,1,.7],'#b1f9ff8f',.95/r);
    line([-.38,-.34,.23,.11,.62,.16,.98,.66],'#052342',1.45/r);
    line([.27,.16,.31,-.22,.6,-.76],'#befaff78',.85/r);
    c.restore();
  } else {
    poly([p.x-r,p.y,p.x+.25*r,p.y-r*.073,p.x+r,p.y-r*.03,p.x,p.y+r*.05],
      item.style>.4?'#c1e4fc56':'#1a47793d');
  }
}

let pineSprites;
function paintSpruce(style) {
  const rng=randomStream(style*456);
  box(30,101,4,24,'#15203a');
  for(let k=6;k>=0;k--) {
    const y=1+k*12, w=7+k*3.7;
    const left=32-w,right=32+w;
    const bottom=y+42;
    const branch=[32,y,left+5,bottom-13,left+9,bottom-14,left,bottom,
      26,bottom-4,30,bottom,40,bottom-5,right,bottom-1,right-8,bottom-15,right-4,bottom-13];
    poly(branch,k%2?'#071b32':'#0a243c');
    poly([32,y,32,bottom-7,right,bottom-1,right-8,bottom-15,right-4,bottom-13],'#08142a');
    const snow=rng()*9;
    poly([32,y,left+4,bottom-10-snow,25,bottom-17-snow,22,bottom-12-snow,34,bottom-19,
      right-6,bottom-13,37,y+12],style%3?'#5484ac':'#80b1ca');
    line([32,y,left+5,bottom-12-snow,25,bottom-17-snow],'#b8dcf3',1.6);
  }
}

function drawPine(p,item) {
  if(!pineSprites) pineSprites=Array.from({length:8},(_,i)=>surface(64,128,()=>paintSpruce(i)));
  const h=p.scale*item.h;
  if(h>14) oval(p.x-h*.1,p.y,h*.28,h*.051,'#08193466');
  c.drawImage(pineSprites[item.style],p.x-h*.24,p.y-h,h*.48,h);
}

function drawLandscape(v,run) {
  drawSky(v);
  drawSnowbanks(v);
  const sprites=[];
  function add(item) {
    const p=project(v,item.x,item.y,item.z);
    if(!p || p.d>2150 || p.x < -220 || p.x>1480 || p.y>850+item.h*p.scale) return;
    if(item.type==='drift' || item.type==='crack') {
      if(p.y<725 && p.scale>.8) drawSurfaceMark(item,p);
    } else sprites.push({p,item});
  }
  const ix=floor(v.x/200),iz=floor(v.z/200);
  for(let i=-11;i<=11;i++) for(let j=-11;j<=11;j++) {
    const d=i*v.sin+j*v.cos, lateral=i*v.cos-j*v.sin;
    if(d< -1.8 || d>12 || abs(lateral)>d*1.15+2.8) continue;
    for(const item of terrainTile(v.world,ix+i,iz+j)) add(item);
  }
  drawAirfield(v,add);
  v.world.stops.forEach((stop,i)=>{
    if(distance(stop,v)<2200) {
      drawVillage(v,stop,add,i);
      drawDropZone(v,stop,i<run.log.length);
    }
  });
  sprites.sort((a,b)=>b.p.d-a.p.d);
  for(const {p,item} of sprites) {
    c.globalAlpha=clamp((2150-p.d)/1250,.04,1);
    if(item.type==='pine') drawPine(p,item);
    if(item.type==='cabin') drawCabin(p,item,v.time);
    if(item.type==='tower') drawTower(p,v.time);
  }
  c.globalAlpha=1;
  const r=v.horizon;
  drawPolarMist(v);
  box(0,r-28,1280,122,ramp(0,r-28,0,r+94,'#7ea3dd00','#649ed65c','#6ba2de00'));
  for(const cell of v.world.cells) {
    const p=project(v,cell.x,135,cell.z);
    if(p && p.d<1450 && p.d>260) {
      glow(p.x,p.y,cell.radius*p.scale,'#b9ceef',.25,.47);
    }
  }
}


// Haze softens the far clipping plane. Tiny warm points remain visible through it.
function drawPolarMist(view) {
  const h=view.horizon;
  const haze=ramp(0,h-23,0,h+49,'#34538000','#4d75a7a1','#577ca100');
  box(0,h-23,1280,72,haze);
  const random=randomStream(312);
  for(let i=0;i<78;i++) {
    const u=random();
    const x=wrap(300+u*700+55*sin(u*19)-view.heading*395,1280);
    const y=h+24+9*sin(u*12)+random()*5;
    if(abs(u-.5)>.22 || random()>.8) {
      disc(x,y,.55+random()*.5,'#ffddb1a3');
    }
  }
}
