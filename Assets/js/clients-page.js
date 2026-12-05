for (const image of document.querySelectorAll('.client-featured-logos img, .client-directory img')) {
  const removeBrokenImage = () => {
    const figure = image.closest('.client-directory figure');
    if (!figure) image.hidden = true;
    else if (figure.querySelector('figcaption')) image.parentElement.hidden = true;
    else figure.hidden = true;
  };
  image.addEventListener('error', removeBrokenImage, {once: true});
  if (image.complete && image.naturalWidth === 0) removeBrokenImage();
}

const featuredClients = document.querySelector('.client-section');
const clientLoopToggle = featuredClients.querySelector('.client-loop-toggle');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

function updateLoopControl() {
  clientLoopToggle.hidden = motionPreference.matches;
}

clientLoopToggle.addEventListener('click', () => {
  const paused = featuredClients.toggleAttribute('data-loop-paused');
  clientLoopToggle.setAttribute('aria-label', paused ? 'Resume featured clients' : 'Pause featured clients');
  clientLoopToggle.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
});
motionPreference.addEventListener('change', updateLoopControl);
updateLoopControl();
