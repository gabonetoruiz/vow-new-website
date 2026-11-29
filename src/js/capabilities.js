/* Platform capabilities: each card folds its description. A click, tap or key press opens a card and closes
   whichever other one was open; a second one closes it. */
(() => {
  const box = document.querySelector('[data-capabilities]');
  if (!box) return;
  const cards = [...box.querySelectorAll('.cap')];
  const set = (card, open) => {
    card.classList.toggle('is-open', open);
    card.querySelector('button').setAttribute('aria-expanded', String(open));
  };
  cards.forEach((card) => {
    set(card, false);
    const button = card.querySelector('button');
    button.addEventListener('click', () => {
      const open = !card.classList.contains('is-open');
      const before = button.getBoundingClientRect().top;
      cards.forEach((other) => {
        // the others close at once when they sit above this card, so it does not slide away from the pointer
        const above = open && other !== card && other.classList.contains('is-open')
          && other.getBoundingClientRect().top < before;
        if (above) other.classList.add('no-slide');
        set(other, other === card && open);
      });
      const shift = button.getBoundingClientRect().top - before;
      if (shift) window.scrollBy({ top: shift, behavior: 'instant' });
      requestAnimationFrame(() => requestAnimationFrame(() => cards.forEach((c) => c.classList.remove('no-slide'))));
    });
  });
  box.classList.add('is-ready');
})();
