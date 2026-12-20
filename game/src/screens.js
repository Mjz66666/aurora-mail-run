// The route board, flight cues and signed delivery receipts all use live data.
const letterShapes={
  A:[[0,65,16,2,37,2,53,65,38,65,27,15,25,15,15,65],[13,40,42,40,45,53,10,53]],
  U:[[0,2,15,2,15,49,18,52,34,52,37,49,37,2,52,2,52,55,42,65,10,65,0,55]],
  R:[[0,2,42,2,52,11,52,32,44,40,54,65,37,65,28,43,15,43,15,65,0,65,0,30,34,30,37,27,37,18,34,15,15,15,15,31,0,31]],
  O:[[0,12,10,2,43,2,53,12,53,55,43,65,10,65,0,55,0,27,15,27,15,49,18,52,35,52,38,49,38,18,35,15,18,15,15,18,15,28,0,28]],
  M:[[0,65,0,2,18,2,29,28,41,2,59,2,59,65,44,65,44,27,34,51,24,51,15,27,15,65]],
  I:[[0,2,15,2,15,65,0,65]],
  L:[[0,2,15,2,15,51,47,51,47,65,0,65]],
  N:[[0,2,16,2,38,39,38,2,52,2,52,65,36,65,14,29,14,65,0,65]]
};

function lettering(text,x,y,scale,colors) {
  local(x,y,scale);
  c.transform(1,0,-.205,1,0,0);
  for(const char of text) {
    if(char===' ') { c.translate(22,0); continue; }
    const shapes=letterShapes[char];
    for(let j=0;j<3;j++) {
      local(0,j===0?6:j===1?3:0);
      for(const shape of shapes) poly(shape,j===0?'#031124':j===1?'#217184':ramp(0,1,0,65,...colors));
      c.restore();
    }
    c.translate(({I:15,M:59,L:47}[char]||53)+7,0);
  }
  c.restore();
}

function sideShade(w) {
  box(0,0,w,720,ramp(0,0,w,0,'#031022f7','#06152dd9','#05112800'));
}

function launchButton(text,shortcut,x,y,w) {
  plate(x,y,w,48,ramp(0,y,0,y+48,'#ffde82','#ffb732'),'#fff1ad',7);
  poly([x+20,y+15,x+33,y+24,x+20,y+33],ink);
  label(text,x+48,y+25,19,ink);
  plate(x+w-86,y+10,70,28,'#62391520','#83571c',4);
  code(shortcut,x+w-51,y+24,14,'#513012','center');
}

function titleScreen(run) {
  sideShade(585);
  mailWings(88,55,1.08,gold);
  code('P O L A R   A I R   P O S T',144,55,13,white);
  line([380,55,443,55],'#81bfc9',1.5);
  lettering('AURORA',69,82,1.17,['#ffffff','#e0f9ff','#a0dce9']);
  lettering('MAIL RUN',67,172,1.04,['#fff3a3','#ffca56','#ff9935']);
  label('Deliver the mail. Bring her home.',55,272,20,'#e3f4ff');
  code('SELECT ROUTE',55,318,14,mint);
  line([172,318,442,318],'#61899b');
  routes.forEach((route,i)=>{
    const active=i===run.routeIndex,y=340+i*53;
    plate(54,y,389,45,active?'#113549f5':'#07182edf',active?mint:'#36536a',6);
    if(active) box(54,y+6,4,33,mint);
    code('0'+(i+1),74,y+23,15,active?mint:dim);
    label(route.name,111,y+23,18,active?white:'#bfd5e5');
    code(route.stops+' STOPS',277,y+23,12,active?white:dim,'center');
    const color=[mint,gold,'#ff7e70'][i];
    code(route.level,400,y+23,13,color,'right');
    for(let n=0;n<3;n++) box(409+n*6,y+29-n*4,4,5+n*4,n<=i?color:'#385369');
  });
  launchButton('START FLIGHT','ENTER',54,513,389);
  code('H  FLIGHT GUIDE      M  '+(sound.muted?'UNMUTE':'MUTE'),55,585,13,'#afd2e6');
}

