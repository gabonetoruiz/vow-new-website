/* "VOW in action" cards with Yuliia's animations (sectors/sector.njk, .shot-anim): they play on their own.
   Each file is fetched a little before its card arrives and pauses itself when off screen.
   "Pause motion" loads them frozen on a still frame (?t= seconds); reduced motion is handled inside each file. */
(() => {
  const frames = [...document.querySelectorAll('.shot-anim')];
  if (!frames.length) return;
  const addressOf = (f) => {
    const base = f.dataset.src;
    return window.vowAmbient && window.vowAmbient.paused ? `${base}?t=${f.dataset.still}` : base;
  };
  const load = (f) => { const a = addressOf(f); if (f.getAttribute('src') !== a) f.setAttribute('src', a); };
  if (window.vowAmbient) window.vowAmbient.onChange(() => frames.forEach((f) => f.getAttribute('src') && load(f)));
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { load(e.target); io.unobserve(e.target); }
  }), { rootMargin: '600px 0px' });
  frames.forEach((f) => io.observe(f));
})();
