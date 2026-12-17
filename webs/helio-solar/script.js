(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const fmt = (v, d = 0) => v.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: true });
  const fmtInt = v => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  /* nav */
  const nav = $('.nav'), burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
  document.addEventListener('click', e => { if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false); });
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* reveal */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .14, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el, i) => { if (el.classList.contains('step')) el.style.transitionDelay = (i % 4) * 90 + 'ms'; io.observe(el); });

  /* live kW */
  const kw = $('#liveKw');
  if (!reduce) setInterval(() => { kw.textContent = fmt(3.5 + Math.random() * .6, 1); }, 1600);

  /* ---------- calculator ---------- */
  const bill = $('#bill'), billOut = $('#billOut'), hint = $('#orientHint');
  const MAX = { piso: 8, adosado: 14, unifamiliar: 24 };
  const ORI = { sur: 1, eo: .85, norte: .65 };
  const HINT = {
    sur: ['La orientación ideal en España: máximo rendimiento.', false],
    eo: ['Rinde un 15 % menos, pero reparte la producción entre mañana y tarde.', false],
    norte: ['Poco habitual: rinde un 35 % menos. Lo estudiamos caso a caso.', true]
  };
  function model() {
    const B = +bill.value;
    const home = $('input[name="home"]:checked').value;
    const ori = $('input[name="orient"]:checked').value;
    const f = ORI[ori];
    const annualKWh = B * 12 / .22;
    let panels = Math.ceil((annualKWh * .75) / (1500 * f) / .45);
    panels = Math.max(4, Math.min(MAX[home], panels));
    const kwp = panels * .45;
    const prod = kwp * 1500 * f;
    let save = prod * .65 * .20 + prod * .35 * .07;
    save = Math.min(save, B * 12 * .9);
    const cost = kwp * 1250 + 900;
    let cum = 0, payback = 25, pts = [], prev = 0;
    for (let y = 1; y <= 25; y++) {
      const s = save * Math.pow(1.03, y - 1) * Math.pow(.995, y - 1);
      prev = cum; cum += s; pts.push(cum);
      if (payback === 25 && cum >= cost) payback = (y - 1) + (cost - prev) / s;
    }
    return { B, ori, panels, kwp, save, pct: Math.min(90, save / (B * 12) * 100), payback, co2: prod * .25 / 1000, cost, pts, total: cum };
  }
  const outs = {};
  $$('[data-k]').forEach(el => { outs[el.dataset.k] = el; });
  const chart = { area: $('#area'), line: $('#line'), cost: $('#costLine'), dot: $('#beDot') };
  let cur = null, raf;
  function drawChart(m) {
    const top = Math.max(m.pts[24], m.cost) * 1.08;
    const Y = v => 132 - v / top * 122;
    const X = i => i / 25 * 400;
    let d = `M0 ${Y(0).toFixed(1)}`;
    m.pts.forEach((v, i) => { d += ` L${X(i + 1).toFixed(1)} ${Y(v).toFixed(1)}`; });
    chart.line.setAttribute('d', d);
    chart.area.setAttribute('d', d + ' L400 132 L0 132 Z');
    const cy = Y(m.cost).toFixed(1);
    chart.cost.setAttribute('y1', cy); chart.cost.setAttribute('y2', cy);
    chart.dot.setAttribute('cx', X(Math.min(25, m.payback)).toFixed(1));
    chart.dot.setAttribute('cy', cy);
  }
  function paint(m) {
    outs.save.textContent = fmtInt(m.save);
    outs.pct.textContent = fmtInt(m.pct);
    outs.panels.textContent = Math.round(m.panels);
    outs.kwp.textContent = fmt(m.kwp, 2);
    outs.payback.textContent = fmt(m.payback, 1);
    outs.co2.textContent = fmt(m.co2, 1);
    outs.total25.textContent = fmtInt(m.total);
    drawChart(m);
  }
  function update(instant) {
    const B = +bill.value;
    billOut.textContent = B + ' €';
    bill.style.setProperty('--p', ((B - 30) / (400 - 30) * 100) + '%');
    const ori = $('input[name="orient"]:checked').value;
    hint.textContent = HINT[ori][0];
    hint.classList.toggle('warn', HINT[ori][1]);
    const target = model();
    if (!cur || instant || reduce) { cur = target; paint(target); return; }
    const from = cur, t0 = performance.now(), dur = 650;
    cancelAnimationFrame(raf);
    const lerp = (a, b, p) => a + (b - a) * p;
    const step = t => {
      const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      const m = {
        save: lerp(from.save, target.save, e), pct: lerp(from.pct, target.pct, e), panels: lerp(from.panels, target.panels, e),
        kwp: lerp(from.kwp, target.kwp, e), payback: lerp(from.payback, target.payback, e), co2: lerp(from.co2, target.co2, e),
        cost: lerp(from.cost, target.cost, e), total: lerp(from.total, target.total, e), pts: target.pts.map((v, i) => lerp(from.pts[i], v, e))
      };
      cur = m;
      paint(m);
      if (p < 1) raf = requestAnimationFrame(step); else { cur = target; paint(target); }
    };
    raf = requestAnimationFrame(step);
  }
  bill.addEventListener('input', () => update());
  $$('#calcForm input[type=radio]').forEach(r => r.addEventListener('change', () => update()));
  // first run: count up when the calculator enters the viewport
  const zero = { save: 0, pct: 0, panels: 0, kwp: 0, payback: 0, co2: 0, cost: 0, total: 0, pts: new Array(25).fill(0) };
  cur = zero; paint(Object.assign({}, zero, { cost: 1, pts: new Array(25).fill(0) }));
  billOut.textContent = bill.value + ' €';
  new IntersectionObserver((es, obs) => { if (es[0].isIntersecting) { update(); obs.disconnect(); } }, { threshold: .3 }).observe($('.calc__out'));
  if (reduce) update(true);

  /* ---------- toggle ayudas / financiación ---------- */
  const toggle = $('.toggle'), tabs = $$('[role="tab"]', toggle);
  const activate = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const pane = document.getElementById(t.getAttribute('aria-controls'));
      pane.hidden = !on;
      if (on) pane.classList.add('in');
    });
    toggle.classList.toggle('second', tab === tabs[1]);
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activate(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); activate(tabs[(i + 1) % 2], true); }
    });
  });

  /* ---------- reviews slider ---------- */
  const track = $('#track'), slides = $$('.rv', track), dotsEl = $('#dots'), prev = $('#prev'), next = $('#next');
  let idx = 0;
  const visible = () => window.innerWidth <= 600 ? 1 : window.innerWidth <= 1100 ? 2 : 3;
  const maxIdx = () => slides.length - visible();
  function buildDots() {
    dotsEl.innerHTML = '';
    for (let i = 0; i <= maxIdx(); i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Ir a la opinión ${i + 1}`);
      b.addEventListener('click', () => go(i));
      dotsEl.appendChild(b);
    }
  }
  function go(i) {
    idx = Math.max(0, Math.min(maxIdx(), i));
    const w = slides[0].getBoundingClientRect().width + 24;
    track.style.transform = `translateX(${-idx * w}px)`;
    slides.forEach((s, k) => {
      const inView = k >= idx && k < idx + visible();
      s.classList.toggle('dim', !inView);
      s.setAttribute('aria-hidden', String(!inView));
    });
    $$('button', dotsEl).forEach((d, k) => d.setAttribute('aria-current', String(k === idx)));
    prev.disabled = idx === 0;
    next.disabled = idx === maxIdx();
  }
  prev.addEventListener('click', () => go(idx - 1));
  next.addEventListener('click', () => go(idx + 1));
  let sx = null;
  track.addEventListener('pointerdown', e => { sx = e.clientX; });
  window.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) go(idx + (dx < 0 ? 1 : -1)); });
  $('#slider').addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(idx + 1); if (e.key === 'ArrowLeft') go(idx - 1); });
  let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { buildDots(); go(idx); }, 120); });
  buildDots(); go(0);
  if (!reduce) {
    let auto = setInterval(() => { if (!document.hidden) go(idx >= maxIdx() ? 0 : idx + 1); }, 6500);
    $('#opiniones').addEventListener('pointerenter', () => clearInterval(auto), { once: true });
    $('#opiniones').addEventListener('focusin', () => clearInterval(auto), { once: true });
  }

  /* ---------- contact form ---------- */
  const form = $('#contactForm'), err = $('#cErr');
  const rules = {
    'c-name': v => v.length > 1,
    'c-phone': v => /^(\+34)?\s?[6789](\s?\d){8}$/.test(v.replace(/[-.]/g, '')),
    'c-email': v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
    'c-cp': v => /^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(v)
  };
  const names = { 'c-name': 'nombre', 'c-phone': 'teléfono', 'c-email': 'email', 'c-cp': 'código postal' };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = [];
    Object.keys(rules).forEach(id => {
      const inp = document.getElementById(id), ok = rules[id](inp.value.trim());
      inp.classList.toggle('bad', !ok);
      inp.setAttribute('aria-invalid', String(!ok));
      if (!ok) bad.push(id);
    });
    const consent = $('#c-ok');
    if (!consent.checked) bad.push('c-ok');
    if (bad.length) {
      err.textContent = 'Revisa: ' + bad.map(b => names[b] || 'política de privacidad').join(', ') + '.';
      document.getElementById(bad[0]).focus();
      return;
    }
    err.textContent = '';
    $('#okName').textContent = $('#c-name').value.trim().split(' ')[0];
    $('.cform__body').hidden = true;
    const ok = $('#cOk'); ok.hidden = false; ok.focus();
  });
  $$('input', form).forEach(i => i.addEventListener('input', () => { if (i.classList.contains('bad')) { i.classList.remove('bad'); i.removeAttribute('aria-invalid'); } }));
})();
