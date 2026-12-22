/* Scroll story (css/story.css): the step crossing the middle of the screen decides which animation is on stage.
   Only the animation on stage runs: the others are hidden, which stops them (they pause when off screen).
   Without JavaScript the stage stays empty and the four steps read as plain text. */
(() => {
  document.querySelectorAll('[data-story]').forEach((root) => {
    const steps = [...root.querySelectorAll('.story-step')];
    const scenes = [...root.querySelectorAll('.story-scene')];
    const bars = [...root.querySelectorAll('.story-bars i')];
    const count = root.querySelector('.story-count');
    const pad = (n) => String(n).padStart(2, '0');
    let active = -1;

    /* "Pause motion" shows a still frame: each animation can render one at ?t= (seconds). Reduced motion is handled inside them. */
    const addressOf = (scene) => {
      const base = scene.dataset.src;
      return window.vowAmbient && window.vowAmbient.paused ? `${base}?t=${scene.dataset.still}` : base;
    };
    const load = () => scenes.forEach((s) => { const a = addressOf(s); if (s.getAttribute('src') !== a) s.setAttribute('src', a); });
    if (window.vowAmbient) window.vowAmbient.onChange(() => scenes.forEach((s) => s.getAttribute('src') && load()));

    /* Fetch the animations a little before the section arrives */
    new IntersectionObserver((entries, io) => {
      if (entries.some((e) => e.isIntersecting)) { load(); io.disconnect(); }
    }, { rootMargin: '800px 0px' }).observe(root);

    const show = (i) => {
      if (i === active) return;
      active = i;
      steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
      bars.forEach((b, n) => b.classList.toggle('is-done', n <= i));
      if (count) count.textContent = `${pad(i + 1)} / ${pad(steps.length)}`;
      scenes.forEach((s, n) => {
        if (n === i) { s.hidden = false; void s.offsetWidth; s.classList.add('is-active'); }
        else if (s.classList.contains('is-active')) {
          s.classList.remove('is-active');
          setTimeout(() => { if (!s.classList.contains('is-active')) s.hidden = true; }, 600); // after the fade: stops it
        } else s.hidden = true;
      });
    };

    /* The thin band the step must cross: the middle of the screen, or below the pinned animation on phones */
    const small = matchMedia('(max-width: 900px)');
    let watch;
    const observe = () => {
      if (watch) watch.disconnect();
      watch = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) show(steps.indexOf(e.target));
      }), { rootMargin: small.matches ? '-58% 0px -34% 0px' : '-45% 0px -45% 0px' });
      steps.forEach((s) => watch.observe(s));
    };
    small.addEventListener('change', observe);
    show(0);
    observe();
  });
})();
