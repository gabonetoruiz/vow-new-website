/* Animated product modules (css/module-anim.css), adapted from "Website Animations V2". Each loop runs only while it is
   on screen and motion is not paused. With reduced motion it shows one finished frame. */
(() => {
  const BLUE = '#2E45D8', NAVY = '#3A3770';
  const cl = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => (x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const seg = (v, a, b) => ease(cl((v - a) / (b - a)));
  const css = (el, styles) => Object.assign(el.style, styles);
  const $ = (root, sel) => root.querySelector(sel);
  const $$ = (root, sel) => [...root.querySelectorAll(sel)];
  const at = (x, y, w, h) => `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
  const av = (i) => `<span class="va-av">${i}</span>`;

  /* A guest lifts off the list and lands in a seat. Used for VOW PRO (the team) and VOW HOST (a host's own guests). */
  const assign = (o) => (stage) => {
    const targets = [8, 9, 14], taken = [0, 1, 2, 3, 6, 7, 12, 13, 18, 19];
    const seat = (k) => [270 + (k % 6) * 32, 132 + Math.floor(k / 6) * 32];
    stage.innerHTML = `
      <div class="va-bar"><span><b>${o.title}</b><small>${o.sub}</small></span><span class="va-pill" style="background:#E8EEFB;color:${BLUE}">${o.badge}</span></div>
      <div class="at" style="${at(12, 64, 232, 308)}">
        <div class="va-head" style="grid-template-columns:1fr auto"><span>Name</span><span>Section · Row · Seat</span></div>
        ${o.guests.map((g) => `<div class="va-row" data-guest style="grid-template-columns:1fr auto;height:52px"><span class="va-who">${av(g[0])}<span>${g[1]}<small>${g[2]}</small></span></span><span class="va-chip">—</span></div>`).join('')}
      </div>
      <div class="at" style="${at(254, 64, 214, 308)};background:#fff;border:1px solid #E6E7F0;border-radius:10px"></div>
      <b class="at" style="left:270px;top:76px">${o.section}</b>
      <div class="at" style="${at(270, 102, 182, 18)};background:${NAVY};border-radius:4px;color:#fff;font-size:9px;font-weight:700;letter-spacing:3px;text-align:center;line-height:18px">FIELD</div>
      ${Array.from({ length: 24 }, (_, k) => `<span class="at" data-seat style="${at(...seat(k), 22, 22)};border-radius:50%;border:2px solid #B4B4CE"></span>`).join('')}
      <div class="at" style="left:270px;top:270px;display:flex;gap:12px;font-size:10px;color:#5A5A72"><span style="color:#8F86E0">● <span style="color:#5A5A72">Assigned</span></span><span style="color:${BLUE}">● <span style="color:#5A5A72">Just placed</span></span></div>
      <div class="at va-stat" style="left:270px;top:314px"><span class="va-ring"></span><span><b data-count style="font-size:19px"></b> <span style="color:#6A6A80;font-size:12px">${o.counter}</span></span></div>
      <span class="at va-av" data-fly style="width:34px;height:34px;border:2px solid ${BLUE};box-shadow:0 12px 24px rgba(46,69,216,.35)"></span>`;
    const rows = $$(stage, '[data-guest]'), seats = $$(stage, '[data-seat]'), fly = $(stage, '[data-fly]');
    return {
      still: 8,
      draw(t) {
        const time = t % 9, gi = Math.floor(time / 3), local = time % 3;
        const done = (i) => i < gi || (i === gi && local > 1.8);
        seats.forEach((el, k) => {
          const n = targets.indexOf(k), mine = n >= 0 && done(n), before = taken.includes(k);
          const pop = mine && n === gi ? 1 + .35 * (1 - seg(local, 1.8, 2.3)) : 1;
          css(el, { background: mine ? BLUE : before ? '#B7B0F0' : '#fff', borderColor: mine ? '#2234B8' : before ? '#B7B0F0' : '#B4B4CE', transform: `scale(${pop})` });
        });
        rows.forEach((row, i) => {
          const active = i === gi && local < 2.2, chip = $(row, '.va-chip'), placed = i < 3 && done(i);
          row.style.background = active ? '#EEF0FB' : '#fff';
          $(row, '.va-av').style.opacity = i === gi && local > .6 && local < 1.85 ? .35 : 1;
          chip.textContent = placed ? o.seats[i] : '—';
          css(chip, { background: placed ? NAVY : '#EDEDF4', color: placed ? '#fff' : '#9A9AAE' });
        });
        const p = seg(local, .6, 1.8), [tx, ty] = seat(targets[gi]);
        const sx = 37, sy = 118 + gi * 52;
        fly.textContent = o.guests[gi][0];
        css(fly, {
          left: `${sx + (tx + 11 - sx) * p - 17}px`, top: `${sy + (ty + 11 - sy) * p - 70 * Math.sin(Math.PI * p) - 17}px`,
          opacity: local > .6 && local < 1.85 ? 1 : 0, transform: `scale(${1 + .18 * Math.sin(Math.PI * p)})`,
        });
        const count = [0, 1, 2].filter(done).length;
        $(stage, '[data-count]').textContent = `${2 + count}/${o.total}`;
        $(stage, '.va-ring').style.setProperty('--deg', `${((2 + count) / o.total) * 360}deg`);
      },
    };
  };

  /* One change, live everywhere: a time moves, then the guest, the rep and the venue update. */
  const propagate = (stage) => {
    const cols = 'grid-template-columns:78px 1fr 84px';
    const pill = (text, bg, fg) => `<span class="va-pill" style="background:${bg};color:${fg}">${text}</span>`;
    const cards = [
      ['Guest app', "Amal’s itinerary", 'Push and SMS sent'],
      ['Sales rep', 'D. Pruitt', 'Alert sent'],
      ['Venue ops', 'Owners’ Suite', 'Arrival moved'],
    ];
    const centers = [86, 240, 394];
    stage.innerHTML = `
      <div class="va-bar"><span class="va-who">${av('AA')}<span><b>Amal Al-Salim</b><small>Itinerary · Apr 24</small></span></span></div>
      <div class="at" style="${at(12, 64, 456, 166)}">
        <div class="va-head" style="${cols}"><span>Time</span><span>Itinerary</span><span>Status</span></div>
        <div class="va-row" style="${cols};height:46px"><b style="color:#2563EB">4:30 PM</b><span>VIP private arrival</span>${pill('Confirmed', '#E8EEFB', BLUE)}</div>
        <div class="va-row" data-edit style="${cols};height:46px"><span><b data-old style="display:block">5:45 PM</b><b data-new style="display:block;color:#C92A47;overflow:hidden">6:15 PM</b></span><b data-title>Paint &amp; Sip with a Player</b><span data-status></span></div>
        <div class="va-row" style="${cols};height:46px"><b style="color:#2563EB">7:30 PM</b><span>Owners’ Club dinner</span>${pill('RSVP’d', '#E6F7EC', '#17753F')}</div>
      </div>
      <div class="at" data-ring style="${at(12, 138, 456, 46)};border:2px solid ${BLUE};border-radius:6px"></div>
      ${centers.map((x) => `<span class="at" style="${at(x - 1, 230, 2, 34)};background:#E1E2EE"></span><span class="at" data-dot style="${at(x - 5, 230, 10, 10)};border-radius:50%;background:${BLUE}"></span>`).join('')}
      ${cards.map((c, i) => `<div class="at" data-card style="${at(centers[i] - 72, 264, 144, 108)};background:#fff;border:1.5px solid #E6E7F0;border-radius:10px;padding:10px">
        <small style="display:block;font-size:9px;font-weight:700;letter-spacing:.9px;color:#6A6A80;text-transform:uppercase">${c[0]}</small>
        <b style="display:block;margin:3px 0">${c[1]}</b><span style="font-size:11px;color:#5A5A72">${c[2]}</span>
        <span class="at" style="left:10px;right:10px;bottom:28px;height:5px;border-radius:3px;background:#EDEDF4;overflow:hidden"><span data-fill style="display:block;height:5px;background:#1F9D55"></span></span>
        <b class="at" data-ok style="left:10px;bottom:8px;font-size:11px;color:#17753F">✓ Updated</b></div>`).join('')}`;
    const dots = $$(stage, '[data-dot]'), boxes = $$(stage, '[data-card]');
    let shown = null;
    return {
      still: 6,
      draw(t) {
        const time = t % 8, change = seg(time, 2.2, 2.6), changed = change > .5;
        css($(stage, '[data-old]'), { color: changed ? '#8A8AA0' : '#2563EB', textDecoration: changed ? 'line-through' : 'none', fontSize: changed ? '11px' : '13px' });
        css($(stage, '[data-new]'), { opacity: change, height: change > .02 ? '16px' : '0' });
        $(stage, '[data-title]').style.color = changed ? '#C92A47' : '#14142B';
        $(stage, '[data-edit]').style.background = changed ? '#FFF7F8' : '#fff';
        if (shown !== changed) {
          shown = changed;
          $(stage, '[data-status]').innerHTML = changed ? pill('Changed', '#FDECEF', '#C92A47') : pill('Confirmed', '#E8EEFB', BLUE);
        }
        $(stage, '[data-ring]').style.opacity = seg(time, 1, 1.4) * (1 - seg(time, 2.2, 2.6));
        boxes.forEach((box, i) => {
          const d = cl((time - 2.6 - i * .55) / .45), q = seg(time, 3 + i * .55, 3.45 + i * .55);
          css(dots[i], { top: `${230 + d * 28}px`, opacity: d > 0 && d < 1 ? 1 : 0 });
          box.style.borderColor = q > .5 ? '#A6DDBE' : '#E6E7F0';
          $(box, '[data-fill]').style.width = `${q * 100}%`;
          $(box, '[data-ok]').style.opacity = q;
        });
      },
    };
  };

  /* Same guests, different module: the tabs cycle and the table redraws row by row while the totals climb. */
  const lens = (stage) => {
    const guests = [['AA', 'Amal Al-Salim'], ['LM', 'Lucas Martin'], ['MP', 'Mina Park'], ['DJ', 'David Jensen'], ['SR', 'Sofia Rossi']];
    const T = (v) => `<span>${v}</span>`;
    const tone = { g: ['#E6F7EC', '#17753F'], b: ['#E8EEFB', BLUE], y: ['#FFF4DC', '#8A6100'], n: ['#EEEFF4', '#5A5A72'] };
    const P = (v, k) => `<span class="va-pill" style="background:${tone[k][0]};color:${tone[k][1]}">${v}</span>`;
    const views = [
      { tab: 'Membership', heads: ['Package', 'Renewal'], rows: [[T('Full Season'), P('Renewed', 'g')], [T('Half Season'), P('Due Jun 1', 'y')], [T('Full Season'), P('Renewed', 'g')], [T('Full Season'), P('Due Jun 1', 'y')], [T('Half Season'), P('Renewed', 'g')]] },
      { tab: 'Seating', heads: ['Section · Row · Seat', 'Sales rep'], rows: [['101 · A · 1'], ['123 · G · 34'], ['202 · E · 12'], ['223 · T · 2'], ['109 · S · 16']].map((r) => [T(r[0]), T('D. Pruitt')]) },
      { tab: 'RSVP', heads: ['RSVP', 'Source'], rows: [[P('RSVP’d', 'g'), T('Rep link')], [P('Waiting list', 'n'), T('Live page')], [P('RSVP’d', 'g'), T('Live page')], [P('Confirmed', 'b'), T('Rep link')], [P('Confirmed', 'b'), T('Live page')]] },
      { tab: 'Arrival', heads: ['Arrival', 'Check-in'], rows: [[P('Arrived', 'g'), T('5:45 PM')], [P('Not yet', 'n'), T('—')], [P('En route', 'b'), T('ETA 6:10')], [P('Arrived', 'g'), T('5:52 PM')], [P('Arrived', 'g'), T('6:01 PM')]] },
    ];
    const cols = 'grid-template-columns:176px 1fr 1fr';
    const stat = (key, label) => `<span class="va-stat"><span class="va-ring" data-ring="${key}"></span><span><b data-num="${key}"></b><small>${label}</small></span></span>`;
    stage.innerHTML = `
      <div class="va-bar" style="height:64px">${stat('ok', 'Confirmed')}${stat('in', 'Checked in')}<span><b>1,050</b><small>All guests</small></span></div>
      <span class="at" data-pill style="${at(12, 74, 114, 34)};background:#fff;border-radius:8px;box-shadow:0 2px 8px rgba(20,20,43,.1)"></span>
      <div class="at" style="${at(12, 74, 456, 34)};display:flex">${views.map((v) => `<span data-tab style="width:114px;line-height:34px;text-align:center">${v.tab}</span>`).join('')}</div>
      <div class="at" style="${at(12, 116, 456, 258)}">
        <div class="va-head" style="${cols}"><span>Name</span><span data-h></span><span data-h></span></div>
        ${guests.map((g) => `<div class="va-row" style="${cols};height:46px"><span class="va-who">${av(g[0])}${g[1]}</span><span data-cell></span><span data-cell></span></div>`).join('')}
      </div>`;
    const tabs = $$(stage, '[data-tab]'), heads = $$(stage, '[data-h]'), cells = $$(stage, '[data-cell]');
    let current = -1;
    return {
      still: 6.5,
      draw(t) {
        const time = t % 10, m = Math.floor(time / 2.5), local = time % 2.5;
        if (m !== current) {
          current = m;
          heads.forEach((h, i) => { h.textContent = views[m].heads[i]; });
          cells.forEach((c, i) => { c.innerHTML = views[m].rows[Math.floor(i / 2)][i % 2]; });
          tabs.forEach((tab, i) => css(tab, { color: i === m ? BLUE : '#5A5A72', fontWeight: i === m ? 700 : 500 }));
        }
        const prev = (m + 3) % 4;
        $(stage, '[data-pill]').style.left = `${12 + (prev + (m - prev) * seg(local, 0, .4)) * 114}px`;
        cells.forEach((c, i) => {
          const r = Math.floor(i / 2), op = seg(local, .12 + r * .08, .42 + r * .08);
          css(c, { opacity: op, transform: `translateY(${(1 - op) * 8}px)` });
        });
        [['ok', .78 + .15 * seg(time, 0, 9.6)], ['in', .42 + .3 * seg(time, 0, 9.6)]].forEach(([key, v]) => {
          $(stage, `[data-ring="${key}"]`).style.setProperty('--deg', `${v * 360}deg`);
          $(stage, `[data-num="${key}"]`).textContent = Math.round(v * 1050);
        });
      },
    };
  };

  /* Everyone on the same page: the team and outside partners join one event, each with their own access. */
  const team = (stage) => {
    const people = [
      ['JF', 'Jordan Fields', 'Managing Director', 'Can edit'],
      ['MR', 'Maya Reyes', 'Head of Global Events', 'Can edit'],
      ['AG', 'Alex Grant', 'Head of Operations', 'Can view'],
      ['GV', 'Golden View', 'Photo & video', 'Can view'],
      ['FL', 'Frost Lighting', 'Lighting partner', 'Can view'],
    ];
    const ys = [82, 130, 178, 256, 304];
    const label = (text, y) => `<small class="at" style="left:14px;top:${y}px;font-size:10px;font-weight:700;letter-spacing:.9px;color:#6A6A80;text-transform:uppercase">${text}</small>`;
    stage.innerHTML = `
      <div class="va-bar"><span><b>Paint &amp; Sip with a Player</b><small>Shared event · Apr 24</small></span>
        <span style="display:flex">${people.map((p, i) => `<span class="va-av" data-face style="width:26px;height:26px;font-size:9px;border:2px solid #fff;background:#8C8CF0;color:#fff;margin-left:${i ? -7 : 0}px">${p[0]}</span>`).join('')}</span></div>
      ${label('My team', 64)}${label('Stakeholders', 238)}
      ${people.map((p, i) => `<div class="at va-row" data-person style="${at(12, ys[i], 456, 46)};grid-template-columns:1fr 92px 78px;border-radius:7px">
        <span class="va-who">${av(p[0])}<span>${p[1]}<small>${p[2]}</small></span></span>
        <span data-online style="font-size:11px;color:#17753F">● Online</span>
        <span class="va-pill" data-access style="justify-self:end"></span></div>`).join('')}
      <div class="at" data-toast style="${at(90, 353, 300, 25)};border-radius:999px;background:#14142B;color:#fff;font-size:11px;line-height:25px;text-align:center">Alex can now edit · everyone sees it live</div>`;
    const rows = $$(stage, '[data-person]'), faces = $$(stage, '[data-face]');
    return {
      still: 7,
      draw(t) {
        const time = t % 9, out = 1 - seg(time, 8.5, 9), granted = time > 5;
        rows.forEach((row, i) => {
          const start = .2 + i * .6, show = seg(time, start, start + .5) * out;
          css(row, { opacity: show, transform: `translateX(${(1 - show) * 18}px)` });
          css(faces[i], { opacity: show, transform: `scale(${.6 + .4 * show})` });
          $(row, '[data-online]').style.opacity = seg(time, start + .55, start + .85);
          const edit = people[i][3] === 'Can edit' || (i === 2 && granted), pill = $(row, '[data-access]');
          pill.textContent = edit ? 'Can edit' : 'Can view';
          css(pill, { background: edit ? '#E8EEFB' : '#EEEFF4', color: edit ? BLUE : '#5A5A72' });
        });
        const flash = seg(time, 4.4, 4.9) * (1 - seg(time, 6.6, 7.1));
        css(rows[2], { background: flash > .5 ? '#EEF0FB' : '#fff', boxShadow: `inset 0 0 0 2px rgba(46,69,216,${flash})` });
        $(rows[2], '[data-access]').style.transform = `scale(${1 + .2 * seg(time, 5, 5.2) * (1 - seg(time, 5.2, 5.6))})`;
        const toast = seg(time, 5.3, 5.7) * out;
        css($(stage, '[data-toast]'), { opacity: toast, transform: `translateY(${(1 - toast) * 10}px)` });
      },
    };
  };

  const scenes = {
    assign: assign({
      title: 'Paint & Sip with a Player', sub: 'Riverside Arena · Apr 24', badge: 'Seating', section: 'Section 112', total: 5, counter: 'seated',
      guests: [['AA', 'Amal Al-Salim', 'Member'], ['LM', 'Lucas Martin', 'Social'], ['MP', 'Mina Park', 'Premium'], ['DJ', 'David Jensen', 'Corporate'], ['SR', 'Sofia Rossi', 'Family']],
      seats: ['112 · B · 3', '112 · B · 4', '112 · C · 3'],
    }),
    host: assign({
      title: 'Your guests', sub: 'Dana Pruitt · Host', badge: 'Host view', section: 'Your seats', total: 5, counter: 'of yours seated',
      guests: [['NK', 'Noah Kim', 'Your guest'], ['EK', 'Ella Kim', '+1 of Noah'], ['RS', 'Ravi Shah', 'Your guest'], ['TB', 'Tess Brown', 'Your guest'], ['OL', 'Omar Lee', 'Your guest']],
      seats: ['204 · B · 3', '204 · B · 4', '204 · C · 3'],
    }),
    propagate,
    lens,
    team,
  };

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-va]').forEach((el) => {
    const scene = scenes[el.dataset.va](el.firstElementChild);
    new ResizeObserver(() => el.style.setProperty('--k', Math.min(el.clientWidth * .94 / 480, el.clientHeight * .94 / 384))).observe(el);
    if (still) { scene.draw(scene.still); return; }
    let visible = false, frame = 0, time = 0, last = 0;
    const tick = (now) => {
      time += Math.max(0, Math.min(.1, (now - last) / 1000)); // the first frame can be stamped before `last`
      last = now;
      scene.draw(time);
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      if (visible && !window.vowAmbient.paused) { last = performance.now(); frame = requestAnimationFrame(tick); }
    };
    scene.draw(0);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: .35 }).observe(el);
    window.vowAmbient.onChange(sync);
  });
})();
