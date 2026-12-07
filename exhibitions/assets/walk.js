// One coordinate system for every room. A partition consists of two piers and a lintel.
const width = 1160;
const height = 430;
const doorX = 260;
const opening = 260;
const inset = 32;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const radians = a => a * Math.PI / 180;
function node(parent, tag, cls, text) {
  const element = document.createElement(tag);
  element.className = cls;
  if (text) element.textContent = text;
  parent.append(element);
  return element;
}
export function mount(dialog) {
  const find = s => dialog.querySelector(s);
  const stage = find('.ex-stage');
  const world = node(stage,'div','ex-world walk-world');
  const inspector = find('.ex-inspect');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rooms = [];
  const works = [];
  let entrance = 0;
  const playButton = find('[data-tour]');
  let motion = null;
  let frame = 0;
  let timer = 0;
  let tourMode = 'idle';
  let active = -1;
  let roomIndex = -1;
  let camera = {x:doorX,y:0,z:0,yaw:0};
  let focal = 420;
  let drag;
  let ignoreClick = false;
  function signal(event,target=''){
    document.dispatchEvent(new CustomEvent('exhibition-visit',{detail:{event,target}}));
  }
  function plane(cls,w,h,x,y,z,rotation) {
    const p = node(world,'div','ex-plane walk-plane '+cls);
    p.style.setProperty('--ex-width',w+'px');
    p.style.setProperty('--ex-height',h+'px');
    p.style.setProperty('--ex-pose','translate3d('+x+'px,'+y+'px,'+z+'px) '+rotation);
    return p;
  }
  function partition(r,z,exterior,reverse) {
    const rot = reverse ? 'rotateY(180deg)' : 'rotateY(0deg)';
    const section = (a,b,top,bottom) => plane('walk-wall '+r.material,b-a,bottom-top,(a+b)/2,(top+bottom)/2,z,rot);
    if (exterior) {section(-width/2,width/2,-height/2,height/2);return;}
    section(-width/2,doorX-opening/2,-height/2,height/2);
    section(doorX+opening/2,width/2,-height/2,height/2);
    section(doorX-opening/2,doorX+opening/2,-height/2,-123);
  }
  function doorway(z,angle,destination) {
    const sign=plane('walk-lettering',opening,74,doorX,-164,z,'rotateY('+angle+'deg)');
    const button=node(sign,'button','walk-door',destination.dataset.name+' →');
    button.type='button';
    button.tabIndex=-1;
    button.setAttribute('aria-label','Enter '+destination.dataset.name);
    button.onclick=()=>go(groups.indexOf(destination));
  }
  const groups=[...document.querySelectorAll('[data-gallery]')];
  for (const group of groups) {
    const cards=[...group.querySelectorAll('[data-work]')];
    const depth=cards.length>4 ? 1450 : 1020;
    const d=group.dataset;
    const index=rooms.length;
    const r={index,name:d.name,material:'walk-'+d.gallery,entry:entrance,end:entrance-depth,depth};
    entrance=r.end;
    rooms.push(r);
    const middle=(r.entry+r.end)/2;
    plane('walk-wall '+r.material,depth,height,-width/2,0,middle,'rotateY(90deg)');
    plane('walk-wall '+r.material,depth,height,width/2,0,middle,'rotateY(-90deg)');
    const floor=plane('walk-floor '+r.material,width,depth,0,height/2,middle,'rotateX(90deg)');
    floor.dataset.floor=index;
    plane('walk-ceiling',width,depth,0,-height/2,middle,'rotateX(-90deg)');
    partition(r,r.entry-1,index===0,true);
    const last=!group.nextElementSibling;
    partition(r,r.end+1,last,false);
    if(!last) doorway(r.end+4,0,groups[index+1]);
    if(index>0) doorway(r.entry-4,180,groups[index-1]);
    // Ceiling rails run parallel to the walls that carry paintings.
    const trackInset=82;
    for(const side of new Set(cards.map(card=>card.dataset.surface))){
      const isSide=side==='left'||side==='right';
      const x=isSide?(side==='left'?-1:1)*(width/2-trackInset):0;
      const z=isSide?middle:side==='entry'?r.entry-trackInset:r.end+trackInset;
      const rotation={left:90,right:-90,end:0,entry:180}[side];
      const span=(isSide?depth:width)-trackInset*2;
      plane('walk-track',span,7,x,-height/2+5,z,'rotateY('+rotation+'deg)').setAttribute('aria-hidden','true');
    }
    for(const card of cards){
      const data=card.dataset;
      const t=Number(data.at);
      const side=data.surface;
      // Surface position is measured in world x on both cross walls and from the entry on the side walls.
      const angle={left:-90,end:0,right:90,entry:180}[side];
      const crossWall=side==='end'||side==='entry';
      const x=crossWall?(t-.5)*width:Math.sign(angle)*(width/2-4);
      const z=crossWall?(side==='entry'?r.entry-4:r.end+4):r.entry-t*depth;
      const thumb=card.querySelector('img');
      const ratio=Number(data.width)/Number(data.height);
      const largest=card.querySelector('h3').textContent==='The Agwara';
      const aHeight=largest?221:(d.gallery==='markets'||crossWall?196:158);
      const aWidth=Math.min(aHeight*ratio,largest?410:crossWall||d.gallery==='markets'?330:258);
      const h=aWidth/ratio;
      const y=Number(data.hangY || -8);
      const art=plane('walk-art',aWidth,h,x,y,z,'rotateY('+(-angle)+'deg)');
      art.dataset.surface=side;
      const light=node(art,'span','walk-spotlight');
      light.setAttribute('aria-hidden','true');
      light.style.setProperty('--ex-light-top',(-height/2+37-y+h/2)+'px');
      const railX=crossWall?x:Math.sign(angle)*(width/2-trackInset);
      const railZ=crossWall?(side==='entry'?r.entry-trackInset:r.end+trackInset):z;
      const head=plane('walk-track-head',30,45,railX,-height/2+29,railZ,'rotateY('+(-angle)+'deg)');
      head.setAttribute('aria-hidden','true');
      node(head,'span','walk-light-stem');
      node(head,'span','walk-light-barrel');
      const btn=node(art,'button','walk-painting');
      btn.type='button';
      const title=card.querySelector('h3').textContent;
      btn.setAttribute('aria-label','Approach '+title);
      btn.tabIndex=-1; // Keyboard visitors use the sequential work controls.
      const img=node(btn,'img','');
      img.src=thumb.getAttribute('src'); img.alt=''; img.draggable=false;
      const plaque=node(art,'button','walk-plaque');
      plaque.type='button';plaque.tabIndex=-1;
      plaque.setAttribute('aria-label','Read the label for '+title);
      node(plaque,'b','',title);
      node(plaque,'span','',data.caption);
      const i=works.length;
      const select=()=>approach(i);
      btn.onclick=select;plaque.onclick=select;
      works.push({anchor:card.id,index:i,room:index,x,y,z,angle,aWidth,h,title,caption:data.caption,note:data.note,description:data.description||data.note,detail:data.full,ask:data.ask,alt:thumb.alt,link:card.href});
    }
  }
  function paint() {
    world.style.setProperty('--ex-heading',camera.yaw+'deg');
    world.style.setProperty('--ex-eye',(-camera.x)+'px,'+(-camera.y)+'px,'+(-camera.z)+'px');
    const i=rooms.findIndex(r=>camera.z>=r.end);
    const next=i<0?rooms.length-1:i;
    if(next!==roomIndex){
      roomIndex=next;describe();
      const target=document.querySelectorAll('[data-gallery]')[next].dataset.gallery;
      signal(tourMode==='playing'?'room_auto':'room_manual',target);
    }
  }
  function describe() {
    const r=rooms[roomIndex];
    if(!r)return;
    const work=works[active];
    const viewing=work && work.room===roomIndex;
    find('[data-locator]').textContent=dialog.dataset.exhibition+'  /  Room '+(roomIndex+1)+' of '+rooms.length;
    find('#ex-room-title').textContent=r.name;
    find('[data-wall-label]').hidden=!viewing;
    find('[data-caption]').textContent=viewing?work.caption:'';
    find('[data-title]').textContent=viewing?work.title:'';
    find('[data-note]').textContent=viewing?work.note:'';
    find('[data-inspect]').hidden=!viewing;
    find('[data-ask]').hidden=!viewing;
    if(viewing){find('[data-ask]').href=work.ask;find('[data-ask]').dataset.workId=work.anchor.slice(5);}
    find('[data-apply]').hidden=roomIndex!==rooms.length-1;
    dialog.dataset.lastRoom=String(roomIndex===rooms.length-1);
    find('[data-room-prev]').disabled=roomIndex===0;
    find('[data-room-next]').disabled=roomIndex===rooms.length-1;
    find('[data-prev]').disabled=active===0;
    find('[data-next]').disabled=active===works.length-1;
  }
  function clearClock() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame=timer=0;
  }
  function stop() {
    clearClock();
    motion=null;
  }
  function setTourMode(mode) {
    tourMode=mode;
    playButton.textContent={idle:'Play walk',playing:'Pause walk',paused:'Resume walk'}[mode];
  }
  function endTour(){
    stop();
    if(tourMode!=='idle')setTourMode('idle');
  }
  function pauseTour(){
    if(tourMode!=='playing')return;
    if(motion?.leg?.hold)motion.leg.elapsed=performance.now()-motion.leg.started;
    clearClock();
    setTourMode('paused');
  }
  function runLeg(){
    const leg=motion.leg;
    leg.started=performance.now()-leg.elapsed;
    if(leg.hold){
      timer=setTimeout(nextLeg,Math.max(0,leg.duration-leg.elapsed));
      return;
    }
    if(reduced.matches)leg.duration=0;
    function tick(now){
      leg.elapsed=Math.max(0,now-leg.started);
      const t=leg.duration?Math.min(1,leg.elapsed/leg.duration):1;
      const ease=t*t*(3-2*t);
      const {from,to}=leg;
      camera={x:from.x+(to.x-from.x)*ease,y:from.y+((to.y??0)-from.y)*ease,
        z:from.z+(to.z-from.z)*ease,yaw:from.yaw+leg.turn*ease};
      paint();
      if(t<1)frame=requestAnimationFrame(tick);
      else {
        to.arrive?.();
        nextLeg();
      }
    }
    frame=requestAnimationFrame(tick);
  }
  function nextLeg(){
    if(!motion)return;
    const to=motion.steps.shift();
    if(!to){
      const done=motion.done;
      motion=null;
      done?.();
      return;
    }
    if(to.hold){
      motion.leg={hold:true,duration:to.hold,elapsed:0};
    }else{
      const from={...camera};
      const turn=((to.yaw-from.yaw+540)%360+360)%360-180;
      const distance=Math.hypot(to.x-from.x,to.z-from.z);
      const duration=to.duration??clamp(distance*.75+Math.abs(turn)*1.6,190,720);
      motion.leg={from,to,turn,duration:reduced.matches?0:duration,elapsed:0};
    }
    runLeg();
  }
  function travel(steps,done){
    stop();
    motion={steps,done,leg:null};
    nextLeg();
  }
  function doorSteps(i){
    const steps=[];
    const dir=Math.sign(i-roomIndex);
    for(let here=roomIndex;here!==i;here+=dir){
      const border=dir>0?rooms[here].end:rooms[here].entry;
      const yaw=dir>0?0:180;
      steps.push({x:doorX,z:border+dir*125,yaw},{x:doorX,z:border-dir*120,yaw});
    }
    return steps;
  }
  function route(i,target,done){
    travel([...doorSteps(i),target],done);
  }
  function viewOf(work,wide=false){
    const angle=radians(work.angle);
    const room=rooms[work.room];
    const near=Math.max(145,focal*(work.aWidth+80)/stage.clientWidth*1.2,focal*(work.h+65)/stage.clientHeight*1.24);
    const distance=wide?near*1.75+115:near;
    const offset=wide?0:29;
    return {y:wide?0:work.y,
      x:clamp(work.x-Math.sin(angle)*distance+Math.cos(angle)*offset,-width/2+inset,width/2-inset),
      z:clamp(work.z+Math.cos(angle)*distance+Math.sin(angle)*offset,room.end+inset,room.entry-inset),
      yaw:work.angle};
  }
  function approach(i,instant=false){
    const work=works[i];if(!work)return;
    signal('artwork_selected',work.anchor.slice(5));
    endTour();active=-1;describe();
    const target=viewOf(work);
    if(instant){
      camera=target;active=i;paint();describe();
    }else route(work.room,target,()=>{active=i;describe();});
  }
  function tourWork(i){
    const work=works[i];
    active=-1;describe();
    const passage=doorSteps(work.room);
    const wide=viewOf(work,true);
    const near=viewOf(work);
    near.duration=2100;
    near.arrive=()=>{active=i;describe();};
    // Keep each label still long enough to read. Pausing preserves the unused time.
    const words=(work.caption+' '+work.note).trim().split(/\s+/u).length;
    const readingTime=clamp(2500+words*320,6500,14500);
    for(const step of passage)step.duration=1050;
    wide.duration=1750;
    travel([...passage,wide,{hold:1100},near,{hold:readingTime}],()=>tourWork((i+1)%works.length));
  }
  playButton.addEventListener('click',()=>{
    if(tourMode==='playing'){pauseTour();return;}
    const resuming=tourMode==='paused' && motion?.leg;
    setTourMode('playing');
    if(resuming)runLeg();else tourWork(0);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseTour();});
  reduced.addEventListener('change',()=>{if(reduced.matches)pauseTour();});
  function go(i){
    const r=rooms[i];if(!r)return;
    endTour();active=-1;describe();
    const x=r.material==='walk-markets'?0:doorX;
    route(i,{x,z:r.entry-145,yaw:0},describe);
  }
  function walk(distance) {
    const angle=radians(camera.yaw);
    const nx=clamp(camera.x+Math.sin(angle)*distance,-width/2+inset,width/2-inset);
    let nz=clamp(camera.z-Math.cos(angle)*distance,rooms.at(-1).end+inset,-inset);
    for (const r of rooms.slice(0,-1)) {
      const line=r.end;
      const near=camera.z>=line;
      const limit=line+(near?inset:-inset);
      if (near ? nz>=limit : nz<=limit) continue;
      const outside=Math.max(Math.abs(camera.x-doorX),Math.abs(nx-doorX))>opening/2-inset;
      if(outside)nz=near?Math.min(camera.z,limit):Math.max(camera.z,limit);
    }
    camera.x=nx;camera.z=nz;
  }
  function takeControl(){
    endTour();
    if(active>=0){active=-1;describe();}
    camera.y=0;
  }
  function advance(dir) {
    takeControl();
    if(dir==='left'||dir==='right')camera.yaw+=(dir==='left'?-20:20);
    else walk(dir==='forward'?84:-84);
    paint();
  }
  dialog.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>advance(b.dataset.move));
  find('[data-room-prev]').onclick=()=>go(roomIndex-1);
  find('[data-room-next]').onclick=()=>go(roomIndex+1);
  find('[data-next]').onclick=()=>approach(active>=0?active+1:works.findIndex(w=>w.room===roomIndex));
  find('[data-prev]').onclick=()=>approach(active>=0?active-1:works.map(w=>w.room).lastIndexOf(roomIndex));
  dialog.addEventListener('keydown',e=>{
    if(inspector.open||e.altKey||e.ctrlKey||e.metaKey)return;
    const key={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'forward',w:'forward',ArrowDown:'back',s:'back'}[e.key];
    if(key){e.preventDefault();advance(key);}
  });
  stage.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    // Capture on the original target so tapping a canvas still activates its label.
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    if(e.target.hasPointerCapture?.(e.pointerId) || e.isTrusted)
      e.target.setPointerCapture(e.pointerId);
    ignoreClick=false;
    if(tourMode!=='idle')pauseTour();else stop();
  });
  stage.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    const dy=e.clientY-drag.y;
    if(!drag.moved && Math.hypot(dx,dy)<6)return;
    if(!drag.moved){takeControl();drag.moved=true;ignoreClick=true;stage.classList.add('walk-dragging');}
    drag.x=e.clientX;drag.y=e.clientY;
    camera.yaw-=dx*150/stage.clientWidth;
    // Short steps keep wall collision consistent even when the browser coalesces moves.
    let distance=-dy*820/stage.clientHeight;
    while(Math.abs(distance)>32){const step=32*Math.sign(distance);walk(step);distance-=step;}
    walk(distance);
    paint();
  });
  function release(e){
    if(drag?.id!==e.pointerId)return;
    drag=null;
    stage.classList.remove('walk-dragging');
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,release);
  stage.addEventListener('click',e=>{
    if(ignoreClick && e.detail>0){e.stopPropagation();e.preventDefault();}
    ignoreClick=false;
  },true);
  stage.addEventListener('click',e=>{
    const floor=e.target.closest('[data-floor]');
    if(!floor)return;
    const box=stage.getBoundingClientRect();
    const dy=e.clientY-box.top-box.height/2;
    if(dy<1)return;
    const depth=(height/2-camera.y)*focal/dy;
    const side=(e.clientX-box.left-box.width/2)*depth/focal;
    const angle=radians(camera.yaw);
    const r=rooms[Number(floor.dataset.floor)];
    const x=clamp(camera.x+side*Math.cos(angle)+depth*Math.sin(angle),-width/2+inset,width/2-inset);
    const z=clamp(camera.z+side*Math.sin(angle)-depth*Math.cos(angle),r.end+inset,r.entry-inset);
    endTour();active=-1;describe();route(r.index,{x,z,yaw:camera.yaw},describe);
  });
  find('[data-inspect]').onclick=()=>{
    const work=works[active];if(!work)return;
    pauseTour();
    signal('artwork_detail',work.anchor.slice(5));
    const photo=inspector.querySelector('img');
    photo.src=work.detail;photo.alt=work.alt;
    find('#inspect-title').textContent=work.title;
    find('[data-inspect-meta]').textContent=work.caption;
    find('[data-inspect-description]').textContent=work.description;
    find('[data-detail]').href=work.link;
    inspector.showModal();find('[data-return]').focus();
  };
  find('[data-return]').onclick=()=>inspector.close();
  function resize(){focal=Math.max(150,Math.min(stage.clientWidth*.79,stage.clientHeight*.96));stage.style.setProperty('--ex-focal',focal+'px');paint();}
  new ResizeObserver(()=>{if(dialog.open)resize();}).observe(stage);
  dialog.addEventListener('close',e=>{if(e.target===dialog){endTour();drag=null;stage.classList.remove('walk-dragging');if(inspector.open)inspector.close();}});
  return anchor=>{
    signal('walk_start');endTour();active=-1;roomIndex=-1;camera={x:doorX,y:0,z:-125,yaw:0};resize();describe();
    const index=works.findIndex(work=>work.anchor===anchor);
    if(index>=0)approach(index,true);
  };
}