function drawPredictor(run,v) {
  const goal=destination(run);
  if(goal===run.world.runway) return;
  const p=run.plane,d=distance(p,goal);
  const target=groundPoint(v,goal.x,goal.z);
  if(!run.box && target && target.d>100 && target.x>70 && target.x<1210) {
    const y=clamp(target.y-clamp(82*target.scale,38,126),193,460);
    local(target.x,y);
    poly([-9,-8,0,0,9,-8],gold,ink,1);
    plate(-69,-38,138,26,'#11182adc',gold,4);
    code('DZ  '+goal.name.toUpperCase(),0,-25,13,'#ffda85','center');
    c.restore();
  }
  if(d>500 && !run.box) return;
  const predicted=forecast(run.world,run.box||releaseParcel(p),run.time);
  const point=groundPoint(v,predicted.x,predicted.z);
  const error=distance(goal,predicted);
  const color=error<=85?mint:gold;
  if(!run.box) drawDropSight(run,predicted,goal,error);
  if(point && point.y>130 && point.y<552 && point.x>45 && point.x<1235) {
    const {x,y}=point;
    local(x,y);
    for(let j=0;j<4;j++) {
      c.rotate(Math.PI*.5);
      line([-7,-16,0,-23,7,-16],ink,5);
      line([-7,-16,0,-23,7,-16],color,2.6);
    }
    disc(0,0,5,color,ink,1.5);
    plate(-52,29,104,24,'#071426e6',color,4);
    code('DRIFT '+round(error)+' M',0,41,13,color,'center');
    c.restore();
  }
  const ready=error<=85 && d<=450;
  const prompt=run.box?(run.box.open?'CHUTE':'DROP')+'   /   '+max(0,predicted.age-run.box.age).toFixed(1)+' S':
    ready?'DROP NOW   /   SPACE':'IMPACT   /   '+round(error)+' M OFF';
  const hue=run.box?mint:ready?'#ffdf6a':white;
  plate(500,530,280,39,ready&&!run.box?'#9e4111ed':'#06182ae9',hue,7);
  envelope(527,549,22,hue);
  code(prompt,652,550,16,hue,'center');
}

function flightOverlay(run,v) {
  flightReadouts(run);
  manifest(run);
  routeInstruments(run);
  drawPredictor(run,v);
  const p=run.plane;
  const alarm=p.stall?'STALL   /   POWER UP':p.storm && p.y>65?'ICING   /   DESCEND BELOW 210 FT':
    p.ice>.48?'ICE ON WINGS':p.fuel<15?'LOW FUEL':'';
  if(alarm || run.flash>0) {
    plate(437,190,406,35,alarm?'#952434f0':'#0b2a3dee',alarm?'#ff9172':mint);
    code(alarm||run.message,640,208,15,white,'center');
  }
  const approach=destination(run)===run.world.runway;
  plate(20,approach?543:567,183,24,'#061329b5',null,4);
  plate(1146,approach?543:567,115,24,'#061329b5',null,4);
  code('P  PAUSE    H  GUIDE',30,approach?555:579,13,white);
  code(sound.muted?'M  UNMUTE':'M  MUTE',1250,approach?555:579,13,white,'right');
}

