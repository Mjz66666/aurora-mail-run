// Keyboard takes priority until a deliberate pointer movement changes the stick.
const keys=new Set();
const stick={roll:0,pitch:0,mouse:false};
let prior='title';

function neutral() {
  keys.clear();
  stick.mouse=false;
  stick.roll=stick.pitch=0;
}

function controls() {
  const held=(...names)=>+names.some(name=>keys.has(name));
  return {
    roll:stick.mouse?stick.roll:held('d','arrowright')-held('a','arrowleft'),
    pitch:stick.mouse?stick.pitch:held('w','arrowup')-held('s','arrowdown'),
    throttle:held('shift','+','=')-held('control','-','_')
  };
}

function changeScreen(next) {
  neutral();
  run.screen=next;
  window.__shot=next;
}

function begin() {
  run=newRun(run.routeIndex,run.world.seed);
  changeScreen('flight');
}

function choose(i) {
  run=makeScene('title',run.world.seed,wrap(i,routes.length));
  changeScreen('title');
}

function confirmAction() {
  switch(run.screen) {
    case 'title': begin(); break;
    case 'win':
    case 'loss': choose(run.routeIndex); break;
    case 'pause': changeScreen('flight'); break;
    case 'help': changeScreen(prior); break;
    case 'flight': drop(run); break;
  }
}

function act(key) {
  if(key==='m') return sound.toggle();
  if(key==='r') return begin();
  if(key==='h') {
    if(run.screen==='help') return changeScreen(prior);
    prior=run.screen;
    return changeScreen('help');
  }
  if(key==='p' || key==='escape') {
    if(run.screen==='help') return changeScreen(prior);
    if(run.screen==='flight') return changeScreen('pause');
    if(run.screen==='pause') return changeScreen('flight');
    return;
  }
  if(key==='enter' || key===' ') return confirmAction();
  if(run.screen==='title') {
    if(['arrowdown','s','arrowright','d'].includes(key)) choose(run.routeIndex+1);
    if(['arrowup','w','arrowleft','a'].includes(key)) choose(run.routeIndex-1);
    if(['1','2','3'].includes(key)) choose(Number(key)-1);
  }
}

function pointer(event) {
  const r=canvas.getBoundingClientRect();
  return {x:(event.clientX-r.left)*1280/r.width,y:(event.clientY-r.top)*720/r.height};
}

function bindInput() {
  window.addEventListener('keydown',event=>{
    const key=event.key.toLowerCase();
    if(['arrowup','arrowdown','arrowleft','arrowright',' ','control','shift','+','-','='].includes(key)) event.preventDefault();
    if(event.repeat) return;
    sound.start();
    keys.add(key);
    if(['a','d','w','s'].includes(key)||key.startsWith('arrow')) stick.mouse=false;
    act(key);
  });
  window.addEventListener('keyup',event=>keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur',()=>{
    neutral();
    if(run.screen==='flight') changeScreen('pause');
    sound.update(run);
  });
  canvas.addEventListener('pointermove',event=>{
    const {x,y}=pointer(event);
    canvas.style.cursor=run.screen==='flight'?'crosshair':'pointer';
    if(run.screen!=='flight') return;
    const axis=n=>Math.sign(n)*clamp((abs(n)-.09)/.91,0,1);
    stick.mouse=true;
    stick.roll=axis((x-640)/440);
    stick.pitch=axis((360-y)/287);
  });
  canvas.addEventListener('pointerdown',event=>{
    sound.start();
    const {x,y}=pointer(event);
    if(run.screen==='title') {
      if(x>=54 && x<=443 && y>=340 && y<495) return choose(floor((y-340)/53));
      if(x>=54 && x<=443 && y>=513 && y<562) begin();
      if(y>563 && y<603 && x<406) act(x<210?'h':'m');
      return;
    }
    if(run.screen==='flight' && y>541 && y<594) {
      if(x<117) return act('p');
      if(x<219) return act('h');
      if(x>1144) return act('m');
    }
    confirmAction();
  });
  canvas.addEventListener('wheel',event=>{
    event.preventDefault();
    sound.start();
    if(run.screen==='title') return choose(run.routeIndex+Math.sign(event.deltaY));
    if(run.screen==='flight') run.plane.lever=clamp(run.plane.lever-Math.sign(event.deltaY)*.05,0,1);
  },{passive:false});
}
