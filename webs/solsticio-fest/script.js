(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Nav: scrolled state + mobile menu */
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

  /* Smooth in-page anchors (JS so automated full-page captures are not slowed by CSS smooth scroll) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2) return;
    var el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (history.replaceState) history.replaceState(null, '', id);
  });

  /* Countdown */
  var target = new Date('2027-07-15T18:00:00+02:00').getTime();
  var cd = {};
  ['d', 'h', 'm', 's'].forEach(function (k) { cd[k] = document.querySelector('[data-cd="' + k + '"]'); });
  function pad(n, l) { n = String(n); while (n.length < l) n = '0' + n; return n; }
  function tick() {
    var diff = Math.max(0, target - Date.now());
    var s = Math.floor(diff / 1000);
    cd.d.textContent = pad(Math.floor(s / 86400), 3);
    cd.h.textContent = pad(Math.floor(s % 86400 / 3600), 2);
    cd.m.textContent = pad(Math.floor(s % 3600 / 60), 2);
    cd.s.textContent = pad(s % 60, 2);
  }
  tick();
  setInterval(tick, 1000);

  /* Tabs (line-up) */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });

  /* FAQ accordion */
  document.querySelectorAll('.qa button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.qa');
      var open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* Map routes */
  var map = document.getElementById('mapSvg');
  var trs = document.querySelectorAll('.tr');
  function setRoute(r, el) {
    trs.forEach(function (b) { b.classList.toggle('is-active', b === el); });
    if (r) map.setAttribute('data-active', r); else map.removeAttribute('data-active');
  }
  trs.forEach(function (b) {
    var r = b.getAttribute('data-route');
    b.addEventListener('mouseenter', function () { setRoute(r, b); });
    b.addEventListener('focus', function () { setRoute(r, b); });
    b.addEventListener('click', function () { setRoute(r, b); });
  });
  document.querySelector('.transport').addEventListener('mouseleave', function () {
    if (!document.activeElement || !document.activeElement.classList.contains('tr')) setRoute(null, null);
  });

  /* Toast */
  var toast = document.getElementById('toast');
  var toastT;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toast.classList.remove('is-on'); }, 3600);
  }
  document.querySelectorAll('[data-ticket]').forEach(function (b) {
    b.addEventListener('click', function () {
      showToast('Abono ' + b.getAttribute('data-ticket') + ' reservado (demo). En la web real irías a la pasarela de pago.');
    });
  });

  /* Newsletter */
  var form = document.getElementById('newsForm');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var msg = form.querySelector('.form__msg');
    var email = form.querySelector('input[type="email"]');
    var ok = form.querySelector('input[type="checkbox"]');
    msg.className = 'form__msg';
    if (!email.value || !email.checkValidity()) { msg.textContent = 'Revisa tu correo: parece que falta algo.'; msg.classList.add('err'); email.focus(); return; }
    if (!ok.checked) { msg.textContent = 'Necesitamos que aceptes la política de privacidad.'; msg.classList.add('err'); ok.focus(); return; }
    msg.textContent = '¡Dentro! Te escribiremos antes que a nadie. Nos vemos en la pista.';
    msg.classList.add('ok');
    form.reset();
  });

  /* Counters + reveal */
  function formatEs(n) { return n.toLocaleString('es-ES'); }
  function count(el) {
    var end = +el.getAttribute('data-count');
    var suf = el.getAttribute('data-suffix') || '';
    var fmt = el.getAttribute('data-format') === 'es';
    if (reduce) { el.textContent = (fmt ? formatEs(end) : end) + suf; return; }
    var t0 = null, dur = 1600;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = (fmt ? formatEs(v) : v) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var revealEls = document.querySelectorAll('.reveal, .phase');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = Math.min(sibs, 5) * 80 + 'ms';
        el.classList.add('is-in');
        var c = el.querySelector('[data-count]');
        if (c) count(c);
        io.unobserve(el);
        if (el.classList.contains('reveal')) {
          setTimeout(function () { el.classList.remove('reveal', 'is-in'); el.style.transitionDelay = ''; }, 1500);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); var c = el.querySelector('[data-count]'); if (c) count(c); });
  }
})();
