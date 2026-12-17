(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' €';

  /* ---------- hero title split ---------- */
  let delay = 0.15;
  const h1 = $('.hero__title'); if (h1) h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
  $$('.split').forEach(line => {
    const target = line.querySelector('em') || line;
    const text = target.textContent;
    target.textContent = '';
    text.split(' ').forEach((word, wi, arr) => {
      const w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      [...word].forEach(ch => {
        const c = document.createElement('span');
        c.className = 'ch';
        c.textContent = ch;
        c.style.animationDelay = delay.toFixed(2) + 's';
        delay += 0.045;
        w.appendChild(c);
      });
      target.appendChild(w);
      if (wi < arr.length - 1) target.appendChild(document.createTextNode(' '));
    });
    delay += 0.12;
  });

  /* ---------- mobile menu ---------- */
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('resize', () => { if (window.innerWidth > 980 && menu.classList.contains('open')) setMenu(false); });

  /* ---------- garments ---------- */
  const SHAPES = {
    shirt: {
      o: 'M78 26 L60 30 L40 40 Q30 46 27 60 L16 150 Q15 156 21 157 L37 159 Q42 159 43 153 L54 86 L54 214 Q100 226 146 214 L146 86 L157 153 Q158 159 163 159 L179 157 Q185 156 184 150 L173 60 Q170 46 160 40 L140 30 L122 26 Q100 34 78 26 Z',
      f: ['M78 26 L86 50 L100 40 L114 50 L122 26 Q100 34 78 26 Z', 'M110 74 h24 v24 l-12 4 l-12 -4 Z'],
      d: ['M100 40 L100 220', 'M19 140 L41 143', 'M159 143 L181 140', 'M58 31 Q50 58 54 86', 'M142 31 Q150 58 146 86', 'M86 50 L92 46'],
      b: [[100, 58], [100, 84], [100, 110], [100, 136], [100, 162], [100, 188]]
    },
    dress: {
      o: 'M78 16 L86 16 L100 60 L114 16 L122 16 Q124 40 132 48 L124 100 L164 222 Q100 234 36 222 L76 100 L68 48 Q76 40 78 16 Z',
      f: ['M76 100 Q100 106 124 100 L123 108 Q100 114 77 108 Z'],
      d: ['M90 112 L78 222', 'M104 114 L104 228', 'M117 112 L130 223', 'M112 106 q-10 -8 -14 2 q8 4 14 -2 q10 -8 14 2 q-8 4 -14 -2', 'M112 106 l-6 24', 'M112 106 l5 26', 'M100 60 L100 100'],
      b: []
    },
    pants: {
      o: 'M58 18 L142 18 L146 40 L158 224 L108 226 L100 92 L92 226 L42 224 L54 40 Z',
      f: ['M58 18 L142 18 L143 34 L57 34 Z'],
      d: ['M96 26 q-4 14 -10 22', 'M104 26 q4 14 10 22', 'M60 40 Q74 46 76 64', 'M140 40 Q126 46 124 64', 'M106 34 L106 74 Q106 84 100 90', 'M80 38 L72 222', 'M120 38 L128 222', 'M43 212 L93 214', 'M107 214 L157 212'],
      b: [[100, 26]]
    },
    blazer: {
      o: 'M84 22 L58 28 L36 38 Q26 44 24 58 L14 152 Q13 158 19 159 L37 161 Q42 161 43 155 L52 92 L50 216 Q72 224 95 220 Q99 180 100 128 Q101 180 105 220 Q128 224 150 216 L148 92 L157 155 Q158 161 163 161 L181 159 Q187 158 186 152 L176 58 Q174 44 164 38 L142 28 L116 22 Q100 30 84 22 Z',
      f: ['M84 22 L72 62 L84 66 L78 74 L100 128 L96 62 L88 30 Z', 'M116 22 L128 62 L116 66 L122 74 L100 128 L104 62 L112 30 Z', 'M60 168 L88 170 L88 177 L60 175 Z', 'M112 170 L140 168 L140 175 L112 177 Z'],
      d: ['M58 29 Q48 60 52 92', 'M142 29 Q152 60 148 92', 'M118 92 L138 90', 'M18 146 L40 149', 'M160 149 L182 146'],
      b: [[100, 146], [100, 170]]
    },
    camp: {
      o: 'M80 28 L60 32 L36 44 L22 92 L50 100 L56 84 L56 210 L144 210 L144 84 L150 100 L178 92 L164 44 L140 32 L120 28 Q100 36 80 28 Z',
      f: ['M80 28 L90 58 L100 46 L110 58 L120 28 Q100 36 80 28 Z', 'M64 80 h24 v26 h-24 Z', 'M112 80 h24 v26 h-24 Z'],
      d: ['M100 46 L100 210', 'M25 84 L52 92', 'M148 92 L175 84', 'M60 32 Q54 60 56 84', 'M140 32 Q146 60 144 84', 'M64 86 h24', 'M112 86 h24', 'M56 198 L62 210', 'M144 198 L138 210'],
      b: [[100, 76], [100, 104], [100, 132], [100, 160], [100, 188]]
    },
    tote: {
      pre: '<path d="M74 86 L74 46 Q74 22 100 22 Q126 22 126 46 L126 86" fill="none" stroke="var(--c)" stroke-width="9" stroke-linecap="round"/><path d="M74 86 L74 46 Q74 22 100 22 Q126 22 126 46 L126 86" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="9" stroke-linecap="round"/>',
      o: 'M44 82 L156 82 L162 222 Q100 228 38 222 Z',
      f: ['M44 82 L156 82 L156.5 94 L43.5 94 Z', 'M88 178 h24 v14 h-24 Z'],
      d: ['M70 100 L66 218', 'M132 100 L136 218', 'M48 100 L152 100'],
      b: []
    }
  };
  const lum = hex => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255; return .2126 * r + .7152 * g + .0722 * b; };
  const mix = (hex, base = '#F7F5F0', t = .78) => {
    const a = parseInt(hex.slice(1), 16), b = parseInt(base.slice(1), 16);
    const c = [16, 8, 0].map(s => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  };
  const garment = shape => {
    const s = SHAPES[shape];
    return `<svg viewBox="0 0 200 240" aria-hidden="true" focusable="false">${s.pre || ''}
      <path d="${s.o}" fill="var(--c)"/><path d="${s.o}" fill="url(#linen)"/><path d="${s.o}" fill="url(#shade)"/>
      ${s.f.map(d => `<path d="${d}" fill="#000" fill-opacity=".08"/>`).join('')}
      <g fill="none" stroke="var(--ln)" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">
        <path d="${s.o}"/>${s.f.map(d => `<path d="${d}"/>`).join('')}${s.d.map(d => `<path d="${d}"/>`).join('')}
        ${shape === 'tote' ? '<path d="M48 104 L152 104" stroke-dasharray="3 3"/>' : ''}
      </g>
      ${s.b.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="var(--ln)"/>`).join('')}
    </svg>`;
  };
  const paint = (el, hex) => {
    el.style.setProperty('--c', hex);
    el.style.setProperty('--ln', lum(hex) < .25 ? 'rgba(255,255,255,.34)' : 'rgba(20,20,20,.34)');
    el.style.setProperty('--tint', mix(hex));
  };

  const PRODUCTS = [
    { id: 'ria', name: 'Camisa Ría', mat: 'Lino lavado a la piedra · 165 g/m²', price: 89, tag: 'Nuevo', shape: 'shirt', colors: [['Crudo', '#E6DDCC'], ['Celeste', '#B4C6D4'], ['Óxido', '#B5532F'], ['Noche', '#2B2B2E']] },
    { id: 'marea', name: 'Vestido Marea', mat: 'Lino pesado · 210 g/m²', price: 139, tag: 'Más vendido', shape: 'dress', colors: [['Salvia', '#9AA58C'], ['Crudo', '#E6DDCC'], ['Tierra', '#8A5A3C'], ['Negro', '#1E1E1F']] },
    { id: 'duna', name: 'Pantalón Duna', mat: 'Lino lavado · cintura con cordón', price: 99, shape: 'pants', colors: [['Arena', '#CDB89A'], ['Piedra', '#A89F92'], ['Carbón', '#3A3A3A']] },
    { id: 'faro', name: 'Blazer Faro', mat: 'Lino y algodón orgánico · sin forro', price: 179, tag: 'Edición limitada', shape: 'blazer', colors: [['Piedra', '#A89F92'], ['Crudo', '#E6DDCC'], ['Marino', '#2E3A4B']] },
    { id: 'cabo', name: 'Camisa Cabo', mat: 'Manga corta · lino ligero 140 g/m²', price: 79, shape: 'camp', colors: [['Óxido', '#B5532F'], ['Salvia', '#9AA58C'], ['Crudo', '#E6DDCC']] },
    { id: 'lonja', name: 'Bolso Lonja', mat: 'Lona de lino reciclado · 38 × 42 cm', price: 49, shape: 'tote', colors: [['Natural', '#D8CBB3'], ['Óxido', '#B5532F'], ['Negro', '#1E1E1F']] }
  ];

  const grid = $('#grid');
  grid.innerHTML = PRODUCTS.map((p, i) => `
    <article class="card reveal" data-id="${p.id}">
      <div class="card__media">
        ${p.tag ? `<span class="card__tag">${p.tag}</span>` : ''}
        <span class="card__no">N.º ${String(i + 1).padStart(2, '0')}</span>
        ${garment(p.shape)}
        <button class="card__add" type="button"><span>Añadir a la bolsa</span><span aria-hidden="true">+</span></button>
      </div>
      <div class="card__info">
        <h3>${p.name}</h3>
        <span class="card__price">${eur(p.price)}</span>
        <p class="card__mat">${p.mat}</p>
        <div class="card__sw" role="group" aria-label="Color de ${p.name}">
          ${p.colors.map(([n, h], ci) => `<button type="button" class="sw" style="--c:${h}" data-i="${ci}" aria-label="${n}" aria-pressed="${ci === 0}"></button>`).join('')}
          <span class="card__cname" aria-live="polite">${p.colors[0][0]}</span>
        </div>
      </div>
    </article>`).join('');

  $$('.card', grid).forEach(card => {
    const p = PRODUCTS.find(x => x.id === card.dataset.id);
    card._color = 0;
    paint(card, p.colors[0][1]);
    const addBtn = $('.card__add', card);
    addBtn.setAttribute('aria-label', `Añadir ${p.name} en ${p.colors[0][0]} a la bolsa`);
    $$('.sw', card).forEach(sw => sw.addEventListener('click', () => {
      const i = +sw.dataset.i;
      card._color = i;
      $$('.sw', card).forEach(s => s.setAttribute('aria-pressed', String(s === sw)));
      paint(card, p.colors[i][1]);
      $('.card__cname', card).textContent = p.colors[i][0];
      addBtn.setAttribute('aria-label', `Añadir ${p.name} en ${p.colors[i][0]} a la bolsa`);
    }));
    addBtn.addEventListener('click', () => {
      addToCart(p, card._color);
      addBtn.classList.add('done');
      addBtn.firstElementChild.textContent = 'Añadido ✓';
      clearTimeout(addBtn._t);
      addBtn._t = setTimeout(() => { addBtn.classList.remove('done'); addBtn.firstElementChild.textContent = 'Añadir a la bolsa'; }, 1600);
    });
  });

  /* ---------- cart ---------- */
  const cart = [];
  const FREE = 90;
  const cartEl = $('#cart'), scrim = $('#scrim'), bagBtn = $('#bagBtn'), bagCount = $('#bagCount');
  const list = $('#cartList'), empty = $('#cartEmpty');
  let lastFocus = null;
  function addToCart(p, ci) {
    const [cname, hex] = p.colors[ci];
    const key = p.id + '-' + ci;
    const item = cart.find(x => x.key === key);
    if (item) item.qty++; else cart.push({ key, p, cname, hex, qty: 1 });
    renderCart();
    bagCount.classList.remove('bump'); void bagCount.offsetWidth; bagCount.classList.add('bump');
    toast(`<b>${p.name}</b> · ${cname} añadido a tu bolsa`);
    if (window.innerWidth > 600) openCart();
  }
  function renderCart() {
    const n = cart.reduce((a, x) => a + x.qty, 0);
    const total = cart.reduce((a, x) => a + x.qty * x.p.price, 0);
    bagCount.textContent = n;
    bagCount.classList.toggle('has', n > 0);
    bagBtn.setAttribute('aria-label', `Bolsa, ${n} ${n === 1 ? 'artículo' : 'artículos'}`);
    $('#cartCount').textContent = `(${n})`;
    $('#cartTotal').textContent = eur(total);
    const left = Math.max(0, FREE - total);
    $('#shipMsg').innerHTML = left > 0 ? `Te faltan <b>${eur(left)}</b> para el envío gratuito.` : 'Tienes <b>envío gratuito</b>. Buen ojo.';
    $('#shipBar').style.width = Math.min(100, total / FREE * 100) + '%';
    empty.hidden = n > 0;
    list.hidden = n === 0;
    list.innerHTML = cart.map(x => `
      <li data-key="${x.key}" style="--c:${x.hex};--tint:${mix(x.hex)};--ln:${lum(x.hex) < .25 ? 'rgba(255,255,255,.34)' : 'rgba(20,20,20,.34)'}">
        <div class="cart__thumb">${garment(x.p.shape)}</div>
        <div>
          <p class="cart__li-name">${x.p.name}</p>
          <p class="cart__li-meta">${x.cname} · ${eur(x.p.price)}</p>
          <div class="qty" role="group" aria-label="Cantidad de ${x.p.name}">
            <button type="button" data-act="dec" aria-label="Quitar una unidad">−</button><span>${x.qty}</span><button type="button" data-act="inc" aria-label="Añadir una unidad">+</button>
          </div>
        </div>
        <div class="cart__li-right"><b>${eur(x.p.price * x.qty)}</b><button type="button" class="cart__rm" data-act="rm">Quitar</button></div>
      </li>`).join('');
  }
  list.addEventListener('click', e => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const key = btn.closest('li').dataset.key;
    const idx = cart.findIndex(x => x.key === key);
    if (idx < 0) return;
    const act = btn.dataset.act;
    if (act === 'inc') cart[idx].qty++;
    if (act === 'dec') cart[idx].qty--;
    if (act === 'rm' || cart[idx].qty <= 0) cart.splice(idx, 1);
    renderCart();
    const again = list.querySelector(`li[data-key="${key}"] button[data-act="${act}"]`);
    (again || $('#cartClose')).focus();
  });
  function openCart() {
    if (cartEl.classList.contains('open')) return;
    lastFocus = document.activeElement;
    scrim.hidden = false;
    requestAnimationFrame(() => scrim.classList.add('on'));
    cartEl.classList.add('open');
    cartEl.setAttribute('aria-hidden', 'false');
    bagBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#cartClose').focus(), 60);
  }
  function closeCart() {
    if (!cartEl.classList.contains('open')) return;
    cartEl.classList.remove('open');
    cartEl.setAttribute('aria-hidden', 'true');
    bagBtn.setAttribute('aria-expanded', 'false');
    scrim.classList.remove('on');
    setTimeout(() => { scrim.hidden = true; }, 350);
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  bagBtn.addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);
  scrim.addEventListener('click', closeCart);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeCart(); if (menu.classList.contains('open')) { setMenu(false); burger.focus(); } }
    if (e.key === 'Tab' && cartEl.classList.contains('open')) {
      const f = $$('button, a[href], input', cartEl).filter(x => !x.closest('[hidden]') && x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('#checkout').addEventListener('click', () => {
    if (!cart.length) { toast('Tu bolsa está vacía'); return; }
    $('#cartNote').textContent = 'Esto es un concepto de diseño: no hay pasarela de pago, pero gracias por la intención.';
  });
  renderCart();

  let toastT;
  function toast(html) {
    const t = $('#toast');
    t.innerHTML = html;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), 2400);
  }

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('in');
    io.unobserve(en.target);
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => io.observe(el));
  $$('.grid .card').forEach((c, i) => { c.style.transitionDelay = (i % 3) * 110 + 'ms'; });

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const s = en.target, to = +s.dataset.count;
    cio.unobserve(s);
    const f = v => { const n = String(Math.round(v)); return s.dataset.sep ? n.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : n; };
    if (reduce || to === 0) { s.textContent = f(to); return; }
    const t0 = performance.now(), dur = 1800;
    const step = t => { const p = Math.min(1, (t - t0) / dur); s.textContent = f(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach(s => cio.observe(s));

  /* ---------- lookbook pinned horizontal scroll ---------- */
  const look = $('#lookbook'), track = $('#lookTrack'), bar = $('#lookBar');
  let pinned = false, dist = 0;
  const mqDesk = window.matchMedia('(min-width: 981px)');
  function setupLook() {
    pinned = mqDesk.matches && !reduce;
    look.classList.toggle('look--pinned', pinned);
    track.style.transform = '';
    if (pinned) {
      dist = Math.max(0, track.scrollWidth - window.innerWidth);
      look.style.height = (dist + window.innerHeight) + 'px';
      track.removeAttribute('tabindex');
    } else {
      look.style.height = '';
      track.setAttribute('tabindex', '0');
    }
    onScroll();
  }
  function onScroll() {
    if (pinned) {
      const r = look.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (look.offsetHeight - window.innerHeight || 1)));
      track.style.transform = `translate3d(${-p * dist}px,0,0)`;
      bar.style.transform = `scaleX(${.08 + p * .92})`;
    } else {
      const max = track.scrollWidth - track.clientWidth;
      bar.style.transform = `scaleX(${.08 + (max > 0 ? track.scrollLeft / max : 0) * .92})`;
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  track.addEventListener('scroll', onScroll, { passive: true });
  let rT; window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(setupLook, 150); });
  window.addEventListener('load', setupLook);
  setupLook();

  /* ---------- newsletter ---------- */
  const nf = $('#newsForm'), nmsg = $('#newsMsg');
  nf.addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#nEmail').value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      nmsg.className = 'news__msg err';
      nmsg.textContent = 'Revisa tu correo: parece que falta algo.';
      $('#nEmail').setAttribute('aria-invalid', 'true');
      $('#nEmail').focus();
      return;
    }
    $('#nEmail').removeAttribute('aria-invalid');
    nmsg.className = 'news__msg';
    nmsg.textContent = 'Gracias. La primera carta saldrá del taller el primer domingo del mes.';
    nf.reset();
  });

  /* ---------- botanical plate ---------- */
  (function drawFlax() {
    const svg = $('#flax');
    if (!svg) return;
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const bez = (p0, p1, p2, p3, u) => {
      const m = 1 - u;
      return [0, 1].map(k => m * m * m * p0[k] + 3 * m * m * u * p1[k] + 3 * m * u * u * p2[k] + u * u * u * p3[k]);
    };
    let out = '<g fill="none" stroke="#141414" stroke-width=".9" stroke-linecap="round">';
    const base = [200, 462];
    const stems = 9;
    const tops = [];
    for (let i = 0; i < stems; i++) {
      const t = i / (stems - 1);
      const top = [200 + (t - .5) * 250 + (rnd() - .5) * 26, 64 + Math.abs(t - .5) * 150 + rnd() * 34];
      const p0 = [base[0] + (t - .5) * 16, base[1]];
      const p1 = [base[0] + (t - .5) * 34, 360];
      const p2 = [top[0] - (t - .5) * 50, top[1] + 130];
      out += `<path d="M${p0} C${p1} ${p2} ${top}"/>`;
      for (let k = 0; k < 11; k++) {
        const u = .1 + k * .075;
        const a = bez(p0, p1, p2, top, u), b = bez(p0, p1, p2, top, u + .01);
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI + (k % 2 ? 32 : -32);
        const L = 13 + rnd() * 9, w = 2.4;
        out += `<path d="M0 0 Q${L / 2} ${-w} ${L} 0 Q${L / 2} ${w} 0 0 M2 0 L${L - 2} 0" stroke-width=".7" transform="translate(${a[0].toFixed(1)} ${a[1].toFixed(1)}) rotate(${ang.toFixed(1)})"/>`;
      }
      tops.push(top);
    }
    out += '</g>';
    tops.forEach((tp, i) => {
      const kind = [0, 2, 4, 6, 7].includes(i) ? 'flower' : (i % 2 ? 'bud' : 'capsule');
      const [x, y] = tp.map(v => v.toFixed(1));
      if (kind === 'flower') {
        const rot = rnd() * 72;
        out += `<g transform="translate(${x} ${y}) rotate(${rot.toFixed(0)})">`;
        for (let j = 0; j < 5; j++) out += `<ellipse cx="0" cy="-10" rx="6" ry="10" transform="rotate(${j * 72})" fill="#B5532F" fill-opacity=".88" stroke="#141414" stroke-width=".6"/>`;
        for (let j = 0; j < 5; j++) out += `<path d="M0 -3 L0 -15" transform="rotate(${j * 72})" stroke="#141414" stroke-width=".45" stroke-opacity=".6"/>`;
        out += '<circle r="2.6" fill="#141414"/></g>';
      } else if (kind === 'bud') {
        out += `<ellipse cx="${x}" cy="${(+y - 5).toFixed(1)}" rx="3.4" ry="7" fill="#F7F5F0" stroke="#141414" stroke-width=".8"/>`;
      } else {
        out += `<g transform="translate(${x} ${(+y - 4).toFixed(1)})"><circle r="6" fill="#E6DDCC" stroke="#141414" stroke-width=".8"/><path d="M-6 0 Q0 -3 6 0 M0 -6 L0 -10" stroke="#141414" stroke-width=".6" fill="none"/></g>`;
      }
    });
    out += '<g stroke="#141414" stroke-width=".6" fill="none" stroke-opacity=".7">';
    for (let i = 0; i < 7; i++) { const x = 186 + i * 4.5; out += `<path d="M${x} 462 q${(rnd() - .5) * 24} 20 ${(rnd() - .5) * 30} ${30 + rnd() * 18}"/>`; }
    out += '<path d="M120 462 H280" stroke-opacity=".9"/>';
    for (let i = 0; i < 16; i++) out += `<path d="M${124 + i * 10} 466 l-6 7"/>`;
    out += '</g>';
    out += '<text x="22" y="34" font-family="Bodoni Moda, Georgia, serif" font-style="italic" font-size="18" fill="#141414">Linum</text><text x="378" y="34" text-anchor="end" font-family="Inter Tight, Arial" font-size="9" letter-spacing="2.4" fill="#55524C">FIG. 1–9</text>';
    svg.innerHTML = out;
  })();
})();
