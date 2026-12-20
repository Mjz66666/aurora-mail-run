// Cache the expensive luminous curtains and mountain facets separately.
// Their independent scroll rates give turns a distant sense of scale.
let night;
const panorama = 2560;

function northernLights(seed) {
  const rng = randomStream(seed);
  box(0,0,panorama,550,ramp(0,30,0,430,'#02091e','#101943','#164275','#5497b1','#ffc8ad'));
  glow(890,244,550,'#1d9b98',.48,.52);
  glow(270,269,445,'#5035ad',.65,.43);
  for (let i=0;i<4200;i++) {
    const x=rng()*panorama, y=rng()*395;
    const r=.24+Math.pow(rng(),7)*1.22;
    c.globalAlpha=.18+rng()*.8;
    disc(x,y,r,i%5?'#d7fbff':'#ffdda5');
    if (r>1.34) {
      glow(x,y,7,'#9ee6ff',.64);
      if (i%3===0) {
        line([x-4,y,x+4,y],white,.72);
        line([x,y-5,x,y+5],white,.75);
      }
    }
  }
  c.globalAlpha=1;
  c.globalCompositeOperation='lighter';
  for (let band=0;band<4;band++) {
    const violet=band===1 || band===3;
    const col=violet?'#a349ff':'#13ff78';
    for (let x=0;x<panorama;x++) {
      const a=TAU*x/panorama;
      const b=a+.16*band;
      const fold=sin(b*5+.8*sin(b*4)+band*.43);
      let y=225+72*fold+44*cos(b*2+band)+11*sin(13*b+fold*2);
      if (band===2) y=242+54*cos(a*3+.7)+43*sin(6*a+.8*sin(11*a))+9*cos(17*a);
      if (band===3) y+=60;
      const length=95+69*(1+sin(7*b))+rng()*49;
      const power=(.45+.44*sin(4*b+1.2*fold+band))*(.75+.25*rng());
      const ray=.70+.12*sin(x*.25+sin(x*.06)*5)+.18*rng();
      const g=c.createLinearGradient(0,y+32,0,y-length);
      g.addColorStop(0,col+'00');
      g.addColorStop(.11,col+'65');
      g.addColorStop(.16,violet?'#c86affc9':'#59ff94e6');
      g.addColorStop(.26,col+'9c');
      g.addColorStop(.55,violet?'#753aff45':'#19efa34a');
      g.addColorStop(1,'#365fff00');
      c.globalAlpha=(band===3?.42:.98)*power*ray;
      box(x,y-length,1,length+32,g);
    }
  }
  // A second, lower arc grazes the ridge. Its folded hem is much brighter
  // than the faint ionised rays above it.
  for(let x=0;x<panorama;x++) {
    const u=TAU*x/panorama;
    const h=223+42*cos(3*u+.68)+27*sin(5*u+sin(9*u));
    const alpha=.31+.21*cos(6*u)+.18*rng();
    const tint=ramp(0,h-100,0,h+14,'#15ffe000','#24dbab31','#04ed8c66','#5bff9784','#38f08700');
    c.globalAlpha=alpha;
    box(x,h-100,1,114,tint);
  }
  c.globalCompositeOperation='source-over';
  c.globalAlpha=1;
  const mx=1104,my=200;
  glow(mx,my,145,'#b1eaff',.58);
  glow(mx,my,66,'#f4ffff',.7);
  disc(mx,my,30,ramp(mx-20,my-23,mx+17,my+25,'#ffffff','#e6fbff','#aae2ff'));
  for(let i=0;i<65;i++) {
    const a=rng()*TAU,r=rng()*25;
    disc(mx+cos(a)*r,my+sin(a)*r,1+rng()*4,'#70add22b');
  }
  disc(mx,my,30,null,'#f6ffff',1.5);
}

function crags(rng,x,y,u,v,roughness,out) {
  if (u-x<3) {
    out.push([x,y]);
    return;
  }
  const mid=(x+u)/2;
  const h=(y+v)/2+(rng()-.5)*roughness;
  crags(rng,x,y,mid,h,roughness*.61,out);
  crags(rng,mid,h,u,v,roughness*.61,out);
}

// Subdivide both flanks of a summit, then fracture its snow line into rock ribs.
function mountainRange(seed,layer) {
  const rng=randomStream(seed+layer*3721);
  const base=['#435394','#293a75','#112854'][layer];
  const shadow=['#8499ce','#526da6','#28477c'][layer];
  const snow=['#bad7f8','#aecfff','#83b9da'][layer];
  let x=-120;
  while(x<panorama) {
    const span=145+rng()*225;
    const top=x+span*(.23+.5*rng());
    const y=341+layer*35-rng()*(117-layer*17);
    const left=402+rng()*18, right=390+rng()*38;
    const ridge=[];
    crags(rng,x,left,top,y,43,ridge);
    const summit=ridge.length;
    crags(rng,top,y,x+span,right,48,ridge);
    poly([...ridge.flat(),x+span,465,x,465],base);
    for(let k=0;k<ridge.length-1;) {
      const end=min(k+2+floor(rng()*7),ridge.length-1);
      const [sx,sy]=ridge[k], [ex,ey]=ridge[end];
      const bright=ex<top || sy>ey+5;
      const depth=(.24+rng()*.52)*(430-sy);
      const fx=sx+(sx-top)*.32+(rng()-.48)*33;
      const foot=min(433,sy+depth);
      const peak=ridge.slice(k,end+1).flat();
      poly([...peak,fx+18,foot+19,fx-5,foot+9],bright?shadow:base);
      poly([...peak,ex-3,ey+7,fx+6,foot-10,sx+4,sy+9,fx,foot,sx-3,sy+7],
        bright?snow:shadow);
      if(k<summit*.92) line([sx,sy,ex,ey],'#e5faffb0',.9);
      k=end;
    }
    x+=span*.74;
  }
  box(0,350,panorama,105,ramp(0,350,0,442,'#5885c000','#548abb88'));
}


function drawSky(view) {
  if (!night || night.seed!==view.world.seed) {
    const seed=view.world.seed;
    night={seed,sky:surface(panorama,550,()=>northernLights(seed)),
      ranges:[0,1,2].map(i=>surface(panorama,465,()=>mountainRange(seed,i)))};
  }
  const scroll=angle(view.heading)*panorama/TAU;
  const base=view.horizon-424;
  function loop(layer,dx,dy) {
    const x=-wrap(dx,panorama);
    c.drawImage(layer,x,dy);
    if (x+panorama<1280) c.drawImage(layer,x+panorama,dy);
  }
  const moonOffset=view.approach && view.center===640?154:0;
  loop(night.sky,scroll+sin(view.time*.09)*13+moonOffset,base+48);
  night.ranges.forEach((layer,i)=>loop(layer,scroll+view.x*(i+1)*.035,base+5*i));
  box(0,view.horizon-20,1280,50,ramp(0,view.horizon-20,0,view.horizon+26,'#74a7e300','#679ed6'));
}
