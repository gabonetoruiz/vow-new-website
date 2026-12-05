/* The three promise cards ("Everything you need"): played as three beats when the row comes into view (Jennifer, 05/12).
   Each card rises with its claim ("Every Feature"), then its answer ("No feature gating.") rises word by word
   and a band of light crosses the card; the next card overlaps the end of the one before.
   Transforms and opacity only (compositor-friendly). The words rise inside masks, so nothing is clipped at rest.
   The cards' own CSS transitions (pointer tilt) are untouched: the entrance moves the li, not the .promise.
   Reduced motion or no GSAP: the cards are simply there. */
(() => {
  const V = window.VOW;
  if (!V) return;
  const { mm, MOTION } = V;

  // Wrap each word in a mask (overflow hidden) + an inner span that rises; spaces stay as text, so it reads the same
  const splitWords = (el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => {
      const mask = document.createElement('span');
      mask.className = 'pw-mask';
      const word = document.createElement('span');
      word.className = 'pw';
      word.textContent = w;
      mask.append(word);
      el.append(mask);
      if (i < words.length - 1) el.append(' ');
    });
    return el.querySelectorAll('.pw');
  };

  mm.add(MOTION, () => {
    const row = document.querySelector('.promises');
    if (!row) return;
    const items = [...row.children];
    const originals = items.map((li) => [...li.querySelectorAll('h3, p')].map((el) => [el, el.textContent]));

    const parts = items.map((li) => {
      const card = li.querySelector('.promise');
      const flash = document.createElement('span');
      flash.className = 'promise-flash';
      flash.setAttribute('aria-hidden', 'true');
      card.append(flash);
      return {
        li, flash,
        icon: li.querySelector('.promise-chip .icon'),
        chip: li.querySelector('.promise-chip'),
        claim: splitWords(li.querySelector('h3')),
        answer: splitWords(li.querySelector('p'))
      };
    });

    gsap.set(items, { opacity: 0, y: 48 });
    parts.forEach((p) => {
      gsap.set(p.chip, { opacity: 0 });
      gsap.set(p.icon, { scale: 0.5, transformOrigin: '50% 50%' });
      gsap.set([...p.claim, ...p.answer], { yPercent: 110 });
      gsap.set(p.flash, { xPercent: -120 });
    });

    const tl = gsap.timeline({
      paused: true,
      onStart: () => row.classList.add('is-playing'),
      onComplete: () => row.classList.remove('is-playing')
    });
    parts.forEach((p, i) => {
      const beat = `card${i}`;
      // each card starts while the previous answer is still settling
      tl.addLabel(beat, i === 0 ? 0 : '-=0.55')
        .to(p.li, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out' }, beat)
        .to(p.chip, { opacity: 1, duration: 0.6, ease: 'power2.out' }, `${beat}+=0.1`)
        .to(p.icon, { scale: 1, duration: 0.9, ease: 'back.out(2)' }, `${beat}+=0.1`)
        .to(p.claim, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.07 }, `${beat}+=0.15`)
        // a short pause, then the answer: word by word, and a band of light across the card
        .to(p.answer, { yPercent: 0, duration: 0.85, ease: 'power4.out', stagger: 0.09 }, `${beat}+=0.7`)
        .to(p.flash, { xPercent: 120, duration: 1.1, ease: 'power2.inOut' }, `${beat}+=0.75`);
    });

    ScrollTrigger.create({ trigger: row, start: 'top 80%', once: true, onEnter: () => tl.play() });

    // Keyboard focus or a jump link can land inside before the scroll plays it: show everything at once
    const finish = () => tl.progress(1);
    row.addEventListener('focusin', finish);
    return () => {
      row.removeEventListener('focusin', finish);
      row.classList.remove('is-playing');
      parts.forEach((p) => p.flash.remove());
      originals.flat().forEach(([el, text]) => { el.textContent = text; });
    };
  });
})();
