/* Laptops (css/laptop.css) open as they come into view: the lid eases up like a hand is lifting it, then the screen
   wakes. Cards that enter together open one after the other. Reduced motion, or no GSAP: they are simply open. */
(() => {
  const V = window.VOW;
  if (!V) return;
  const { mm, MOTION } = V;

  mm.add(MOTION, () => {
    const macs = gsap.utils.toArray('[data-mac]');
    const openings = new Map(macs.map((mac) => [mac, gsap.timeline({ paused: true })
      .fromTo(mac.querySelector('.mac-lid'), { rotationX: -90 }, { rotationX: 0, duration: 2.8, ease: 'sine.inOut' })
      .fromTo(mac.querySelector('.mac-screen > *'), { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'sine.inOut' }, 1.5)]));

    ScrollTrigger.batch(macs, {
      start: 'top 65%', // well inside the screen, so the whole movement is seen
      once: true,
      interval: 0.1,
      onEnter: (batch) => batch.forEach((mac, n) => {
        const opening = openings.get(mac);
        if (window.vowAmbient.paused) opening.progress(1); // "Pause motion": open without moving
        else gsap.delayedCall(0.25 + n * 0.3, () => opening.play());
      }),
    });
  });
})();
