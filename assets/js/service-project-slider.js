const projectSlider = document.querySelector('[data-project-slider]');
if (projectSlider) {
  const slides = [...projectSlider.querySelectorAll('[data-project-slide]')];
  const controls = projectSlider.querySelector('.service-slider-controls');
  const position = controls.querySelector('[data-project-position]');
  let current = 0;

  function showProject(offset) {
    slides[current].hidden = true;
    current = (current + offset + slides.length) % slides.length;
    slides[current].hidden = false;
    position.textContent = `${current + 1} of ${slides.length}`;
  }

  controls.querySelector('[data-project-prev]').addEventListener('click', () => showProject(-1));
  controls.querySelector('[data-project-next]').addEventListener('click', () => showProject(1));
  controls.hidden = false;
}
