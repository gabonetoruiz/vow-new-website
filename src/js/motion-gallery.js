/* Gallery entrance: each row's panels unveil from the bottom, one after another, while their photos settle. */
(() => {
  const V = window.VOW;
  const items = [...document.querySelectorAll('.xg-item')];
  const done = (list) => list.forEach((item) => item.classList.add('is-in'));   // lets CSS take over the hover zoom
  if (!V || matchMedia('(prefers-reduced-motion: reduce)').matches) { done(items); return; }
  const { mm, MOTION } = V;

  mm.add(MOTION, () => {
    gsap.utils.toArray('.xg-row').forEach((row) => {
      const mine = [...row.children];
      const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true }, onComplete: () => done(mine) });
      tl.from(row.querySelectorAll('a'), { clipPath: 'inset(100% 0% 0% 0% round 14px)', y: 40, duration: 1.1, ease: 'power4.out', stagger: 0.1, clearProps: 'clipPath,transform' }, 0)
        .from(row.querySelectorAll('img'), { scale: 1.35, duration: 1.5, ease: 'power3.out', stagger: 0.1, clearProps: 'transform' }, 0);
    });
  });
})();
