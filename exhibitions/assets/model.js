// The heavy viewer and the approved GLB are requested only after visitor action.
const section = document.querySelector('.ex-model');
const activate = section.querySelector('button');
const status = section.querySelector('[role=status]');
activate.addEventListener('click', async () => {
  activate.disabled = true;
  status.textContent = 'Opening the model…';
  try {
    await import('./vendor/model-viewer.min.js');
    const viewer = document.createElement('model-viewer');
    viewer.setAttribute('alt', section.dataset.label);
    viewer.setAttribute('camera-controls', '');
    viewer.setAttribute('touch-action', 'pan-y');
    viewer.setAttribute('shadow-intensity', '0.85');
    viewer.setAttribute('loading', 'eager');
    viewer.setAttribute('poster', section.dataset.poster);
    viewer.tabIndex = 0;
    viewer.addEventListener('load', () => {
      status.textContent = 'Drag or use the arrow keys to rotate. Pinch or scroll to zoom.';
      activate.hidden = true;
      viewer.focus({preventScroll:true});
    }, {once:true});
    viewer.addEventListener('error', () => {
      viewer.remove();
      status.textContent = 'The model could not open on this device. The photographs remain available.';
      activate.disabled = false;
    }, {once:true});
    viewer.src = section.dataset.model;
    section.append(viewer);
  } catch {
    status.textContent = 'The viewer could not load. Browse the photographs or try again.';
    activate.disabled = false;
  }
});
