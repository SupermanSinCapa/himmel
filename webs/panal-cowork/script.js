(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* nav */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
  document.addEventListener('click', e => { if (menu.classList.contains('open') && !menu.contains(e.target) && !burger.contains(e.target)) setMenu(false); });

  /* reveal */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -30px 0px' });
  $$('.reveal').forEach((el, i) => { if (el.closest('.svc,.cards')) el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });

  /* ---------- floor plan ---------- */
  const ICON_DOOR = '<svg viewBox="0 0 120 90" width="210" aria-hidden="true"><path d="M60 6 96 27v38L60 86 24 65V27z" fill="#F45B69" stroke="#1D1D1B" stroke-width="4" stroke-linejoin="round"/><rect x="47" y="28" width="26" height="40" rx="3" fill="#fff" stroke="#1D1D1B" stroke-width="3.5"/><circle cx="66" cy="49" r="2.6" fill="#1D1D1B"/></svg>';
  const ICON_SUN = '<svg viewBox="0 0 120 90" width="210" aria-hidden="true"><circle cx="60" cy="42" r="18" fill="#F7B32B" stroke="#1D1D1B" stroke-width="4"/><g stroke="#1D1D1B" stroke-width="4" stroke-linecap="round"><path d="M60 8v8M60 68v8M26 42h8M86 42h8M36 18l6 6M78 60l6 6M36 66l6-6M78 24l6-6"/></g><path d="M10 84h100" stroke="#1D1D1B" stroke-width="4" stroke-linecap="round"/></svg>';
  const ZONES = {
    hot: { n: 'Zona 01', title: 'Hot desk', price: 'desde 15 €/día', color: '#F7B32B', img: 'img/comunidad.jpg', alt: 'Zona abierta del coworking con mesas largas y guirnaldas de luces', desc: 'Llega, elige sitio y a trabajar. Mesas largas junto a los ventanales y el mejor ambiente de la casa.', cap: '40 puestos', hours: 'L–V · 8–21 h', feat: ['Sitio libre cada día', 'Enchufes en cada mesa', 'Taquilla opcional', 'Café incluido'], interest: 'Hot desk' },
    fija: { n: 'Zona 02', title: 'Mesa fija', price: 'desde 239 €/mes', color: '#8DBDF0', img: 'img/mesa.jpg', alt: 'Vista cenital de una mesa de trabajo con portátiles, auriculares y café', desc: 'Tu mesa, tu monitor y tu planta. Deja tus cosas y vuelve mañana: todo sigue donde lo dejaste.', cap: '28 puestos', hours: '24/7 con la app', feat: ['Monitor de 27″', 'Cajonera con llave', 'Silla ergonómica', 'Zona silenciosa'], interest: 'Mesa fija' },
    despachos: { n: 'Zona 03', title: 'Despachos', price: 'desde 590 €/mes', color: '#F99AA3', svg: ICON_DOOR, desc: 'Privados e insonorizados para equipos de 2 a 6 personas, con la comunidad a un paso de la puerta.', cap: '6 despachos', hours: '24/7 con llave', feat: ['Para 2–6 personas', 'Amueblados', 'Tu logo en la puerta', 'Climatización propia'], interest: 'Despacho' },
    salas: { n: 'Zona 04', title: 'Salas de reuniones', price: 'desde 18 €/hora', color: '#BFD8F3', img: 'img/sala.jpg', alt: 'Sala de reuniones con mesa de madera larga y ventanales con vistas a la ciudad', desc: 'Para cerrar tratos o para brainstormings ruidosos. Pantalla, pizarra y café servido.', cap: '2 salas · 4 y 10 pax', hours: 'Reserva por app', feat: ['Pantalla de 65″', 'Videollamadas HD', 'Pizarra y rotuladores', 'Horas incluidas en planes'], interest: 'Salas de reuniones' },
    cocina: { n: 'Zona 05', title: 'Cocina y zona común', price: 'incluida', color: '#FCE2A6', img: 'img/zona-comun.jpg', alt: 'Zona común del coworking con sofás, mesas y plantas', desc: 'El sitio donde pasan las cosas: café de especialidad ilimitado, comidas compartidas y fruta los lunes.', cap: '24 asientos', hours: 'Siempre abierta', feat: ['Café de especialidad', 'Nevera y microondas', 'Fruta los lunes', 'Vajilla de verdad'], interest: 'Aún no lo sé' },
    terraza: { n: 'Zona 06', title: 'Terraza', price: 'incluida', color: '#FBC6CC', svg: ICON_SUN, desc: '120 m² al aire libre con wifi, sombra y enchufes. Los viernes se enciende la barbacoa.', cap: '30 personas', hours: '8–22 h', feat: ['Wifi exterior', 'Toldos y sombra', 'Barbacoa los viernes', 'Huerto urbano'], interest: 'Aún no lo sé' }
  };
  const floor = $('#floor'), info = $('#info');
  const zones = $$('.zone', floor), chips = $$('.zone-chips button');
  let current = null;
  function select(key) {
    if (key === current) return;
    current = key;
    const z = ZONES[key];
    floor.classList.add('focusing');
    zones.forEach(g => { const on = g.dataset.zone === key; g.classList.toggle('active', on); g.setAttribute('aria-pressed', String(on)); });
    chips.forEach(c => { const on = c.dataset.zone === key; c.setAttribute('aria-pressed', String(on)); c.style.setProperty('--zc', z.color); });
    info.style.setProperty('--zc', z.color);
    $('#iChip').textContent = z.n;
    $('#iPrice').textContent = z.price;
    $('#iTitle').textContent = z.title;
    $('#iDesc').textContent = z.desc;
    $('#iCap').textContent = z.cap;
    $('#iHours').textContent = z.hours;
    $('#iFeat').innerHTML = z.feat.map(f => `<li>${f}</li>`).join('');
    const fig = $('#iFig');
    if (z.img) {
      fig.classList.remove('svgfill');
      fig.innerHTML = `<img src="${z.img}" alt="${z.alt}">`;
    } else {
      fig.classList.add('svgfill');
      fig.innerHTML = z.svg;
    }
    $('#iCta').dataset.interest = z.interest;
    if (!reduce) { info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap'); }
  }
  zones.forEach(g => {
    g.addEventListener('mouseenter', () => select(g.dataset.zone));
    g.addEventListener('click', () => select(g.dataset.zone));
    g.addEventListener('focus', () => select(g.dataset.zone));
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(g.dataset.zone); info.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); } });
  });
  chips.forEach(c => c.addEventListener('click', () => select(c.dataset.zone)));
  select('hot');

  const interestSel = $('#v-int');
  const setInterest = v => { if (!v) return; const opt = $$('option', interestSel).find(o => o.textContent === v); if (opt) interestSel.value = opt.value; };
  $('#iCta').addEventListener('click', e => setInterest(e.currentTarget.dataset.interest));
  const planMap = { 'Nómada': 'Hot desk', 'Flex': 'Hot desk', 'Fijo': 'Mesa fija', 'Equipo': 'Despacho' };
  $$('[data-plan]').forEach(a => a.addEventListener('click', () => setInterest(planMap[a.dataset.plan])));

  /* ---------- billing toggle ---------- */
  const billBtns = $$('.bill button');
  billBtns.forEach(b => b.addEventListener('click', () => {
    billBtns.forEach(x => x.setAttribute('aria-checked', String(x === b)));
    const p = b.dataset.period;
    $$('.price b').forEach(el => {
      const to = +el.dataset[p], from = +el.textContent;
      if (reduce) { el.textContent = to; return; }
      const t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 450); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    $$('.price span:not(.from)').forEach(s => { if (!s.dataset.o) s.dataset.o = s.textContent; s.textContent = p === 'y' && s.dataset.o.includes('mes') ? s.dataset.o + ' · pago anual' : s.dataset.o; });
  }));

  /* ---------- events ---------- */
  const filters = $$('.filters button'), evs = $$('.ev');
  filters.forEach(f => f.addEventListener('click', () => {
    filters.forEach(x => { const on = x === f; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
    evs.forEach(ev => ev.classList.toggle('hide', f.dataset.f !== 'all' && ev.dataset.type !== f.dataset.f));
  }));
  $$('.ev__btn').forEach(b => b.addEventListener('click', () => {
    const on = !b.classList.contains('on');
    let left = +b.dataset.left + (on ? -1 : 1);
    b.dataset.left = left;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
    b.innerHTML = on ? `Apuntado ✓ <small>Te esperamos</small>` : `Apuntarme <small>${left} plazas</small>`;
  }));

  /* ---------- visit form ---------- */
  const form = $('#visitForm'), err = $('#vErr'), dateIn = $('#v-date');
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = new Date();
  dateIn.min = iso(today);
  const next = new Date(today); next.setDate(next.getDate() + 1);
  while (next.getDay() === 0 || next.getDay() === 6) next.setDate(next.getDate() + 1);
  dateIn.value = iso(next);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const msgs = [], bad = [];
    const name = $('#v-name'), email = $('#v-email');
    if (name.value.trim().length < 2) { bad.push(name); msgs.push('tu nombre'); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { bad.push(email); msgs.push('un email válido'); }
    let d = null;
    if (dateIn.value) { const [y, m, dd] = dateIn.value.split('-').map(Number); d = new Date(y, m - 1, dd); }
    const t0 = new Date(); t0.setHours(0, 0, 0, 0);
    if (!d || d < t0) { bad.push(dateIn); msgs.push('un día a partir de hoy'); }
    else if (d.getDay() === 0 || d.getDay() === 6) { bad.push(dateIn); msgs.push('un día laborable (las visitas son de lunes a viernes)'); }
    [name, email, dateIn].forEach(i => { const b = bad.includes(i); i.classList.toggle('bad', b); i.setAttribute('aria-invalid', String(b)); });
    if (!$('#v-ok').checked) msgs.push('aceptar la política de privacidad');
    if (msgs.length) {
      err.textContent = 'Nos falta ' + msgs.join(', ') + '.';
      (bad[0] || $('#v-ok')).focus();
      return;
    }
    err.textContent = '';
    const hora = $('input[name="hora"]:checked').value;
    const when = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
    $('#vOkTitle').textContent = `Nos vemos el ${when} a las ${hora}`;
    $('.vform__body').hidden = true;
    const ok = $('#vOk'); ok.hidden = false; ok.focus();
  });
  $$('input', form).forEach(i => i.addEventListener('input', () => { if (i.classList.contains('bad')) { i.classList.remove('bad'); i.removeAttribute('aria-invalid'); } }));
})();
