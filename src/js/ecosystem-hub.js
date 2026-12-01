/* Ecosystem hub: its light runs only while the drawing is on screen and motion is not paused.
   Without this script the drawing is complete and still. */
(() => {
  document.querySelectorAll('[data-eco-hub]').forEach((hub) => {
    let visible = false;
    const sync = () => {
      if (visible) hub.classList.add('is-live');
      hub.classList.toggle('is-paused', !visible || window.vowAmbient.paused);
    };
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: .25 }).observe(hub);
    window.vowAmbient.onChange(sync);
  });
})();
