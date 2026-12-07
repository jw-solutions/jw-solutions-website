/* ═══════════════════════════════════════════════════════════════════════════════
   JW SOLUTIONS — SCRIPT.JS v1.0
   Vanilla JS · Mobile-first · Zero dependencies
   ═══════════════════════════════════════════════════════════════════════════════ */

(function() {
  'use strict';

  /* ─────────────────────────────────────────────────────────────────────────────
     CONFIGURACIÓN
     ───────────────────────────────────────────────────────────────────────────── */
  const CONFIG = {
    lang: {
      default: 'es',
      supported: ['es', 'en']
    },
    analytics: {
      id: 'G-ZPCTT7N91T'
    },
    scrollReveal: {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    },
    particles: {
      count: 60,
      color: 'rgba(251, 178, 0, 0.4)',
      connectionDistance: 120,
      speed: 0.5
    }
  };

  /* ─────────────────────────────────────────────────────────────────────────────
     UTILIDADES
     ───────────────────────────────────────────────────────────────────────────── */
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const on = (el, event, handler, options = false) => el.addEventListener(event, handler, options);
  const scrollBehavior = () =>
    (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const throttle = (fn, limit) => {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  };

  /* ─────────────────────────────────────────────────────────────────────────────
     1. LANGUAGE SWITCHER (ES/EN)
     ───────────────────────────────────────────────────────────────────────────── */
  const LangSwitcher = (() => {
    const STORAGE_KEY = 'jw_lang';
    let currentLang = CONFIG.lang.default;

    function detectBrowserLang() {
      const navLang = navigator.language || navigator.userLanguage || '';
      const code = navLang.split('-')[0].toLowerCase();
      return CONFIG.lang.supported.includes(code) ? code : CONFIG.lang.default;
    }

    function detectGeolocationLang() {
      try {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const enZones = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
          'Europe/London', 'Europe/Dublin', 'Australia/Sydney', 'Pacific/Auckland'];
        return enZones.some(z => tz.includes(z)) ? 'en' : 'es';
      } catch (e) {
        return detectBrowserLang();
      }
    }

    function getInitialLang() {
      // Prioridad 1: parámetro ?lang=xx de la URL (coincide con hreflang del <head>)
      try {
        const urlLang = (new URLSearchParams(window.location.search).get('lang') || '').toLowerCase();
        if (CONFIG.lang.supported.includes(urlLang)) return urlLang;
      } catch (e) {
        // URLSearchParams no disponible: se ignora el parámetro
      }
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && CONFIG.lang.supported.includes(saved)) return saved;
      } catch (e) {
        // Almacenamiento bloqueado (modo privado / cookies deshabilitadas)
      }
      return detectGeolocationLang();
    }

    function applyLang(lang) {
      currentLang = lang;
      document.documentElement.lang = lang;

      // Toggle visibility of all data-lang elements
      $$('[data-lang]').forEach(el => {
        if (el.getAttribute('data-lang') === lang) {
          el.style.display = '';
          el.removeAttribute('hidden');
        } else {
          el.style.display = 'none';
          el.setAttribute('hidden', '');
        }
      });

      // Nombres accesibles según idioma
      $$('section[aria-labelledby], [role="dialog"][aria-labelledby]').forEach(section => {
        const title = section.querySelector(`h2[data-lang="${lang}"]`);
        if (!title) return;
        if (!title.id) title.id = `${section.id}-title-${lang}`;
        section.setAttribute('aria-labelledby', title.id);
      });

      const labels = {
        'mobile-toggle': ['Menú móvil', 'Mobile menu'],
        'back-to-top': ['Volver arriba', 'Back to top'],
        'newsletter-email': ['Correo electrónico', 'Email address'],
        'cookie-banner': ['Consentimiento de cookies', 'Cookie consent'],
        'mobile-cta-bar': ['Acciones rápidas', 'Quick actions'],
        'editorial-filters': ['Filtrar artículos por categoría', 'Filter articles by category'],
        'jw-method-track': ['Progreso de metodología', 'Methodology progress']
      };
      Object.keys(labels).forEach(id => {
        const el = document.getElementById(id);
        if (el) el.setAttribute('aria-label', labels[id][lang === 'es' ? 0 : 1]);
      });
      $$('.modal-x').forEach(b => b.setAttribute('aria-label', lang === 'es' ? 'Cerrar' : 'Close'));
      $$('nav[aria-label]').forEach(n => n.setAttribute('aria-label', lang === 'es' ? 'Navegación principal' : 'Main navigation'));

      // Update toggle button
      const toggleBtn = $('#lang-toggle');
      const flagEl = $('#current-flag');
      const labelEl = $('#current-lang');
      if (toggleBtn && flagEl && labelEl) {
        flagEl.textContent = lang === 'es' ? '🇪🇸' : '🇺🇸';
        labelEl.textContent = lang.toUpperCase();
        toggleBtn.setAttribute('aria-label',
          lang === 'es' ? 'ES · Cambiar idioma a inglés' : 'EN · Switch language to Spanish');
      }

      // Update meta tags for SEO
      const ogLocale = $('meta[property="og:locale"]');
      if (ogLocale) ogLocale.setAttribute('content', lang === 'es' ? 'es_ES' : 'en_US');

      // Save preference
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}

      // Dispatch custom event
      window.dispatchEvent(new CustomEvent('jw:langchange', { detail: { lang } }));
    }

    function toggle() {
      const next = currentLang === 'es' ? 'en' : 'es';
      applyLang(next);
    }

    function init() {
      const initial = getInitialLang();
      applyLang(initial);

      const toggleBtn = $('#lang-toggle');
      if (toggleBtn) {
        on(toggleBtn, 'click', toggle);
      }
    }

    return { init, getCurrent: () => currentLang, apply: applyLang };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     2. MOBILE MENU (HAMBURGER)
     ───────────────────────────────────────────────────────────────────────────── */
  const MobileMenu = (() => {
    let isOpen = false;

    function setOpen(nextState) {
      const toggleBtn = $('#mobile-toggle');
      const nav = $('#nav');
      if (!toggleBtn || !nav) return;

      isOpen = Boolean(nextState);
      toggleBtn.classList.toggle('active', isOpen);
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      nav.classList.toggle('active', isOpen);
      nav.classList.toggle('is-open', isOpen);
      document.body.classList.toggle('nav-open', isOpen);
    }

    function toggle() {
      setOpen(!isOpen);
    }

    function close() {
      if (!isOpen) return;
      setOpen(false);
    }

    function init() {
      const toggleBtn = $('#mobile-toggle');
      if (toggleBtn) {
        on(toggleBtn, 'click', toggle);
      }

      // Close on nav link click
      $$('.nav-link').forEach(link => {
        on(link, 'click', close);
      });

      // Close on outside click
      on(document, 'click', (e) => {
        if (!isOpen) return;
        if (!e.target.closest('#nav') && !e.target.closest('#header')) {
          close();
        }
      });

      // Close on Escape key
      on(document, 'keydown', (e) => {
        if (e.key === 'Escape' && isOpen) {
          close();
          if (toggleBtn) toggleBtn.focus();
        }
      });

      // Close on resize to desktop (sincronizado con breakpoint 992px del header ejecutivo)
      on(window, 'resize', throttle(() => {
        if (window.innerWidth >= 992 && isOpen) close();
      }, 250));
    }

    return { init, close };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     3. HEADER SCROLL EFFECT
     ───────────────────────────────────────────────────────────────────────────── */
  const HeaderScroll = (() => {
    function update() {
      const header = $('#header');
      if (!header) return;
      const scrolled = window.scrollY > 50;
      header.classList.toggle('scrolled', scrolled);
    }

    function init() {
      on(window, 'scroll', throttle(update, 100), { passive: true });
      update();
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     4. PARTICLES CANVAS (SIMULACIÓN CINÉTICA v2 — 45 DESKTOP / 20 MÓVIL + PAUSA)
     ───────────────────────────────────────────────────────────────────────────── */
  const Particles = (() => {
    let canvas, ctx, hostEl;
    let ambientNodes = [];
    let activeBeams = [];
    let animationId = 0;
    let isVisible = true;
    let isTabHidden = false;
    let isReduced = false;
    let width = 0;
    let height = 0;

    const anchors = [
      { bx: 0.10, by: 0.22, rx: 12, ry: 10, sp: 0.0014, ph: 0.3, x: 0, y: 0, glow: 0.4, ripple: 0 },
      { bx: 0.28, by: 0.44, rx: 12, ry: 12, sp: 0.0012, ph: 1.6, x: 0, y: 0, glow: 0.35, ripple: 0 },
      { bx: 0.68, by: 0.44, rx: 14, ry: 12, sp: 0.0011, ph: 3.0, x: 0, y: 0, glow: 0.35, ripple: 0 },
      { bx: 0.30, by: 0.68, rx: 12, ry: 10, sp: 0.0015, ph: 4.4, x: 0, y: 0, glow: 0.35, ripple: 0 }
    ];

    function isMobileViewport() {
      return window.innerWidth <= 768;
    }

    function getNodeCount() {
      return isMobileViewport() ? 20 : 45;
    }

    function getConnectionDist() {
      return isMobileViewport() ? 92 : 136;
    }

    function seedNodes() {
      const targetCount = getNodeCount();
      ambientNodes = [];
      for (let i = 0; i < targetCount; i++) {
        ambientNodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.68,
          vy: (Math.random() - 0.5) * 0.68,
          r: 1.5 + Math.random() * 2.0,
          alpha: 0.32 + Math.random() * 0.52
        });
      }
    }

    function renderFrame(now, staticOnly) {
      if (!ctx || width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);

      const maxDist = getConnectionDist();

      for (let i = 0; i < ambientNodes.length; i++) {
        const n = ambientNodes[i];
        if (!staticOnly && !isReduced) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -10) n.x = width + 10;
          if (n.x > width + 10) n.x = -10;
          if (n.y < -10) n.y = height + 10;
          if (n.y > height + 10) n.y = -10;
        }

        for (let j = i + 1; j < ambientNodes.length; j++) {
          const m = ambientNodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.24;
            ctx.strokeStyle = `rgba(251, 178, 0, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < ambientNodes.length; i++) {
        const n = ambientNodes[i];
        ctx.fillStyle = `rgba(251, 178, 0, ${n.alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < anchors.length; i++) {
        const a = anchors[i];
        const t = (staticOnly || isReduced) ? 0 : now * a.sp + a.ph;
        a.x = width * a.bx + Math.cos(t) * a.rx;
        a.y = height * a.by + Math.sin(t * 1.15) * a.ry;

        if (!staticOnly && !isReduced) {
          if (a.glow > 0.35) a.glow = Math.max(0.35, a.glow - 0.01);
          if (a.ripple > 0) a.ripple = Math.max(0, a.ripple - 0.026);
        }
      }

      for (let i = activeBeams.length - 1; i >= 0; i--) {
        const b = activeBeams[i];
        const p = Math.min(1, (now - b.start) / b.duration);
        const A = anchors[b.from];
        const B = anchors[b.to];
        const cx = A.x + (B.x - A.x) * p;
        const cy = A.y + (B.y - A.y) * p;

        const grad = ctx.createLinearGradient(A.x, A.y, cx, cy);
        grad.addColorStop(0, 'rgba(251, 178, 0, 0.16)');
        grad.addColorStop(1, 'rgba(255, 212, 92, 0.96)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        ctx.fillStyle = 'rgba(251, 178, 0, 0.32)';
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFF3C4';
        ctx.beginPath();
        ctx.arc(cx, cy, 4.8, 0, Math.PI * 2);
        ctx.fill();

        if (p >= 1) {
          if (!b.hit) {
            b.hit = true;
            anchors[b.to].glow = 1.0;
            anchors[b.to].ripple = 1.0;
          }
          if (now - b.start > b.duration + 650) {
            activeBeams.splice(i, 1);
          }
        }
      }

      for (let i = 0; i < anchors.length; i++) {
        const a = anchors[i];
        if (a.ripple > 0) {
          const rad = 10 + (1 - a.ripple) * 38;
          ctx.strokeStyle = `rgba(251, 178, 0, ${(a.ripple * 0.8).toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(a.x, a.y, rad, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.strokeStyle = `rgba(251, 178, 0, ${(0.25 + a.glow * 0.45).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 10 + a.glow * 3.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = `rgba(251, 178, 0, ${(0.22 * a.glow).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 9 + a.glow * 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FBB200';
        ctx.beginPath();
        ctx.arc(a.x, a.y, 4.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function launchAnchorBeam(fromIdx, toIdx, durationMs) {
      if (isReduced || !ctx || !anchors[fromIdx] || !anchors[toIdx]) return;
      anchors[fromIdx].glow = 1.0;
      anchors[fromIdx].ripple = 1.0;
      activeBeams.push({
        from: fromIdx,
        to: toIdx,
        start: performance.now(),
        duration: Math.max(120, durationMs || 300),
        hit: false
      });
      startLoop();
    }

    function clearBeams() {
      activeBeams.length = 0;
    }

    function stopLoop() {
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = 0;
      }
    }

    function animate(now) {
      if (isReduced || !isVisible || isTabHidden) {
        animationId = 0;
        return;
      }
      renderFrame(now || performance.now(), false);
      animationId = requestAnimationFrame(animate);
    }

    function startLoop() {
      if (isReduced || !canvas || !ctx || animationId || !isVisible || isTabHidden) return;
      animationId = requestAnimationFrame(animate);
    }

    function resize() {
      if (!hostEl || !canvas || !ctx) return;
      const parent = canvas.parentElement || hostEl;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(280, Math.round(rect.width || window.innerWidth));
      height = Math.max(380, Math.round(rect.height || window.innerHeight));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (ambientNodes.length !== getNodeCount()) {
        seedNodes();
      }
      renderFrame(performance.now(), true);
    }

    function init() {
      hostEl = $('#particles');
      if (!hostEl) return;

      isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (hostEl.tagName === 'CANVAS') {
        canvas = hostEl;
      } else {
        canvas = hostEl.querySelector('canvas');
        if (!canvas) {
          canvas = document.createElement('canvas');
          canvas.setAttribute('aria-hidden', 'true');
          hostEl.appendChild(canvas);
        }
      }
      ctx = canvas.getContext('2d');
      if (!ctx) return;

      resize();
      isTabHidden = Boolean(document.hidden);

      if (!isReduced) {
        startLoop();
      }

      on(window, 'resize', throttle(resize, 200));

      on(document, 'visibilitychange', () => {
        isTabHidden = Boolean(document.hidden);
        if (isTabHidden) stopLoop();
        else startLoop();
      });

      const heroSection = $('#inicio') || hostEl;
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          isVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (isVisible) startLoop();
          else stopLoop();
        }, { threshold: 0.02 });
        observer.observe(heroSection);
      }
    }

    return {
      init,
      launchAnchorBeam,
      clearBeams,
      isRunning: () => animationId !== 0,
      getNodeCount: () => ambientNodes.length
    };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     6. FAQ ACCORDION
     ───────────────────────────────────────────────────────────────────────────── */
  const FAQAccordion = (() => {
    function init() {
      const items = $$('.faq-item');
      items.forEach(item => {
        const summary = item.querySelector('summary');
        if (!summary) return;

        on(summary, 'click', (e) => {
          // Close others (optional - comment out for multiple open)
          items.forEach(other => {
            if (other !== item && other.hasAttribute('open')) {
              other.removeAttribute('open');
            }
          });
        });
      });
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     7. SCROLL MOTION (reveal-on-scroll + stagger)
     ───────────────────────────────────────────────────────────────────────────── */
  const ScrollMotion = (() => {
    function init() {
      const items = $$('.reveal-on-scroll');
      if (items.length === 0) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
        items.forEach(el => el.classList.add('is-visible'));
        return;
      }

      // Al terminar la entrada se retiran las clases: la tarjeta recupera sus transiciones/hover originales
      const release = (el) => {
        const done = (e) => {
          if (e.target !== el || e.propertyName !== 'opacity') return;
          el.removeEventListener('transitionend', done);
          el.classList.remove('reveal-on-scroll', 'is-visible', 'stagger-1', 'stagger-2', 'stagger-3', 'stagger-4');
        };
        el.addEventListener('transitionend', done);
      };

      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          release(entry.target);
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      }, { root: null, rootMargin: '0px 0px -80px 0px', threshold: 0.15 });

      items.forEach(el => observer.observe(el));
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     7c. SPOTLIGHT (luz dinámica de cursor en tarjetas)
     ───────────────────────────────────────────────────────────────────────────── */
  const Spotlight = (() => {
    function init() {
      if (window.matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return;

      let frame = 0;
      let last = null;

      // Un único listener delegado: solo escribe 2 variables CSS por frame (sin layout ni repaint de contenido)
      document.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const card = e.target.closest && e.target.closest('.spotlight-card');
        if (!card) return;
        last = { card, x: e.clientX, y: e.clientY };
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const rect = last.card.getBoundingClientRect();
          last.card.style.setProperty('--mouse-x', `${last.x - rect.left}px`);
          last.card.style.setProperty('--mouse-y', `${last.y - rect.top}px`);
        });
      }, { passive: true });
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     7d. SCENE ORCHESTRATOR — SCROLL-DRIVEN 1:1 (OPCIÓN B · #inicio -> #metodologia)
     ───────────────────────────────────────────────────────────────────────────── */
  const SceneOrchestrator = (() => {
    const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const sliceP = (p, start, end) => clamp01((p - start) / Math.max(0.001, end - start));

    function init() {
      const heroSec = $('#inicio');
      const impactoSec = $('#impacto');
      const difSec = $('#diferencial');
      const servSec = $('#servicios');
      const metSec = $('#metodologia');
      const stages = [heroSec, impactoSec, difSec, servSec, metSec].filter(Boolean);
      if (stages.length === 0) return;

      const methodTrack = $('#jw-method-track');
      const methodNodes = methodTrack ? $$('.jw-method-node', methodTrack) : [];
      const methodSteps = metSec ? $$('.method-step[data-method-step]', metSec) : [];
      const prodReadyBadge = $('#prod-ready-badge');
      const conduits = {
        1: $('#conduit-1-2'),
        2: $('#conduit-2-3'),
        3: $('#conduit-3-4'),
        4: $('#conduit-4-5')
      };
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const currentProgress = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      const maxProgress = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      const displayProgress = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      const MAX_STEP_PER_FRAME = 0.032; // Garantiza aparición 1 a 1 incluso con giros rápidos de rueda

      // Referencia de solo lectura para inspección QA (sin mutaciones ni PII)
      window.JWDataFlow = Object.freeze({
        isParticlesRunning: () => Particles.isRunning(),
        getParticleCount: () => Particles.getNodeCount(),
        getProgress: () => ({ ...currentProgress })
      });

      function clearTypedNode(typedEl) {
        if (!typedEl) return;
        while (typedEl.firstChild) {
          typedEl.removeChild(typedEl.firstChild);
        }
      }

      // Modo reducido: todo estático, completo y visible (CLS = 0)
      if (reduced) {
        stages.forEach((sec) => sec.setAttribute('data-kinetic-state', 'done'));
        Object.values(conduits).forEach((c) => { if (c) c.classList.add('is-lit'); });
        if (methodTrack) {
          methodTrack.classList.add('is-revealed');
          methodTrack.style.setProperty('--jw-method-p', '1');
        }
        methodNodes.forEach((node) => {
          node.setAttribute('data-node-state', 'completed');
          const circle = $('.jw-method-circle', node);
          if (circle) circle.textContent = '✓';
        });
        methodSteps.forEach((step) => step.setAttribute('data-step-state', 'completed'));
        if (prodReadyBadge) prodReadyBadge.classList.add('is-live');
        if (heroSec) {
          $$('.hero-badge, .hero-title--accent', heroSec).forEach((el) => el.classList.add('is-energized'));
          $$('.jw-kinetic-el, .hero-stats .stat, [data-kinetic-dash-kpi]', heroSec).forEach((el) => el.classList.add('is-visible'));
          $$('.chart-bar', heroSec).forEach((bar) => bar.classList.add('is-grown'));
        }
        if (impactoSec) {
          $$('.jw-kinetic-header', impactoSec).forEach((el) => el.classList.add('is-revealed'));
          $$('.orion-kpi-item', impactoSec).forEach((el) => el.classList.add('is-revealed', 'is-plus-ready'));
        }
        if (difSec) {
          $$('.jw-kinetic-header, .jw-kinetic-quote', difSec).forEach((el) => el.classList.add('is-revealed'));
          $$('.orion-pillar-card', difSec).forEach((el) => el.classList.add('is-revealed', 'is-icon', 'is-title', 'is-desc', 'is-elevated'));
          $$('.jw-circuit-link', difSec).forEach((c) => c.classList.add('is-traced'));
        }
        if (servSec) {
          $$('.jw-kinetic-header', servSec).forEach((el) => el.classList.add('is-revealed'));
          $$('.service-card', servSec).forEach((el) => el.classList.add('is-revealed', 'is-icon', 'is-title', 'is-desc'));
          const mesh = $('.jw-services-mesh', servSec);
          if (mesh) mesh.classList.add('is-linked');
        }
        if (metSec) {
          $$('.jw-kinetic-header', metSec).forEach((el) => el.classList.add('is-revealed'));
        }
        return;
      }

      // Armado de cinética 1:1
      document.documentElement.classList.add('jw-kinetic-armed');

      // Referencias DOM cacheadas por escena
      const heroRefs = heroSec ? {
        badges: $$('.hero-badge', heroSec),
        accents: $$('.hero-title--accent', heroSec),
        valueWrap: $('[data-kinetic-role="hero-value-wrap"]', heroSec),
        subtitles: $$('[data-kinetic-role="hero-subtitle"]', heroSec),
        mockup: $('[data-kinetic-role="hero-mockup"]', heroSec),
        bars: $$('[data-kinetic-bar]', heroSec),
        dashKpis: $$('[data-kinetic-dash-kpi]', heroSec),
        revKpi: $('[data-mockup-kpi="revenue"]', heroSec),
        effKpi: $('[data-mockup-kpi="efficiency"]', heroSec),
        cta: $('[data-kinetic-role="hero-cta"]', heroSec),
        statsWrap: $('[data-kinetic-role="hero-stats"]', heroSec),
        statItems: $$('[data-kinetic-role="hero-stats"] .stat', heroSec)
      } : null;

      const impRefs = impactoSec ? {
        header: $('.jw-kinetic-header', impactoSec),
        items: $$('.orion-kpi-item.jw-kinetic-item', impactoSec).map((item) => ({
          el: item,
          numEl: $('.orion-kpi-num', item),
          plusEl: $('.impact-plus', item),
          target: Number($('.orion-kpi-num', item)?.getAttribute('data-counter-target')) || 0,
          hasPlus: $('.orion-kpi-num', item)?.getAttribute('data-counter-has-plus') === 'true'
        }))
      } : null;

      const difRefs = difSec ? {
        header: $('.jw-kinetic-header', difSec),
        pillars: $$('[data-kinetic-pillar]', difSec),
        circuits: $$('[data-kinetic-circuit]', difSec),
        quote: $('.jw-kinetic-quote', difSec)
      } : null;

      const servRefs = servSec ? {
        header: $('.jw-kinetic-header', servSec),
        cards: $$('[data-kinetic-service]', servSec),
        mesh: $('.jw-services-mesh', servSec)
      } : null;

      const metRefs = metSec ? {
        header: $('.jw-kinetic-header', metSec),
        steps: methodSteps.map((stepEl, idx) => {
          const wrap = $('.method-desc-wrap', stepEl);
          const typedEl = wrap ? $('.method-desc-typed', wrap) : null;
          return {
            idx,
            stepEl,
            wrap,
            typedEl,
            node: methodNodes[idx] || null,
            circle: methodNodes[idx] ? $('.jw-method-circle', methodNodes[idx]) : null,
            textNode: null,
            lastChars: -1,
            lastLang: ''
          };
        })
      } : null;

      let lastHeroP = -1;

      function renderHero(p) {
        if (!heroRefs) return;
        currentProgress[1] = p;
        heroSec.setAttribute('data-kinetic-state', p >= 0.96 ? 'done' : p > 0 ? 'running' : 'idle');

        // Disparar haces dorados al cruzar umbrales estrictamente secuenciales
        if (lastHeroP < 0.04 && p >= 0.04) Particles.launchAnchorBeam(0, 1, 460);
        if (lastHeroP < 0.16 && p >= 0.16) Particles.launchAnchorBeam(1, 2, 480);
        if (lastHeroP < 0.79 && p >= 0.79) Particles.launchAnchorBeam(2, 3, 440);
        lastHeroP = p;

        const beat1 = p >= 0.04;
        heroRefs.badges.forEach((b) => b.classList.toggle('is-energized', beat1));
        heroRefs.accents.forEach((a) => a.classList.toggle('is-energized', beat1));
        if (heroRefs.valueWrap) heroRefs.valueWrap.classList.toggle('is-sweeping', p >= 0.04 && p < 0.16);
        heroRefs.subtitles.forEach((s) => s.classList.toggle('is-visible', beat1));

        const beat2 = p >= 0.16;
        if (heroRefs.mockup) {
          heroRefs.mockup.classList.toggle('is-visible', beat2);
          heroRefs.mockup.classList.toggle('is-sweeping', p >= 0.16 && p < 0.28);
        }

        // 6 barras crecen estrictamente 1 a 1 en [0.26, 0.56]
        heroRefs.bars.forEach((bar, i) => {
          const threshold = 0.26 + i * 0.05;
          bar.classList.toggle('is-grown', p >= threshold);
        });

        // KPIs del dashboard 1 a 1 sin solapamiento: KPI 1 [0.58..0.67], KPI 2 [0.68..0.77]
        const kpi1P = easeOutCubic(sliceP(p, 0.58, 0.67));
        const kpi2P = easeOutCubic(sliceP(p, 0.68, 0.77));
        if (heroRefs.dashKpis[0]) heroRefs.dashKpis[0].classList.toggle('is-visible', p >= 0.58);
        if (heroRefs.dashKpis[1]) heroRefs.dashKpis[1].classList.toggle('is-visible', p >= 0.68);
        if (heroRefs.revKpi) heroRefs.revKpi.textContent = `+$${Math.round(124 * kpi1P)}K`;
        if (heroRefs.effKpi) heroRefs.effKpi.textContent = `${(94.2 * kpi2P).toFixed(1)}%`;

        // CTAs y mini-métricas: en móvil (<768px) visibles desde el inicio para evitar vacío negro antes del dashboard
        const isMobileHero = window.innerWidth < 768;
        const ctaThreshold = isMobileHero ? 0.10 : 0.79;
        const statsBase = isMobileHero ? 0.16 : 0.84;
        if (heroRefs.cta) heroRefs.cta.classList.toggle('is-visible', p >= ctaThreshold);
        if (heroRefs.statsWrap) heroRefs.statsWrap.classList.toggle('is-visible', p >= statsBase);
        heroRefs.statItems.forEach((st, idx) => {
          st.classList.toggle('is-visible', p >= statsBase + idx * 0.04);
        });

        if (conduits[1]) conduits[1].classList.toggle('is-lit', p >= 0.95);
      }

      function renderImpacto(p) {
        if (!impRefs) return;
        currentProgress[2] = p;
        impactoSec.setAttribute('data-kinetic-state', p >= 0.96 ? 'done' : p > 0 ? 'running' : 'idle');

        if (impRefs.header) impRefs.header.classList.toggle('is-revealed', p >= 0.04);

        // 4 KPIs estrictamente 1 a 1 sin solaparse: [0.10..0.30], [0.31..0.51], [0.52..0.72], [0.73..0.93]
        impRefs.items.forEach((item, idx) => {
          const start = 0.10 + idx * 0.21;
          const end = start + 0.20;
          const localP = sliceP(p, start, end);
          const revealed = p >= start;
          item.el.classList.toggle('is-revealed', revealed);
          item.el.classList.toggle('is-pulsing', p >= start && p < end);
          if (item.numEl) {
            const val = Math.round(item.target * easeOutCubic(localP));
            item.numEl.textContent = String(val);
          }
          if (item.hasPlus) {
            const plusReady = localP >= 0.95;
            item.el.classList.toggle('is-plus-ready', plusReady);
            if (item.plusEl) {
              item.plusEl.classList.toggle('is-pop', plusReady && p < end + 0.06);
            }
          }
        });

        if (conduits[2]) conduits[2].classList.toggle('is-lit', p >= 0.95);
      }

      function renderDiferencial(p) {
        if (!difRefs) return;
        currentProgress[3] = p;
        difSec.setAttribute('data-kinetic-state', p >= 0.96 ? 'done' : p > 0 ? 'running' : 'idle');

        if (difRefs.header) difRefs.header.classList.toggle('is-revealed', p >= 0.04);

        // Pilar 01 [0.10..0.24] -> Circuito 1 [0.28] -> Pilar 02 [0.36..0.50] -> Circuito 2 [0.54] -> Pilar 03 [0.62..0.76] -> Cita [0.84]
        const pillarStarts = [0.10, 0.36, 0.62];
        difRefs.pillars.forEach((el, idx) => {
          const s = pillarStarts[idx];
          el.classList.toggle('is-revealed', p >= s);
          el.classList.toggle('is-icon', p >= s + 0.04);
          el.classList.toggle('is-title', p >= s + 0.08);
          el.classList.toggle('is-desc', p >= s + 0.12);
          el.classList.toggle('is-flashing', p >= s && p < s + 0.16);
          el.classList.toggle('is-elevated', p >= 0.84);
        });

        if (difRefs.circuits[0]) difRefs.circuits[0].classList.toggle('is-traced', p >= 0.28);
        if (difRefs.circuits[1]) difRefs.circuits[1].classList.toggle('is-traced', p >= 0.54);
        if (difRefs.quote) difRefs.quote.classList.toggle('is-revealed', p >= 0.84);

        if (conduits[3]) conduits[3].classList.toggle('is-lit', p >= 0.94);
      }

      function renderServicios(p) {
        if (!servRefs) return;
        currentProgress[4] = p;
        servSec.setAttribute('data-kinetic-state', p >= 0.96 ? 'done' : p > 0 ? 'running' : 'idle');

        if (servRefs.header) servRefs.header.classList.toggle('is-revealed', p >= 0.04);

        // 6 tarjetas estrictamente 1 a 1 sin solaparse: ventanas exclusivas de 0.14 en [0.08..0.92]
        servRefs.cards.forEach((card, idx) => {
          const s = 0.08 + idx * 0.14;
          card.classList.toggle('is-revealed', p >= s);
          card.classList.toggle('is-icon', p >= s + 0.03);
          card.classList.toggle('is-title', p >= s + 0.06);
          card.classList.toggle('is-desc', p >= s + 0.09);
          card.classList.toggle('is-flashing', p >= s && p < s + 0.12);
        });

        if (servRefs.mesh) servRefs.mesh.classList.toggle('is-linked', p >= 0.93);
        if (conduits[4]) conduits[4].classList.toggle('is-lit', p >= 0.93);
      }

      function renderMetodologia(p) {
        if (!metRefs) return;
        currentProgress[5] = p;
        metSec.setAttribute('data-kinetic-state', p >= 0.95 ? 'done' : p > 0 ? 'running' : 'idle');

        if (metRefs.header) metRefs.header.classList.toggle('is-revealed', p >= 0.03);
        if (methodTrack) {
          methodTrack.classList.toggle('is-revealed', p >= 0.03);
          const trackP = sliceP(p, 0.08, 0.92);
          methodTrack.style.setProperty('--jw-method-p', trackP.toFixed(3));
        }

        const lang = LangSwitcher.getCurrent();

        metRefs.steps.forEach((st) => {
          const start = 0.08 + st.idx * 0.21;
          const end = start + 0.21;

          if (p < start) {
            st.stepEl.setAttribute('data-step-state', 'idle');
            if (st.node) st.node.setAttribute('data-node-state', 'pending');
            if (st.circle) st.circle.textContent = `0${st.idx + 1}`;
            if (st.wrap && st.wrap.classList.contains('is-typing')) {
              st.wrap.classList.remove('is-typing');
              clearTypedNode(st.typedEl);
              st.textNode = null;
              st.lastChars = -1;
            }
          } else if (p < end) {
            st.stepEl.setAttribute('data-step-state', 'active');
            if (st.node) st.node.setAttribute('data-node-state', 'active');
            if (st.circle) st.circle.textContent = `0${st.idx + 1}`;

            const baseP = st.wrap ? st.wrap.querySelector(`.method-desc-base[data-lang="${lang}"]`) : null;
            const fullText = baseP ? (baseP.textContent || '').trim() : '';
            const localP = sliceP(p, start + 0.02, end - 0.01);
            const chars = Math.min(fullText.length, Math.max(0, Math.round(localP * fullText.length)));

            if (st.wrap && st.typedEl && fullText) {
              if (!st.wrap.classList.contains('is-typing') || st.lastLang !== lang) {
                clearTypedNode(st.typedEl);
                st.textNode = document.createTextNode('');
                const cursor = document.createElement('span');
                cursor.className = 'jw-typewriter-cursor';
                cursor.setAttribute('aria-hidden', 'true');
                st.typedEl.appendChild(st.textNode);
                st.typedEl.appendChild(cursor);
                st.wrap.classList.add('is-typing');
                st.lastLang = lang;
                st.lastChars = -1;
              }
              if (st.lastChars !== chars && st.textNode) {
                st.textNode.nodeValue = fullText.slice(0, chars);
                st.lastChars = chars;
              }
            }
          } else {
            st.stepEl.setAttribute('data-step-state', 'completed');
            if (st.node) st.node.setAttribute('data-node-state', 'completed');
            if (st.circle) st.circle.textContent = '✓';
            if (st.wrap && st.wrap.classList.contains('is-typing')) {
              st.wrap.classList.remove('is-typing');
              clearTypedNode(st.typedEl);
              st.textNode = null;
              st.lastChars = -1;
            }
          }
        });

        if (prodReadyBadge) {
          prodReadyBadge.classList.toggle('is-live', p >= 0.94);
        }
      }

      function computeSceneProgress(sec, stageIdx) {
        const vh = window.innerHeight || 800;
        const rect = sec.getBoundingClientRect();
        const isDesktopSticky = window.innerWidth >= 1024;

        if (isDesktopSticky) {
          const topOffset = stageIdx === 1 ? 0 : 72;
          const scrollable = Math.max(1, sec.offsetHeight - (vh - topOffset));
          return clamp01((topOffset - rect.top) / scrollable);
        }

        // Móvil / Tablet (<1024px): progresión natural sin sticky bloqueante
        if (stageIdx === 1) {
          return clamp01(0.35 + (-rect.top / Math.max(1, rect.height * 0.45)) * 0.65);
        }
        return clamp01((vh * 0.88 - rect.top) / Math.max(1, rect.height * 0.72));
      }

      function sampleTargets() {
        const raw1 = heroSec ? computeSceneProgress(heroSec, 1) : 1;
        const raw2 = impactoSec ? computeSceneProgress(impactoSec, 2) : 1;
        const raw3 = difSec ? computeSceneProgress(difSec, 3) : 1;
        const raw4 = servSec ? computeSceneProgress(servSec, 4) : 1;
        const raw5 = metSec ? computeSceneProgress(metSec, 5) : 1;

        // Patrón Monotonic High-Water Mark: avanza 1 a 1 al bajar y nunca retrocede al subir (solo reinicia al recargar)
        maxProgress[1] = Math.max(maxProgress[1], raw1);
        maxProgress[2] = Math.max(maxProgress[2], raw2);
        maxProgress[3] = Math.max(maxProgress[3], raw3);
        maxProgress[4] = Math.max(maxProgress[4], raw4);
        maxProgress[5] = Math.max(maxProgress[5], raw5);

        if (maxProgress[5] >= 0.94) {
          maxProgress[1] = 1;
          maxProgress[2] = 1;
          maxProgress[3] = 1;
          maxProgress[4] = 1;
        }
      }

      function applyDisplay(instant) {
        let needsMore = false;
        for (let i = 1; i <= 5; i++) {
          const target = maxProgress[i];
          if (instant || displayProgress[i] >= target) {
            displayProgress[i] = target;
          } else {
            const diff = target - displayProgress[i];
            if (diff <= 0.002) {
              displayProgress[i] = target;
            } else {
              displayProgress[i] = Math.min(target, displayProgress[i] + Math.min(MAX_STEP_PER_FRAME, Math.max(0.006, diff * 0.22)));
              if (displayProgress[i] < target) needsMore = true;
            }
          }
        }

        renderHero(displayProgress[1]);
        renderImpacto(displayProgress[2]);
        renderDiferencial(displayProgress[3]);
        renderServicios(displayProgress[4]);
        renderMetodologia(displayProgress[5]);
        return needsMore;
      }

      let rafId = 0;
      function tickChase() {
        rafId = 0;
        sampleTargets();
        const needsMore = applyDisplay(false);
        if (needsMore) {
          rafId = requestAnimationFrame(tickChase);
        }
      }

      function scheduleRender() {
        sampleTargets();
        const needsMore = applyDisplay(false);
        if (needsMore && !rafId) {
          rafId = requestAnimationFrame(tickChase);
        }
      }

      function renderAll() {
        sampleTargets();
        applyDisplay(true);
      }

      on(window, 'scroll', scheduleRender, { passive: true });
      on(window, 'resize', throttle(scheduleRender, 120));

      // Nodos clicables de #jw-method-track: navegan al punto exacto del paso
      methodNodes.forEach((btn) => {
        on(btn, 'click', () => {
          const idx = (Number(btn.getAttribute('data-method-node')) || 1) - 1;
          if (window.innerWidth >= 1024 && metSec) {
            const vh = window.innerHeight || 800;
            const scrollable = Math.max(1, metSec.offsetHeight - (vh - 72));
            const targetP = Math.min(0.95, 0.29 + idx * 0.21);
            const targetY = Math.max(0, metSec.offsetTop - 72 + scrollable * targetP);
            window.scrollTo({ top: targetY, behavior: scrollBehavior() });
          } else {
            const target = $(`#mcard-${idx + 1}`);
            if (target) target.scrollIntoView({ behavior: scrollBehavior(), block: 'center' });
          }
        });
      });

      // Cambio de idioma ES <-> EN: re-renderiza el slice exacto en el nuevo idioma sin overlays huérfanos
      on(window, 'jw:langchange', () => {
        if (metRefs) {
          metRefs.steps.forEach((st) => {
            if (st.wrap) st.wrap.classList.remove('is-typing');
            clearTypedNode(st.typedEl);
            st.textNode = null;
            st.lastChars = -1;
            st.lastLang = '';
          });
        }
        renderAll();
      });

      renderAll();
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     8. BACK TO TOP BUTTON
     ───────────────────────────────────────────────────────────────────────────── */
  const BackToTop = (() => {
    function update() {
      const btn = $('#back-to-top');
      if (!btn) return;
      const show = window.scrollY > 500;
      btn.classList.toggle('visible', show);
    }

    function init() {
      const btn = $('#back-to-top');
      if (!btn) return;

      on(btn, 'click', () => {
        window.scrollTo({ top: 0, behavior: scrollBehavior() });
      });

      on(window, 'scroll', throttle(update, 100), { passive: true });
      update();
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     9. FORM VALIDATION & HANDLING
     ───────────────────────────────────────────────────────────────────────────── */
  const Forms = (() => {
    const TIMEOUT_MS = 15000;
    const t = (es, en) => (LangSwitcher.getCurrent() === 'es' ? es : en);

    function validateEmail(email) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function setStatus(el, message, type) {
      if (!el) return;
      el.textContent = message;
      el.className = type ? `form-message ${type}` : 'form-message';
      el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    }

    function clearFieldError(input) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
      const err = document.getElementById(`${input.id}-error`);
      if (err) err.remove();
    }

    function setFieldError(input, message) {
      clearFieldError(input);
      const err = document.createElement('p');
      err.id = `${input.id}-error`;
      err.className = 'field-error';
      err.textContent = message;
      const anchor = input.closest('.form-group--inline') || input;
      anchor.insertAdjacentElement('afterend', err);
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', err.id);
    }

    function fieldProblem(input) {
      const value = input.value.trim();
      if (input.required && !value) {
        return t('Este campo es obligatorio.', 'This field is required.');
      }
      if (input.type === 'email' && value && !validateEmail(value)) {
        return t('Ingresa un email válido.', 'Enter a valid email address.');
      }
      return '';
    }

    function validate(form) {
      let firstInvalid = null;
      $$('input:not([type="hidden"]):not(.hp-field), textarea, select', form).forEach(input => {
        const problem = fieldProblem(input);
        if (problem) {
          setFieldError(input, problem);
          if (!firstInvalid) firstInvalid = input;
        } else {
          clearFieldError(input);
        }
      });
      return firstInvalid;
    }

    function setLoading(form, loading) {
      form.dataset.submitting = loading ? 'true' : 'false';
      form.setAttribute('aria-busy', String(loading));
      $$('button[type="submit"]', form).forEach(btn => {
        btn.disabled = loading;
        btn.classList.toggle('is-loading', loading);
      });
    }

    async function submitForm(e, cfg) {
      e.preventDefault();
      const form = e.currentTarget;
      const statusEl = $(cfg.status);

      // Bloqueo contra doble envío
      if (form.dataset.submitting === 'true') return;

      // Honeypot: un bot rellenó el campo oculto
      const trap = form.querySelector('.hp-field');
      if (trap && trap.value) return;

      setStatus(statusEl, '', null);
      const firstInvalid = validate(form);
      if (firstInvalid) {
        setStatus(statusEl, t('Revisa los campos marcados e inténtalo de nuevo.', 'Please check the highlighted fields and try again.'), 'error');
        firstInvalid.focus();
        return;
      }

      setLoading(form, true);
      setStatus(statusEl, t('Enviando…', 'Sending…'), 'info');

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

      try {
        const useJson = typeof cfg.jsonPayload === 'function';
        const response = await fetch(form.action, {
          method: 'POST',
          body: useJson ? JSON.stringify(cfg.jsonPayload(form)) : new FormData(form),
          headers: useJson
            ? { 'Accept': 'application/json', 'Content-Type': 'application/json' }
            : { 'Accept': 'application/json' },
          signal: controller.signal
        });

        let responseData = null;
        try {
          responseData = await response.json();
        } catch (_) { /* respuesta sin JSON */ }

        if (!response.ok) {
          let detail = '';
          if (responseData) {
            detail = (responseData.errors || []).map(x => x.message).join(' ') || responseData.detail || '';
          }
          throw new Error(detail || `HTTP ${response.status}`);
        }

        const msg = (responseData && responseData.status === 'already_subscribed' && cfg.alreadyMsg)
          ? cfg.alreadyMsg()
          : cfg.successMsg();
        setStatus(statusEl, msg, 'success');
        form.reset();
        $$('input, textarea, select', form).forEach(clearFieldError);

        if (typeof gtag !== 'undefined') {
          gtag('event', 'submit_form', { event_category: cfg.category, event_label: cfg.label });
        }
      } catch (err) {
        const timedOut = err && err.name === 'AbortError';
        setStatus(statusEl, timedOut
          ? t('La solicitud tardó demasiado. Inténtalo de nuevo o escríbenos a contact@jw-solutions.com',
              'The request timed out. Try again or email us at contact@jw-solutions.com')
          : t('No pudimos enviar el formulario. Inténtalo de nuevo o escríbenos a contact@jw-solutions.com',
              'We could not send the form. Try again or email us at contact@jw-solutions.com'),
          'error');
      } finally {
        clearTimeout(timer);
        setLoading(form, false);
      }
    }

    function bind(selector, cfg) {
      const form = $(selector);
      if (!form) return;
      form.setAttribute('novalidate', '');
      on(form, 'submit', (e) => submitForm(e, cfg));

      $$('input[required], textarea[required], input[type="email"]', form).forEach(input => {
        on(input, 'blur', () => {
          const problem = fieldProblem(input);
          if (problem) setFieldError(input, problem);
          else clearFieldError(input);
        });
        on(input, 'input', () => {
          if (input.getAttribute('aria-invalid') === 'true' && !fieldProblem(input)) {
            clearFieldError(input);
          }
        });
      });
    }

    function init() {
      bind('#contact-form', {
        status: '#contact-message-status',
        category: 'contact',
        label: 'contact_form',
        successMsg: () => t('¡Mensaje enviado! Te contactaremos en menos de 24 horas.', 'Message sent! We will contact you within 24 hours.')
      });

      bind('#newsletter-form', {
        status: '#newsletter-message',
        category: 'newsletter',
        label: 'newsletter_subscribe',
        jsonPayload: (form) => ({
          email: (form.querySelector('input[name="email"]') || {}).value || '',
          lang: LangSwitcher.getCurrent(),
          channel: 'main-website',
          source: 'main-website',
          _gotcha: (form.querySelector('input[name="_gotcha"]') || {}).value || ''
        }),
        alreadyMsg: () => t('Ya estás suscrito a nuestro boletín semanal.', 'You are already subscribed to our weekly newsletter.'),
        successMsg: () => t('¡Gracias por suscribirte! Recibirás nuestros próximos artículos.', 'Thanks for subscribing! You will receive our upcoming articles.')
      });

      // Los mensajes de error ya renderizados quedarían en el idioma anterior
      on(window, 'jw:langchange', () => {
        $$('.field-error').forEach(el => el.remove());
        $$('[aria-invalid="true"]').forEach(el => {
          el.removeAttribute('aria-invalid');
          el.removeAttribute('aria-describedby');
        });
      });
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     10. SMOOTH SCROLL ANCHORS
     ───────────────────────────────────────────────────────────────────────────── */
  const SmoothScroll = (() => {
    function init() {
      $$('a[href^="#"]').forEach(anchor => {
        on(anchor, 'click', (e) => {
          const targetId = anchor.getAttribute('href');
          if (targetId === '#') return;

          const target = $(targetId);
          if (target) {
            e.preventDefault();
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
            const headerOffset = 80;
            const elementPosition = target.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.scrollY - headerOffset;

            window.scrollTo({
              top: offsetPosition,
              behavior: scrollBehavior()
            });

            // Update URL without jumping
            if (history.pushState) {
              history.pushState(null, null, targetId);
            }

            // Track anchor click
            if (typeof gtag !== 'undefined') {
              gtag('event', 'click', {
                event_category: 'navigation',
                event_label: targetId
              });
            }
          }
        });
      });
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     11. LAZY LOADING IMAGES (Fallback for older browsers)
     ───────────────────────────────────────────────────────────────────────────── */
  const LazyImages = (() => {
    function init() {
      if ('loading' in HTMLImageElement.prototype) {
        // Native lazy loading supported
        return;
      }

      // Fallback for older browsers
      const images = $$('img[loading="lazy"]');
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.src = img.dataset.src || img.src;
            img.removeAttribute('loading');
            imageObserver.unobserve(img);
          }
        });
      });

      images.forEach(img => imageObserver.observe(img));
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     12. CURRENT YEAR UPDATE
     ───────────────────────────────────────────────────────────────────────────── */
  const CurrentYear = (() => {
    function init() {
      const year = new Date().getFullYear();
      // Recorre nodos de texto (no innerHTML): re-parsear atributos style violaría la CSP
      $$('.footer-copyright').forEach(el => {
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        let node;
        while ((node = walker.nextNode())) {
          if (node.nodeValue.includes('2026')) node.nodeValue = node.nodeValue.replace('2026', year);
        }
      });
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     13. ANALYTICS EVENT TRACKING
     ───────────────────────────────────────────────────────────────────────────── */
  const Analytics = (() => {
    function trackEvent(category, action, label) {
      if (typeof gtag !== 'undefined') {
        gtag('event', action, {
          event_category: category,
          event_label: label
        });
      }
    }

    function init() {
      // Track CTA clicks
      $$('.btn--primary').forEach(btn => {
        on(btn, 'click', () => {
          trackEvent('engagement', 'cta_click', btn.textContent.trim().substring(0, 50));
        });
      });

      // Track service card clicks
      $$('.service-link').forEach(link => {
        on(link, 'click', () => {
          trackEvent('engagement', 'service_interest', link.closest('.service-card')?.querySelector('h3')?.textContent?.substring(0, 50));
        });
      });

      // Track tool/referral clicks
      $$('.tool-link:not(.tool-link--placeholder)').forEach(link => {
        on(link, 'click', () => {
          trackEvent('referral', 'tool_click', link.closest('.tool-card')?.querySelector('h3')?.textContent);
        });
      });
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     14. SERVICE WORKER (OPTIONAL - PWA READY)
     ───────────────────────────────────────────────────────────────────────────── */
  const PWA = (() => {
    function init() {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      }
    }
    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     15. CONSENTIMIENTO DE COOKIES + CARGA CONDICIONAL DE GA4
     ───────────────────────────────────────────────────────────────────────────── */
  const Consent = (() => {
    const KEY = 'jw_cookie_consent';
    const GA_ID = CONFIG.analytics.id;
    let memory = null;       // respaldo si localStorage no está disponible
    let gaLoaded = false;

    const t = (es, en) => (LangSwitcher.getCurrent() === 'es' ? es : en);

    function readCookie() {
      try {
        const parts = document.cookie ? document.cookie.split(';') : [];
        for (let i = 0; i < parts.length; i++) {
          const item = parts[i].trim();
          if (item.indexOf(KEY + '=') === 0) {
            const v = decodeURIComponent(item.slice(KEY.length + 1));
            if (v === 'granted' || v === 'denied') return v;
          }
        }
      } catch (e) { /* cookies no disponibles */ }
      return null;
    }

    function writeCookie(value) {
      try {
        const host = location.hostname || '';
        const isJwDomain = host === 'jw-solutions.com' || host.endsWith('.jw-solutions.com');
        let attrs = '; Max-Age=31536000; Path=/; SameSite=Lax';
        if (isJwDomain) attrs += '; Domain=.jw-solutions.com; Secure';
        else if (location.protocol === 'https:') attrs += '; Secure';
        document.cookie = KEY + '=' + encodeURIComponent(value) + attrs;
      } catch (e) { /* sin persistencia en cookie */ }
    }

    function read() {
      const fromCookie = readCookie();
      if (fromCookie) {
        try { localStorage.setItem(KEY, fromCookie); } catch (e) {}
        return fromCookie;
      }
      try {
        const v = localStorage.getItem(KEY);
        if (v === 'granted' || v === 'denied') {
          writeCookie(v);
          return v;
        }
      } catch (e) { /* almacenamiento bloqueado */ }
      return memory;
    }

    function write(value) {
      memory = value;
      writeCookie(value);
      try { localStorage.setItem(KEY, value); } catch (e) { /* sin persistencia */ }
    }

    // GA4 se inyecta únicamente tras el consentimiento explícito
    function loadGA() {
      window['ga-disable-' + GA_ID] = false;
      if (gaLoaded) return;
      gaLoaded = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
      document.head.appendChild(script);
      window.gtag('js', new Date());
      window.gtag('config', GA_ID);
    }

    function removeGACookies() {
      const host = location.hostname;
      const parts = host.split('.');
      const domains = ['', host, '.' + host];
      if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
      document.cookie.split(';').forEach(raw => {
        const name = raw.split('=')[0].trim();
        if (name === '_ga' || name === '_gid' || name === '_gat' || name.indexOf('_ga_') === 0) {
          domains.forEach(d => {
            document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
          });
        }
      });
    }

    function bannerEl() { return $('#cookie-banner'); }

    function syncBannerSpace() {
      const banner = bannerEl();
      if (!banner) return;
      const open = !banner.hidden;
      document.body.classList.toggle('cookie-banner-open', open);
      document.documentElement.style.setProperty('--banner-h', open ? banner.offsetHeight + 'px' : '0px');
    }

    function renderStatus() {
      const value = read();
      const msg = value === 'granted'
        ? t('Estado actual: analíticas aceptadas.', 'Current status: analytics accepted.')
        : value === 'denied'
          ? t('Estado actual: analíticas rechazadas.', 'Current status: analytics rejected.')
          : t('Estado actual: sin decisión (analíticas desactivadas).', 'Current status: no choice yet (analytics off).');
      $$('[data-consent-status]').forEach(el => { el.textContent = msg; });
    }

    function apply(value) {
      const banner = bannerEl();
      // Evita perder el foco cuando el botón pulsado desaparece con el banner
      if (banner && banner.contains(document.activeElement)) {
        const main = $('#main');
        if (main) main.focus({ preventScroll: true });
      }

      write(value);
      if (value === 'granted') {
        loadGA();
      } else {
        window['ga-disable-' + GA_ID] = true;
        removeGACookies();
      }
      if (banner) banner.hidden = true;
      syncBannerSpace();
      renderStatus();
    }

    function init() {
      const value = read();
      if (value === 'granted') loadGA();

      const banner = bannerEl();
      if (banner && !value) {
        banner.hidden = false;
        syncBannerSpace();
      }
      renderStatus();

      on(document, 'click', (e) => {
        const btn = e.target.closest('[data-consent]');
        if (!btn) return;
        apply(btn.getAttribute('data-consent') === 'accept' ? 'granted' : 'denied');
      });

      on(window, 'jw:langchange', () => { renderStatus(); syncBannerSpace(); });
      on(window, 'resize', throttle(syncBannerSpace, 250));
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     16. MODALES LEGALES (diálogo accesible)
     ───────────────────────────────────────────────────────────────────────────── */
  const LegalModals = (() => {
    const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
    let active = null;
    let opener = null;

    function dialogOf(modal) { return modal.querySelector('[role="dialog"]'); }

    function focusables(root) {
      return $$(FOCUSABLE, root).filter(el => el.getClientRects().length > 0);
    }

    function open(id, trigger) {
      const modal = document.getElementById('modal-' + id);
      if (!modal) return;
      if (active) close(true);
      opener = trigger;
      active = modal;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      const dialog = dialogOf(modal);
      dialog.scrollTop = 0;
      dialog.focus();
    }

    function close(silent) {
      if (!active) return;
      active.hidden = true;
      active = null;
      document.body.style.overflow = '';
      if (!silent) {
        const visible = opener && document.contains(opener) && opener.getClientRects().length > 0;
        const target = visible ? opener : $('#main');
        if (target) target.focus({ preventScroll: true });
      }
      opener = null;
    }

    function trapTab(e) {
      const dialog = dialogOf(active);
      const items = focusables(dialog);
      if (items.length === 0) {
        e.preventDefault();
        dialog.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (e.shiftKey && (current === first || current === dialog)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      } else if (!dialog.contains(current)) {
        e.preventDefault();
        first.focus();
      }
    }

    function init() {
      on(document, 'click', (e) => {
        const trigger = e.target.closest('[data-legal]');
        if (trigger) {
          e.preventDefault();
          open(trigger.getAttribute('data-legal'), trigger);
          return;
        }
        if (!active) return;
        if (e.target.closest('[data-modal-close]') || e.target === active) close();
      });

      on(document, 'keydown', (e) => {
        if (!active) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          close();
        } else if (e.key === 'Tab') {
          trapTab(e);
        }
      });
    }

    return { init, open, close };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     16b. CALCULADORA DE CAMBIO MONETARIO (VES / USD / EUR)
     ───────────────────────────────────────────────────────────────────────────── */
  const FxCalculator = (() => {
    const SITE = 'https://jw-solutions.com';
    // Orden estricto de tarjetas. `cur` = divisa cotizada en VES. 'avg' se calcula (no viene de la API).
    const DEFS = [
      { id: 'bcv', cur: 'USD', accent: '#FFB800', demo: 880.12, name: { es: 'Oficial BCV', en: 'Official BCV' },
        label: { es: 'Dólar · Banco Central de Venezuela', en: 'US Dollar · Central Bank of Venezuela' }, tagL: { es: 'OFICIAL', en: 'OFFICIAL' },
        source: { es: 'Fuente: DolarApi · oficial', en: 'Source: DolarApi · official' } },
      { id: 'eur', cur: 'EUR', accent: '#34D399', demo: 991.16, name: { es: 'Euro BCV', en: 'Euro BCV' },
        label: { es: 'Euro · Banco Central de Venezuela', en: 'Euro · Central Bank of Venezuela' }, tagL: { es: 'OFICIAL', en: 'OFFICIAL' },
        source: { es: 'Fuente: DolarApi · euro oficial', en: 'Source: DolarApi · official euro' } },
      { id: 'p2p', cur: 'USD', accent: '#A78BFA', demo: 997.95, name: { es: 'Binance P2P', en: 'Binance P2P' },
        label: { es: 'Referencia cripto / P2P', en: 'Crypto / P2P reference' }, tagL: { es: 'CRIPTO', en: 'CRYPTO' },
        source: { es: 'Fuente: DolarApi · paralelo (P2P)', en: 'Source: DolarApi · parallel (P2P)' } },
      { id: 'avg', cur: 'USD', accent: '#38BDF8', demo: 0, name: { es: 'Promedio', en: 'Average' },
        label: { es: 'Media de BCV, Euro BCV y P2P', en: 'Mean of BCV, Euro BCV and P2P' }, tagL: { es: 'PROMEDIO', en: 'AVERAGE' },
        source: { es: 'Calculado: (BCV + Euro + P2P) ÷ 3', en: 'Calculated: (BCV + Euro + P2P) ÷ 3' } }
    ];
    const TXT = {
      es: { live: 'En Vivo', demo: 'Datos DEMO', loading: 'Consultando…', enter: 'Ingresa un monto', eq: 'Equivalente calculado', amt: 'Monto a convertir',
        upd: 'Actualizado', copied: 'Resumen copiado', copyFail: 'No se pudo copiar', none: 'Selecciona al menos una tasa',
        shared: 'Solicitud de compartir enviada.', cancelled: 'Compartir cancelado.', dl: 'Imagen PNG descargada.',
        noShare: 'El navegador no admite compartir archivos: se descargó el PNG y se copió el resumen.',
        shareFail: 'No se pudo compartir. Usa Descargar PNG o Copiar resumen.', imgFail: 'No se pudo generar la imagen.',
        sub: 'Referencias de cambio Venezuela', title: 'RateCents · Monitor de Tasas', tool: 'RateCents · Calculadora de Cambio Monetario (ratecents.jw-solutions.com)',
        warn: 'Tasas de referencia informativa. Verifica antes de realizar una operación.', gen: 'Generado por JW-SOLUTIONS' },
      en: { live: 'Live', demo: 'DEMO data', loading: 'Fetching…', enter: 'Enter an amount', eq: 'Calculated equivalent', amt: 'Amount to convert',
        upd: 'Updated', copied: 'Summary copied', copyFail: 'Could not copy', none: 'Select at least one rate',
        shared: 'Share request sent.', cancelled: 'Share cancelled.', dl: 'PNG image downloaded.',
        noShare: 'This browser cannot share files: the PNG was downloaded and the summary copied.',
        shareFail: 'Could not share. Use Download PNG or Copy summary.', imgFail: 'Could not generate the image.',
        sub: 'Venezuela exchange references', title: 'RateCents · Rates Monitor', tool: 'RateCents · Currency Exchange Calculator (ratecents.jw-solutions.com)',
        warn: 'Informational reference rates. Verify before making a transaction.', gen: 'Generated by JW-SOLUTIONS' }
    };
    const fmt = new Intl.NumberFormat('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    let root, amount, mode, grid, statusEl, statusText, updatedEl, amountLine;
    let shareEl, pickerList, warnEl, previewImg, noteEl, shareBtn, dlBtn, copyBtn;
    let rates = [];
    let state = 'loading';
    let started = false;
    const selected = new Set(DEFS.map(d => d.id));
    let blob = null, blobUrl = null, token = 0;

    const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
    const nowIso = () => new Date().toISOString();
    const withAverage = (list) => {
      const avg = list.find(r => r.id === 'avg');
      const parts = ['bcv', 'eur', 'p2p'].map(id => list.find(r => r.id === id).value);
      avg.value = parts.reduce((a, b) => a + b, 0) / 3; // Promedio = (Oficial BCV + Euro BCV + Binance P2P) / 3
      return list;
    };
    const demoRates = () => withAverage(DEFS.map(d => ({ id: d.id, value: d.demo, updated: nowIso(), live: false })));
    const def = (id) => DEFS.find(d => d.id === id);
    const toVes = () => mode.value === 'USD';
    // USD/EUR → VES: monto × tasa · VES → USD/EUR: monto ÷ tasa (la divisa la define cada tarjeta)
    const resultText = (amt, r) => (toVes() ? `${fmt.format(amt * r.value)} VES` : `${fmt.format(amt / r.value)} ${def(r.id).cur}`);
    const perText = (d) => `VES ${lang() === 'en' ? 'per 1' : 'por 1'} ${d.cur}`;
    const eqLabel = (amt, r) => (amt === null ? TXT[lang()].eq : `${fmt.format(amt)} ${toVes() ? def(r.id).cur : 'VES'} =`);
    const amountText = (amt) => `${TXT[lang()].amt}: ${fmt.format(amt)} ${toVes() ? 'USD / EUR' : 'VES'}`;
    const chosen = () => rates.filter(r => selected.has(r.id));

    // Acepta coma decimal (es-VE) y punto; si hay ambos, el punto es separador de miles.
    function parseAmount(raw) {
      let v = String(raw ?? '').trim().replace(/\s+/g, '').replace(/[^0-9,.]/g, '');
      if (!v) return null;
      const comma = v.includes(','), dot = v.includes('.');
      if (comma && dot) v = v.replace(/\./g, '').replace(',', '.');
      else if (comma) v = v.replace(',', '.');
      else if (/^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, ''); // "100.000" = cien mil (miles es-VE)
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? n : null;
    }

    function fmtDateTime(value) {
      const d = value ? new Date(value) : new Date();
      if (Number.isNaN(d.getTime())) return '';
      return d.toLocaleString(lang() === 'en' ? 'en-US' : 'es-VE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true });
    }

    function el(tag, cls, text) {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text !== undefined) n.textContent = text;
      return n;
    }

    function render() {
      const L = TXT[lang()];
      const amt = parseAmount(amount.value);
      statusEl.dataset.state = state;
      statusText.textContent = L[state];
      grid.textContent = '';
      rates.forEach((r) => {
        const d = def(r.id);
        const card = el('article', 'fx-card');
        card.style.setProperty('--fx-accent', d.accent);
        const top = el('div', 'fx-card-top');
        const head = el('div');
        head.append(el('h4', 'fx-card-name', d.name[lang()]), el('p', 'fx-card-label', d.label[lang()]));
        top.append(head, el('span', 'fx-tag', d.tagL[lang()]));
        const foot = el('div', 'fx-card-foot');
        foot.append(el('span', 'fx-card-source', r.live ? d.source[lang()] : `Demo · ${d.name[lang()]}`), el('span', '', fmtDateTime(r.updated)));
        card.append(top, el('p', 'fx-card-rate', `${fmt.format(r.value)} VES`), el('div', 'fx-card-unit', perText(d)), el('div', 'fx-card-sep'),
          el('div', 'fx-card-eqlabel', eqLabel(amt, r)), el('p', 'fx-card-result', amt === null ? L.enter : resultText(amt, r)), foot);
        grid.append(card);
      });
      const newest = rates.reduce((m, r) => (r.updated && r.updated > m ? r.updated : m), '');
      amountLine.textContent = amt === null ? '' : amountText(amt);
      updatedEl.textContent = `${L.upd}: ${fmtDateTime(newest || null)}`;
    }

    async function load() {
      state = 'loading';
      render();
      const base = (root.dataset.apiUrl || '').replace(/\/$/, '');
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 9000);
      try {
        const get = async (path) => {
          const res = await fetch(`${base}/${path}`, { headers: { Accept: 'application/json' }, cache: 'no-store', signal: ctrl.signal });
          if (!res.ok) throw new Error('HTTP ' + res.status);
          const data = await res.json();
          return Array.isArray(data) ? data : [];
        };
        const [usd, eur] = await Promise.all([get('dolares'), get('euros')]);
        const next = demoRates();
        let hits = 0;
        const apply = (id, list, fuente) => {
          const it = list.find(x => x.fuente === fuente);
          const value = it ? Number(it.promedio) : NaN;
          const slot = next.find(r => r.id === id);
          if (slot && Number.isFinite(value) && value > 0) { slot.value = value; slot.updated = it.fechaActualizacion || slot.updated; slot.live = true; hits++; }
        };
        apply('bcv', usd, 'oficial');      // Oficial BCV
        apply('eur', eur, 'oficial');      // Euro BCV
        apply('p2p', usd, 'paralelo');     // Binance P2P (DolarApi no expone Binance directo; el paralelo es la referencia P2P)
        if (hits < 3) throw new Error('incomplete'); // las 3 tasas base deben ser reales para publicar el promedio en vivo
        const avg = withAverage(next).find(r => r.id === 'avg');
        avg.live = true;
        avg.updated = next.filter(r => r.id !== 'avg').reduce((m, r) => (r.updated > m ? r.updated : m), '');
        rates = next;
        state = 'live';
      } catch (e) {
        rates = demoRates();
        state = 'demo';
      } finally {
        clearTimeout(timer);
      }
      render();
    }

    // Texto para portapapeles / compartir: la URL va en texto plano para que las apps la vuelvan clickeable.
    function summary() {
      const amt = parseAmount(amount.value);
      const en = lang() === 'en';
      const lines = [`📊 ${en ? 'Rates Monitor' : 'Monitor de Tasas'} · JW-SOLUTIONS`, `📅 ${fmtDateTime(null)}`, ''];
      if (amt !== null) lines.push(amountText(amt));
      chosen().forEach(r => {
        lines.push(`▪️ ${def(r.id).name[lang()]}: ${amt !== null ? resultText(amt, r) : `1 ${def(r.id).cur} = ${fmt.format(r.value)} VES`}`);
      });
      lines.push('', `👉 ${en ? 'Calculate your exchange live here' : 'Calcula tu cambio en vivo aquí'}: ${SITE}`);
      return lines.join('\n');
    }

    const esc = (v) => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);

    // SVG 1080px de ancho → PNG con Canvas; la altura se ajusta a la cantidad de tarjetas elegidas.
    async function createShareImage(list) {
      const L = TXT[lang()];
      const amt = parseAmount(amount.value);
      const W = 1080, rowStart = 380, rowGap = 205, footerH = 250;
      const H = rowStart + list.length * rowGap + footerH;
      const F = 'font-family="Arial, sans-serif"';
      const rows = list.map((r, i) => {
        const d = def(r.id), y = rowStart + i * rowGap;
        const eq = amt === null ? '—' : resultText(amt, r);
        return `
          <rect x="72" y="${y}" width="936" height="${rowGap - 20}" rx="28" fill="#1E293B" stroke="#334155" stroke-width="2"/>
          <rect x="72" y="${y}" width="10" height="${rowGap - 20}" rx="5" fill="${esc(d.accent)}"/>
          <text x="116" y="${y + 58}" ${F} font-size="36" font-weight="700" fill="#FFFFFF">${esc(d.name[lang()])}</text>
          <text x="116" y="${y + 95}" ${F} font-size="21" fill="#94A3B8">${esc(d.label[lang()])}</text>
          <text x="965" y="${y + 58}" text-anchor="end" ${F} font-size="38" font-weight="700" fill="#FFFFFF">${esc(fmt.format(r.value))}</text>
          <text x="965" y="${y + 95}" text-anchor="end" ${F} font-size="18" fill="#94A3B8">${esc(perText(d))}</text>
          <path d="M116 ${y + 120}H964" stroke="#334155" stroke-width="2"/>
          <text x="116" y="${y + 160}" ${F} font-size="22" fill="#94A3B8">${esc(eqLabel(amt, r))}</text>
          <text x="965" y="${y + 163}" text-anchor="end" ${F} font-size="42" font-weight="700" fill="#FFB800">${esc(eq)}</text>`;
      }).join('');
      const fy = rowStart + list.length * rowGap + 22;
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
          <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#121824"/><stop offset="1" stop-color="#0B0F17"/></linearGradient></defs>
          <rect width="${W}" height="${H}" fill="#0B0F17"/>
          <rect width="${W}" height="330" fill="url(#g)"/>
          <rect y="326" width="${W}" height="4" fill="#FFB800"/>
          <circle cx="980" cy="40" r="190" fill="#FFB800" opacity=".07"/>
          <text x="72" y="130" ${F} font-size="58" font-weight="800" fill="#FFFFFF">JW<tspan fill="#FFB800">-</tspan>SOLUTIONS</text>
          <text x="72" y="215" ${F} font-size="44" font-weight="700" fill="#FFFFFF">${esc(L.title)}</text>
          <text x="72" y="266" ${F} font-size="25" fill="#CBD5E1">${esc(L.title + ' · ' + L.sub)}</text>
          ${amt === null ? '' : `<text x="72" y="310" ${F} font-size="24" font-weight="700" fill="#FFB800">${esc(amountText(amt))}</text>`}
          <text x="1008" y="310" text-anchor="end" ${F} font-size="18" fill="#94A3B8">${esc(fmtDateTime(null))}</text>
          ${rows}
          <path d="M72 ${fy}H1008" stroke="#334155" stroke-width="2"/>
          <text x="72" y="${fy + 48}" ${F} font-size="26" font-weight="700" fill="#FFFFFF">${esc(L.gen)} · ${SITE}</text>
          <text x="72" y="${fy + 90}" ${F} font-size="22" fill="#94A3B8">${esc(L.tool)}</text>
          <text x="72" y="${fy + 128}" ${F} font-size="19" fill="#64748B">${esc(L.warn)}</text>
        </svg>`;
      // data: URL (la CSP del sitio no permite blob: en img-src)
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      {
        await new Promise((ok, ko) => { img.onload = ok; img.onerror = () => ko(new Error(L.imgFail)); });
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        canvas.getContext('2d').drawImage(img, 0, 0, W, H);
        const out = await new Promise(ok => canvas.toBlob(ok, 'image/png'));
        if (!out) throw new Error(L.imgFail);
        return { blob: out, dataUrl: canvas.toDataURL('image/png') };
      }
    }

    const setNote = (t) => { noteEl.textContent = t || ''; };

    async function refreshPreview() {
      const L = TXT[lang()];
      const list = chosen();
      const none = list.length === 0;
      [shareBtn, dlBtn, copyBtn].forEach(b => { b.disabled = none; });
      warnEl.hidden = !none;
      warnEl.textContent = none ? L.none : '';
      if (none) { token++; previewImg.removeAttribute('src'); previewImg.hidden = true; blob = null; return; }
      const mine = ++token;
      try {
        const out = await createShareImage(list);
        if (mine !== token) return;
        blob = out.blob;
        if (blobUrl) URL.revokeObjectURL(blobUrl);
        blobUrl = URL.createObjectURL(out.blob);
        previewImg.src = out.dataUrl;
        previewImg.hidden = false;
        setNote('');
      } catch (e) {
        if (mine === token) setNote(e.message || L.imgFail);
      }
    }

    function buildPicker() {
      pickerList.textContent = '';
      DEFS.forEach(d => {
        const label = el('label', 'fx-check');
        const input = el('input');
        input.type = 'checkbox'; input.value = d.id; input.checked = selected.has(d.id);
        input.addEventListener('change', () => {
          if (input.checked) selected.add(d.id); else selected.delete(d.id);
          refreshPreview();
        });
        label.append(input, el('span', 'fx-check-box'), el('span', 'fx-check-text', d.name[lang()]));
        pickerList.append(label);
      });
    }

    function openShare() {
      buildPicker();
      shareEl.hidden = false;
      root.inert = true;
      setNote('');
      refreshPreview();
      const first = pickerList.querySelector('input');
      if (first) first.focus();
    }

    function closeShare() {
      if (shareEl.hidden) return;
      shareEl.hidden = true;
      root.inert = false;
      token++;
      const opener = $('#fx-share-open');
      if (opener) opener.focus();
    }

    function download() {
      if (!blob || !blobUrl) return;
      const a = document.createElement('a');
      a.href = blobUrl; a.download = 'tasas-de-cambio-jw-solutions.png'; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      setNote(TXT[lang()].dl);
    }

    async function copy() {
      const L = TXT[lang()];
      try { await navigator.clipboard.writeText(summary()); setNote(L.copied); } catch (e) { setNote(L.copyFail); }
    }

    async function shareImage() {
      const L = TXT[lang()];
      if (!blob) return;
      const file = new File([blob], 'tasas-de-cambio-jw-solutions.png', { type: 'image/png' });
      try {
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: lang() === 'en' ? 'Exchange rates' : 'Tasas de cambio', text: summary() });
          setNote(L.shared);
        } else {
          download();
          await copy();
          setNote(L.noShare);
        }
      } catch (e) {
        setNote(e && e.name === 'AbortError' ? L.cancelled : L.shareFail);
      }
    }

    function ensureLoaded() {
      if (!root) return;
      closeShare();
      if (!started) {
        started = true;
        load();
      }
    }

    function init() {
      root = $('#fx-calc');
      if (!root) return;
      amount = $('#fx-amount'); mode = $('#fx-mode'); grid = $('#fx-grid'); updatedEl = $('#fx-updated'); amountLine = $('#fx-amount-line');
      statusEl = $('#fx-status'); statusText = $('#fx-status-text');
      shareEl = $('#fx-share-modal'); pickerList = $('#fx-picker-list'); warnEl = $('#fx-warn'); previewImg = $('#fx-preview'); noteEl = $('#fx-note');
      shareBtn = $('#fx-share-native'); dlBtn = $('#fx-download'); copyBtn = $('#fx-copy');
      rates = demoRates();
      render();
      // Las tasas se consultan al abrir la modal por primera vez
      on(document, 'click', (e) => {
        if (e.target.closest('[data-legal="tool-fx"]')) ensureLoaded();
        if (e.target.closest('[data-modal-close]')) { shareEl.hidden = true; root.inert = false; token++; }
        if (e.target.closest('#lang-toggle')) setTimeout(() => { render(); if (!shareEl.hidden) { buildPicker(); refreshPreview(); } }, 0);
      });
      // Escape cierra primero la vista previa (captura: antes que el cierre de la modal principal)
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !shareEl.hidden) { e.preventDefault(); e.stopImmediatePropagation(); closeShare(); }
      }, true);
      on(amount, 'input', render);
      on(amount, 'blur', () => { const v = parseAmount(amount.value); if (v !== null) amount.value = fmt.format(v); });
      on(amount, 'focus', () => { const v = parseAmount(amount.value); if (v !== null) amount.value = String(v).replace('.', ','); amount.select(); });
      on(mode, 'change', render);
      on($('#fx-share-open'), 'click', openShare);
      on($('#fx-share-close'), 'click', closeShare);
      on(shareBtn, 'click', shareImage);
      on(dlBtn, 'click', download);
      on(copyBtn, 'click', copy);
    }

    return { init, ensureLoaded };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     16c. ACCESO RÁPIDO A LA CALCULADORA (deep link #calculadora + anclar/instalar)
     ───────────────────────────────────────────────────────────────────────────── */
  const FxQuickAccess = (() => {
    const HASHES = ['#calculadora', '#fx-calc'];
    const HINTS = {
      es: {
        ios: 'En Safari: pulsa Compartir ⎘ y luego «Añadir a la pantalla de inicio» ➕, o abre directo https://ratecents.jw-solutions.com/.',
        other: 'Abre el menú del navegador y elige «Instalar app» o «Añadir a la pantalla de inicio». Para volver rápido, guarda en favoritos: https://ratecents.jw-solutions.com/',
        done: 'Acceso rápido instalado.'
      },
      en: {
        ios: 'In Safari: tap Share ⎘ and then “Add to Home Screen” ➕, or open https://ratecents.jw-solutions.com/ directly.',
        other: 'Open the browser menu and choose “Install app” or “Add to Home Screen”. To return quickly, bookmark: https://ratecents.jw-solutions.com/',
        done: 'Quick access installed.'
      }
    };
    let deferred = null;

    function lang() { return document.documentElement.lang === 'en' ? 'en' : 'es'; }

    function isStandalone() {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    }

    // Modo calculadora a pantalla completa: oculta el sitio y deja solo la modal (desacoplado de #herramientas)
    function openFromHash() {
      if (!HASHES.includes(window.location.hash.toLowerCase()) && !isStandalone()) return;
      const modal = $('#modal-tool-fx');
      if (!modal) return;
      document.body.classList.add('standalone-calc-active');
      if (modal.hidden) {
        LegalModals.open('tool-fx', null);
        FxCalculator.ensureLoaded();
      }
      document.body.style.overflow = 'hidden';
      if (!modal.dataset.standaloneWatch) {
        modal.dataset.standaloneWatch = '1';
        // Al cerrar la modal se restaura el sitio normal
        new MutationObserver(() => {
          if (modal.hidden) document.body.classList.remove('standalone-calc-active');
        }).observe(modal, { attributes: true, attributeFilter: ['hidden'] });
      }
    }

    function hint(text) {
      const el = $('#fx-pin-hint');
      if (!el) return;
      el.textContent = text;
      el.hidden = false;
    }

    async function pin() {
      if (deferred) {
        const evt = deferred;
        deferred = null;
        evt.prompt();
        try {
          const choice = await evt.userChoice;
          if (choice && choice.outcome === 'accepted') hint(HINTS[lang()].done);
        } catch (e) { /* prompt cancelado */ }
        return;
      }
      const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      hint(HINTS[lang()][ios ? 'ios' : 'other']);
    }

    function init() {
      window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; });
      window.addEventListener('appinstalled', () => { deferred = null; hint(HINTS[lang()].done); });
      on($('#fx-pin'), 'click', pin);
      on(window, 'hashchange', openFromHash);
      openFromHash();
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     17. BARRA INFERIOR MÓVIL (Thumb Zone)
     ───────────────────────────────────────────────────────────────────────────── */
  const MobileCTABar = (() => {
    function init() {
      const bar = $('#mobile-cta-bar');
      if (!bar || !('IntersectionObserver' in window)) return;

      // Se oculta cuando el formulario de contacto o el footer ya están a la vista
      const visible = new Set();
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        bar.classList.toggle('is-hidden', visible.size > 0);
      }, { threshold: 0, rootMargin: '0px 0px -96px 0px' });

      ['#contacto', '#footer'].forEach(sel => {
        const el = $(sel);
        if (el) observer.observe(el);
      });
    }

    return { init };
  })();

  /* ─────────────────────────────────────────────────────────────────────────────
     INICIALIZACIÓN GLOBAL
     ───────────────────────────────────────────────────────────────────────────── */
  function init() {
    // Wait for DOM ready
    if (document.readyState === 'loading') {
      on(document, 'DOMContentLoaded', runInit);
    } else {
      runInit();
    }
  }

  /* ─────────────────────────────────────────────────────────────────────────────
     ARTÍCULOS DESTACADOS (Vitrina Editorial estilo Android Authority)
     Regenera #featured-articles (Bento 1+2), #editorial-filters y #editorial-insights-list
     (Top Insights 1-5) desde content/articles.json usando solo createElement + textContent.
     Si el fetch falla se conserva el respaldo HTML estático.
     ───────────────────────────────────────────────────────────────────────────── */
  const Featured = (() => {
    const DEFAULT_MAX = 12;
    const FALLBACK_OG = 'assets/og-image.jpg';
    const CATEGORY_EN = {
      'Integración de Datos': 'Data Integration',
      'Automatización': 'Automation',
      'SEO Local': 'Local SEO',
      'Power BI': 'Power BI'
    };

    let allItems = [];
    let activeCategory = 'all';
    let isRendering = false;

    function el(tag, className, text, attrs) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined && text !== null && text !== '') node.textContent = text;
      if (attrs) Object.keys(attrs).forEach(k => node.setAttribute(k, attrs[k]));
      return node;
    }

    function categoryLabel(tag, lang) {
      if (lang === 'en') return CATEGORY_EN[tag] || tag;
      return tag;
    }

    function formatDate(iso, lang) {
      const [y, m, d] = iso.split('-').map(Number);
      const months = {
        es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
        en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
      };
      return `${String(d).padStart(2, '0')} ${months[lang][m - 1]} ${y}`;
    }

    function resolveOgImage(article, lang) {
      if (article.ogImage) return article.ogImage;
      return `assets/images/og/blog/${encodeURIComponent(article.slug)}-${lang}.png`;
    }

    function createArticleImg(article, lang, className, altText) {
      const img = el('img', className, null, {
        src: resolveOgImage(article, lang),
        alt: altText,
        width: '1200',
        height: '630',
        loading: 'lazy',
        decoding: 'async'
      });
      img.addEventListener('error', () => {
        if (img.dataset.fallbackApplied === '1') return;
        img.dataset.fallbackApplied = '1';
        img.src = FALLBACK_OG;
      });
      return img;
    }

    function createMeta(article, lang, includeReadTime) {
      const meta = el('div', 'aa-meta');
      meta.append(el('span', 'aa-cat-badge', categoryLabel(article.tag, lang)));
      meta.append(el('time', null, formatDate(article.date, 'es'), { datetime: article.date, 'data-lang': 'es' }));
      meta.append(el('time', null, formatDate(article.date, 'en'), { datetime: article.date, 'data-lang': 'en' }));
      if (includeReadTime) {
        const mins = Number(article.readTime) || 5;
        meta.append(el('span', null, `${mins} min lectura`, { 'data-lang': 'es' }));
        meta.append(el('span', null, `${mins} min read`, { 'data-lang': 'en' }));
      }
      return meta;
    }

    function createReadMoreLinks(href, article) {
      const frag = document.createDocumentFragment();
      [['es', 'Leer artículo', 'Leer artículo: '], ['en', 'Read article', 'Read article: ']].forEach(([lang, label, prefix]) => {
        const link = el('a', 'aa-read-link', null, {
          href,
          'data-lang': lang,
          'aria-label': prefix + article[lang].title
        });
        link.append(document.createTextNode(`${label} `));
        link.append(el('i', 'fas fa-arrow-right', null, { 'aria-hidden': 'true' }));
        frag.append(link);
      });
      return frag;
    }

    function buildLeadCard(article, lang) {
      const href = `blog/${encodeURIComponent(article.slug)}/`;
      const card = el('article', 'aa-bento-lead blog-card');

      const mediaLink = el('a', 'aa-media-link', null, { href });
      mediaLink.append(createArticleImg(article, lang, 'aa-media-img', article[lang].title));
      card.append(mediaLink);

      const body = el('div', 'aa-bento-body');
      body.append(createMeta(article, lang, true));

      ['es', 'en'].forEach(l => {
        const h3 = el('h3', 'aa-lead-title', null, { 'data-lang': l });
        h3.append(el('a', null, article[l].title, { href }));
        body.append(h3);
      });

      ['es', 'en'].forEach(l => {
        body.append(el('p', 'aa-excerpt', article[l].excerpt, { 'data-lang': l }));
      });

      body.append(createReadMoreLinks(href, article));
      card.append(body);
      return card;
    }

    function buildSubCard(article, lang) {
      const href = `blog/${encodeURIComponent(article.slug)}/`;
      const card = el('article', 'aa-bento-subcard blog-card');

      const mediaLink = el('a', 'aa-media-link', null, { href });
      mediaLink.append(createArticleImg(article, lang, 'aa-media-img', article[lang].title));
      card.append(mediaLink);

      const body = el('div', 'aa-sub-body');
      body.append(createMeta(article, lang, false));

      ['es', 'en'].forEach(l => {
        const h3 = el('h3', 'aa-sub-title', null, { 'data-lang': l });
        h3.append(el('a', null, article[l].title, { href }));
        body.append(h3);
      });

      body.append(createReadMoreLinks(href, article));
      card.append(body);
      return card;
    }

    function renderFilters(items) {
      const container = $('#editorial-filters');
      if (!container) return;
      container.textContent = '';

      const categories = [];
      items.forEach(a => {
        if (a.tag && !categories.includes(a.tag)) categories.push(a.tag);
      });

      const createPill = (key, labelEs, labelEn) => {
        const btn = el('button', 'aa-pill', null, {
          type: 'button',
          'data-category': key,
          'aria-pressed': String(activeCategory === key)
        });
        btn.append(el('span', null, labelEs, { 'data-lang': 'es' }));
        btn.append(el('span', null, labelEn, { 'data-lang': 'en' }));
        on(btn, 'click', () => {
          if (activeCategory === key) return;
          activeCategory = key;
          $$('.aa-pill', container).forEach(p => {
            p.setAttribute('aria-pressed', String(p.getAttribute('data-category') === activeCategory));
          });
          renderShowcase(true);
        });
        return btn;
      };

      container.append(createPill('all', 'Todos', 'All'));
      categories.forEach(tag => {
        container.append(createPill(tag, tag, categoryLabel(tag, 'en')));
      });
    }

    function renderInsights(items, lang) {
      const list = $('#editorial-insights-list');
      if (!list) return;
      list.textContent = '';

      const topList = items.slice(0, Math.min(items.length, 5));
      topList.forEach((article, idx) => {
        const href = `blog/${encodeURIComponent(article.slug)}/`;
        const li = el('li', 'aa-insight-item');
        li.append(el('span', 'aa-insight-rank', String(idx + 1), { 'aria-hidden': 'true' }));

        const thumbLink = el('a', 'aa-insight-thumb-link', null, {
          href,
          tabindex: '-1',
          'aria-hidden': 'true'
        });
        thumbLink.append(createArticleImg(article, lang, 'aa-insight-thumb', ''));
        li.append(thumbLink);

        const content = el('div', 'aa-insight-content');
        content.append(el('span', 'aa-cat-badge', categoryLabel(article.tag, lang)));
        ['es', 'en'].forEach(l => {
          const h4 = el('h4', 'aa-insight-title', null, { 'data-lang': l });
          h4.append(el('a', null, article[l].title, { href }));
          content.append(h4);
        });
        li.append(content);
        list.append(li);
      });
    }

    function updateStatus(filtered, lang, announce) {
      const status = $('#editorial-status');
      if (!status) return;
      if (!announce) {
        status.textContent = '';
        return;
      }
      const count = filtered.length;
      if (activeCategory === 'all') {
        status.textContent = lang === 'en'
          ? `Showing ${count} featured articles.`
          : `Mostrando ${count} artículos destacados.`;
      } else {
        const cat = categoryLabel(activeCategory, lang);
        status.textContent = lang === 'en'
          ? `Showing ${count} article(s) in ${cat}.`
          : `Mostrando ${count} artículo(s) en ${cat}.`;
      }
    }

    function renderShowcase(announce) {
      const grid = $('#featured-articles');
      if (!grid || allItems.length === 0) return;

      const lang = LangSwitcher.getCurrent();
      const filtered = activeCategory === 'all'
        ? allItems
        : allItems.filter(a => a.tag === activeCategory);

      grid.textContent = '';
      const bentoItems = filtered.slice(0, Math.min(filtered.length, 3));
      if (bentoItems.length > 0) {
        grid.append(buildLeadCard(bentoItems[0], lang));
        if (bentoItems.length > 1) {
          const stack = el('div', 'aa-bento-stack');
          bentoItems.slice(1).forEach(a => stack.append(buildSubCard(a, lang)));
          grid.append(stack);
        }
      }

      renderInsights(allItems, lang);
      updateStatus(filtered, lang, announce);

      if (!isRendering) {
        isRendering = true;
        LangSwitcher.apply(lang);
        isRendering = false;
      }
    }

    function init() {
      const grid = $('#featured-articles');
      if (!grid || !window.fetch) return;

      Promise.all([
        fetch(grid.dataset.config, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).catch(() => ({})),
        fetch(grid.dataset.manifest, { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null))
      ]).then(([config, manifest]) => {
        if (!manifest || !Array.isArray(manifest.articles)) return;
        const max = Number(config && config.featured && config.featured.max) || DEFAULT_MAX;
        const items = manifest.articles
          .filter(a => a.status === 'published' && a.featured)
          .sort((a, b) => b.date.localeCompare(a.date))
          .slice(0, max);
        if (items.length === 0) return;

        allItems = items;
        renderFilters(allItems);
        renderShowcase(false);
        injectSchema(allItems);

        on(window, 'jw:langchange', () => {
          if (isRendering) return;
          isRendering = true;
          renderShowcase(activeCategory !== 'all');
          LangSwitcher.apply(LangSwitcher.getCurrent());
          isRendering = false;
        });
      }).catch(() => { /* se conserva el contenido estático */ });
    }

    function injectSchema(items) {
      const existing = document.getElementById('featured-articles-schema');
      if (existing) existing.remove();
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'featured-articles-schema';
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: items.map((a, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: a.es.title,
          url: `https://jw-solutions.com/blog/${encodeURIComponent(a.slug)}/`
        }))
      });
      document.head.appendChild(script);
    }

    return { init };
  })();

  const EcosystemFormatterIcon = (() => {
    const SVG_NS = 'http://www.w3.org/2000/svg';

    function buildCfIcon() {
      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('class', 'eco-logo');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.6');
      svg.setAttribute('aria-hidden', 'true');

      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', '2');
      rect.setAttribute('y', '2');
      rect.setAttribute('width', '20');
      rect.setAttribute('height', '20');
      rect.setAttribute('rx', '5');
      svg.appendChild(rect);

      const left = document.createElementNS(SVG_NS, 'path');
      left.setAttribute('d', 'M8 7C6.6 7 6.3 7.8 6.3 9v1.5c0 .9-.6 1.3-1.3 1.5.7.2 1.3.6 1.3 1.5V15c0 1.2.3 2 1.7 2');
      left.setAttribute('stroke-linecap', 'round');
      svg.appendChild(left);

      const right = document.createElementNS(SVG_NS, 'path');
      right.setAttribute('d', 'M16 7c1.4 0 1.7.8 1.7 2v1.5c0 .9.6 1.3 1.3 1.5-.7.2-1.3.6-1.3 1.5V15c0 1.2-.3 2-1.7 2');
      right.setAttribute('stroke-linecap', 'round');
      svg.appendChild(right);

      const txt = document.createElementNS(SVG_NS, 'text');
      txt.setAttribute('x', '12');
      txt.setAttribute('y', '12.4');
      txt.setAttribute('text-anchor', 'middle');
      txt.setAttribute('dominant-baseline', 'central');
      txt.setAttribute('fill', 'currentColor');
      txt.setAttribute('stroke', 'none');
      txt.setAttribute('font-size', '6.4');
      txt.setAttribute('font-weight', '800');
      txt.textContent = 'CF';
      svg.appendChild(txt);

      return svg;
    }

    function init() {
      $$('#ecosystem-strip [data-eco-icon="formatter"]').forEach(slot => {
        while (slot.firstChild) slot.removeChild(slot.firstChild);
        slot.appendChild(buildCfIcon());
      });
    }

    return { init };
  })();

  function hideDecorativeIcons() {
    $$('i.fas, i.fab').forEach(icon => icon.setAttribute('aria-hidden', 'true'));
  }

  function runInit() {
    // Respaldo: asegura que las hojas de estilo no bloqueantes queden activas
    $$('link[data-async-style]').forEach(l => { l.media = 'all'; });
    hideDecorativeIcons();
    const modules = [
      LangSwitcher, MobileMenu, HeaderScroll, Particles,
      FAQAccordion, ScrollMotion, Spotlight, SceneOrchestrator, BackToTop, Forms, SmoothScroll, LazyImages,
      CurrentYear, Analytics, Consent, LegalModals, FxCalculator, FxQuickAccess, MobileCTABar, PWA, Featured,
      EcosystemFormatterIcon
    ];

    // Cada módulo se aísla: un fallo no impide inicializar los demás
    modules.forEach(mod => {
      try {
        mod.init();
      } catch (e) {
        /* fallo aislado del módulo */
      }
    });
  }

  init();

})();