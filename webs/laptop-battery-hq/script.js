(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var PRICE = 28.99;
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('lbhq-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('lbhq-' + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };

  /* Toast */
  var toastEl = $('.toast'), toastTimer;
  function toast(html) {
    toastEl.innerHTML = html;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2800);
  }

  /* Brands sidebar */
  var brands = {
    'Acer': ['Aspire', 'Aspire One', 'TravelMate', 'Extensa'],
    'ASUS': ['ZenBook', 'VivoBook', 'X Series', 'ROG'],
    'Apple': ['MacBook', 'MacBook Pro', 'MacBook Air'],
    'Dell': ['Inspiron', 'Latitude', 'Vostro', 'XPS'],
    'HP Compaq': ['Pavilion', 'EliteBook', 'ProBook', 'Presario'],
    'IBM Lenovo': ['ThinkPad', 'IdeaPad', 'Yoga'],
    'VAIO': ['VPC Series', 'SVF Series', 'Fit'],
    'Samsung': ['NP Series', 'Chromebook', 'Notebook 9'],
    'Toshiba': ['Satellite', 'Tecra', 'Portégé']
  };
  var list = $('#brand-list');
  Object.keys(brands).forEach(function (name, i) {
    var li = document.createElement('li');
    var id = 'series-' + i;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'brand'; btn.textContent = name;
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id);
    var ul = document.createElement('ul');
    ul.className = 'series'; ul.id = id; ul.hidden = true;
    brands[name].forEach(function (s) {
      var sl = document.createElement('li');
      var sb = document.createElement('button');
      sb.type = 'button'; sb.textContent = name.split(' ')[0] + ' ' + s;
      if (name === 'Acer' && s === 'Aspire') sb.className = 'is-current';
      sb.addEventListener('click', function () {
        if (sb.classList.contains('is-current')) {
          $('.product').scrollIntoView({ behavior: 'smooth', block: 'start' });
          toast('You are viewing <b>Acer Aspire</b> batteries.');
        } else {
          toast('Demo store: only the <b>Acer Aspire AS5740-5255</b> battery page is part of this recreation.');
        }
      });
      sl.appendChild(sb); ul.appendChild(sl);
    });
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      $$('.brand', list).forEach(function (b) { b.setAttribute('aria-expanded', 'false'); $('#' + b.getAttribute('aria-controls')).hidden = true; });
      if (!open) { btn.setAttribute('aria-expanded', 'true'); ul.hidden = false; }
    });
    li.appendChild(btn); li.appendChild(ul); list.appendChild(li);
  });
  var brandsBox = $('.brands');
  var mqMobile = window.matchMedia('(max-width: 800px)');
  function syncBrands() { brandsBox.classList.toggle('is-collapsed', mqMobile.matches); $('.brands-toggle').setAttribute('aria-expanded', String(!mqMobile.matches)); }
  syncBrands();
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', syncBrands);
  $('.brands-toggle').addEventListener('click', function () {
    if (!mqMobile.matches) return;
    var collapsed = brandsBox.classList.toggle('is-collapsed');
    this.setAttribute('aria-expanded', String(!collapsed));
  });

  /* Gallery */
  var thumbs = $$('.thumb');
  var mainImg = $('#main-img');
  var zoom = $('.zoom');
  var current = 0;
  function show(i) {
    i = (i + thumbs.length) % thumbs.length;
    if (i === current) return;
    current = i;
    thumbs.forEach(function (t, k) { t.classList.toggle('is-active', k === i); t.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    zoom.classList.add('is-fading');
    setTimeout(function () {
      mainImg.src = thumbs[i].getAttribute('data-src');
      mainImg.alt = thumbs[i].getAttribute('data-alt');
      zoom.classList.remove('is-fading', 'is-zoomed');
    }, 160);
  }
  thumbs.forEach(function (t, k) { t.addEventListener('click', function () { show(k); }); t.addEventListener('mouseenter', function () { if (window.matchMedia('(hover: hover)').matches) show(k); }); });
  $('.thumb-arrow.prev').addEventListener('click', function () { show(current - 1); });
  $('.thumb-arrow.next').addEventListener('click', function () { show(current + 1); });

  /* Hover / tap zoom */
  var canHover = window.matchMedia('(hover: hover)').matches;
  var hint = $('.zoom-hint');
  if (!canHover) hint.firstChild.textContent = 'Tap image to zoom ';
  function moveOrigin(e) {
    var r = zoom.getBoundingClientRect();
    var x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100;
    mainImg.style.transformOrigin = Math.max(0, Math.min(100, x)) + '% ' + Math.max(0, Math.min(100, y)) + '%';
  }
  if (canHover) {
    zoom.addEventListener('mouseenter', function (e) { moveOrigin(e); zoom.classList.add('is-zoomed'); });
    zoom.addEventListener('mousemove', moveOrigin);
    zoom.addEventListener('mouseleave', function () { zoom.classList.remove('is-zoomed'); });
  }
  zoom.addEventListener('click', function (e) { if (!canHover) { moveOrigin(e); zoom.classList.toggle('is-zoomed'); } });
  zoom.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mainImg.style.transformOrigin = '50% 50%'; zoom.classList.toggle('is-zoomed'); }
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
  });

  /* Collapsible panels */
  function setPanel(panel, open) {
    var head = $('.panel-head', panel), body = $('.panel-body', panel);
    panel.classList.toggle('is-open', open);
    head.setAttribute('aria-expanded', String(open));
    body.hidden = !open;
  }
  $$('.panel').forEach(function (p) { $('.panel-head', p).addEventListener('click', function () { setPanel(p, !p.classList.contains('is-open')); }); });
  $$('[data-open-panel]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var p = document.getElementById(a.getAttribute('data-open-panel'));
      setPanel(p, true);
      p.scrollIntoView({ behavior: 'smooth', block: 'center' });
      p.animate && p.animate([{ boxShadow: '0 0 0 4px rgba(9,148,214,.35)' }, { boxShadow: '0 0 0 4px rgba(9,148,214,0)' }], { duration: 1400 });
    });
  });

  /* Modals */
  function openModal(m) { if (typeof m.showModal === 'function') m.showModal(); else m.setAttribute('open', ''); }
  function closeModal(m) { if (typeof m.close === 'function') m.close(); else m.removeAttribute('open'); }
  $$('.modal').forEach(function (m) {
    $$('[data-close]', m).forEach(function (b) { b.addEventListener('click', function () { closeModal(m); }); });
    m.addEventListener('click', function (e) { if (e.target === m) closeModal(m); });
  });

  var infoTitles = { about: 'About Us', policies: 'Policies', terms: 'Terms and Conditions' };
  $$('[data-info]').forEach(function (b) {
    b.addEventListener('click', function () {
      var key = b.getAttribute('data-info');
      $('#info-title').textContent = infoTitles[key];
      $('#info-body').innerHTML = $('#tpl-' + key).innerHTML;
      openModal($('#info-modal'));
    });
  });

  /* Compatibility list */
  var models = ['Aspire 4310', 'Aspire 4520', 'Aspire 4710', 'Aspire 4720Z', 'Aspire 4730', 'Aspire 4920', 'Aspire 4930', 'Aspire 5235', 'Aspire 5332', 'Aspire 5334', 'Aspire 5338', 'Aspire 5516', 'Aspire 5517', 'Aspire 5532', 'Aspire 5535', 'Aspire 5536', 'Aspire 5541', 'Aspire 5542', 'Aspire 5732Z', 'Aspire 5734Z', 'Aspire 5735', 'Aspire 5737Z', 'Aspire 5738', 'Aspire 5740', 'Aspire AS5740-5255', 'Aspire AS5740-5780', 'Aspire 5740G', 'Aspire 5740D', 'eMachines E525', 'eMachines E627', 'eMachines E725', 'Gateway NV52', 'Gateway NV53', 'Gateway NV54', 'Gateway NV58', 'Gateway NV78'];
  var parts = ['AS07A31', 'AS07A32', 'AS07A41', 'AS07A42', 'AS07A51', 'AS07A52', 'AS07A71', 'AS07A72', 'AS07A75', 'AS09A31', 'AS09A41', 'AS09A56', 'AS09A61', 'AS09A70', 'AS09A71', 'AS09A73', 'AS09A75', 'AS09A90', 'BT.00603.036', 'BT.00604.015', 'MS2219', 'MS2220'];
  var cq = $('#compat-q');
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function renderCompat() {
    var q = cq.value.trim().toLowerCase();
    var n = 0;
    function fill(ul, arr) {
      var html = '';
      arr.forEach(function (item) {
        var idx = item.toLowerCase().indexOf(q);
        if (q && idx < 0) return;
        n++;
        html += '<li>' + (q ? esc(item.slice(0, idx)) + '<mark>' + esc(item.slice(idx, idx + q.length)) + '</mark>' + esc(item.slice(idx + q.length)) : esc(item)) + '</li>';
      });
      ul.innerHTML = html || '<li>—</li>';
    }
    fill($('#compat-models'), models);
    fill($('#compat-parts'), parts);
    $('.compat-none').hidden = n > 0;
    return n;
  }
  cq.addEventListener('input', renderCompat);
  function openCompat(q) { cq.value = q || ''; renderCompat(); openModal($('#compat-modal')); }
  $$('[data-open-compat]').forEach(function (b) { b.addEventListener('click', function () { openCompat(''); }); });

  /* Search */
  $('.search').addEventListener('submit', function (e) {
    e.preventDefault();
    var q = $('#q').value.trim();
    if (!q) { $('#q').focus(); toast('Type a laptop model or battery part number.'); return; }
    var ql = q.toLowerCase();
    if (/^(acer|aspire|battery|batteries|laptop)/.test(ql)) { $('.product').scrollIntoView({ behavior: 'smooth' }); toast('Showing the <b>Acer Aspire AS5740-5255 Battery</b>.'); return; }
    cq.value = q;
    if (renderCompat() > 0) { openCompat(q); }
    else { toast('No results for “' + esc(q) + '” in this demo store.'); }
  });

  /* Cart */
  var qty = store.get('cart', 0);
  var countEl = $('.cart-count');
  function money(v) { return '$' + v.toFixed(2); }
  function renderCart(bump) {
    countEl.textContent = qty;
    countEl.classList.toggle('has-items', qty > 0);
    $('.mini-empty').hidden = qty > 0;
    $('.mini-item').hidden = qty === 0;
    $('.mini-total').hidden = qty === 0;
    $('.mini-qty').textContent = qty;
    $('.mini-line').textContent = money(qty * PRICE);
    $('.mini-sub').textContent = money(qty * PRICE);
    if (bump) { countEl.classList.add('bump'); setTimeout(function () { countEl.classList.remove('bump'); }, 200); }
    store.set('cart', qty);
  }
  renderCart(false);
  $('.price-badge').addEventListener('click', function () {
    qty = Math.min(qty + 1, 20);
    renderCart(true);
    toast('Added to cart: <b>Acer Aspire AS5740-5255 Battery</b> (' + qty + ' in cart)');
  });
  $$('.qty-btn').forEach(function (b) {
    b.addEventListener('click', function () { qty = Math.max(0, Math.min(20, qty + Number(b.getAttribute('data-qty')))); renderCart(true); });
  });
  var cartBtn = $('.cart-btn'), mini = $('#mini-cart');
  cartBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = mini.hidden;
    mini.hidden = !open;
    cartBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', function (e) {
    if (!mini.hidden && !mini.contains(e.target) && !cartBtn.contains(e.target)) { mini.hidden = true; cartBtn.setAttribute('aria-expanded', 'false'); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mini.hidden) { mini.hidden = true; cartBtn.setAttribute('aria-expanded', 'false'); cartBtn.focus(); } });

  /* Watch list */
  var watch = $('.act-watch');
  function renderWatch(on) {
    watch.setAttribute('aria-pressed', String(on));
    $('.act-label', watch).textContent = on ? 'On your Watch List' : 'Add to Watch List';
  }
  renderWatch(store.get('watch', false));
  watch.addEventListener('click', function () {
    var on = watch.getAttribute('aria-pressed') !== 'true';
    renderWatch(on); store.set('watch', on);
    toast(on ? 'Saved to your Watch List. We will let you know if the price drops.' : 'Removed from your Watch List.');
  });

  /* Share */
  $('.act-share').addEventListener('click', function () {
    var data = { title: 'Acer Aspire AS5740-5255 Battery', text: 'Replacement battery for Acer Aspire AS5740-5255 — $28.99', url: location.href };
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(location.href).then(function () { toast('Link copied to the clipboard.'); }, function () { toast('Copy this link: ' + esc(location.href)); });
    } else { toast('Copy this link: ' + esc(location.href)); }
  });
})();
