(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Nav ---------- */
  var nav = document.querySelector('.nav');
  var burger = document.querySelector('.burger');
  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 30); }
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

  /* ---------- Pet age calculator ---------- */
  var form = document.getElementById('calcForm');
  var age = document.getElementById('age');
  var ageOut = document.getElementById('ageOut');
  var sizeField = document.getElementById('sizeField');
  var humanAge = document.getElementById('humanAge');
  var stageEl = document.getElementById('stage');
  var tipEl = document.getElementById('tip');
  var pet = document.getElementById('resultPet');
  var petWrap = pet.parentNode;
  var dot = document.getElementById('lifeDot');
  var rates = { small: 4, medium: 5, large: 6, giant: 7 };
  var seniorAt = { small: 10, medium: 8, large: 7, giant: 6 };
  var lastSpecies = 'dog';
  var shown = 32;

  function human(species, size, a) {
    if (a <= 1) return 15 * a;
    if (a <= 2) return 15 + 9 * (a - 1);
    return 24 + (a - 2) * (species === 'cat' ? 4 : rates[size]);
  }
  function ageLabel(a) {
    if (a < 1) return Math.round(a * 12) + ' meses';
    var y = Math.floor(a), m = Math.round((a - y) * 12);
    return y + (y === 1 ? ' año' : ' años') + (m ? ' y ' + m + ' meses' : '');
  }
  function stage(species, size, a, name) {
    if (species === 'cat') {
      if (a < 1) return ['Gatito curioso', 'Vacunas, desparasitación y mucho juego. Es el momento de acostumbrarle al transportín.'];
      if (a < 3) return ['Joven con energía', 'Buen momento para valorar la esterilización y revisar su dieta.'];
      if (a < 11) return ['Adulto en plena forma', 'Revisión anual y ojo con el peso: los gatos caseros engordan sin que se note.'];
      if (a < 15) return ['Senior con carácter', 'Chequeo cada seis meses con analítica: riñón y tiroides son lo primero que vigilamos.'];
      return ['Súper senior', 'Mimos, rampas, comida húmeda y revisiones frecuentes. Se lo ha ganado.'];
    }
    var s = seniorAt[size];
    if (a < 1) return ['Cachorro travieso', 'Calendario de vacunas, socialización y premios. Mucha paciencia (y muchos juguetes).'];
    if (a < 3) return ['Joven con energía', 'Ejercicio diario y educación en positivo. Revisión anual y limpieza dental.'];
    if (a < s) return ['Adulto en plena forma', 'Revisión anual, vacunas al día y mucho ejercicio. Es su mejor momento.'];
    if (a < s + 4) return ['Senior sabio', 'Chequeo semestral, cuidado de las articulaciones y paseos más tranquilos.'];
    return ['Abuelito adorable', 'Revisiones frecuentes, control del dolor y camas mullidas. Cada día cuenta.'];
  }
  function animateNum(to) {
    if (reduce) { humanAge.textContent = to; shown = to; return; }
    var from = shown, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / 450);
      humanAge.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    shown = to;
  }
  function update() {
    var species = form.querySelector('input[name="species"]:checked').value;
    var size = form.querySelector('input[name="size"]:checked').value;
    var a = Number(age.value);
    sizeField.disabled = species === 'cat';
    ageOut.textContent = ageLabel(a);
    age.setAttribute('aria-valuetext', ageLabel(a));
    age.style.setProperty('--fill', ((a - 0.5) / 19.5 * 100) + '%');
    var h = Math.round(human(species, size, a));
    animateNum(h);
    var st = stage(species, size, a);
    stageEl.textContent = st[0];
    tipEl.textContent = st[1];
    dot.style.setProperty('--pos', Math.min(100, h / 110 * 100) + '%');
    if (species !== lastSpecies) {
      pet.innerHTML = '<use href="#' + species + '"/>';
      lastSpecies = species;
    }
    petWrap.classList.remove('bump'); void petWrap.offsetWidth; petWrap.classList.add('bump');
  }
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  update();

  /* ---------- Billing toggle ---------- */
  var billBtns = document.querySelectorAll('[data-billing]');
  billBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var mode = b.getAttribute('data-billing');
      billBtns.forEach(function (x) { var on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); });
      document.querySelectorAll('.plan__price strong').forEach(function (s) {
        s.textContent = s.getAttribute('data-' + mode);
        s.classList.remove('flip'); void s.offsetWidth; s.classList.add('flip');
      });
      document.querySelectorAll('.plan__bill').forEach(function (p) { p.textContent = p.getAttribute('data-' + mode); });
    });
  });

  /* ---------- Testimonials slider ---------- */
  var slider = document.getElementById('slider');
  var track = slider.querySelector('.slider__track');
  var slides = slider.querySelectorAll('.slide');
  var dotsWrap = slider.querySelector('.slider__dots');
  var idx = 0, timer = null;
  slides.forEach(function (s, i) {
    var d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', 'Ver opinión ' + (i + 1));
    d.addEventListener('click', function () { go(i); restart(); });
    dotsWrap.appendChild(d);
  });
  var dots = dotsWrap.querySelectorAll('button');
  function go(i) {
    idx = (i + slides.length) % slides.length;
    track.style.transform = 'translateX(' + (-idx * 100) + '%)';
    slides.forEach(function (s, k) { s.setAttribute('aria-hidden', String(k !== idx)); });
    dots.forEach(function (d, k) { d.setAttribute('aria-current', String(k === idx)); });
  }
  function restart() { clearInterval(timer); if (!reduce) timer = setInterval(function () { go(idx + 1); }, 6500); }
  slider.querySelectorAll('.slider__btn').forEach(function (b) {
    b.addEventListener('click', function () { go(idx + Number(b.getAttribute('data-dir'))); restart(); });
  });
  slider.addEventListener('mouseenter', function () { clearInterval(timer); });
  slider.addEventListener('mouseleave', restart);
  slider.addEventListener('focusin', function () { clearInterval(timer); });
  var sx = null;
  slider.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) { go(idx + (dx < 0 ? 1 : -1)); restart(); }
    sx = null;
  });
  go(0); restart();

  /* ---------- Appointment form ---------- */
  var cita = document.getElementById('citaForm');
  var ok = document.getElementById('citaOk');
  var date = document.getElementById('c-date');
  var tmr = new Date(); tmr.setDate(tmr.getDate() + 1);
  date.min = tmr.toISOString().slice(0, 10);
  cita.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = cita.querySelector('.form__err');
    var first = null;
    cita.querySelectorAll('[required]').forEach(function (el) {
      var valid = el.type === 'checkbox' ? el.checked : (el.value.trim() !== '' && el.checkValidity());
      el.classList.toggle('is-invalid', !valid);
      el.setAttribute('aria-invalid', String(!valid));
      if (!valid && !first) first = el;
    });
    if (first) { err.textContent = 'Revisa los campos marcados en rojo, porfa.'; first.focus(); return; }
    err.textContent = '';
    var petName = document.getElementById('c-pet').value.trim();
    var slot = cita.querySelector('input[name="slot"]:checked').value;
    document.getElementById('okText').textContent = 'Tenemos tu solicitud para ' + petName + ' por la ' + slot + '. Te escribimos en menos de dos horas para confirmarte la hora exacta.';
    cita.hidden = true;
    ok.hidden = false;
    ok.focus();
  });
  cita.addEventListener('input', function (e) { if (e.target.classList.contains('is-invalid')) { e.target.classList.remove('is-invalid'); e.target.removeAttribute('aria-invalid'); } });
  document.getElementById('okAgain').addEventListener('click', function () {
    cita.reset(); ok.hidden = true; cita.hidden = false; document.getElementById('c-name').focus();
  });

  /* ---------- Reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var i = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
        el.style.transitionDelay = Math.min(i, 5) * 90 + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
        setTimeout(function () { el.classList.remove('reveal', 'is-in'); el.style.transitionDelay = ''; }, 1500);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }
})();