function debrief(run) {
  const win=run.screen==='win';
  sideShade(695);
  mailWings(89,58,1.1,gold);
  code('P O L A R   A I R   P O S T',149,58,13,white);
  label(win?'MAIL DELIVERED':'FLIGHT ENDED',52,118,49,white,'left','italic 900',sans,466);
  code(win?'AURORA FIELD    /    RUNWAY 36':run.reason.toUpperCase(),56,163,19,win?mint:'#ff8372');
  const {bonus,total}=score(run);
  const result=win?run.landing.name+' landing':'No landing';
  plate(52,197,433,282,'#071529ed','#4b6d85',9);
  code('FLIGHT LOG',75,223,14,gold);
  code(routes[run.routeIndex].name.toUpperCase(),463,223,14,dim,'right');
  line([74,242,464,242],'#3a556c');
  const rows=run.world.stops.map((v,i)=>{
    const item=run.log[i];
    return [v.name,item?item.name+'  '+item.error+' m':'Pending',item?.points||0];
  });
  rows.push([result,'',run.landing?.points||0],['Time + fuel','',bonus]);
  rows.forEach(([title,grade,n],i)=>{
    const y=264+i*26;
    label(title,75,y,16,white);
    code(grade,240,y,13,mint);
    code('+'+n,462,y,15,white,'right');
  });
  line([74,417,464,417],'#3a556c');
  code('TOTAL SCORE',75,447,16,gold);
  code(pad(total,5),461,447,30,gold,'right');
  launchButton('ROUTE SELECT','ENTER',52,506,433);
  code('R  FLY AGAIN',54,578,14,white);
}

function guide(run) {
  box(0,0,1280,720,'#02091b99');
  const help=run.screen==='help';
  const y=help?81:234;
  const h=help?550:252;
  plate(343,y,594,h,'#041527fa','#66c6d0',14);
  mailWings(640,y+42,1,gold);
  label(help?'FLIGHT GUIDE':'FLIGHT PAUSED',640,y+90,33,white,'center','italic 900');
  if(help) {
    const lines=[
      'Bank toward the gold arrow. Level out to hold course.',
      'W / Up climbs. S / Down descends. A / D banks.',
      'Or steer with the mouse. Center it to level the wings.',
      'Shift / Ctrl, + / − or wheel adjusts engine power.',
      'Release with Space or click when DROP NOW lights up.',
      'The marker predicts impact. Aim within 85 m of the cross.',
      'Below 210 ft the wings thaw, even inside a storm.',
      'Land northbound on runway 36 at 48–86 kt.',
      'Level the wings. Keep sink below 6 m/s (1,180 ft/min).',
      'P / Esc pauses. R restarts. M toggles sound.'
    ];
    lines.forEach((s,i)=>label(s,640,y+141+i*32,17,i===4||i===7?mint:white,'center'));
  } else code('H  GUIDE      R  RESTART      M  SOUND',640,y+134,15,mint,'center');
  launchButton(help?'BACK':'RESUME','ENTER',468,y+h-77,344);
}

// Aircraft-relative plan view stays useful when the cross disappears below
// the nose. Both axes use the same metres per pixel, even in strong crosswinds.
function drawDropSight(run,predicted,goal,error) {
  const p=run.plane;
  const side=cos(p.heading)*(predicted.x-goal.x)-sin(p.heading)*(predicted.z-goal.z);
  const forward=sin(p.heading)*(predicted.x-goal.x)+cos(p.heading)*(predicted.z-goal.z);
  const scale=min(.61,68/max(1,error));
  local(1151,425);
  plate(-94,-98,188,201,'#051628e8','#567c97');
  code('DROP SIGHT',0,-80,14,mint,'center');
  for(let j=-2;j<=2;j++) {
    line([-76,j*25,76,j*25],'#214362',1);
    line([j*25,-60,j*25,60],'#214362',1);
  }
  for(const r of [20,46,85]) disc(0,0,scale*r,'#26e9b013','#46dfba',1.15);
  line([-8,0,8,0],white,2);
  line([0,-8,0,8],white,2);
  const x=side*scale,y=-forward*scale;
  line([x,y,x*.8,y*.8],gold,2);
  disc(x,y,5,gold,ink,1.5);
  const cue=error<=85?'RELEASE':abs(side)>50?(side>0?'STEER LEFT':'STEER RIGHT'):forward>0?'TURN BACK':'HOLD COURSE';
  code(cue,0,83,14,error<=85?mint:gold,'center');
  c.restore();
}
