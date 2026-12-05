const projectReel = document.querySelector('[data-project-reel]');
if (projectReel) {
  const controls = projectReel.querySelector('.project-reel-controls');
  const image = projectReel.querySelector('img');
  const caption = projectReel.querySelector('figcaption');
  const frames = [...controls.querySelectorAll('[data-image]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let request = 0;
  let timer;
  let visible = !('IntersectionObserver' in window);
  let selected = false;

  function canRotate() {
    return visible && !selected && !document.hidden && !reducedMotion.matches &&
      !projectReel.matches(':hover, :focus-within');
  }

  async function show(index, automatic = false) {
    const token = ++request;
    const { image: src, alt, caption: label } = frames[index].dataset;
    const next = new Image();
    next.src = src;
    try {
      await next.decode();
    } catch {
      return;
    }
    if (token !== request || (automatic && !canRotate())) return;
    current = index;
    image.src = src;
    image.alt = alt;
    caption.textContent = label;
    frames.forEach((frame, i) => frame.setAttribute('aria-pressed', String(i === current)));
    if (!reducedMotion.matches && image.animate) {
      image.animate([{opacity: .72}, {opacity: 1}], {duration: 260});
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (canRotate()) {
      timer = setTimeout(async () => {
        if (canRotate()) await show((current + 1) % frames.length, true);
        schedule();
      }, 5500);
    }
  }

  frames.forEach((frame, index) => frame.addEventListener('click', () => {
    selected = true;
    schedule();
    show(index);
  }));
  for (const event of ['mouseenter', 'mouseleave', 'focusin', 'focusout']) {
    projectReel.addEventListener(event, () => requestAnimationFrame(schedule));
  }
  reducedMotion.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(projectReel);
  }
  controls.hidden = false;
  schedule();
}
