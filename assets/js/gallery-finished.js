/* Gallery photo navigation. Native image links remain usable if JavaScript is unavailable. */
(()=>{'use strict';
  function init(){
    const grid=document.getElementById('kgallery-grid');
    const dialog=document.getElementById('kgallery-viewer');
    const large=document.getElementById('kgallery-large');
    if(!grid||!dialog||!large)return;
    const figures=[...grid.querySelectorAll('.kgallery-item')];
    if(!figures.length)return;
    const filters=[...document.querySelectorAll('.kgallery-filter')];
    const status=document.getElementById('kgallery-status');
    const label=document.getElementById('kgallery-caption');
    const position=document.getElementById('kgallery-position');
    const stage=document.getElementById('kgallery-stage');
    const imageFrame=large.closest('.kgallery-viewer-image');
    // Position the approved CSS wordmark on the rendered PHOTO rather than on
    // unused black letterbox space. Works for portrait, panoramic and square files.
    function fitOpenedImage(){
      if(!stage||!imageFrame||!dialog.open)return;
      const source=figures[current]?.querySelector('.kgallery-open img');
      const w=large.naturalWidth||Number(figures[current]?.dataset.width)||Number(source?.getAttribute('width'));
      const h=large.naturalHeight||Number(figures[current]?.dataset.height)||Number(source?.getAttribute('height'));
      if(!(w>0&&h>0))return;
      const css=getComputedStyle(stage);
      const roomW=Math.max(1,stage.clientWidth-(parseFloat(css.paddingLeft)||0)-(parseFloat(css.paddingRight)||0));
      const roomH=Math.max(1,stage.clientHeight-(parseFloat(css.paddingTop)||0)-(parseFloat(css.paddingBottom)||0));
      const scale=Math.min(1,roomW/w,roomH/h);
      imageFrame.style.setProperty('--kg-image-width',`${Math.max(1,Math.floor(w*scale))}px`);
      imageFrame.style.setProperty('--kg-image-height',`${Math.max(1,Math.floor(h*scale))}px`);
    }
    large.addEventListener('load',fitOpenedImage);
    window.addEventListener('resize',fitOpenedImage,{passive:true});
    if(stage&&typeof ResizeObserver!=='undefined')new ResizeObserver(fitOpenedImage).observe(stage);
    let visible=figures.map((_,index)=>index),current=0,trigger=null,started=null,lastWheel=0;
    function show(index){
      if(!visible.length)return;
      current=visible.includes(index)?index:visible[0];
      const figure=figures[current],image=figure.querySelector('.kgallery-open img');
      if(!image)return;
      const full=figure.dataset.full||figure.querySelector('.kgallery-open')?.getAttribute('href')||image.currentSrc||image.src;
      // Reset previous photo dimensions before a different aspect ratio loads.
      imageFrame?.style.removeProperty('--kg-image-width');
      imageFrame?.style.removeProperty('--kg-image-height');
      large.src=full;
      large.alt=image.alt||'';
      large.title=image.title||image.alt||'';
      const w=Number(figure.dataset.width||image.getAttribute('width')||1200);
      const h=Number(figure.dataset.height||image.getAttribute('height')||900);
      if(Number.isFinite(w)&&w>0)large.width=w;
      if(Number.isFinite(h)&&h>0)large.height=h;
      if(label)label.textContent=[figure.querySelector('figcaption span')?.textContent,figure.querySelector('figcaption small')?.textContent].filter(Boolean).join(' · ')||large.alt;
      if(position)position.textContent='Photograph viewer';
      if(large.complete&&large.naturalWidth)fitOpenedImage();
    }
    function open(index,source){
      if(!visible.length)return;
      trigger=source;
      show(index);
      if(!dialog.open){
        try{dialog.showModal();}
        catch{dialog.setAttribute('open','');}
      }
      fitOpenedImage();
    }
    function close(){
      if(!dialog.open)return;
      if(typeof dialog.close==='function')dialog.close();else{dialog.removeAttribute('open');restoreFocus();}
    }
    function restoreFocus(){large.removeAttribute('src');trigger?.focus({preventScroll:true});}
    function move(delta){
      if(!visible.length)return;
      const n=visible.indexOf(current);
      show(visible[((n<0?0:n)+delta+visible.length)%visible.length]);
    }
    function filter(kind){
      visible=[];
      figures.forEach((f,index)=>{const match=kind==='all'||f.dataset.category===kind;f.hidden=!match;if(match)visible.push(index);});
      for(const btn of filters)btn.setAttribute('aria-pressed',String(btn.dataset.filter===kind));
      if(status)status.textContent='Gallery filtered';
    }
    filters.forEach(btn=>btn.addEventListener('click',()=>filter(btn.dataset.filter||'all')));
    // One delegated listener covers both the thumbnail and its caption link.
    grid.addEventListener('click',event=>{
      const link=event.target.closest('.kgallery-open,.kgallery-caption-link');
      if(!link||!grid.contains(link))return;
      const figure=link.closest('.kgallery-item');
      if(!figure)return;
      event.preventDefault();
      open(figures.indexOf(figure),link);
    });
    document.getElementById('kgallery-prev')?.addEventListener('click',()=>move(-1));
    document.getElementById('kgallery-next')?.addEventListener('click',()=>move(1));
    document.getElementById('kgallery-close')?.addEventListener('click',close);
    dialog.addEventListener('close',restoreFocus);
    dialog.addEventListener('click',event=>{if(event.target===dialog)close();});
    dialog.addEventListener('keydown',event=>{
      if(event.key==='ArrowRight'){event.preventDefault();move(1);}
      else if(event.key==='ArrowLeft'){event.preventDefault();move(-1);}
      else if(event.key==='Escape'&&dialog.hasAttribute('open'))close();
    });
    stage?.addEventListener('touchstart',event=>{
      if(event.touches.length===1)started={x:event.touches[0].clientX,y:event.touches[0].clientY};
    },{passive:true});
    stage?.addEventListener('touchend',event=>{
      if(!started||!event.changedTouches.length)return;
      const dx=event.changedTouches[0].clientX-started.x,dy=event.changedTouches[0].clientY-started.y;
      if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.2)move(dx<0?1:-1);
      started=null;
    },{passive:true});
    // Wheel navigation works in the full-screen viewer only; never hijacks page scrolling.
    stage?.addEventListener('wheel',event=>{
      if(!dialog.open||event.ctrlKey)return;
      const delta=Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY;
      if(Math.abs(delta)<12)return;
      event.preventDefault();
      const now=performance.now();
      if(now-lastWheel<350)return;
      lastWheel=now;
      move(delta>0?1:-1);
    },{passive:false});
    filter('all');
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
