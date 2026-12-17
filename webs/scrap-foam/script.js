(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  var toastEl = $('.toast'), toastTimer;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3000);
  }

  /* ---------- Foam types ---------- */
  var TYPES = [
    { name: 'Ether', img: 'img/swatch-white.jpg', d: 'Polyether polyurethane foam, the most common flexible foam in furniture and bedding. Light, open-cell and easy to rebond.' },
    { name: 'Ester', img: 'img/swatch-black.jpg', d: 'Polyester polyurethane foam with a finer, firmer cell structure. Used in packaging, filters and automotive parts.' },
    { name: 'Ether /<br>Ester', img: 'img/swatch-mixed.jpg', d: 'Mixed loads of ether and ester trim that have not been separated. Arrives in assorted shapes and sizes.' },
    { name: 'Molded', d: 'Molded polyurethane parts such as car seats, headrests and armrests, usually with a dense outer skin.' },
    { name: 'Visco /<br>Memory', img: 'img/foam-memory.jpg', d: 'Visco-elastic memory foam that slowly recovers its shape. Usually trim from mattress and pillow production. Pre-Consumer.' },
    { name: 'Cloth<br>Laminate', d: 'Prime polyurethane foam that has been laminated to a thin layer of cloth fabric. Arrives in mixed shapes and sizes. Pre-Consumer.' },
    { name: 'Vinyl<br>Laminate', d: 'Foam laminated to a vinyl or leatherette layer, common in automotive and upholstery trim.' },
    { name: 'Mattress<br>Quilt', d: 'Thin quilting foam from mattress tops, often stitched to fiber or ticking fabric.' },
    { name: 'Regrind', img: 'img/swatch-mixed.jpg', d: 'Foam that has already been shredded or ground into small particles, ready for rebond.' },
    { name: 'Latex', img: 'img/swatch-white.jpg', d: 'Natural or synthetic latex foam from mattresses and toppers. Heavy, springy and highly valued.' },
    { name: 'Neoprene', img: 'img/swatch-black.jpg', d: 'Closed-cell synthetic rubber foam used in wetsuits, gaskets and protective sleeves.' },
    { name: 'LDPE<br>Foam', d: 'Low-density polyethylene packaging foam: sheets, planks and protective profiles.' },
    { name: 'Styrofoam', d: 'Expanded polystyrene (EPS) blocks and packaging. Must be clean and free of tape and labels.' },
    { name: 'Pre<br>Chopped', img: 'img/swatch-mixed.jpg', d: 'Mixed foam already chopped into bale-ready pieces before shipping.' },
    { name: 'Other', d: 'Something else? Choose Other and describe it in the comments to the buyer below.' }
  ];
  var grid = $('#type-grid');
  var recycle = '<span class="ring"><svg aria-hidden="true"><use href="#i-recycle"/></svg></span>';
  TYPES.forEach(function (t, i) {
    var li = document.createElement('li');
    li.innerHTML = '<button type="button" class="type" aria-pressed="' + (t.name === 'Latex') + '" data-i="' + i + '">' + recycle + '<span>' + t.name + '</span></button>';
    grid.appendChild(li);
  });
  var plain = function (n) { return n.replace('<br>', ' '); };
  var scrap = $('#scrap-form');
  var tip = $('#type-tip');
  var canHover = window.matchMedia('(hover: hover)').matches;
  function showTip(btn) {
    var t = TYPES[+btn.getAttribute('data-i')];
    var img = $('img', tip);
    if (t.img) { img.src = t.img; img.hidden = false; } else { img.hidden = true; img.removeAttribute('src'); }
    $('p', tip).textContent = t.d;
    tip.hidden = false;
    var sr = scrap.getBoundingClientRect(), br = btn.getBoundingClientRect();
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var cx = br.left + br.width / 2 - sr.left;
    var left = Math.max(0, Math.min(sr.width - w, cx - w / 2));
    var top = br.top - sr.top - h - 10;
    var below = br.top - h - 10 < 0;
    tip.classList.toggle('below', below);
    if (below) top = br.bottom - sr.top + 10;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
    tip.style.setProperty('--arrow', (cx - left) + 'px');
  }
  function hideTip() { tip.hidden = true; }
  $$('.type', grid).forEach(function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      $('.types-error').hidden = true;
    });
    if (canHover) {
      b.addEventListener('mouseenter', function () { showTip(b); });
      b.addEventListener('mouseleave', hideTip);
    }
    b.addEventListener('focus', function () { if (b.matches(':focus-visible')) showTip(b); });
    b.addEventListener('blur', hideTip);
  });

  /* ---------- Info panel (light bulbs) ---------- */
  var INFO = {
    material: { t: 'Material', h: '<p>Pre-consumer scrap comes straight from manufacturing: trim, offcuts and rejected parts that were never used.</p><p style="margin-top:10px">Post-consumer scrap comes from used products such as old mattresses, furniture or car seats and is usually priced lower.</p>' },
    color: { h: '<div class="swatches"><figure><img src="img/swatch-white.jpg" alt="">White</figure><figure><img src="img/swatch-mixed.jpg" alt="">Mixed Colors</figure><figure><img src="img/swatch-black.jpg" alt="">Black / Charcoal Gray</figure></div><p>Color has a direct effect on price. Clean white scrap gets the best offers from rebond manufacturers, mixed colors are the market standard and black or charcoal gray foam is usually sold at a discount. If your load mixes colors, choose the one that makes up most of it.</p>' },
    skin: { t: 'Skin content', h: '<p>Skin is the dense outer layer that forms on foam blocks and molded parts. Estimate which share of your load is skin.</p><p style="margin-top:10px">Less skin means a softer rebond and a higher price per pound.</p>' },
    contamination: { t: 'Contamination', h: '<p>Tell buyers if the foam is dirty, wet or mixed with other materials such as wood, metal, glue, film or fabric.</p><p style="margin-top:10px">Honest descriptions avoid rejected loads and price adjustments on delivery.</p>' },
    comments: { t: 'Comments to buyer', h: '<p>Add anything that helps buyers make an offer: types of foam used, percentages of each, bale size and weight, grind size and pickup location.</p>' }
  };
  var panel = $('#info-panel'), content = $('.info-content', panel), rowsBox = $('.rows'), details = $('.details');
  var mqStack = window.matchMedia('(max-width: 1100px)');
  var activeRow = $('.d-row[data-info-key="color"]');
  function placePanel() {
    if (mqStack.matches) {
      if (panel.parentNode !== rowsBox || panel.previousElementSibling !== activeRow) activeRow.after(panel);
      panel.style.transform = ''; panel.style.removeProperty('--arrow-y');
      return;
    }
    if (panel.parentNode !== details) details.appendChild(panel);
    var rowTop = activeRow.offsetTop + activeRow.offsetHeight / 2;
    var shift = Math.max(0, Math.min(rowTop - 90, rowsBox.offsetHeight - panel.offsetHeight));
    panel.style.transform = 'translateY(' + shift + 'px)';
    panel.style.setProperty('--arrow-y', (rowTop - shift) + 'px');
  }
  function setInfo(row) {
    activeRow = row;
    var info = INFO[row.getAttribute('data-info-key')];
    content.innerHTML = (info.t ? '<h3>' + info.t + '</h3>' : '') + info.h;
    $$('.bulb').forEach(function (b) { b.classList.toggle('is-active', b.closest('.d-row') === row); b.setAttribute('aria-expanded', String(b.closest('.d-row') === row)); });
    placePanel();
  }
  $$('.d-row').forEach(function (row) {
    var bulb = $('.bulb', row);
    bulb.addEventListener('click', function () { setInfo(row); });
    if (canHover) bulb.addEventListener('mouseenter', function () { setInfo(row); });
    row.addEventListener('focusin', function (e) { if (e.target !== bulb && !mqStack.matches) setInfo(row); });
  });
  setInfo(activeRow);
  window.addEventListener('resize', placePanel);
  if (mqStack.addEventListener) mqStack.addEventListener('change', placePanel);

  /* ---------- Skin slider ---------- */
  var skin = $('#skin'), scale = $$('.skin-scale span');
  function syncSkin() {
    var i = Math.round(skin.value / 25);
    scale.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    skin.setAttribute('aria-valuetext', skin.value + '%');
  }
  skin.addEventListener('input', syncSkin);
  scale.forEach(function (s, k) { s.style.cursor = 'pointer'; s.addEventListener('click', function () { skin.value = k * 25; syncSkin(); }); });
  syncSkin();

  /* ---------- Upload (local preview only) ---------- */
  var drop = $('#drop'), fileInput = $('#files'), previews = $('#previews'), files = [];
  function addFiles(list) {
    Array.prototype.forEach.call(list, function (f) {
      if (!/^image\//.test(f.type)) { toast('Only image files can be added.'); return; }
      if (files.length >= 12) return;
      files.push(f);
      var li = document.createElement('li');
      var url = URL.createObjectURL(f);
      li.innerHTML = '<img alt=""><span></span><button type="button" aria-label="Remove image">×</button>';
      $('img', li).src = url; $('span', li).textContent = f.name;
      $('button', li).addEventListener('click', function () { files.splice(files.indexOf(f), 1); URL.revokeObjectURL(url); li.remove(); });
      previews.appendChild(li);
    });
  }
  fileInput.addEventListener('change', function () { addFiles(fileInput.files); fileInput.value = ''; });
  ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('is-over'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); if (ev === 'dragleave' && drop.contains(e.relatedTarget)) return; drop.classList.remove('is-over'); }); });
  drop.addEventListener('drop', function (e) { if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files); });
  $('.btn-browse').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); } });

  /* ---------- Scrap form submit (demo) ---------- */
  scrap.addEventListener('submit', function (e) {
    e.preventDefault();
    var chosen = $$('.type[aria-pressed="true"]', grid).map(function (b) { return plain(TYPES[+b.getAttribute('data-i')].name); });
    if (!chosen.length) { $('.types-error').hidden = false; grid.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    var val = function (n) { var r = $('input[name="' + n + '"]:checked', scrap); return r ? r.value : '—'; };
    var cont = val('contamination'), desc = $('#cont-desc').value.trim();
    var parts = [chosen.join(', '), val('material'), val('color'), skin.value + '% skin', 'contamination: ' + cont + (desc ? ' (' + desc + ')' : '')];
    if (files.length) parts.push(files.length + (files.length === 1 ? ' photo' : ' photos'));
    $('.scrap-summary').textContent = parts.join(' · ') + '. Verified buyers would now be able to send you offers.';
    $('.scrap-success').hidden = false;
    $('.scrap-success').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  /* ---------- Sign up validation (demo) ---------- */
  var RULES = {
    company: function (v) { return v.length < 2 ? 'Please enter your company name' : ''; },
    first: nameRule, last: nameRule,
    address: function (v) { return v.length < 5 ? 'Please enter a full address' : ''; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email address'; }
  };
  function nameRule(v) {
    if (!v) return 'This field is required';
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/.test(v)) return 'The Name can only contain letters';
    if ((v.match(/[A-ZÀ-ÖØ-Þ]/g) || []).length > 1 && !/\s|-/.test(v)) return 'The Name cannot have multiple uppercase';
    return '';
  }
  var signup = $('#signup-form');
  function check(row) {
    var key = row.getAttribute('data-field'), input = $('input', row), msg = RULES[key](input.value.trim());
    row.classList.toggle('is-ok', !msg); row.classList.toggle('is-bad', !!msg);
    $('.f-tip', row).textContent = msg;
    input.setAttribute('aria-invalid', String(!!msg));
    if (msg) input.setAttribute('aria-describedby', 'tip-' + key); else input.removeAttribute('aria-describedby');
    return !msg;
  }
  $$('.f-row', signup).forEach(function (row) {
    var input = $('input', row), touched = false;
    input.addEventListener('blur', function () { if (input.value.trim()) { touched = true; check(row); } });
    input.addEventListener('input', function () { if (touched) check(row); });
  });
  $('#f-terms').addEventListener('change', function () { $('.f-terms-tip').hidden = true; });
  signup.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    $$('.f-row', signup).forEach(function (row) { if (!check(row)) ok = false; });
    var terms = $('#f-terms').checked;
    $('.f-terms-tip').hidden = terms;
    if (!ok || !terms) { var bad = $('.f-row.is-bad input', signup); (bad || $('#f-terms')).focus(); return; }
    $('.f-success-name').textContent = ', ' + $('#f-first').value.trim();
    $('.f-submit').hidden = true;
    $('.f-success').hidden = false;
    $('.f-success').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  /* ---------- Modals ---------- */
  var modal = $('#info-modal');
  var glossary = '<dl>' + TYPES.map(function (t) { return '<dt>' + plain(t.name) + '</dt><dd>' + t.d + '</dd>'; }).join('') + '</dl>';
  var PAGES = {
    about: ['About', '<p>ScrapFoam.com is the scrap foam marketplace by Residue National, LLC. Foam fabricators, recyclers and rebond manufacturers use it to buy and sell scrap foam online from anywhere around the world.</p><p>List your scrap, name your price with forward or reverse auctions, and we handle the rest: verification, freight and payment.</p>'],
    contact: ['Contact', '<p><strong>Customer Support</strong><br>516-622-2233<br>8:30 AM - 5:30 PM EST, Monday to Friday<br><a href="mailto:info@scrapfoam.com">info@scrapfoam.com</a></p><p>Our team can help you register, describe your scrap or arrange freight.</p>'],
    terms: ['Terms of Service', '<p>Listings must describe the foam type, condition and contamination accurately. Buyers may reject loads that do not match their listing.</p><p>Prices are agreed between buyer and seller. ScrapFoam.com charges a service fee only when a transaction is completed.</p><p>This page is a portfolio recreation of a design: no account is created and no data is sent.</p>'],
    glossary: ['Glossary', glossary],
    advertise: ['Advertise', '<p>Reach foam manufacturers, fabricators and recyclers across North America. Banner placements and sponsored listings are available.</p><p>Write to <a href="mailto:info@scrapfoam.com">info@scrapfoam.com</a> for our media kit.</p>']
  };
  function openInfo(key) {
    $('#info-title').textContent = PAGES[key][0];
    $('#info-body').innerHTML = PAGES[key][1];
    if (modal.showModal) modal.showModal(); else modal.setAttribute('open', '');
  }
  function closeInfo() { if (modal.close) modal.close(); else modal.removeAttribute('open'); }
  $$('[data-info]').forEach(function (b) { b.addEventListener('click', function () { openInfo(b.getAttribute('data-info')); }); });
  $('.modal-close', modal).addEventListener('click', closeInfo);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeInfo(); });
  $('[data-login]').addEventListener('click', function () { toast('Log in is not available in this portfolio demo. Try Register or Sell instead.'); });

  /* ---------- Router ---------- */
  var TITLES = { home: 'ScrapFoam.com | The Scrap Foam Marketplace', signup: 'Sign Up | ScrapFoam.com', sell: 'Tell us about your scrap foam | ScrapFoam.com' };
  var first = true;
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var view = TITLES[h] ? h : 'home';
    $$('.view').forEach(function (v) { v.hidden = v.getAttribute('data-view') !== view; });
    $$('[data-nav]').forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('data-nav') === (h === 'buy' ? 'buy' : view)); });
    document.title = TITLES[view];
    hideTip();
    if (view === 'sell') placePanel();
    if (h === 'buy') {
      var f = $('#how-it-works');
      setTimeout(function () { f.scrollIntoView({ behavior: first ? 'auto' : 'smooth', block: 'center' }); }, 30);
      toast('Live listings are not part of this demo. Here is how buying works.');
    } else if (!first) {
      window.scrollTo(0, 0);
    }
    first = false;
  }
  window.addEventListener('hashchange', route);
  $$('[data-nav]').forEach(function (a) { a.addEventListener('click', function () { if (location.hash === a.getAttribute('href')) route(); }); });
  route();
})();
