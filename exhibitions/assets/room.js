import { installIsland } from "./island.js";

// The page imports this module on entry. Distances are in scene units.
const width = 1260;
const depth = 1000;
const height = 480;
const gap = 320;
const make = (tag, cls, parent, label) => {
  const node = document.createElement(tag);
  node.className = cls;
  if (label) node.textContent = label;
  parent.append(node);
  return node;
};

export function mount(dialog, works) {
  const stage = dialog.querySelector('.ex-stage');
  const world = make('div', 'ex-world', stage);
  const note = dialog.querySelector('[data-note]');
  const heading = dialog.querySelector('[data-title]');
  const detail = dialog.querySelector('[data-detail]');
  const placeModel=dialog.querySelector('[data-place-model]');
  const modelAngles=8;
  const modelLink = dialog.querySelector('[data-model-link-out]');
  const play = dialog.querySelector('[data-play]');
  let current = -1;
  let yaw = -13;
  let y = 0;
  let viewIndex = 0;
  const turn = dialog.querySelector('[data-turn]');
  let x = 95;
  let z = 335;
  let timer;
  let moving = false;

  const freestanding = work => ['floor','plinth'].includes(work.placement);
  const wallWorks=works.filter(work=>!freestanding(work));
  const islands=works.filter(freestanding);
  const byWall=[[],[],[]];
  for(const work of wallWorks){
    const wall=['left','front','right'].indexOf(work.wall);
    if(wall>=0) byWall[wall].push(work);
  }
  const automatic=wallWorks.filter(work=>work.wall==='auto');
  automatic.forEach((work,i)=>{
    const wall=Math.min(2,Math.floor(i*3/automatic.length));
    byWall[wall].push(work);
  });
  const bays=Math.max(2,...byWall.map(group=>group.length));
  const cols=Math.max(1,Math.ceil(Math.sqrt(islands.length)));
  const rows=Math.ceil(islands.length/cols);
  const w=Math.max(width,bays*gap+240,cols*650+420);
  const d=Math.max(depth,bays*gap+200,rows*650+420);
  const scale=Math.min(2,...wallWorks.filter(v=>v.cm>0 && v.widthCm>0).map(v=>Math.min(320/v.cm,260/v.widthCm)));
  function plane(cls, sizeX, sizeY, transform) {
    const panel = make('div', 'ex-plane ' + cls, world);
    panel.style.setProperty('--ex-width',sizeX+'px');
    panel.style.setProperty('--ex-height',sizeY+'px');
    panel.style.setProperty('--ex-pose',transform);
    return panel;
  }
  const walls = [
    plane('ex-wall ex-left', d, height, 'translateX(' + -w/2 + 'px) rotateY(90deg)'),
    plane('ex-wall ex-front', w, height, 'translateZ(' + -d/2 + 'px)'),
    plane('ex-wall ex-right', d, height, 'translateX(' + w/2 + 'px) rotateY(-90deg)')
  ];
  plane('ex-wall ex-back', w, height, 'translateZ(' + d/2 + 'px) rotateY(180deg)');
  plane('ex-floor', w, d, 'translateY(' + height/2 + 'px) rotateX(90deg)');
  plane('ex-ceiling', w, d, 'translateY(' + -height/2 + 'px) rotateX(-90deg)');
  const spots = works.map((work, i) => {
    if(freestanding(work)){
      const slot=islands.indexOf(work);
      const position={x:(slot%cols-(cols-1)/2)*650,z:(Math.floor(slot/cols)-(rows-1)/2)*650};
      return installIsland(world,work,position,height/2,k=>{if(!moving){pause();select(i,k);}});
    }
    const wall=byWall.findIndex(group=>group.includes(work));
    const count=byWall[wall].length;
    const span=wall===1?w:d;
    const offset=((byWall[wall].indexOf(work)+0.5)/count-0.5)*(span-135);
    const frame = make('button', 'ex-frame', walls[wall]);
    frame.type = 'button';
    frame.style.setProperty('--ex-hang',(50+offset/span*100)+'%');
    frame.setAttribute('aria-label', 'Approach ' + work.title);
    const img = make('img', '', frame);
    img.alt = '';
    img.src = work.image;
    img.draggable = false;
    // Keep natural proportions. When supplied, hang works at 2 scene units/cm.
    const ratio = work.widthCm && work.cm ? work.widthCm/work.cm : work.width/work.height;
    const h = work.cm ? work.cm * scale : Math.min(158, 245 / ratio);
    img.style.setProperty('--ex-height',h+'px');
    img.style.setProperty('--ex-width',(h*ratio)+'px');
    if(work.placement==='relief') frame.classList.add('ex-relief');
    make('span', 'ex-plaque', frame, work.title);
    frame.addEventListener('click', () => { if (!moving) { pause(); select(i); } });
    return wall === 0 ? {yaw: -90, x: -w/2, z: -offset}
         : wall === 1 ? {yaw: 0, x: offset, z: -d/2}
         : {yaw: 90, x: w/2, z: offset};
  });
  function paint() {
    const focal = Math.max(180, Math.min(stage.clientWidth * .75, stage.clientHeight * 1.03));
    stage.style.setProperty('--ex-focal',focal+'px');
    world.style.setProperty('--ex-heading',yaw+'deg');
    world.style.setProperty('--ex-eye',(-x)+'px,'+(-y)+'px,'+(-z)+'px');
    return focal;
  }
  function select(i,angle=0) {
    current = (i + works.length) % works.length;
    const work = works[current];
    const spot = spots[current];
    viewIndex=angle;
    const angleCount=spot.showModel?modelAngles:work.angles.length;
    const targetYaw=spot.island?-360*angle/angleCount:spot.yaw;
    if(spot.showModel) {
      const faceAngle=-targetYaw;
      spot.viewer.style.setProperty('--ex-face',faceAngle+'deg');
      spot.viewer.setAttribute('camera-orbit',faceAngle+'deg 82deg auto');
    }
    const focal=paint();
    const distance = spot.island ? Math.min(310,Math.max(185,focal*.48,focal*240/stage.clientWidth)) : Math.max(260,focal*.74,focal*320/stage.clientWidth);
    y=spot.island?spot.targetY:0;
    yaw += ((targetYaw - yaw + 540) % 360 + 360) % 360 - 180;
    x = spot.x - Math.sin(targetYaw * Math.PI / 180) * distance;
    z = spot.z + Math.cos(targetYaw * Math.PI / 180) * distance;
    heading.textContent = work.title;
    turn.hidden=!spot.island || angleCount<2;
    placeModel.hidden=!spot.island || !work.modelSrc;
    placeModel.disabled=!!spot.loading;
    placeModel.textContent=spot.showModel?"Show photographs":"Place 3D model";
    note.textContent = spot.showModel ? '3D model · '+work.title : (spot.island ? work.angles[angle].label+' · '+work.note : work.note);
    modelLink.hidden=!work.modelLink;
    if(work.modelLink) modelLink.href=work.modelLink;
    detail.href = work.link;
    detail.hidden = false;
    paint();
  }
  placeModel.onclick=async()=>{
    const index=current;
    const spot=spots[index];
    const work=works[index];
    if(!spot?.island || !work.modelSrc || spot.loading)return;
    pause();
    if(spot.showModel){
      spot.showModel=false;spot.viewer.hidden=true;spot.node.classList.remove('ex-has-model');
      select(index);return;
    }
    spot.loading=true;placeModel.disabled=true;note.textContent='Loading sculpture…';
    try {
      if(!spot.viewer){
        await import('./vendor/model-viewer.min.js');
        const viewer=document.createElement('model-viewer');
        viewer.className='ex-placed-model';viewer.setAttribute('alt',work.title);
        viewer.setAttribute('loading','eager');viewer.setAttribute('interaction-prompt','none');
        viewer.setAttribute('camera-orbit','0deg 82deg auto');
        viewer.setAttribute('shadow-intensity','0');
        viewer.style.setProperty('--ex-base',(-spot.baseHeight)+'px');
        await new Promise((resolve,reject)=>{
          viewer.addEventListener('load',resolve,{once:true});
          viewer.addEventListener('error',()=>{viewer.remove();reject(new Error('Model unavailable'));},{once:true});
          viewer.src=work.modelSrc;spot.node.append(viewer);
        });
        spot.viewer=viewer;
      }
      spot.showModel=true;spot.viewer.hidden=false;spot.node.classList.add('ex-has-model');
    } catch {
      if(current===index)note.textContent='The model could not open. The photographs remain available.';
    } finally {
      spot.loading=false;
      if(current===index){
        placeModel.disabled=false;
        if(spot.showModel)select(index);
      }
    }
  };
  turn.onclick=()=>{
    if(current<0)return;
    pause();
    select(current,(viewIndex+1)%(spots[current].showModel?modelAngles:works[current].angles.length));
  };
  function overview() {
    current = -1; y = islands.length?50:0; turn.hidden=true; placeModel.hidden=true; x = 95; z = d * .335; yaw = -13;
    heading.textContent = 'Inside the room';
    note.textContent = 'Drag to look around. Tap a work to approach it, or follow the guided visit.';
    modelLink.hidden=true;
    detail.hidden = true;
    paint();
  }
  function pause() {
    clearInterval(timer); timer = undefined;
    play.textContent = 'Guided visit';
    play.setAttribute('aria-pressed','false');
  }
  function step(dir) { pause(); select(current < 0 && dir < 0 ? works.length - 1 : current + dir); }
  dialog.querySelector('[data-prev]').onclick = () => step(-1);
  dialog.querySelector('[data-next]').onclick = () => step(1);
  dialog.querySelector('[data-wide]').onclick = () => { pause(); overview(); };
  play.onclick = () => {
    if (timer) { pause(); return; }
    select(current < 0 || current === works.length - 1 ? 0 : current);
    play.textContent = 'Pause tour'; play.setAttribute('aria-pressed','true');
    timer = setInterval(() => {
      if(spots[current].island && viewIndex+1<(spots[current].showModel?modelAngles:works[current].angles.length)) select(current,viewIndex+1);
      else if(current+1<works.length) select(current+1);
      else pause();
    }, 11000);
  };
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  let start = null;
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    start = {px:e.clientX, yaw}; moving = false;
  });
  stage.addEventListener('pointermove', e => {
    if (!start || !e.isPrimary) return;
    const dx = e.clientX - start.px;
    if (!moving && Math.abs(dx) < 6) return;
    if (!moving) { stage.setPointerCapture(e.pointerId); pause(); }
    moving = true; world.classList.add('ex-drag');
    yaw = start.yaw - dx * .17; paint();
  });
  function release() { start = null; world.classList.remove('ex-drag'); }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('pointerleave', () => { if (!moving) release(); });
  new ResizeObserver(() => { if(stage.clientWidth) paint(); }).observe(stage);
  document.addEventListener('visibilitychange', () => { if(document.hidden) pause(); });
  dialog.addEventListener('close', pause);
  return overview;
}
