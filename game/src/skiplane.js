// AM-07 "Ptarmigan" • twin turboprop on expedition skis.
// Draw the far wing first, then the cabin, near wing and empennage. Rear
// quarter foreshortening keeps the livery visible even on straight approaches.
const red='#ed302d', deepRed='#871730', enamel='#fff8e9', steel='#28405a';
function mailWings(x,y,size,color) {
  local(x,y,size);
  for(const s of [-1,1]) {
    for(let i=0;i<3;i++) {
      const a=14, b=36-i*5, h=-7+i*5;
      poly([s*a,h,s*b,h-2,s*(b-4),h+2,s*a,h+3],color);
    }
  }
  envelope(0,0,22,color);
  c.restore();
}

function drawSki(x,y,small=false) {
  local(x,y,small?.64:1,-.22);
  line([-24,2,-2,-61,20,-5,-17,-36,-24,2],steel,4);
  line([-24,2,-2,-61,20,-5],'#b6dbef',1.6);
  line([-19,-5,12,-14],steel,3);
  poly([-40,-3,31,-8,44,-16,41,-6,33,0,-31,6,-41,3],'#08182a','#89bfd2',1);
  poly([-42,-4,-32,2,36,-4,44,-16,33,-10],red);
  line([-38,-3,33,-9,43,-16],enamel,1.3);
  c.restore();
}

function drawPropeller(x,y,t,power) {
  local(x,y);
  c.transform(.72,.13,-.09,1,0,0);
  const radius=55;
  const blur=c.createRadialGradient(0,0,0,0,0,radius);
  blur.addColorStop(0,'#07132488');
  blur.addColorStop(.5,'#14283b61');
  blur.addColorStop(.92,'#98cee349');
  blur.addColorStop(1,'#eeffff21');
  disc(0,0,radius,blur,'#d9fcff86',1.1);
  c.rotate(t*(11+power*19));
  for(let i=0;i<3;i++) {
    c.rotate(TAU/3);
    poly([-4,-3,-7,-47,-2,-54,4,-51,5,-6],power?'#0a163b43':'#152039');
    arc(0,0,53,4.42,4.9,'#ffdd85cb',2.7);
    arc(0,0,50,4.13,4.8,'#fffde583',1);
    if(power) for(let j=0;j<7;j++) {
      arc(0,0,48-j*4,4-j*.08,4.8-j*.05,'#d6f7ff33',1.8);
    }
  }
  c.restore();
}

function engine(x,y,t,power) {
  local(x,y);
  drawPropeller(31,-13,t,power);
  const metal=ramp(-8,-24,4,21,'#ffede0','#ff6041','#c71426','#51102a','#162039');
  c.beginPath();
  c.moveTo(-38,8);
  c.bezierCurveTo(-35,-10,-4,-25,20,-27);
  c.bezierCurveTo(37,-27,48,0,26,9);
  c.bezierCurveTo(-6,21,-28,29,-38,8);
  finish(metal,'#152337',1.5);
  oval(20,-9,13,18,'#23354b','#ffc3a2',2.1);
  oval(23,-10,9,14,'#0a1425','#7898ae',1.4);
  poly([17,-14,40,-19,47,-13,24,-3],ramp(0,-17,0,-4,'#fbf4cf','#8ab2cb','#192746'));
  line([-33,1,3,-13,9,-8,-34,7],enamel,3);
  line([-25,-4,-1,-15,11,-16],'#ffb389',1.6);
  oval(-29,12,9,6,'#172134','#5c829b',1.6);
  line([-32,15,-41,17],'#172434',5);
  flare(8,5,3,'#ffebb3');
  c.restore();
}

