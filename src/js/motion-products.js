/* Meet VOW: the three product cards light up one after another as they scroll into view.
   Skipped with reduced motion or when motion is paused. */
(() => {
  const V = window.VOW;
  if (!V) return; // GSAP did not load: the cards stay as they are
  const { mm, MOTION } = V;

  mm.add(MOTION, () => {
    gsap.utils.toArray('.products .prod').forEach((card, i) => {
      ScrollTrigger.create({
        trigger: card, start: 'top 70%', once: true,
        onEnter: () => {
          if (window.vowAmbient && window.vowAmbient.paused) return;
          gsap.delayedCall(i * 0.35, () => card.classList.add('is-sweep'));
        }
      });
    });
  });
})();
