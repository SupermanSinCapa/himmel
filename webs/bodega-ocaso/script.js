(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;

  /* ---------- Age gate ---------- */
  var KEY = 'ocaso-edad';
  var gate = document.getElementById('gate');
  var yes = document.getElementById('gateYes');
  var no = document.getElementById('gateNo');
  var gateMsg = document.getElementById('gateMsg');
  function stored() { try { return localStorage.getItem(KEY) === 'ok'; } catch (e) { return false; } }
  function remember() { try { localStorage.setItem(KEY, 'ok'); } catch (e) { /* storage unavailable */ } }
  var skip = /[?&]edad=ok\b/.test(location.search);
  var lastFocus = null;
  function openGate() {
    lastFocus = document.activeElement;
    gate.hidden = false;
    body.classList.add('is-locked');
    setTimeout(function () { yes.focus(); }, 50);
  }
  function closeGate() {
    gate.hidden = true;
    body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (!skip && !stored()) openGate();
  yes.addEventListener('click', function () { remember(); closeGate(); });
  no.addEventListener('click', function () {
    gateMsg.textContent = 'Te esperamos cuando cumplas 18. Mientras tanto, el mosto de nuestra uva también está muy rico.';
  });
  gate.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var f = [yes, no];
    var i = f.indexOf(document.activeElement);
    e.preventDefault();
    f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  });

  /* ---------- Nav ---------- */
  var nav = document.querySelector('.nav');
  var burger = document.querySelector('.burger');
  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 60); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    body.classList.toggle('is-locked', open);
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  document.querySelectorAll('.mmenu a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); } });

  /* Smooth anchors */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var tt;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(tt);
    tt = setTimeout(function () { toast.classList.remove('is-on'); }, 3600);
  }

  /* ---------- Wine filter ---------- */
  var filters = document.querySelectorAll('.filter');
  var wines = document.querySelectorAll('.wine');
  var status = document.getElementById('filterStatus');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      filters.forEach(function (b) { var on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
      var n = 0;
      wines.forEach(function (w) {
        var show = f === 'todos' || w.getAttribute('data-type') === f;
        w.classList.remove('is-entering');
        w.classList.toggle('is-hidden', !show);
        if (show) { n++; void w.offsetWidth; if (!reduce) w.classList.add('is-entering'); }
      });
      status.textContent = n + (n === 1 ? ' vino' : ' vinos') + ' en la selección';
    });
  });
  document.querySelectorAll('.wine__add').forEach(function (b) {
    b.addEventListener('click', function () { showToast(b.getAttribute('data-wine') + ' añadido a tu selección (demo).'); });
  });

  /* ---------- Booking ---------- */
  var bForm = document.getElementById('bookingForm');
  var exp = document.getElementById('b-exp');
  var date = document.getElementById('b-date');
  var people = document.getElementById('b-people');
  var total = document.getElementById('b-total');
  var count = 2;
  var d = new Date(); d.setDate(d.getDate() + 1);
  date.min = d.toISOString().slice(0, 10);
  function updateTotal() {
    people.textContent = count;
    total.textContent = (Number(exp.value) * count).toLocaleString('es-ES') + ' €';
  }
  exp.addEventListener('change', updateTotal);
  bForm.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () {
      count = Math.min(12, Math.max(1, count + Number(b.getAttribute('data-step'))));
      updateTotal();
    });
  });
  updateTotal();
  bForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = bForm.querySelector('.form__msg');
    msg.className = 'form__msg';
    var bad = null;
    bForm.querySelectorAll('input[required], select[required]').forEach(function (el) {
      var ok = el.type === 'checkbox' ? el.checked : (el.value.trim() !== '' && el.checkValidity());
      el.classList.toggle('is-invalid', !ok);
      if (!ok && !bad) bad = el;
    });
    if (bad) { msg.textContent = 'Revisa los campos marcados, por favor.'; msg.classList.add('err'); bad.focus(); return; }
    var name = document.getElementById('b-name').value.trim().split(' ')[0];
    msg.textContent = 'Gracias, ' + name + '. Hemos recibido tu solicitud para ' + count + (count === 1 ? ' persona' : ' personas') + '. Te escribiremos en menos de 24 horas.';
    msg.classList.add('ok');
    bForm.reset(); count = 2; updateTotal();
  });

  /* ---------- Club ---------- */
  var cForm = document.getElementById('clubForm');
  cForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = cForm.querySelector('.form__msg');
    var email = document.getElementById('club-email');
    msg.className = 'form__msg';
    if (!email.value || !email.checkValidity()) { msg.textContent = 'Necesitamos un correo válido para enviarte la bienvenida.'; msg.classList.add('err'); email.focus(); return; }
    var plan = cForm.querySelector('input[name="plan"]:checked').value;
    msg.textContent = 'Bienvenida al Club Ocaso, plan ' + plan + '. Tu primera caja sale con la próxima selección trimestral.';
    msg.classList.add('ok');
    email.value = '';
  });

  /* ---------- Reveal + counters ---------- */
  function countUp(el) {
    if (el.hasAttribute('data-plain') || reduce) return;
    var end = Number(el.getAttribute('data-count'));
    var t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / 1800);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var idx = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = Math.min(idx, 4) * 120 + 'ms';
        el.classList.add('is-in');
        var c = el.querySelector('[data-count]');
        if (c) countUp(c);
        io.unobserve(el);
        setTimeout(function () { el.classList.remove('reveal', 'is-in'); el.style.transitionDelay = ''; }, 2200);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Timeline progress + quote parallax ---------- */
  var tl = document.getElementById('timeline');
  var items = tl.querySelectorAll('li');
  var quoteImg = document.querySelector('.quote__media img');
  var quote = document.querySelector('.quote');
  var ticking = false;
  function frame() {
    ticking = false;
    var vh = window.innerHeight;
    var r = tl.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
    tl.style.setProperty('--progress', (p * 100).toFixed(1) + '%');
    items.forEach(function (li) { li.classList.toggle('is-past', li.getBoundingClientRect().top < vh * 0.6); });
    if (!reduce) {
      var q = quote.getBoundingClientRect();
      if (q.bottom > 0 && q.top < vh) {
        var k = (q.top + q.height / 2 - vh / 2) / vh;
        quoteImg.style.transform = 'translate3d(0,' + (k * -60).toFixed(1) + 'px,0)';
      }
    }
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
  window.addEventListener('resize', frame);
  frame();
})();
