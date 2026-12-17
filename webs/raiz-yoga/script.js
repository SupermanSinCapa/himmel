(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav ---------- */
  var nav = document.querySelector('.nav');
  var burger = document.querySelector('.burger');
  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  document.querySelectorAll('.nav__links a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); burger.focus(); } });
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

  /* ---------- Breathing widget ---------- */
  var PATTERNS = {
    calma: [['Inhala', 4, 1], ['Sostén', 4, 1], ['Exhala', 6, 0.55]],
    caja: [['Inhala', 4, 1], ['Sostén', 4, 1], ['Exhala', 4, 0.55], ['Sostén', 4, 0.55]],
    sueno: [['Inhala', 4, 1], ['Sostén', 7, 1], ['Exhala', 8, 0.55]]
  };
  var CIRC = 1194;
  var circle = document.getElementById('circle');
  var phaseEl = document.getElementById('phase');
  var secsEl = document.getElementById('secs');
  var ring = document.getElementById('ringProg');
  var btn = document.getElementById('breathBtn');
  var cyclesEl = document.getElementById('cycles');
  var patBtns = Array.prototype.slice.call(document.querySelectorAll('[data-pattern]'));
  var pattern = 'calma';
  var running = false, step = 0, cycles = 0, phaseTimer = null, secTimer = null;

  function setRing(dur) {
    ring.style.transition = 'none';
    ring.style.strokeDashoffset = CIRC;
    void ring.getBoundingClientRect();
    if (dur) {
      ring.style.transition = 'stroke-dashoffset ' + dur + 's linear';
      ring.style.strokeDashoffset = 0;
    }
  }
  function runPhase() {
    var seq = PATTERNS[pattern];
    var ph = seq[step];
    var label = ph[0], dur = ph[1], scale = ph[2];
    circle.style.transitionDuration = dur + 's';
    circle.style.transform = 'scale(' + scale + ')';
    phaseEl.textContent = label;
    var left = dur;
    secsEl.textContent = left;
    clearInterval(secTimer);
    secTimer = setInterval(function () { left--; if (left > 0) secsEl.textContent = left; }, 1000);
    setRing(dur);
    phaseTimer = setTimeout(function () {
      step = (step + 1) % seq.length;
      if (step === 0) { cycles++; cyclesEl.textContent = cycles; }
      if (running) runPhase();
    }, dur * 1000);
  }
  function start() {
    running = true; step = 0;
    btn.textContent = 'Parar';
    btn.setAttribute('aria-pressed', 'true');
    patBtns.forEach(function (b) { b.disabled = true; });
    runPhase();
  }
  function stop() {
    running = false;
    clearTimeout(phaseTimer); clearInterval(secTimer);
    btn.textContent = 'Empezar';
    btn.setAttribute('aria-pressed', 'false');
    patBtns.forEach(function (b) { b.disabled = false; });
    circle.style.transitionDuration = '1.6s';
    circle.style.transform = 'scale(.55)';
    phaseEl.textContent = cycles ? 'Bien hecho' : 'Respira';
    secsEl.textContent = '';
    setRing(0);
  }
  btn.addEventListener('click', function () { running ? stop() : start(); });
  function selectPattern(b, focus) {
    pattern = b.getAttribute('data-pattern');
    patBtns.forEach(function (x) { var on = x === b; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
    if (focus) b.focus();
  }
  patBtns.forEach(function (b, i) {
    b.addEventListener('click', function () { selectPattern(b); });
    b.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = patBtns[(i + 1) % patBtns.length];
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = patBtns[(i - 1 + patBtns.length) % patBtns.length];
      if (n && !n.disabled) { e.preventDefault(); selectPattern(n, true); }
    });
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && running) stop(); });

  /* ---------- Schedule ---------- */
  var TYPES = {
    hatha: { name: 'Hatha', mins: 75 },
    vinyasa: { name: 'Vinyasa', mins: 60 },
    yin: { name: 'Yin', mins: 75 },
    meditacion: { name: 'Meditación', mins: 45 }
  };
  var WHO = { hatha: 'Alba', vinyasa: 'Inés', yin: 'Clara', meditacion: 'Maite' };
  var WEEK = [
    ['Lunes', [['07:30', 'hatha'], ['10:00', 'yin'], ['13:30', 'meditacion'], ['18:00', 'vinyasa'], ['19:30', 'hatha'], ['21:00', 'yin']]],
    ['Martes', [['07:30', 'vinyasa'], ['10:00', 'hatha'], ['18:30', 'meditacion'], ['19:45', 'vinyasa'], ['21:00', 'yin']]],
    ['Miércoles', [['07:30', 'hatha'], ['10:00', 'vinyasa'], ['13:30', 'meditacion'], ['18:00', 'yin'], ['19:30', 'vinyasa'], ['21:00', 'meditacion']]],
    ['Jueves', [['07:30', 'vinyasa'], ['10:00', 'yin'], ['18:30', 'hatha'], ['19:45', 'vinyasa'], ['21:00', 'yin']]],
    ['Viernes', [['07:30', 'hatha'], ['10:00', 'meditacion'], ['18:00', 'vinyasa'], ['19:30', 'yin']]],
    ['Sábado', [['10:00', 'vinyasa'], ['11:30', 'hatha'], ['18:00', 'meditacion']]],
    ['Domingo', [['10:30', 'yin'], ['12:00', 'meditacion']]]
  ];
  var week = document.getElementById('week');
  var html = '';
  WEEK.forEach(function (d) {
    html += '<div class="day"><h3>' + d[0] + '</h3><ul>';
    d[1].forEach(function (c) {
      var t = TYPES[c[1]];
      html += '<li class="slot" data-type="' + c[1] + '"><time>' + c[0] + '</time><b>' + t.name + '</b><small>' + t.mins + ' min · ' + WHO[c[1]] + '</small></li>';
    });
    html += '</ul></div>';
  });
  week.innerHTML = html;
  var chips = document.querySelectorAll('.chip');
  var status = document.getElementById('schedStatus');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var type = chip.getAttribute('data-type');
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
      var n = 0;
      week.querySelectorAll('.day').forEach(function (day) {
        var any = false;
        day.querySelectorAll('.slot').forEach(function (s) {
          var on = type === 'todas' || s.getAttribute('data-type') === type;
          s.classList.toggle('is-off', !on);
          if (on) { n++; any = true; }
        });
        day.classList.toggle('is-empty', !any);
      });
      status.textContent = type === 'todas' ? n + ' clases esta semana' : n + ' clases de ' + TYPES[type].name + ' esta semana';
    });
  });

  /* ---------- Retreats ---------- */
  var rMsg = document.querySelector('.retreat__msg');
  document.querySelectorAll('[data-retreat]').forEach(function (b) {
    b.addEventListener('click', function () {
      rMsg.textContent = 'Te enviaremos el programa de «' + b.getAttribute('data-retreat') + '» y te guardamos plaza 48 horas (demo).';
    });
  });

  /* ---------- Newsletter ---------- */
  var form = document.getElementById('letterForm');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = form.querySelector('.form__msg');
    var email = document.getElementById('l-email');
    var okBox = document.getElementById('l-ok');
    var name = document.getElementById('l-name').value.trim();
    msg.className = 'form__msg';
    email.classList.remove('is-invalid');
    if (!email.value || !email.checkValidity()) { email.classList.add('is-invalid'); msg.textContent = 'Escribe un correo válido para poder enviarte la carta.'; msg.classList.add('err'); email.focus(); return; }
    if (!okBox.checked) { msg.textContent = 'Necesitamos que aceptes la política de privacidad.'; msg.classList.add('err'); okBox.focus(); return; }
    msg.textContent = 'Gracias' + (name ? ', ' + name : '') + '. Tu primera carta (y tu clase gratis) ya van de camino.';
    msg.classList.add('ok');
    form.reset();
  });

  /* ---------- Reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var i = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = Math.min(i, 4) * 140 + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
        setTimeout(function () { el.classList.remove('reveal', 'is-in'); el.style.transitionDelay = ''; }, 2000);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }
})();