function wing(side) {
  local(0,0);
  c.transform(side,side*.177,0,1,0,-31);
  const shade=ramp(0,-32,0,16,'#fffdf3','#d9e7ec','#7898af','#2d445e');
  poly([-12,-26,262,-38,304,-38,315,-32,307,-17,256,-12,-6,14],shade,'#142438',2);
  poly([-4,6,256,-18,308,-24,307,-17,256,-12,-6,14],'#46516a');
  poly([182,-34,305,-38,315,-32,307,-17,164,-3],ramp(0,-38,0,-3,'#ff7450','#ee292a','#83132b'));
  poly([187,-34,200,-35,184,-5,170,-4],enamel);
  poly([212,-35,218,-35,204,-7,198,-7],enamel);
  line([0,-26,264,-38,305,-38,314,-32],'#fff6cd',2);
  line([10,1,280,-25,307,-26],'#14223f9c',1.2);
  for(let i=36;i<300;i+=23) {
    line([i,-26-i*.04,i-11,9-i*.091],'#1e354a5e',.7);
    if(i%2===0) box(i-10,7-i*.093,2,3,'#16273e');
  }
  if(side>0) {
    local(245,-24,.48,-.09);
    mailWings(0,0,1.25,enamel);
    c.restore();
  }
  const nav=side>0?'#15ff98':'#ff352e';
  flare(310,-26,4.6,nav);
  c.restore();
}

function cargoCabin() {
  c.beginPath();
  c.moveTo(-150,50);
  c.bezierCurveTo(-101,35,-63,-18,-20,-38);
  c.bezierCurveTo(12,-54,59,-76,88,-57);
  c.bezierCurveTo(108,-44,122,-24,99,-9);
  c.bezierCurveTo(56,14,1,50,-42,51);
  c.lineTo(-146,65);
  c.closePath();
  finish(ramp(0,-46,32,34,'#f9ffff','#fff8e7','#c9dde3','#688ba9','#203957'),'#10213a',2.5);
  c.save();
  c.clip();
  poly([-157,34,-64,5,121,-70,121,-37,-40,30,-155,61],
    ramp(-9,-29,12,17,'#ff5931','#e51527','#a9122a'));
  line([-150,58,-52,29,111,-34],'#fff4c8',3);
  line([-147,64,-54,36,116,-30],red,3.5);
  poly([52,-56,85,-63,104,-40,58,-29],'#152c46','#f6f3dd',2);
  line([76,-61,83,-38],'#cfdede',3);
  poly([60,-50,73,-56,78,-44,64,-41],'#61adbd');
  poly([79,-56,87,-55,97,-43,85,-47],'#85dded');
  for(let i=0;i<6;i++) {
    local(-29+i*14,5-i*5.7,1,-.36);
    plate(-5,-8,11,15,'#0b2135','#ffddd1',2);
    box(-3,-6,7,4,'#55a2be');
    box(-2,4,5,1,'#ffc773');
    c.restore();
  }
  line([-44,42,-49,1,-14,-17,-9,31,-44,42],'#354058',1.5);
  line([-38,38,-15,30],'#e6faff',1.1);
  box(-19,12,6,2,'#111e37');
  local(-83,36,1,-.31);
  code('AM-07',0,-1,13,enamel,'center');
  c.restore();
  for(let j=0;j<19;j++) disc(-44+j*6,39-j*2.48,.83,'#1e405b');
  c.restore();
  line([46,-55,44,-76],'#14273b',2);
  line([43,-76,-117,-20],'#1b374fb3',.8);
}

