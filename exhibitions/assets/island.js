// A freestanding photographic study. Every panel represents a documented view.
export function installIsland(world, work, position, floorY, approach) {
  const island = document.createElement('div');
  island.className = 'ex-island';
  island.style.setProperty('--ex-stand',position.x+'px,'+floorY+'px,'+position.z+'px');
  world.append(island);
  const baseHeight = work.placement === 'floor' ? 10 : 86;
  const baseWidth = 198;
  function face(tag, cls, width, height, transform) {
    const node = document.createElement(tag);
    node.className = cls;
    node.style.setProperty('--ex-width',width+'px');
    node.style.setProperty('--ex-height',height+'px');
    node.style.setProperty('--ex-pose',transform);
    island.append(node);
    return node;
  }
  for(let side=0;side<4;side++){
    face('div','ex-base-face',baseWidth,baseHeight,'translateY('+ -baseHeight/2+'px) rotateY('+side*90+'deg) translateZ('+baseWidth/2+'px)');
  }
  face('div','ex-base-top',baseWidth,baseWidth,'translateY('+ -baseHeight+'px) rotateX(90deg)');
  const n=work.angles.length;
  // For larger photo sets, use a narrower face to keep the stand footprint fixed.
  const radius=n<3?3:Math.min(76,68/Math.tan(Math.PI/n));
  const faceWidth=n<3?142:Math.min(145,2*radius*Math.tan(Math.PI/n));
  const mid=-(baseHeight+80);
  work.angles.forEach((view,k)=>{
    const angle=360*k/n;
    const b=face('button','ex-view-face',faceWidth,160,'translateY('+mid+'px) rotateY('+angle+'deg) translateZ('+radius+'px)');
    b.type='button';b.setAttribute('aria-label',work.title+' — '+view.label);
    const img=document.createElement('img');img.alt='';img.src=view.image;img.draggable=false;b.append(img);
    const label=document.createElement('span');label.textContent=view.label;b.append(label);
    b.addEventListener('click',()=>approach(k));
  });
  return {...position, island:true, node:island, baseHeight, targetY:floorY+mid, yaw:0};
}
