/* Gallery viewer: a photo grows out of its panel to full screen and returns to it on closing. Arrows, swipe and the
   arrow keys move between photos; Escape, the close button or a click beside the photo close it.
   A <dialog> keeps keyboard focus inside. Reduced motion switches without movement. */
(() => {
  const viewer = document.getElementById('viewer');
  const links = [...document.querySelectorAll('#gallery a')];
  if (!viewer || !viewer.showModal || !links.length) return;   // links still open the photos

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const img = viewer.querySelector('figure img');
  const caption = viewer.querySelector('figcaption');
  const count = viewer.querySelector('.xg-count');
  const chrome = [...viewer.querySelectorAll('.xg-btn'), caption];
  const shade = viewer.querySelector('.xg-shade');
  const EASE = 'cubic-bezier(.2,.8,.2,1)';
  let index = 0, turn = 0, closing = false;

  const play = (el, frames, duration, extra) =>
    el.animate(frames, { duration: reduce.matches ? 0 : duration, easing: EASE, fill: 'both', ...extra });
  const clear = () => [img, shade, ...chrome].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));

  const load = (i) => {
    index = (i + links.length) % links.length;
    const a = links[index], thumb = a.querySelector('img');
    img.width = a.dataset.w; img.height = a.dataset.h;
    img.src = a.href; img.alt = thumb.alt;
    count.textContent = `${index + 1} / ${links.length}`;
    [-1, 1].forEach((d) => { new Image().src = links[(index + d + links.length) % links.length].href; });
    return img.decode().catch(() => {});
  };

  // The full photo drawn over a panel: scaled to cover it and clipped to its shape, so nothing is stretched
  const over = (panel) => {
    const from = panel.getBoundingClientRect(), to = img.getBoundingClientRect();
    const s = Math.max(from.width / to.width, from.height / to.height);
    const x = from.left + from.width / 2 - to.left - to.width / 2, y = from.top + from.height / 2 - to.top - to.height / 2;
    const ix = Math.max(0, (to.width - from.width / s) / 2), iy = Math.max(0, (to.height - from.height / s) / 2);
    return { transform: `translate(${x}px,${y}px) scale(${s})`, clipPath: `inset(${iy}px ${ix}px round ${14 / s}px)` };
  };
  const REST = { transform: 'none', clipPath: 'inset(0px 0px round 14px)' };

  const open = async (i) => {
    const panel = links[i], from = panel.getBoundingClientRect(), mine = ++turn;
    closing = false;
    clear();
    img.style.visibility = 'hidden';
    viewer.showModal();
    document.documentElement.style.overflow = 'hidden';
    play(shade, [{ opacity: 0 }, { opacity: 1 }], 450);
    chrome.forEach((el, n) => play(el, [{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], 450, { delay: reduce.matches ? 0 : 180 + n * 50 }));
    await load(i);
    if (mine !== turn) return;
    img.style.visibility = '';
    play(img, [over({ getBoundingClientRect: () => from }), REST], 700);
  };

  const finish = () => {
    clear();
    document.documentElement.style.overflow = '';
    links.forEach((a) => { a.style.visibility = ''; });
  };

  const close = async () => {
    if (closing || !viewer.open) return;
    closing = true; turn++;
    const panel = links[index];
    const r = panel.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) panel.scrollIntoView({ block: 'center', behavior: 'instant' });
    chrome.forEach((el) => play(el, [{ opacity: 1 }, { opacity: 0 }], 200));
    play(shade, [{ opacity: 1 }, { opacity: 0 }], 450);
    panel.style.visibility = 'hidden';
    await play(img, [REST, over(panel)], 480).finished.catch(() => {});
    panel.style.visibility = '';
    viewer.close();
    finish();
    panel.focus({ preventScroll: true });
  };

  const step = async (dir) => {
    if (closing) return;
    const mine = ++turn;
    index = (index + dir + links.length) % links.length;   // counted at once, so quick presses add up
    await play(img, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-48 * dir}px) scale(.97)` }], 180).finished.catch(() => {});
    if (mine !== turn) return;
    await load(index);
    if (mine !== turn) return;
    img.getAnimations().forEach((a) => a.cancel());
    img.style.visibility = '';
    play(img, [{ opacity: 0, transform: `translateX(${48 * dir}px) scale(.97)` }, { opacity: 1, transform: 'none' }], 500);
    play(caption, [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], 350);
  };

  links.forEach((a, i) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;   // leave "open in new tab" alone
    e.preventDefault();
    open(i);
  }));
  viewer.querySelector('.xg-prev').addEventListener('click', () => step(-1));
  viewer.querySelector('.xg-next').addEventListener('click', () => step(1));
  viewer.querySelector('.xg-close').addEventListener('click', close);
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
  });
  viewer.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  viewer.addEventListener('close', () => { if (!closing) { turn++; finish(); } });   // closed by the browser

  // Swipe sideways to move; a click beside the photo closes. A swipe must not count as that click.
  let x0 = null, y0 = 0, swiped = false;
  viewer.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; swiped = false; });
  viewer.addEventListener('pointerup', (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { swiped = true; step(dx < 0 ? 1 : -1); }
  });
  viewer.addEventListener('pointercancel', () => { x0 = null; });
  viewer.addEventListener('click', (e) => { if (!swiped && !e.target.closest('button, img, figcaption')) close(); });
})();
