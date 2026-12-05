for (const image of document.querySelectorAll('.client-track .client-featured-logos img')) {
  const hideMissingLogo = () => { image.hidden = true; };
  image.addEventListener('error', hideMissingLogo, {once: true});
  if (image.complete && image.naturalWidth === 0) hideMissingLogo();
}
