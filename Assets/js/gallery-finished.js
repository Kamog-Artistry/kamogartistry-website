/* Progressive enhancement: all thumbnails, captions and links are present in original HTML. */
(()=>{'use strict';
  const figures=[...document.querySelectorAll('.kgallery-item')];
  const filters=[...document.querySelectorAll('.kgallery-filter')];
  const status=document.getElementById('kgallery-status');
  const dialog=document.getElementById('kgallery-viewer');
  const large=document.getElementById('kgallery-large');
  if(!figures.length||!dialog||!large)return;
  const position=document.getElementById('kgallery-position');
  const caption=document.getElementById('kgallery-caption');
  let active=0, visible=figures.map((_,i)=>i), lastTrigger=null, touchStart=null;
  function filter(kind){
    visible=[];
    figures.forEach((figure,index)=>{
      const show=kind==='all'||figure.dataset.category===kind;
      figure.hidden=!show;
      if(show)visible.push(index);
    });
    filters.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===kind)));
    if(status)status.textContent='Gallery filtered';
  }
  filters.forEach(button=>button.addEventListener('click',()=>filter(button.dataset.filter||'all')));
  function display(index){
    if(!visible.length)return;
    if(!visible.includes(index))index=visible[0];
    active=index;
    const figure=figures[active], thumb=figure.querySelector('img');
    const full=figure.dataset.full||thumb.getAttribute('src').replace(/-thumb\.webp$/,'.webp');
    large.src=full;
    large.alt=thumb.alt;
    large.title=thumb.title||thumb.alt;
    large.width=Number(figure.dataset.width||thumb.getAttribute('width')||1200);
    large.height=Number(figure.dataset.height||thumb.getAttribute('height')||900);
    caption.textContent=[figure.querySelector('figcaption span')?.textContent,figure.querySelector('figcaption small')?.textContent].filter(Boolean).join(' · ')||thumb.alt;
    if(position)position.textContent='Photograph viewer';
  }
  function open(index,button){lastTrigger=button;display(index);if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');}
  function close(){if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');}
  function shift(delta){if(!visible.length)return;const pos=visible.indexOf(active);display(visible[(pos+delta+visible.length)%visible.length]);}
  document.getElementById('kgallery-grid')?.addEventListener('click',event=>{
    const card=event.target.closest('.kgallery-item');if(!card)return;
    const button=card.querySelector('[data-photo]');if(!button)return;
    open(Number(button.dataset.photo),button);
  });
  document.getElementById('kgallery-prev')?.addEventListener('click',()=>shift(-1));
  document.getElementById('kgallery-next')?.addEventListener('click',()=>shift(1));
  document.getElementById('kgallery-close')?.addEventListener('click',close);
  dialog.addEventListener('close',()=>{large.removeAttribute('src');lastTrigger?.focus();});
  dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowRight'){event.preventDefault();shift(1);}
    if(event.key==='ArrowLeft'){event.preventDefault();shift(-1);}
  });
  const stage=document.getElementById('kgallery-stage');
  stage?.addEventListener('touchstart',event=>{if(event.touches.length===1)touchStart={x:event.touches[0].clientX,y:event.touches[0].clientY};},{passive:true});
  stage?.addEventListener('touchend',event=>{
    if(!touchStart||!event.changedTouches.length)return;
    const dx=event.changedTouches[0].clientX-touchStart.x,dy=event.changedTouches[0].clientY-touchStart.y;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.2)shift(dx<0?1:-1);
    touchStart=null;
  },{passive:true});
  filter('all');
})();
