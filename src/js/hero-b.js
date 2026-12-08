/* Home hero, version B: plays the video. It respects "Pause motion", reduced motion and being off screen. */
(() => {
  const hero = document.querySelector('.hero-b');
  if (!hero) return;
  const video = hero.querySelector('video');
  if (!video) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true;
  const sync = () => {
    if (!reduce && visible && !window.vowAmbient.paused) video.play().catch(() => { /* autoplay refused: the poster stays */ });
    else video.pause();
  };
  window.vowAmbient.onChange(sync);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(hero);
})();
