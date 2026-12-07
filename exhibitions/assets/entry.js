const entrance = document.querySelector('[data-enter]');
const room = document.querySelector('#ex-room');
if (entrance && typeof room?.showModal === 'function' && CSS.supports('transform-style','preserve-3d')) {
  let setup;
  let loading = false;
  async function enter(e,anchor) {
    e?.preventDefault();
    if (loading || room.open) return;
    loading = true;
    entrance.setAttribute('aria-busy','true');
    try {
      const { mount } = room.classList.contains('ex-connected') ? await import('./walk.js') : await import('./room.js');
      const works = Array.from(document.querySelectorAll('[data-work]'), card => ({
        title: card.querySelector('h3').textContent, note:card.dataset.note,
        image:card.querySelector('img').getAttribute('src'),
        width:Number(card.dataset.width), height:Number(card.dataset.height),
        cm:Number(card.dataset.cm), widthCm:Number(card.dataset.widthCm), link:card.href,
        modelSrc:card.dataset.modelSrc, modelLink:card.dataset.modelLink, placement:card.dataset.placement, wall:card.dataset.wall, angles:JSON.parse(card.dataset.angles)
      }));
      room.showModal();
      setup ??= mount(room, works);
      setup(anchor);
      room.querySelector('[data-close]').focus();
    } catch {
      if(room.open) room.close();
      document.querySelector('[data-error]').hidden = false;
      document.querySelector('#catalogue').scrollIntoView();
    } finally {
      loading = false;
      entrance.removeAttribute('aria-busy');
    }
  }
  entrance.addEventListener('click', enter);
  room.querySelector('[data-close]').addEventListener('click', () => room.close());
  room.addEventListener('close', e => {
    if(e.target!==room)return;
    const book=document.querySelector('#visitor-book h2');
    if(room.dataset.lastRoom==='true' && book){ book.focus();book.scrollIntoView({block:'center'}); }
    else entrance.focus({preventScroll:true});
  });
  const anchor=location.hash.slice(1);
  if(anchor==='enter' || (room.classList.contains('ex-connected') && document.getElementById(anchor)?.matches('[data-work]'))) enter(null,anchor);
}
