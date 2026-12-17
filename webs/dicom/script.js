(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DEMO = '324258963';

  /* ---------- Tooltips ---------- */
  var tip = $('#tooltip'), tipOwner = null;
  function showTip(el) {
    var text = el.getAttribute('data-tip');
    if (!text) return;
    tipOwner = el;
    var pos = el.getAttribute('data-tip-pos') || 'bottom';
    tip.textContent = text;
    tip.setAttribute('data-pos', pos);
    tip.classList.toggle('is-wide', text.indexOf('\n') > -1);
    tip.hidden = false;
    var r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    var sx = window.scrollX, sy = window.scrollY, vw = document.documentElement.clientWidth;
    var left, top;
    if (pos === 'right') {
      left = r.right + 10; top = r.top + r.height / 2 - h / 2;
      if (left + w > vw - 6) left = vw - 6 - w;
    } else {
      var cx = r.left + r.width / 2;
      left = Math.max(6, Math.min(vw - 6 - w, cx - w / 2));
      top = r.bottom + 10;
      tip.style.setProperty('--ax', (cx - left) + 'px');
    }
    tip.style.left = (left + sx) + 'px';
    tip.style.top = (top + sy) + 'px';
  }
  function hideTip() { tip.hidden = true; tipOwner = null; }
  document.addEventListener('mouseover', function (e) {
    var el = e.target.closest && e.target.closest('[data-tip]');
    if (el && el !== tipOwner) showTip(el);
    else if (!el && tipOwner) hideTip();
  });
  document.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('[data-tip]'); if (el) showTip(el); });
  document.addEventListener('focusout', hideTip);
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('.segments li, .stage, .stage-head');
    if (el) { if (tipOwner === el) hideTip(); else showTip(el); }
    else if (tipOwner && !(e.target.closest && e.target.closest('[data-tip]'))) hideTip();
  });
  window.addEventListener('scroll', function () { if (tipOwner && !tipOwner.matches(':hover')) hideTip(); }, { passive: true });
  window.addEventListener('resize', function () { if (tipOwner) showTip(tipOwner); });
  $$('.table-scroll').forEach(function (t) { t.addEventListener('scroll', hideTip, { passive: true }); });

  /* ---------- Collapsible sections ---------- */
  $$('.box').forEach(function (box) {
    var btn = $('.box-head button', box), body = $('.box-body', box), chev = $('.chev', box);
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      box.classList.toggle('is-collapsed', open);
      chev.setAttribute('data-tip', open ? 'Show' : 'Hide');
      if (tipOwner) showTip(tipOwner);
      if (open) {
        body.style.height = body.scrollHeight + 'px';
        void body.offsetHeight;
        body.style.height = '0px';
        setTimeout(function () { if (box.classList.contains('is-collapsed')) body.hidden = true; }, 260);
      } else {
        body.hidden = false;
        body.style.height = '0px';
        void body.offsetHeight;
        body.style.height = body.scrollHeight + 'px';
        setTimeout(function () { if (!box.classList.contains('is-collapsed')) body.style.height = ''; }, 260);
      }
    });
  });

  /* ---------- Bottom buttons switch panels ---------- */
  var tabs = $$('.actions .act');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      var wasOpen = t.getAttribute('aria-selected') === 'true';
      tabs.forEach(function (o) { o.setAttribute('aria-selected', 'false'); $('#' + o.getAttribute('aria-controls')).hidden = true; });
      if (!wasOpen) {
        t.setAttribute('aria-selected', 'true');
        var p = $('#' + t.getAttribute('aria-controls'));
        p.hidden = false;
        var r = p.getBoundingClientRect();
        if (r.bottom > window.innerHeight) p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  });

  /* ---------- Status updates form (demo) ---------- */
  $('#updates-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var email = $('#uf-email').value.trim();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    $('.uf-error').hidden = ok;
    if (!ok) { $('#uf-email').focus(); return; }
    var msg = $('.uf-ok');
    msg.textContent = 'Done! Updates for shipment ' + DEMO + ' would be sent to ' + email + '. (Portfolio demo: nothing was sent.)';
    msg.hidden = false;
  });

  /* ---------- Modals ---------- */
  function openModal(m) { if (m.showModal) m.showModal(); else m.setAttribute('open', ''); }
  function closeModal(m) { if (m.close) m.close(); else m.removeAttribute('open'); }
  $$('.modal').forEach(function (m) {
    $$('[data-close]', m).forEach(function (b) { b.addEventListener('click', function () { closeModal(m); }); });
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(m); });
  });
  $$('[data-action]').forEach(function (b) {
    b.addEventListener('click', function () {
      hideTip();
      var a = b.getAttribute('data-action');
      if (a === 'print') window.print();
      if (a === 'help') openModal($('#help-modal'));
      if (a === 'report') {
        $('.rp-ok').hidden = true; $('.rp-error').hidden = true; $('#rp-text').value = '';
        openModal($('#report-modal'));
      }
    });
  });
  $('#report-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = $('#rp-text').value.trim().length > 2;
    $('.rp-error').hidden = ok;
    if (!ok) { $('#rp-text').focus(); return; }
    $('.rp-ok').hidden = false;
    setTimeout(function () { closeModal($('#report-modal')); }, 1800);
  });
  var mail = $('#mail-link');
  mail.href = 'mailto:?subject=' + encodeURIComponent('Dicom shipment ' + DEMO + ' - Delivered') + '&body=' + encodeURIComponent('Track the shipment here: ' + location.href.split('#')[0] + '#' + DEMO);

  /* ---------- Tracking number ---------- */
  var form = $('#track-form'), input = $('#track-input');
  var shipment = $('#shipment'), notFound = $('#not-found'), loading = $('#loading');
  var timer;
  function animateSegments() {
    var seg = $('.segments'), lis = $$('li', seg);
    seg.classList.add('is-animating');
    lis.forEach(function (li, i) { li.classList.remove('fill'); setTimeout(function () { li.classList.add('fill'); }, 60 * i); });
    setTimeout(function () { seg.classList.remove('is-animating'); lis.forEach(function (li) { li.classList.remove('fill'); }); }, 60 * lis.length + 250);
  }
  function track(raw, instant) {
    var num = String(raw || '').replace(/[^0-9A-Za-z]/g, '');
    if (!num) { input.focus(); input.placeholder = 'Enter a tracking number'; return; }
    clearTimeout(timer);
    hideTip();
    shipment.hidden = true; notFound.hidden = true; loading.hidden = false;
    try { history.replaceState(null, '', '#' + num); } catch (e) { /* file:// may refuse */ }
    timer = setTimeout(function () {
      loading.hidden = true;
      if (num === DEMO) {
        shipment.hidden = false;
        shipment.classList.remove('is-in'); void shipment.offsetWidth; shipment.classList.add('is-in');
        document.title = 'Shipment NO. ' + DEMO + ' — Delivered | Dicom Tracking';
        animateSegments();
      } else {
        $('#nf-number').textContent = 'NO. ' + num;
        notFound.hidden = false;
        document.title = 'Shipment not found | Dicom Tracking';
      }
    }, instant ? 0 : 750);
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); track(input.value); });
  $('#load-demo').addEventListener('click', function () { input.value = DEMO; track(DEMO); });
  var initial = location.hash.replace('#', '');
  if (/^[0-9A-Za-z]{4,}$/.test(initial) && initial !== DEMO) { input.value = initial; track(initial, true); }
})();
