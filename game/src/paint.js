// Small Canvas 2D primitives shared by the night sky, cut-metal dials and aircraft.
const canvas = document.getElementById('flight');
let c = canvas.getContext('2d',{alpha:false});
const white = '#f2fbff', mint = '#64ffde', gold = '#ffca62', ink = '#071629';
const mono = 'monospace', sans = 'Arial, sans-serif';

function surface(w,h,draw) {
  const layer = document.createElement('canvas');
  layer.width = w;
  layer.height = h;
  const previous = c;
  c = layer.getContext('2d');
  draw();
  c = previous;
  return layer;
}

function stopsOf(gradient,colors) {
  colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v));
  return gradient;
}

function ramp(x,y,u,v,...colors) {
  return stopsOf(c.createLinearGradient(x,y,u,v), colors);
}

function box(x,y,w,h,fill) {
  c.fillStyle = fill;
  c.fillRect(x,y,w,h);
}

function path(points) {
  c.beginPath();
  c.moveTo(points[0],points[1]);
  for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
}

function finish(fill,edge,width=1) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke();
  }
}

function poly(points,fill,edge,width) {
  path(points);
  c.closePath();
  finish(fill,edge,width);
}

function line(points,color,width=1) {
  path(points);
  finish(null,color,width);
}

function oval(x,y,rx,ry,fill,edge,width) {
  c.beginPath();
  c.ellipse(x,y,abs(rx),abs(ry),0,0,TAU);
  finish(fill,edge,width);
}

function disc(x,y,r,fill,edge,width) {
  oval(x,y,r,r,fill,edge,width);
}

function arc(x,y,r,a,b,color,width) {
  c.beginPath();
  c.arc(x,y,r,a,b);
  finish(null,color,width);
}

function label(text,x,y,size,color=white,align='left',weight='bold',face=sans,limit=1500) {
  c.font = weight+' '+size+'px '+face;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(String(text),x,y,limit);
}

function code(text,x,y,size,color=white,align='left',limit=1500) {
  label(text,x,y,size,color,align,'bold',mono,limit);
}

function local(x,y,scale=1,rotation=0) {
  c.save();
  c.translate(x,y);
  if (rotation) c.rotate(rotation);
  if (scale!==1) c.scale(scale,scale);
}

function glow(x,y,r,color,amount=1,aspect=1) {
  local(x,y);
  c.scale(1,aspect);
  const g = c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,color);
  g.addColorStop(.28,color+'75');
  g.addColorStop(1,color+'00');
  c.globalAlpha *= amount;
  box(-r,-r,r*2,r*2,g);
  c.restore();
}

function flare(x,y,r,color) {
  glow(x,y,r*5,color,.75);
  glow(x,y,r*9,color,.6,.095);
  disc(x,y,r,color);
  disc(x,y,r*.56,'#fffde2');
}

function plate(x,y,w,h,fill,edge,r=7) {
  poly([x+r,y,x+w-r,y,x+w,y+r,x+w,y+h-r,x+w-r,y+h,x+r,y+h,x,y+h-r,x,y+r],fill,edge);
}

function envelope(x,y,w,color) {
  local(x,y,w/24);
  box(-12,-8,24,16,color);
  line([-12,-7,0,2,12,-7],ink,1.9);
  c.restore();
}
