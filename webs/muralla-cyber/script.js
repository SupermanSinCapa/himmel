(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));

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
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
  window.addEventListener('resize', () => { if (window.innerWidth > 860) setMenu(false); });

  /* ---------- scramble text ---------- */
  const GLYPHS = '!<>-_\\/[]{}=+*^?#01';
  function scramble(el) {
    if (reduce || el.dataset.done) return;
    el.dataset.done = '1';
    const final = el.textContent;
    el.setAttribute('aria-label', final);
    const len = final.length;
    let frame = 0;
    const total = Math.min(46, 14 + len);
    const tick = () => {
      frame++;
      const revealed = Math.floor((frame / total) * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = final[i];
        out += (i < revealed || ch === ' ') ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (frame < total) requestAnimationFrame(tick); else { el.textContent = final; el.removeAttribute('aria-label'); }
    };
    requestAnimationFrame(tick);
  }

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('[data-scramble]', en.target).forEach(scramble);
      if (en.target.matches('[data-scramble]')) scramble(en.target);
      io.unobserve(en.target);
    });
  }, { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  setTimeout(() => scramble($('.hero__title em')), 500);

  /* ---------- terminal ---------- */
  const term = $('#termBody');
  const script = [
    { cmd: 'muralla scan -t tuempresa.es --deep' },
    { out: '<span class="c">[*]</span> Superficie de ataque: <span class="m">214 hosts · 38 subdominios</span>', d: 420 },
    { progress: true },
    { out: '<span class="r">[!]</span> VPN perimetral sin parchear (RCE)     <span class="r">CRÍTICO</span>', d: 380 },
    { out: '<span class="r">[!]</span> RDP abierto en 185.xx.xx.12:3389      <span class="a">ALTO</span>', d: 340 },
    { out: '<span class="r">[!]</span> 37 credenciales filtradas en foros    <span class="a">ALTO</span>', d: 340 },
    { out: '<span class="c">[i]</span> DMARC en modo p=none                  <span class="c">MEDIO</span>', d: 600 },
    { cmd: 'muralla harden --apply --notify=soc' },
    { out: '<span class="c">[*]</span> Parche aplicado · RDP tras VPN · MFA forzado', d: 420 },
    { out: '<span class="c">[*]</span> 37 credenciales rotadas · DMARC p=reject', d: 420 },
    { out: '<span class="p">[✓]</span> 4/4 vectores cerrados en <span class="p">00:47:12</span>', d: 520 },
    { out: 'STATUS: <span class="ok">PROTEGIDO</span>', d: 0 }
  ];
  const prompt = '<span class="p">muralla@soc</span><span class="m">:~$</span> ';
  let termVisible = true;
  new IntersectionObserver(([e]) => { termVisible = e.isIntersecting; }).observe(term);

  function renderStatic() {
    term.innerHTML = script.map(s => s.cmd ? prompt + s.cmd : s.progress ? '<span class="c">[*]</span> Enumerando servicios expuestos <span class="p">[████████████████]</span> 100%' : s.out).join('\n');
  }
  async function runTerminal() {
    if (reduce) { renderStatic(); return; }
    while (true) {
      term.innerHTML = '';
      for (const step of script) {
        while (!termVisible || document.hidden) await sleep(400);
        if (step.cmd) {
          const line = document.createElement('span');
          term.insertAdjacentHTML('beforeend', prompt);
          term.appendChild(line);
          for (const ch of step.cmd) { line.textContent += ch; await sleep(rand(22, 55)); }
          term.insertAdjacentText('beforeend', '\n');
          await sleep(350);
        } else if (step.progress) {
          const line = document.createElement('span');
          term.appendChild(line);
          for (let i = 0; i <= 16; i++) {
            line.innerHTML = '<span class="c">[*]</span> Enumerando servicios expuestos <span class="p">[' + '█'.repeat(i) + '<span class="m">' + '░'.repeat(16 - i) + '</span>]</span> ' + Math.round(i / 16 * 100) + '%';
            await sleep(70);
          }
          term.insertAdjacentText('beforeend', '\n');
          await sleep(250);
        } else {
          term.insertAdjacentHTML('beforeend', step.out + '\n');
          await sleep(step.d);
        }
      }
      term.insertAdjacentHTML('beforeend', '<span class="cursor">▌</span>');
      await sleep(5200);
    }
  }
  runTerminal();
  const cpu = $('#cpu'), pps = $('#pps');
  if (!reduce) setInterval(() => {
    cpu.textContent = rand(9, 23);
    pps.textContent = rand(41000, 58000).toLocaleString('es-ES');
  }, 1200);

  /* ---------- world map ---------- */
  const svg = $('#worldMap');
  const NS = 'http://www.w3.org/2000/svg';
  const W = 1000, H = 400, K = W / 360;
  const proj = (lon, lat) => [(lon + 170) * K, (80 - lat) * K];
  const LAND = [
    // Norteamérica
    [[-166,64],[-162,70],[-150,71],[-140,70],[-128,70],[-115,68],[-100,68],[-90,69],[-82,68],[-82,63],[-92,60],[-94,58],[-88,55],[-80,52],[-78,58],[-70,60],[-64,60],[-60,55],[-56,52],[-60,47],[-66,44],[-70,42],[-74,40],[-76,35],[-81,31],[-80,26],[-81,25],[-83,29],[-85,30],[-90,29],[-94,29],[-97,27],[-97,22],[-95,19],[-91,19],[-90,21],[-87,21],[-88,16],[-84,15],[-83,11],[-80,9],[-77,8],[-80,7],[-83,8],[-86,11],[-88,13],[-92,14],[-96,16],[-103,18],[-106,23],[-110,24],[-112,29],[-114,31],[-117,32],[-120,34],[-124,40],[-124,46],[-125,49],[-130,54],[-135,58],[-140,60],[-150,60],[-155,58],[-162,58],[-166,60]],
    // Groenlandia
    [[-44,60],[-52,64],[-55,70],[-62,76],[-72,78],[-60,80],[-30,80],[-20,78],[-20,72],[-25,68],[-35,65]],
    // Sudamérica
    [[-77,8],[-72,12],[-64,11],[-60,8],[-52,5],[-50,0],[-44,-2],[-35,-6],[-35,-9],[-39,-14],[-40,-20],[-43,-23],[-48,-26],[-53,-33],[-58,-38],[-62,-39],[-65,-42],[-67,-46],[-69,-50],[-68,-54],[-72,-53],[-75,-48],[-74,-42],[-73,-36],[-71,-30],[-70,-18],[-76,-14],[-81,-6],[-80,-1],[-78,2]],
    // Eurasia
    [[-9,37],[-9,43],[-2,43.5],[-1,46],[-4,48],[-2,49],[2,51],[5,53],[8,54],[8,57],[10,58],[6,58],[5,62],[10,64],[14,68],[20,70],[28,71],[33,70],[40,68],[45,68],[55,69],[60,70],[70,73],[80,73],[90,75],[100,77],[110,76],[120,73],[130,71],[140,72],[150,71],[160,70],[170,70],[180,68],[180,65],[170,60],[163,58],[160,52],[156,51],[156,57],[150,59],[142,59],[138,55],[140,48],[135,43],[130,42],[128,38],[126,35],[125,38],[122,40],[118,39],[121,37],[120,34],[122,30],[120,26],[116,23],[110,21],[106,18],[109,12],[105,9],[103,10],[100,13],[99,10],[100,7],[103,2],[98,8],[98,16],[94,17],[92,22],[88,22],[85,20],[80,15],[78,8],[76,10],[73,16],[72,21],[67,24],[62,25],[57,26],[59,22],[55,17],[52,16],[45,13],[43,13],[39,21],[35,28],[34,31],[35,33],[36,36],[32,36],[28,37],[26,40],[23,40],[23,37],[21,38],[20,40],[19,42],[16,43],[13,45],[12,44],[14,42],[16,40],[18,40],[16,38],[15,40],[12,42],[10,44],[8,44],[4,43],[3,42],[0,39],[-1,37],[-5,36]],
    // Escandinavia (golfo de Botnia)
    [[18,56],[16,56],[12,56],[11,59],[18,60],[20,63],[25,65],[22,66],[20,64],[17,62],[19,60]],
    // Gran Bretaña e Irlanda
    [[-5,50],[1,51],[2,53],[-1,55],[-2,57],[-5,58],[-6,56],[-5,54],[-3,53],[-5,52]],
    [[-10,52],[-6,52],[-6,55],[-8,55],[-10,54]],
    // África
    [[-17,21],[-17,15],[-15,11],[-13,8],[-8,4],[-2,5],[5,6],[9,4],[9,1],[12,-5],[13,-11],[12,-17],[15,-27],[18,-32],[20,-35],[26,-34],[30,-31],[33,-26],[35,-22],[40,-16],[41,-11],[40,-5],[42,-1],[46,2],[51,11],[44,11],[43,12],[38,18],[35,24],[33,28],[32,31],[25,32],[20,31],[12,33],[10,37],[3,37],[-2,35],[-6,36],[-10,30],[-13,27]],
    [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
    // Australia y Oceanía
    [[114,-22],[114,-34],[118,-35],[123,-34],[130,-31],[135,-35],[138,-35],[140,-38],[146,-39],[150,-37],[153,-30],[153,-25],[146,-19],[142,-11],[141,-16],[136,-12],[132,-11],[129,-15],[125,-14],[122,-18]],
    [[172,-35],[178,-38],[175,-41],[171,-44],[167,-46],[170,-46],[174,-41]],
    [[131,-1],[141,-3],[150,-10],[143,-9],[138,-8],[132,-4]],
    // Sudeste asiático y Japón
    [[109,1],[110,-3],[116,-4],[119,1],[117,6],[113,4]],
    [[95,5],[98,4],[106,-6],[104,-6],[101,-3],[95,2]],
    [[106,-6],[114,-7],[114,-8.5],[106,-7.5]],
    [[130,31],[135,34],[140,35],[142,40],[141,45],[140,42],[137,37],[133,35],[130,33]],
    [[120,18],[122,18],[126,8],[124,6],[120,12]],
    [[80,10],[82,7],[81,6],[80,8]]
  ];
  const inside = (x, y, poly) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c;
    }
    return c;
  };
  const el = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };

  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const defs = el('defs', {}, svg);
  const grad = el('linearGradient', { id: 'arcGrad', x1: '0', x2: '1' }, defs);
  el('stop', { offset: '0', 'stop-color': '#FF4D5E' }, grad);
  el('stop', { offset: '1', 'stop-color': '#39FF88' }, grad);
  const landG = el('g', { class: 'land' }, svg);
  const STEP = 8;
  let d = '';
  for (let y = STEP / 2; y < H; y += STEP) {
    for (let x = STEP / 2; x < W; x += STEP) {
      const lon = x / K - 170, lat = 80 - y / K;
      if (LAND.some(p => inside(lon, lat, p))) d += `M${x - 1.6} ${y}a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0`;
    }
  }
  el('path', { d }, landG);

  const HOME = proj(-3.7, 40.4);
  const ORIGINS = [[-74,40.7],[-46.6,-23.5],[3.4,6.5],[37.6,55.7],[116.4,39.9],[103.8,1.35],[72.8,19],[127,37.5],[-99.1,19.4],[28,-26],[151,-33.8],[26.1,44.4],[139.7,35.7],[-122.4,37.8],[-58.4,-34.6],[55.3,25.2]].map(o => proj(o[0], o[1]));
  const arcsG = el('g', {}, svg);
  const nodesG = el('g', {}, svg);
  const arcs = ORIGINS.map(([x, y]) => {
    const [hx, hy] = HOME;
    const mx = (x + hx) / 2, my = (y + hy) / 2;
    const dx = hx - x, dy = hy - y, len = Math.hypot(dx, dy);
    let nx = dy / len, ny = -dx / len;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const off = Math.min(160, len * .32);
    const path = el('path', { class: 'arc', d: `M${x} ${y}Q${mx + nx * off} ${my + ny * off} ${hx} ${hy}` }, arcsG);
    el('circle', { class: 'src', cx: x, cy: y, r: 3 }, nodesG);
    const ring = el('circle', { class: 'ring', cx: x, cy: y, r: 4, style: `animation-delay:${(Math.random() * 2.4).toFixed(2)}s` }, nodesG);
    return { path, ring };
  });
  const shield = el('circle', { class: 'shield', cx: HOME[0], cy: HOME[1], r: 14 }, nodesG);
  el('circle', { class: 'home-ring', cx: HOME[0], cy: HOME[1], r: 6 }, nodesG);
  el('circle', { class: 'home', cx: HOME[0], cy: HOME[1], r: 4.5 }, nodesG);
  el('text', { class: 'lbl', x: HOME[0] - 20, y: HOME[1] + 4, 'text-anchor': 'end' }, nodesG).textContent = 'MAD · SOC';

  /* feed */
  const feed = $('#feed'), countEl = $('#blockedCount');
  let blocked = 12408;
  const TYPES = [['Fuerza bruta contra RDP', 'h'], ['Phishing dirigido a dirección (BEC)', 'h'], ['Credential stuffing en VPN', 'h'], ['Beacon de C2 detectado y aislado', 'h'], ['Inyección SQL en formulario web', 'm'], ['Adjunto con macro maliciosa', 'm'], ['Descarga desde dominio recién registrado', 'm'], ['Escaneo de puertos masivo', 'l'], ['Enumeración de usuarios de correo', 'l']];
  const TARGETS = ['logística · Zaragoza', 'clínica · Valencia', 'despacho legal · Madrid', 'retail · Sevilla', 'industria · Bilbao', 'fintech · Barcelona', 'hotel · Palma', 'ayuntamiento · Toledo'];
  const now = () => new Date().toLocaleTimeString('es-ES', { hour12: false });
  function addEvent(animate = true) {
    const [type, sev] = pick(TYPES);
    const li = document.createElement('li');
    li.className = 'sev-' + sev;
    li.innerHTML = `<time>${now()}</time><span class="st">BLOQUEADO</span><span class="ty">${type}</span><span class="ip">${rand(23, 223)}.${rand(1, 254)}.xx.xx → ${pick(TARGETS)}</span>`;
    if (!animate) li.style.animation = 'none';
    feed.prepend(li);
    while (feed.children.length > 9) feed.lastElementChild.remove();
    blocked++;
    countEl.textContent = blocked.toLocaleString('es-ES');
  }
  for (let i = 0; i < 7; i++) addEvent(false);

  if (reduce) {
    arcs.forEach(a => { a.path.style.opacity = .35; });
  } else {
    let mapVisible = false;
    new IntersectionObserver(([e]) => { mapVisible = e.isIntersecting; }, { threshold: .1 }).observe(svg);
    const fire = () => {
      const a = pick(arcs);
      const len = a.path.getTotalLength();
      a.path.classList.add('on');
      const pkt = el('circle', { class: 'packet', r: 2.6 }, nodesG);
      const t0 = performance.now(), dur = 1300 + Math.random() * 500;
      const step = t => {
        const p = Math.min(1, (t - t0) / dur);
        const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        const pt = a.path.getPointAtLength(e * len);
        pkt.setAttribute('cx', pt.x); pkt.setAttribute('cy', pt.y);
        if (p < 1) requestAnimationFrame(step);
        else {
          pkt.remove();
          shield.classList.remove('hit'); void shield.getBBox(); shield.classList.add('hit');
          setTimeout(() => a.path.classList.remove('on'), 300);
          addEvent();
        }
      };
      requestAnimationFrame(step);
    };
    setInterval(() => { if (mapVisible && !document.hidden) fire(); }, 1150);
  }

  /* ---------- tabs ---------- */
  const tabs = $$('[role="tab"]');
  const activate = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activate(t));
    t.addEventListener('keydown', e => {
      let n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') n = 0;
      if (e.key === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); activate(tabs[n], true); }
    });
  });

  /* ---------- counters ---------- */
  const fmt = (v, dec) => v.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const cio = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const s = en.target, to = parseFloat(s.dataset.count), dec = +(s.dataset.decimals || 0), pre = s.dataset.prefix || '';
      cio.unobserve(s);
      if (reduce) { s.textContent = pre + fmt(to, dec); return; }
      const t0 = performance.now(), dur = 1800;
      const step = t => {
        const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
        s.textContent = pre + fmt(to * e, dec);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: .5 });
  $$('[data-count]').forEach(s => cio.observe(s));

  /* ---------- form ---------- */
  const form = $('#auditForm'), err = $('#formErr');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = [];
    $$('input[required]', form).forEach(inp => {
      let ok = inp.type === 'checkbox' ? inp.checked : inp.value.trim().length > 1;
      if (ok && inp.type === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim());
      if (ok && inp.name === 'dominio') ok = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(inp.value.trim().replace(/^https?:\/\//, '').replace(/\/.*$/, ''));
      inp.classList.toggle('bad', !ok);
      inp.setAttribute('aria-invalid', String(!ok));
      if (!ok) bad.push(inp);
    });
    if (bad.length) {
      err.textContent = '[!] Revisa los campos marcados: ' + bad.map(b => b.type === 'checkbox' ? 'consentimiento' : (form.querySelector(`label[for="${b.id}"]`) || {}).textContent).join(', ') + '.';
      bad[0].focus();
      return;
    }
    err.textContent = '';
    $('#ticket').textContent = 'MRL-' + new Date().getFullYear() + '-' + String(rand(100, 9999)).padStart(4, '0');
    $('.form__body', form).hidden = true;
    const ok = $('#formOk');
    ok.hidden = false;
    ok.focus();
  });
  $$('input', form).forEach(i => i.addEventListener('input', () => { if (i.classList.contains('bad')) { i.classList.remove('bad'); i.removeAttribute('aria-invalid'); } }));
})();
