/* Product screen animations: each runs only while its card is on screen and motion is not paused.
   Without this script every card shows a still, finished frame. */
(() => {
  document.querySelectorAll('[data-demo]').forEach((demo) => {
    let visible = false;
    const sync = () => {
      if (visible) demo.classList.add('is-live');
      demo.classList.toggle('is-paused', !visible || window.vowAmbient.paused);
    };
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: .35 }).observe(demo);
    window.vowAmbient.onChange(sync);
  });
})();