function tailUnit(t) {
  poly([-139,49,-219,18,-193,14,-117,31,-34,53,-31,62,-66,65],
    ramp(0,20,0,64,'#f2fcff','#c3ddea','#55788e'),'#13283c',1.8);
  poly([-219,18,-193,14,-166,21,-188,30],red);
  poly([-72,44,-34,53,-31,62,-66,65,-96,58],red);
  line([-205,21,-134,43,-41,60],'#455773',1);
  c.beginPath();
  c.moveTo(-149,53);
  c.lineTo(-180,-34);
  c.quadraticCurveTo(-179,-41,-154,-40);
  c.lineTo(-140,-37);
  c.quadraticCurveTo(-111,0,-97,22);
  c.lineTo(-77,38);
  c.lineTo(-135,60);
  c.closePath();
  finish(ramp(-169,-41,-116,50,'#ff8d65','#ff3021','#cb172d','#771934'),'#192b44',2);
  poly([-178,-31,-142,-36,-135,-27,-175,-21],enamel);
  poly([-156,31,-107,11,-102,18,-153,39],enamel);
  line([-171,-20,-145,44],'#8d1625',1.5);
  local(-140,-1,.84,-.26);
  mailWings(0,0,.85,enamel);
  c.restore();
  line([-179,-35,-155,-40,-140,-37],'#ffdec3',2);
  flare(-169,-39,3.2+cos(t*4),'#ff4024');
  flare(-147,58,2.8,'#ffefcc');
}

function vaporTrail(x,y,dx,dy,w) {
  poly([x,y-w,x+dx,y+dy-w*5,x+dx,y+dy+w*6,x,y+w],
    ramp(x,y,x+dx,y+dy,'#d6faff9b','#caedff37','#c6eaff00'));
}

function drawSkiplane(run) {
  const {plane:p,time:t,screen}=run;
  const title=screen==='title', won=screen==='win', final=destination(run)===run.world.runway;
  const x=title?829:won?873:final?640:425;
  const y=title?299:won?440:final?439:407;
  const zoom=title?1.07:won?.99:.84;
  if(won) oval(x-40,y+82,244,28,'#061326b0');
  local(x,y+sin(t*2)*1.8,zoom,title?-.295:won?-.16:p.bank*.61-(final?.169:.113));
  c.transform(1,0,final?.49:0,1+p.pitch*.7,0,0);
  if(!won) {
    for(const side of [-1,1]) {
      const u=side*309,v=side*55-58;
      vaporTrail(u,v,-188,125,2.1);
      vaporTrail(side*100,side*18,-195,132,5.4);
    }
    poly([64,-22,237,-146,337,-37,89,-10],
      ramp(85,-25,276,-89,'#fff9cd66','#fcf1c900'));
  }
  drawSki(-42,74);
  drawSki(76,27,true);
  wing(-1);
  engine(-79,-55,t,p.power);
  cargoCabin();
  line([12,25,136,-8,29,18],'#112239',5);
  line([12,24,136,-9],'#b7cad4',2);
  drawSki(32,82);
  line([31,24,15,9],steel,5);
  wing(1);
  engine(121,-17,t+.35,p.power);
  tailUnit(t);
  if(wrap(t,1.35)<.13) flare(299,1,4.7,'#ffffff');
  if(run.box && run.box.age<1) line([-45,42,-13,32],'#ffbc57',4);
  c.restore();
}

// Alternating silk gores make the wind direction readable during descent.
function drawParcel(x,y,scale,open,sway) {
  local(x,y,scale,sway);
  if(open) {
    for(let i=-3;i<=3;i++) line([i*13,-47,i*3,0],'#fff3d7',1.35);
    for(let i=0;i<6;i++) {
      const a=-42+i*14;
      c.beginPath();
      c.moveTo(a,-47);
      c.quadraticCurveTo(a*.91,-82,0,-83);
      c.quadraticCurveTo((a+14)*.91,-82,a+14,-47);
      c.quadraticCurveTo(a+7,-53,a,-47);
      finish(i%2?ramp(0,-83,0,-46,'#fffdfa','#d6ddff'):ramp(0,-83,0,-46,'#ff9450','#eb2820'),'#633249',.8);
    }
    line([-4,-84,4,-84],'#ffecaa',2);
  }
  plate(-14,-6,28,23,'#bc6926','#341e28',2);
  box(-12,-4,24,8,'#f6b73a');
  for(const i of [-10,7]) box(i,-6,3,23,'#5c372e');
  envelope(0,6,12,white);
  flare(0,18,1.8,'#ffa72d');
  c.restore();
}
