/* The floating visuals turn a little towards the pointer. Mouse only, and not with reduced motion. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
  document.querySelectorAll('.reality-viz, .prod-visual.has-demo').forEach((frame) => {
    const visual = frame.firstElementChild;
    if (!visual) return;
    visual.classList.add('tilt');
    const set = (x, y) => {
      const ry = x * 10, rx = y * -8;
      const sin = (deg) => Math.abs(Math.sin(deg * Math.PI / 180));
      // Push it back by as much as the nearest corner would come forward, so it never grows past its own space
      const back = visual.offsetWidth / 2 * sin(ry) + visual.offsetHeight / 2 * sin(rx);
      visual.style.setProperty('--ry', `${ry}deg`);
      visual.style.setProperty('--rx', `${rx}deg`);
      visual.style.setProperty('--z', `${-back}px`);
    };
    // The frame stays still, so reading its position is not affected by the tilt itself
    frame.addEventListener('pointermove', (e) => {
      const r = frame.getBoundingClientRect();
      set((e.clientX - r.left) / r.width - .5, (e.clientY - r.top) / r.height - .5);
    });
    frame.addEventListener('pointerleave', () => set(0, 0));
  });
})();
