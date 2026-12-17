/* ============================================
   HIMMEL — Interacciones
   Nav / Reveal / Servicios / Porfolio / Lightbox / Contacto
   ============================================ */

window.himmelReady = true;

document.addEventListener('DOMContentLoaded', () => {

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ========== NAVIGATION ========== */
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link, .nav-logo');

  function handleScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  function closeMenu() {
    navToggle.classList.remove('active');
    navMenu.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menú');
    document.body.style.overflow = '';
  }

  navToggle.addEventListener('click', () => {
    const open = !navMenu.classList.contains('open');
    navToggle.classList.toggle('active', open);
    navMenu.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = open ? 'hidden' : '';
  });

  navLinks.forEach(link => link.addEventListener('click', closeMenu));

  // Highlight the section in view
  const sectionLinks = Array.from(document.querySelectorAll('.nav-menu .nav-link'));
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      sectionLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sectionLinks.forEach(l => {
    const target = document.querySelector(l.getAttribute('href'));
    if (target) sectionObserver.observe(target);
  });


  /* ========== HERO STAGGER ENTRANCE ========== */
  const heroElements = document.querySelectorAll('#hero .reveal');
  heroElements.forEach(el => {
    const delay = parseInt(el.dataset.delay) || 0;
    setTimeout(() => el.classList.add('visible'), reduceMotion ? 0 : delay + 300);
  });

  /* Rotating word in the hero */
  const rotator = document.getElementById('rotator');
  const words = ['webs que convierten', 'software SaaS a medida', 'sistemas TMS para logística', 'marcas memorables', 'campañas que se recuerdan'];
  let wordIdx = 0;
  if (rotator && !reduceMotion) {
    setInterval(() => {
      rotator.classList.add('out');
      setTimeout(() => {
        wordIdx = (wordIdx + 1) % words.length;
        rotator.textContent = words[wordIdx];
        rotator.classList.remove('out');
      }, 350);
    }, 2600);
  }


  /* ========== SCROLL REVEAL ========== */
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.delay) || 0;
        setTimeout(() => entry.target.classList.add('visible'), reduceMotion ? 0 : delay);
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal-up, .reveal').forEach(el => {
    if (!el.closest('#hero')) revealObserver.observe(el);
  });

  // Fallback: reveal anything already in (or above) the viewport, in case the
  // observer is late or throttled (anchor jumps, background tabs, old browsers).
  function revealInView() {
    const limit = window.innerHeight * 0.95;
    document.querySelectorAll('.reveal-up:not(.visible)').forEach(el => {
      if (el.getBoundingClientRect().top < limit) el.classList.add('visible');
    });
  }
  let lastCheck = 0;
  window.addEventListener('scroll', () => {
    const now = Date.now();
    if (now - lastCheck > 120) { lastCheck = now; revealInView(); }
  }, { passive: true });
  window.addEventListener('load', () => setTimeout(revealInView, 600));
  window.addEventListener('resize', revealInView);


  /* ========== COUNTERS ========== */
  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10) || 0;
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) { el.textContent = target + suffix; return; }
    const duration = 1400;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const countObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });


  /* ========== SERVICES ACCORDION ========== */
  const services = Array.from(document.querySelectorAll('.service'));
  function setService(service, open) {
    service.classList.toggle('open', open);
    service.querySelector('.service-head').setAttribute('aria-expanded', String(open));
  }
  services.forEach((service, i) => {
    service.querySelector('.service-head').addEventListener('click', () => {
      const willOpen = !service.classList.contains('open');
      services.forEach(s => setService(s, false));
      setService(service, willOpen);
    });
    if (i === 0) setService(service, true);
  });


  /* ========== APPROACH HOVER REVEAL ========== */
  const approachItems = document.querySelectorAll('.approach-item');
  approachItems.forEach(item => {
    item.addEventListener('mouseenter', () => {
      approachItems.forEach(other => {
        if (other !== item) {
          other.style.opacity = '0.3';
          other.style.transition = 'opacity 0.4s var(--ease)';
        }
      });
    });
    item.addEventListener('mouseleave', () => {
      approachItems.forEach(other => { other.style.opacity = '1'; });
    });
  });


  /* ========== SMOOTH SCROLL OFFSET ========== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href.length < 2) return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
  });


  /* ========== PORTFOLIO DATA ========== */
  // Web projects open the real, live site (webs/<slug>/) in a new tab.
  // Branding and 3D open the image lightbox.
  const web = (slug, name, type, desc, kind) => ({
    name, category: 'web', type, desc, kind, url: `webs/${slug}/`, thumb: `img/web/${slug}.jpg`, slug
  });

  // Client work (recreated as live, working websites from the original designs)
  const webClients = [
    web('dm2go', 'DM2GO — App de despacho', 'SaaS · TMS', 'Software de despacho para transportistas: cargas, conductores y documentos.', 'client'),
    web('del-rio-law', 'Del Río Law Group', 'Web corporativa', 'Web para un despacho de abogados de lesiones: áreas de práctica y consulta gratuita.', 'client'),
    web('mindlock', 'Mindlock', 'Landing page', 'Landing de producto: un candado con temporizador contra la adicción al móvil.', 'client'),
    web('dicom', 'Dicom — Seguimiento de envíos', 'Web · TMS', 'Portal de tracking con historial de envío por etapas.', 'client'),
    web('beauty-store', 'Beauty Store', 'App móvil', 'Prototipo navegable de una app de compras de cosmética.', 'client'),
    web('scrap-foam', 'Scrap Foam', 'Plataforma web', 'Web para vender espuma de desecho: registro y solicitud de cotización.', 'client'),
    web('writing-jobs', 'Writing Jobs', 'Landing page', 'Landing de captación con oferta de prueba para redactores.', 'client'),
    web('hq-parfums', 'HQ Parfums', 'Email marketing', 'Plantilla de email promocional para una perfumería online.', 'client'),
    web('laptop-battery-hq', 'Laptop Battery HQ', 'eCommerce', 'Ficha de producto de una tienda online de baterías para portátiles.', 'client'),
  ];

  // Concept landings designed by Himmel
  const webConcepts = [
    web('cuanta', 'Cuanta', 'Landing · Fintech', 'App de ahorro automático con simulador de objetivos.', 'concept'),
    web('brasa-humo', 'Brasa & Humo', 'Landing · Restaurante', 'Asador de carnes a la brasa con carta y reservas.', 'concept'),
    web('galeria-umbral', 'Umbral', 'Landing · Arte', 'Galería de arte contemporáneo con arte generativo.', 'concept'),
    web('altitud', 'Altitud', 'Landing · Viajes', 'Expediciones de montaña con itinerarios y reservas.', 'concept'),
    web('lumen-dental', 'Lumen', 'Landing · Salud', 'Clínica dental con cita online y calculadora de financiación.', 'concept'),
    web('solsticio-fest', 'Solsticio Fest', 'Landing · Festival', 'Festival de música electrónica con cuenta atrás y line-up.', 'concept'),
    web('habitat-norte', 'Hábitat Norte', 'Landing · Arquitectura', 'Estudio de arquitectura sostenible de estilo nórdico.', 'concept'),
    web('forja', 'FORJA Training Club', 'Landing · Fitness', 'Gimnasio de entrenamiento funcional, estética brutalista.', 'concept'),
    web('bodega-ocaso', 'Bodega Ocaso', 'Landing · Vino', 'Bodega de Ribera del Duero con colección y enoturismo.', 'concept'),
    web('orbita-kids', 'Órbita Kids', 'Landing · Educación', 'Talleres de robótica y ciencia para niños.', 'concept'),
    web('muralla-cyber', 'Muralla', 'Landing · Ciberseguridad', 'Ciberseguridad para empresas con estética de terminal.', 'concept'),
    web('lino-co', 'Lino & Co.', 'Landing · Moda', 'Moda sostenible con carrito y lookbook editorial.', 'concept'),
    web('tueste-lento', 'Tueste Lento', 'Landing · Café', 'Café de especialidad con suscripción a medida.', 'concept'),
    web('nimbo-motors', 'Nimbo', 'Landing · Automoción', 'Movilidad eléctrica con configurador de modelos.', 'concept'),
    web('petalo-atelier', 'Pétalo Atelier', 'Landing · Bodas', 'Floristería para bodas y eventos.', 'concept'),
    web('helio-solar', 'Helio', 'Landing · Energía', 'Placas solares con calculadora de ahorro.', 'concept'),
    web('raiz-yoga', 'Raíz', 'Landing · Bienestar', 'Estudio de yoga y meditación con ejercicio de respiración.', 'concept'),
    web('panal-cowork', 'Panal', 'Landing · Coworking', 'Coworking con plano interactivo de espacios.', 'concept'),
    web('huellitas', 'Huellitas', 'Landing · Veterinaria', 'Clínica veterinaria y peluquería con calculadora de edad.', 'concept'),
    web('poliglota', 'Políglota', 'Landing · Idiomas', 'Academia de idiomas online con test de nivel.', 'concept'),
  ];

  // Interleave: one client project, then two concepts
  const webProjects = [];
  const concepts = webConcepts.slice();
  webClients.forEach(c => {
    webProjects.push(c);
    webProjects.push(...concepts.splice(0, 2));
  });
  webProjects.push(...concepts);

  const imgProject = (name, category, id, count) => {
    const ids = Array.from({ length: count }, (_, i) => `${id}-${String(i).padStart(2, '0')}`);
    return { name, category, thumbs: ids.map(x => `img/thumbs/${x}.jpg`), large: ids.map(x => `img/large/${x}.jpg`) };
  };

  const projects = [
    ...webProjects,
    // ===== BRANDING (21) =====
    imgProject('90 Miles Executive Travel', 'branding', '09', 1),
    imgProject('Agrociencias', 'branding', '10', 1),
    imgProject('Pan & Tortilla', 'branding', '11', 1),
    imgProject('Dr. Maidiel Delgado Ortiz', 'branding', '12', 1),
    imgProject('Guayabal', 'branding', '13', 1),
    imgProject('Happy Children', 'branding', '14', 1),
    imgProject('2K', 'branding', '15', 1),
    imgProject('Bryan DJ', 'branding', '16', 1),
    imgProject('GEventPO', 'branding', '17', 1),
    imgProject('GR Fábrica Digital', 'branding', '18', 1),
    imgProject('Hover Over Designs', 'branding', '19', 1),
    imgProject('Jinayra Bautista', 'branding', '20', 1),
    imgProject('Kavernícolas', 'branding', '21', 1),
    imgProject('Lala Lashes and Brows', 'branding', '22', 1),
    imgProject('Leyanis Sánchez', 'branding', '23', 1),
    imgProject('Shopi Mobil', 'branding', '24', 1),
    imgProject('Empresa de Acueducto y Alcantarillado de Mayabeque', 'branding', '25', 1),
    imgProject('Chely', 'branding', '26', 1),
    imgProject('Mataburros', 'branding', '27', 1),
    imgProject('Ministerio de Diáconos', 'branding', '28', 1),
    imgProject('Vita Nuova', 'branding', '29', 1),
    // ===== 3D (8) =====
    imgProject('Autobús Infantil', '3d', '30', 3),
    imgProject('Co-living House Barcelona', '3d', '31', 12),
    imgProject('Hotel de Campo', '3d', '32', 4),
    imgProject('Jr. Suite de Hotel', '3d', '33', 10),
    imgProject('Restaurante Clásico', '3d', '34', 6),
    imgProject('Stand FILH', '3d', '35', 4),
    imgProject('TV Studio', '3d', '36', 7),
    imgProject('Terraza Hotel Pasacaballos', '3d', '37', 2),
  ];

  /* Stats that depend on the data */
  const statProjects = document.getElementById('statProjects');
  if (statProjects) statProjects.dataset.count = projects.length;
  document.querySelectorAll('.stat-num[data-count]').forEach(el => countObserver.observe(el));


  /* ========== PORTFOLIO RENDER ========== */
  const grid = document.getElementById('portfolioGrid');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const countEl = document.getElementById('portfolioCount');
  const noteEl = document.getElementById('portfolioNote');
  const loadMoreBtn = document.getElementById('loadMore');
  const PAGE = 12;
  let currentFilter = 'all';
  let shown = 0;

  const categoryLabel = cat => ({ branding: 'Branding', web: 'Web', '3d': '3D' }[cat] || cat);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Filter counters
  filterBtns.forEach(btn => {
    const f = btn.dataset.filter;
    const n = f === 'all' ? projects.length : projects.filter(p => p.category === f).length;
    const span = document.createElement('span');
    span.className = 'count';
    span.textContent = n;
    btn.appendChild(span);
  });

  function filtered() {
    return currentFilter === 'all' ? projects : projects.filter(p => p.category === currentFilter);
  }

  function buildItem(project) {
    const realIdx = projects.indexOf(project);
    let item;
    if (project.url) {
      item = document.createElement('a');
      item.href = project.url;
      item.target = '_blank';
      item.rel = 'noopener';
      item.className = 'portfolio-item is-web reveal-up';
      item.setAttribute('aria-label', `${project.name} — abrir la web en una pestaña nueva`);
      const badge = project.kind === 'concept'
        ? '<span class="portfolio-badge">Concepto</span>'
        : '<span class="portfolio-badge live">Proyecto real</span>';
      item.innerHTML = `
        <div class="portfolio-thumb">
          <div class="browser-bar" aria-hidden="true"><i></i><i></i><i></i><span>himmel / ${esc(project.slug)}</span></div>
          <img src="${project.thumb}" alt="Vista de la web ${esc(project.name)}" loading="lazy" width="800" height="600">
          <div class="portfolio-thumb-overlay"><span>Abrir web ↗</span></div>
        </div>
        <div class="portfolio-meta">
          <span class="portfolio-cat">${esc(project.type)} ${badge}</span>
          <h3 class="portfolio-name">${esc(project.name)}</h3>
          <p class="portfolio-desc">${esc(project.desc)}</p>
        </div>`;
    } else {
      item = document.createElement('button');
      item.type = 'button';
      item.className = 'portfolio-item reveal-up';
      item.setAttribute('aria-label', `${project.name} — ver ${project.large.length} imagen${project.large.length > 1 ? 'es' : ''}`);
      item.innerHTML = `
        <div class="portfolio-thumb">
          <img src="${project.thumbs[0]}" alt="${esc(project.name)}" loading="lazy" width="500" height="375">
          <div class="portfolio-thumb-overlay"><span>Ver (${project.thumbs.length})</span></div>
        </div>
        <div class="portfolio-meta">
          <span class="portfolio-cat">${categoryLabel(project.category)}</span>
          <h3 class="portfolio-name">${esc(project.name)}</h3>
        </div>`;
      item.addEventListener('click', () => openLightbox(realIdx));
    }
    return item;
  }

  function renderMore() {
    const list = filtered();
    const next = list.slice(shown, shown + PAGE);
    next.forEach(p => grid.appendChild(buildItem(p)));
    shown += next.length;
    loadMoreBtn.hidden = shown >= list.length;
    loadMoreBtn.textContent = `Ver más proyectos (${list.length - shown})`;
    requestAnimationFrame(() => {
      grid.querySelectorAll('.reveal-up:not(.visible)').forEach(el => revealObserver.observe(el));
    });
  }

  function renderProjects(filter) {
    currentFilter = filter;
    grid.innerHTML = '';
    shown = 0;
    countEl.textContent = filtered().length;
    noteEl.hidden = !(filter === 'all' || filter === 'web');
    renderMore();
  }

  function setFilter(filter) {
    filterBtns.forEach(b => {
      const on = b.dataset.filter === filter;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    renderProjects(filter);
  }

  filterBtns.forEach(btn => btn.addEventListener('click', () => setFilter(btn.dataset.filter)));
  loadMoreBtn.addEventListener('click', renderMore);

  // Service links jump to the portfolio already filtered
  document.querySelectorAll('[data-filter-link]').forEach(link => {
    link.addEventListener('click', () => setFilter(link.dataset.filterLink));
  });


  /* ========== LIGHTBOX ========== */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');
  let currentProjectIdx = 0;
  let currentImageIdx = 0;
  let lastFocus = null;

  let zoomLevel = 1, panX = 0, panY = 0;
  let isDragging = false, dragStartX = 0, dragStartY = 0, dragStartPanX = 0, dragStartPanY = 0;

  function applyZoomPan() {
    lightboxImg.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomLevel})`;
  }

  function resetZoomPan() {
    zoomLevel = 1; panX = 0; panY = 0;
    applyZoomPan();
    lightboxImg.style.cursor = 'default';
  }

  function openLightbox(projectIdx) {
    lastFocus = document.activeElement;
    currentProjectIdx = projectIdx;
    currentImageIdx = 0;
    updateLightbox();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function updateLightbox() {
    const project = projects[currentProjectIdx];
    resetZoomPan();
    lightboxImg.src = project.large[currentImageIdx];
    lightboxImg.alt = project.name;
    lightboxTitle.textContent = project.name;
    lightboxCounter.textContent = (currentImageIdx + 1) + ' / ' + project.large.length;
    const hasMultiple = project.large.length > 1;
    lightboxPrev.style.display = hasMultiple ? '' : 'none';
    lightboxNext.style.display = hasMultiple ? '' : 'none';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    resetZoomPan();
    if (lastFocus) lastFocus.focus();
  }

  function navigateLightbox(dir) {
    const project = projects[currentProjectIdx];
    currentImageIdx = (currentImageIdx + dir + project.large.length) % project.large.length;
    updateLightbox();
  }

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  lightboxPrev.addEventListener('click', e => { e.stopPropagation(); navigateLightbox(-1); });
  lightboxNext.addEventListener('click', e => { e.stopPropagation(); navigateLightbox(1); });

  lightbox.addEventListener('wheel', e => {
    if (!lightbox.classList.contains('open')) return;
    e.preventDefault();
    zoomLevel = Math.max(1, Math.min(5, zoomLevel + (e.deltaY > 0 ? -0.15 : 0.15)));
    if (zoomLevel === 1) { panX = 0; panY = 0; }
    applyZoomPan();
    lightboxImg.style.cursor = zoomLevel > 1 ? 'grab' : 'default';
  }, { passive: false });

  lightboxImg.addEventListener('mousedown', e => {
    if (zoomLevel <= 1) return;
    e.preventDefault();
    isDragging = true;
    dragStartX = e.clientX; dragStartY = e.clientY;
    dragStartPanX = panX; dragStartPanY = panY;
    lightboxImg.style.cursor = 'grabbing';
  });

  document.addEventListener('mousemove', e => {
    if (!isDragging) return;
    panX = dragStartPanX + (e.clientX - dragStartX);
    panY = dragStartPanY + (e.clientY - dragStartY);
    applyZoomPan();
  });

  document.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    lightboxImg.style.cursor = zoomLevel > 1 ? 'grab' : 'default';
  });

  lightboxImg.addEventListener('dblclick', resetZoomPan);

  // Swipe on touch screens
  let touchX = null;
  lightbox.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  lightbox.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50 && projects[currentProjectIdx].large.length > 1) navigateLightbox(dx < 0 ? 1 : -1);
    touchX = null;
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) closeMenu();
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
    if (e.key === '0') resetZoomPan();
  });


  /* ========== CONTACT FORM (opens the mail client) ========== */
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');
  const CONTACT_EMAIL = 'xander4as@gmail.com';

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.elements.name;
    const email = form.elements.email;
    const message = form.elements.message;
    let ok = true;
    [name, email, message].forEach(f => {
      const valid = f.value.trim() !== '' && (f.type !== 'email' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()));
      f.closest('.field').classList.toggle('invalid', !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      statusEl.textContent = 'Revisa los campos marcados, por favor.';
      statusEl.classList.add('error');
      return;
    }
    const servicesChosen = Array.from(form.querySelectorAll('input[name="service"]:checked')).map(i => i.value);
    const subject = `Proyecto con Himmel${servicesChosen.length ? ' — ' + servicesChosen.join(', ') : ''}`;
    const body = `Hola, soy ${name.value.trim()} (${email.value.trim()}).\n\n` +
      (servicesChosen.length ? `Me interesa: ${servicesChosen.join(', ')}.\n\n` : '') +
      `${message.value.trim()}\n`;
    statusEl.classList.remove('error');
    statusEl.textContent = 'Abriendo tu correo para enviar el mensaje… Si no se abre, escríbenos a ' + CONTACT_EMAIL + '.';
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });

  form.querySelectorAll('input, textarea').forEach(f => {
    f.addEventListener('input', () => f.closest('.field') && f.closest('.field').classList.remove('invalid'));
  });

  // Initial render
  renderProjects('all');

});
