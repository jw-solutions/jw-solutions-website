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
        'jw-pipeline-rail': ['Recorrido del dato a producción', 'Data to production journey']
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

    function toggle() {
      const toggleBtn = $('#mobile-toggle');
      const nav = $('#nav');
      if (!toggleBtn || !nav) return;

      isOpen = !isOpen;
      toggleBtn.classList.toggle('active', isOpen);
      toggleBtn.setAttribute('aria-expanded', isOpen);
      nav.classList.toggle('active', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    function close() {
      if (!isOpen) return;
      toggle();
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

      // Close on Escape key
      on(document, 'keydown', (e) => {
        if (e.key === 'Escape' && isOpen) close();
      });

      // Close on resize to desktop (sincronizado con breakpoint 992px del header ejecutivo)
      on(window, 'resize', throttle(() => {
        if (window.innerWidth >= 992 && isOpen) close();
      }, 250));
    }

    return { init };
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
     4. PARTICLES CANVAS (HERO NETWORK — PAUSA INTELIGENTE 60 FPS + HACES ANCLA)
     ───────────────────────────────────────────────────────────────────────────── */
  const Particles = (() => {
    let canvas, ctx, container;
    let particles = [];
    let animationId = 0;
    let isVisible = true;
    let isTabHidden = false;
    let width = 0;
    let height = 0;
    let beamStartTime = 0;
    let beamsActive = false;
    const BEAM_DURATION_MS = 1350;

    function getNodeCount() {
      return window.innerWidth < 768 ? 20 : 45;
    }

    function getConnectionDist() {
      return window.innerWidth < 768 ? 95 : 135;
    }

    class Particle {
      constructor(w, h) {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.vx = (Math.random() - 0.5) * CONFIG.particles.speed;
        this.vy = (Math.random() - 0.5) * CONFIG.particles.speed;
        this.radius = Math.random() * 2 + 1.1;
        this.opacity = Math.random() * 0.45 + 0.25;
      }

      update(w, h) {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > w) this.vx *= -1;
        if (this.y < 0 || this.y > h) this.vy *= -1;
      }

      draw(context) {
        context.beginPath();
        context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(251, 178, 0, ${this.opacity.toFixed(2)})`;
        context.fill();
      }
    }

    function drawLines() {
      const connectionDistance = getConnectionDist();
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDistance) {
            const opacity = (1 - dist / connectionDistance) * 0.22;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(251, 178, 0, ${opacity.toFixed(3)})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
    }

    function drawAnchorBeams(now) {
      if (!beamsActive || width === 0 || height === 0) return;
      const elapsed = now - beamStartTime;
      if (elapsed >= BEAM_DURATION_MS) {
        beamsActive = false;
        return;
      }
      const p = elapsed / BEAM_DURATION_MS;
      const alpha = p < 0.7 ? Math.min(1, p * 2.2) : Math.max(0, (1 - p) / 0.3);
      const targets = [
        { sx: width * 0.08, sy: height * 0.24, tx: width * 0.32, ty: height * 0.44 },
        { sx: width * 0.14, sy: height * 0.76, tx: width * 0.34, ty: height * 0.5 },
        { sx: width * 0.52, sy: height * 0.18, tx: width * 0.72, ty: height * 0.48 }
      ];
      targets.forEach((b) => {
        const cx = b.sx + (b.tx - b.sx) * Math.min(1, p * 1.35);
        const cy = b.sy + (b.ty - b.sy) * Math.min(1, p * 1.35);
        const grad = ctx.createLinearGradient(b.sx, b.sy, cx, cy);
        grad.addColorStop(0, 'rgba(251, 178, 0, 0)');
        grad.addColorStop(0.7, `rgba(251, 178, 0, ${(alpha * 0.32).toFixed(3)})`);
        grad.addColorStop(1, `rgba(255, 224, 130, ${(alpha * 0.85).toFixed(3)})`);
        ctx.beginPath();
        ctx.moveTo(b.sx, b.sy);
        ctx.lineTo(cx, cy);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 178, 0, ${(alpha * 0.9).toFixed(3)})`;
        ctx.fill();
      });
    }

    function stopLoop() {
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = 0;
      }
    }

    function animate(now) {
      if (!isVisible || isTabHidden) {
        animationId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        particles[i].update(width, height);
        particles[i].draw(ctx);
      }

      drawLines();
      drawAnchorBeams(now || performance.now());
      animationId = requestAnimationFrame(animate);
    }

    function startLoop() {
      if (!canvas || !ctx || animationId || !isVisible || isTabHidden) return;
      animationId = requestAnimationFrame(animate);
    }

    function seedParticles() {
      const targetCount = getNodeCount();
      particles = [];
      for (let i = 0; i < targetCount; i++) {
        particles.push(new Particle(width, height));
      }
    }

    function resize() {
      if (!container || !canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.offsetWidth || window.innerWidth;
      height = container.offsetHeight || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function triggerBeams() {
      if (!canvas || !ctx) return;
      beamStartTime = performance.now();
      beamsActive = true;
      startLoop();
    }

    function init() {
      container = $('#particles');
      if (!container) return;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
      }

      // Garantiza un único canvas dentro de #particles
      canvas = container.querySelector('canvas');
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        container.appendChild(canvas);
      }
      ctx = canvas.getContext('2d');
      if (!ctx) return;

      resize();
      seedParticles();
      isTabHidden = Boolean(document.hidden);
      startLoop();

      on(window, 'resize', throttle(() => {
        resize();
        seedParticles();
      }, 250));

      // Pausa inteligente al cambiar de pestaña
      on(document, 'visibilitychange', () => {
        isTabHidden = Boolean(document.hidden);
        if (isTabHidden) stopLoop();
        else startLoop();
      });

      // Pausa inteligente cuando #inicio sale del viewport
      const heroSection = $('#inicio') || container;
      if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
          isVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (isVisible) startLoop();
          else stopLoop();
        }, { threshold: 0 });
        observer.observe(heroSection);
      }
    }

    return { init, triggerBeams, isRunning: () => animationId !== 0 };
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
     7d. SCENE ORCHESTRATOR — JW DATA FLOW EXPERIENCE v2 (#inicio -> #metodologia)
     ───────────────────────────────────────────────────────────────────────────── */
  const SceneOrchestrator = (() => {
    const CARD_STEP_MS = 240;
    const TYPEWRITER_CHAR_MS = 15;
    const COUNTER_DURATION_MS = 1050;

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function createTimerBag() {
      const timeouts = new Set();
      const rafs = new Set();
      return {
        later(fn, ms) {
          const id = window.setTimeout(() => {
            timeouts.delete(id);
            fn();
          }, ms);
          timeouts.add(id);
          return id;
        },
        raf(fn) {
          const id = requestAnimationFrame((ts) => {
            rafs.delete(id);
            fn(ts);
          });
          rafs.add(id);
          return id;
        },
        clear() {
          timeouts.forEach((id) => window.clearTimeout(id));
          timeouts.clear();
          rafs.forEach((id) => cancelAnimationFrame(id));
          rafs.clear();
        }
      };
    }

    function animateCounter(el, target, opts, timers) {
      const { duration = COUNTER_DURATION_MS, prefix = '', suffix = '', decimals = 0, suffixAtEnd = false } = opts;
      const start = performance.now();

      function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        const val = target * easeOutCubic(p);
        const formatted = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
        if (p < 1) {
          el.textContent = suffixAtEnd ? `${prefix}${formatted}` : `${prefix}${formatted}${suffix}`;
          timers.raf(tick);
        } else {
          const finalText = decimals > 0 ? target.toFixed(decimals) : String(target);
          el.textContent = `${prefix}${finalText}${suffix}`;
        }
      }
      timers.raf(tick);
    }

    function init() {
      const rail = $('#jw-pipeline-rail');
      const heroSec = $('#inicio');
      const impactoSec = $('#impacto');
      const difSec = $('#diferencial');
      const servSec = $('#servicios');
      const metSec = $('#metodologia');
      const stages = [heroSec, impactoSec, difSec, servSec, metSec].filter(Boolean);
      if (stages.length === 0) return;

      const railNodes = rail ? $$('.jw-pipeline-node', rail) : [];
      const methodTrack = $('#jw-method-track');
      const methodNodes = methodTrack ? $$('.jw-method-node', methodTrack) : [];
      const methodSteps = metSec ? $$('.method-step[data-method-step]', metSec) : [];
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let highestStageReached = 1;
      let methodologyDone = false;

      function updateRail(activeStage) {
        if (!rail) return;
        const clamped = Math.max(1, Math.min(5, activeStage));
        if (clamped > highestStageReached) highestStageReached = clamped;
        rail.setAttribute('data-pipeline-active', String(clamped));
        rail.setAttribute('data-pipeline-done', methodologyDone ? 'true' : 'false');

        railNodes.forEach((node) => {
          const idx = Number(node.getAttribute('data-pipeline-target'));
          let state = 'pending';
          if (methodologyDone) {
            state = 'completed';
          } else if (idx === clamped) {
            state = 'active';
          } else if (idx < clamped || idx <= highestStageReached) {
            state = 'completed';
          }
          node.setAttribute('data-stage-state', state);
          if (state === 'active') node.setAttribute('aria-current', 'step');
          else node.removeAttribute('aria-current');
        });
      }

      function setMethodTrackState(activeStep, allDone) {
        if (!methodTrack) return;
        const progressStep = allDone ? 4 : Math.max(0, Math.min(4, activeStep));
        methodTrack.setAttribute('data-method-progress-step', String(progressStep));
        methodNodes.forEach((node) => {
          const n = Number(node.getAttribute('data-method-node'));
          let state = 'pending';
          if (allDone || n < activeStep) state = 'completed';
          else if (n === activeStep) state = 'active';
          node.setAttribute('data-node-state', state);
        });
      }

      function clearAllTypewriterOverlays() {
        if (!metSec) return;
        $$('.jw-typewriter-overlay', metSec).forEach((ov) => ov.remove());
        $$('.method-desc.is-typing-base', metSec).forEach((p) => p.classList.remove('is-typing-base'));
      }

      // Modo reducido o sin IntersectionObserver: todo estático y completo
      if (reduced || !('IntersectionObserver' in window)) {
        methodologyDone = true;
        stages.forEach((sec) => sec.setAttribute('data-kinetic-state', 'done'));
        updateRail(5);
        setMethodTrackState(4, true);
        methodSteps.forEach((step) => step.setAttribute('data-step-state', 'completed'));
        if (heroSec) {
          $$('.jw-kinetic-el', heroSec).forEach((el) => el.classList.add('is-visible'));
          $$('.chart-bar', heroSec).forEach((bar) => bar.classList.add('is-grown'));
          $$('.jw-flow-connector', heroSec).forEach((c) => c.classList.add('is-lit'));
        }
        if (impactoSec) {
          $$('.orion-kpi-item', impactoSec).forEach((el) => el.classList.add('is-revealed'));
          $$('.jw-flow-connector', impactoSec).forEach((c) => c.classList.add('is-lit'));
        }
        if (difSec) {
          $$('.jw-kinetic-header, .orion-pillar-card, .jw-kinetic-quote', difSec).forEach((el) => el.classList.add('is-revealed'));
          $$('.jw-circuit-link', difSec).forEach((c) => c.classList.add('is-traced'));
        }
        if (servSec) {
          $$('.jw-kinetic-header, .service-card', servSec).forEach((el) => el.classList.add('is-revealed'));
          const mesh = $('.jw-services-mesh', servSec);
          if (mesh) mesh.classList.add('is-linked');
        }
        if (metSec) {
          $$('.jw-kinetic-header', metSec).forEach((el) => el.classList.add('is-revealed'));
        }
        return;
      }

      // Armado de cinética (solo cuando JS corre y movimiento está habilitado)
      document.documentElement.classList.add('jw-kinetic-armed');

      const scenes = new Map();

      function completePreviousScenes(beforeIndex) {
        scenes.forEach((scene, idx) => {
          if (idx < beforeIndex && scene.state !== 'done') {
            scene.completeImmediately();
          }
        });
      }

      /* ── ESCENA 1: HERO (#inicio) ── */
      if (heroSec) {
        const timers = createTimerBag();
        const accents = $$('.hero-title--accent', heroSec);
        const subtitles = $$('[data-kinetic-role="hero-subtitle"]', heroSec);
        const mockup = $('[data-kinetic-role="hero-mockup"]', heroSec);
        const bars = $$('[data-kinetic-bar]', heroSec);
        const revKpi = $('[data-mockup-kpi="revenue"]', heroSec);
        const effKpi = $('[data-mockup-kpi="efficiency"]', heroSec);
        const cta = $('[data-kinetic-role="hero-cta"]', heroSec);
        const stats = $('[data-kinetic-role="hero-stats"]', heroSec);
        const outConn = $('.jw-flow-connector--hero-out', heroSec);

        const heroScene = {
          state: 'idle',
          el: heroSec,
          completeImmediately() {
            if (heroScene.state === 'done') return;
            timers.clear();
            heroScene.state = 'done';
            heroSec.setAttribute('data-kinetic-state', 'done');
            accents.forEach((a) => a.classList.add('is-energized'));
            subtitles.forEach((s) => s.classList.add('is-visible'));
            if (mockup) {
              mockup.classList.add('is-visible');
              mockup.classList.remove('is-sweeping');
            }
            bars.forEach((b) => b.classList.add('is-grown'));
            if (revKpi) revKpi.textContent = '+$124K';
            if (effKpi) effKpi.textContent = '94.2%';
            if (cta) cta.classList.add('is-visible');
            if (stats) stats.classList.add('is-visible');
            if (outConn) outConn.classList.add('is-lit');
          },
          start() {
            if (heroScene.state !== 'idle') return;
            heroScene.state = 'running';
            heroSec.setAttribute('data-kinetic-state', 'running');
            Particles.triggerBeams();

            timers.later(() => {
              accents.forEach((a) => a.classList.add('is-energized'));
            }, 90);

            timers.later(() => {
              subtitles.forEach((s) => s.classList.add('is-visible'));
            }, 190);

            timers.later(() => {
              if (mockup) {
                mockup.classList.add('is-visible', 'is-sweeping');
              }
            }, 300);

            bars.forEach((bar, i) => {
              timers.later(() => {
                bar.classList.add('is-grown');
              }, 440 + i * 90);
            });

            timers.later(() => {
              if (revKpi) animateCounter(revKpi, 124, { duration: 820, prefix: '+$', suffix: 'K', decimals: 0 }, timers);
              if (effKpi) animateCounter(effKpi, 94.2, { duration: 820, suffix: '%', decimals: 1 }, timers);
            }, 720);

            timers.later(() => {
              if (cta) cta.classList.add('is-visible');
            }, 520);

            timers.later(() => {
              if (stats) stats.classList.add('is-visible');
            }, 700);

            timers.later(() => {
              if (outConn) outConn.classList.add('is-lit');
            }, 1050);

            timers.later(() => {
              heroScene.completeImmediately();
            }, 1600);
          }
        };

        // Respuesta inmediata si el usuario interactúa con un CTA antes de que termine
        if (cta) {
          on(cta, 'pointerdown', () => heroScene.completeImmediately(), { passive: true });
          on(cta, 'focusin', () => heroScene.completeImmediately());
        }

        scenes.set(1, heroScene);
      }

      /* ── ESCENA 2: IMPACTO (#impacto) ── */
      if (impactoSec) {
        const timers = createTimerBag();
        const topConn = $('.jw-flow-connector--top', impactoSec);
        const botConn = $('.jw-flow-connector--bottom', impactoSec);
        const items = $$('.orion-kpi-item.jw-kinetic-item', impactoSec);

        const impactoScene = {
          state: 'idle',
          el: impactoSec,
          completeImmediately() {
            if (impactoScene.state === 'done') return;
            timers.clear();
            impactoScene.state = 'done';
            impactoSec.setAttribute('data-kinetic-state', 'done');
            if (topConn) topConn.classList.add('is-lit');
            items.forEach((item) => {
              item.classList.add('is-revealed');
              item.classList.remove('is-pulsing');
              const valEl = $('.orion-kpi-value', item);
              if (valEl) {
                const target = valEl.getAttribute('data-counter-target') || '';
                const suffix = valEl.getAttribute('data-counter-suffix') || '';
                valEl.textContent = `${target}${suffix}`;
              }
            });
            if (botConn) botConn.classList.add('is-lit');
          },
          start() {
            if (impactoScene.state !== 'idle') return;
            completePreviousScenes(2);
            impactoScene.state = 'running';
            impactoSec.setAttribute('data-kinetic-state', 'running');
            if (topConn) topConn.classList.add('is-lit');

            items.forEach((item, idx) => {
              timers.later(() => {
                item.classList.add('is-revealed', 'is-pulsing');
                const valEl = $('.orion-kpi-value', item);
                if (valEl) {
                  const target = Number(valEl.getAttribute('data-counter-target')) || 0;
                  const suffix = valEl.getAttribute('data-counter-suffix') || '';
                  animateCounter(valEl, target, {
                    duration: COUNTER_DURATION_MS,
                    suffix,
                    suffixAtEnd: suffix === '+'
                  }, timers);
                }
                timers.later(() => item.classList.remove('is-pulsing'), 520);
              }, 110 + idx * CARD_STEP_MS);
            });

            const bottomDelay = 110 + items.length * CARD_STEP_MS + 240;
            timers.later(() => {
              if (botConn) botConn.classList.add('is-lit');
            }, bottomDelay);

            timers.later(() => {
              impactoScene.completeImmediately();
            }, bottomDelay + COUNTER_DURATION_MS);
          }
        };

        scenes.set(2, impactoScene);
      }

      /* ── ESCENA 3: DIFERENCIAL (#diferencial) ── */
      if (difSec) {
        const timers = createTimerBag();
        const header = $('.jw-kinetic-header', difSec);
        const pillars = $$('[data-kinetic-pillar]', difSec);
        const circuits = $$('[data-kinetic-circuit]', difSec);
        const quote = $('.jw-kinetic-quote', difSec);

        const difScene = {
          state: 'idle',
          el: difSec,
          completeImmediately() {
            if (difScene.state === 'done') return;
            timers.clear();
            difScene.state = 'done';
            difSec.setAttribute('data-kinetic-state', 'done');
            if (header) header.classList.add('is-revealed');
            pillars.forEach((p) => p.classList.add('is-revealed', 'is-elevated'));
            circuits.forEach((c) => c.classList.add('is-traced'));
            if (quote) quote.classList.add('is-revealed');
          },
          start() {
            if (difScene.state !== 'idle') return;
            completePreviousScenes(3);
            difScene.state = 'running';
            difSec.setAttribute('data-kinetic-state', 'running');
            if (header) header.classList.add('is-revealed');

            timers.later(() => {
              if (pillars[0]) pillars[0].classList.add('is-revealed');
            }, 180);

            timers.later(() => {
              if (circuits[0]) circuits[0].classList.add('is-traced');
            }, 420);

            timers.later(() => {
              if (pillars[1]) pillars[1].classList.add('is-revealed');
            }, 640);

            timers.later(() => {
              if (circuits[1]) circuits[1].classList.add('is-traced');
            }, 880);

            timers.later(() => {
              if (pillars[2]) pillars[2].classList.add('is-revealed');
            }, 1100);

            timers.later(() => {
              pillars.forEach((p) => p.classList.add('is-elevated'));
            }, 1340);

            timers.later(() => {
              if (quote) quote.classList.add('is-revealed');
              difScene.state = 'done';
              difSec.setAttribute('data-kinetic-state', 'done');
            }, 1520);
          }
        };

        scenes.set(3, difScene);
      }

      /* ── ESCENA 4: SERVICIOS (#servicios) ── */
      if (servSec) {
        const timers = createTimerBag();
        const header = $('.jw-kinetic-header', servSec);
        const cards = $$('[data-kinetic-service]', servSec);
        const mesh = $('.jw-services-mesh', servSec);

        const servScene = {
          state: 'idle',
          el: servSec,
          completeImmediately() {
            if (servScene.state === 'done') return;
            timers.clear();
            servScene.state = 'done';
            servSec.setAttribute('data-kinetic-state', 'done');
            if (header) header.classList.add('is-revealed');
            cards.forEach((card) => card.classList.add('is-revealed'));
            if (mesh) mesh.classList.add('is-linked');
          },
          start() {
            if (servScene.state !== 'idle') return;
            completePreviousScenes(4);
            servScene.state = 'running';
            servSec.setAttribute('data-kinetic-state', 'running');
            if (header) header.classList.add('is-revealed');

            cards.forEach((card, idx) => {
              timers.later(() => {
                card.classList.add('is-revealed');
              }, 160 + idx * CARD_STEP_MS);
            });

            const linkDelay = 160 + cards.length * CARD_STEP_MS + 120;
            timers.later(() => {
              if (mesh) mesh.classList.add('is-linked');
              servScene.state = 'done';
              servSec.setAttribute('data-kinetic-state', 'done');
            }, linkDelay);
          }
        };

        scenes.set(4, servScene);
      }

      /* ── ESCENA 5: METODOLOGÍA (#metodologia — Track Sticky + Typewriter CLS = 0) ── */
      if (metSec) {
        const timers = createTimerBag();
        const header = $('.jw-kinetic-header', metSec);
        let currentStepIdx = -1;

        function runTypewriter(stepEl, onDone) {
          const lang = LangSwitcher.getCurrent();
          const wrap = $('.method-desc-wrap', stepEl);
          const baseP = wrap ? wrap.querySelector(`.method-desc[data-lang="${lang}"]`) : null;
          if (!wrap || !baseP) {
            onDone();
            return;
          }

          const fullText = (baseP.textContent || '').trim();
          if (!fullText) {
            onDone();
            return;
          }

          clearAllTypewriterOverlays();
          baseP.classList.add('is-typing-base');

          const overlay = document.createElement('p');
          overlay.className = 'jw-typewriter-overlay';
          overlay.setAttribute('aria-hidden', 'true');

          const textSpan = document.createElement('span');
          const cursor = document.createElement('span');
          cursor.className = 'jw-typewriter-cursor';
          cursor.setAttribute('aria-hidden', 'true');

          overlay.append(textSpan, cursor);
          wrap.appendChild(overlay);

          let charIndex = 0;
          function nextChar() {
            charIndex += 1;
            textSpan.textContent = fullText.slice(0, charIndex);
            if (charIndex < fullText.length) {
              timers.later(nextChar, TYPEWRITER_CHAR_MS);
            } else {
              timers.later(() => {
                overlay.remove();
                baseP.classList.remove('is-typing-base');
                onDone();
              }, 160);
            }
          }
          timers.later(nextChar, TYPEWRITER_CHAR_MS);
        }

        function runStep(index) {
          if (index >= methodSteps.length) {
            metScene.completeImmediately();
            return;
          }
          currentStepIdx = index;
          const stepNum = index + 1;
          setMethodTrackState(stepNum, false);

          methodSteps.forEach((step, i) => {
            if (i < index) step.setAttribute('data-step-state', 'completed');
            else if (i === index) step.setAttribute('data-step-state', 'active');
            else step.setAttribute('data-step-state', 'idle');
          });

          runTypewriter(methodSteps[index], () => {
            methodSteps[index].setAttribute('data-step-state', 'completed');
            timers.later(() => runStep(index + 1), 180);
          });
        }

        const metScene = {
          state: 'idle',
          el: metSec,
          completeImmediately() {
            if (metScene.state === 'done') return;
            timers.clear();
            clearAllTypewriterOverlays();
            metScene.state = 'done';
            methodologyDone = true;
            metSec.setAttribute('data-kinetic-state', 'done');
            if (header) header.classList.add('is-revealed');
            setMethodTrackState(4, true);
            methodSteps.forEach((step) => step.setAttribute('data-step-state', 'completed'));
            updateRail(5);
          },
          handleLangChange() {
            if (metScene.state === 'running') {
              // Cancela el typewriter en curso sin dejar textos rotos ni mezclados
              timers.clear();
              clearAllTypewriterOverlays();
              if (currentStepIdx >= 0 && methodSteps[currentStepIdx]) {
                methodSteps[currentStepIdx].setAttribute('data-step-state', 'completed');
                timers.later(() => runStep(currentStepIdx + 1), 160);
              } else {
                metScene.completeImmediately();
              }
            } else {
              clearAllTypewriterOverlays();
            }
          },
          start() {
            if (metScene.state !== 'idle') return;
            completePreviousScenes(5);
            metScene.state = 'running';
            metSec.setAttribute('data-kinetic-state', 'running');
            if (header) header.classList.add('is-revealed');
            setMethodTrackState(0, false);
            timers.later(() => runStep(0), 200);
          }
        };

        scenes.set(5, metScene);
      }

      /* ── OBSERVADOR DE DISPARO ÚNICO (25-30% VISIBILIDAD) PARA ESCENAS 2-5 ── */
      const triggerObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = Number(entry.target.getAttribute('data-pipeline-stage'));
          const scene = scenes.get(idx);
          if (scene && scene.state === 'idle') {
            scene.start();
          }
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.26 });

      [impactoSec, difSec, servSec, metSec].filter(Boolean).forEach((sec) => {
        triggerObserver.observe(sec);
      });

      /* ── SINCRONIZACIÓN DEL RIEL TRANSVERSAL 01-05 ── */
      const visibleStages = new Map();
      const railObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.getAttribute('data-pipeline-stage'));
          if (entry.isIntersecting) visibleStages.set(idx, entry.intersectionRatio);
          else visibleStages.delete(idx);
        });
        if (visibleStages.size > 0) {
          let bestIdx = 1;
          let bestRatio = -1;
          visibleStages.forEach((ratio, idx) => {
            if (ratio > bestRatio) {
              bestRatio = ratio;
              bestIdx = idx;
            }
          });
          updateRail(bestIdx);
        }
      }, { rootMargin: '-20% 0px -40% 0px', threshold: [0, 0.2, 0.5, 0.8] });

      stages.forEach((sec) => railObserver.observe(sec));

      /* ── CIERRE RÁPIDO ANTI-IMPACIENCIA Y ATENUACIÓN POST-METODOLOGÍA ── */
      const lastStage = stages[stages.length - 1];
      const checkScrollFastFinish = throttle(() => {
        const vh = window.innerHeight || 800;
        const scrollY = window.scrollY;

        scenes.forEach((scene) => {
          if (scene.state === 'done') return;
          const rect = scene.el.getBoundingClientRect();
          // Si el usuario ya pasó la sección al hacer scroll rápido, completar al instante
          if (rect.bottom < vh * 0.25) {
            scene.completeImmediately();
          }
        });

        if (rail && lastStage) {
          const pastPipeline = scrollY > (lastStage.offsetTop + lastStage.offsetHeight - vh * 0.25);
          rail.classList.toggle('is-dimmed', pastPipeline);
          if (pastPipeline && !methodologyDone) {
            const met = scenes.get(5);
            if (met) met.completeImmediately();
          }
        }
      }, 120);

      on(window, 'scroll', checkScrollFastFinish, { passive: true });

      // Navegación desde el riel lateral: completa escenas anteriores al destino
      railNodes.forEach((node) => {
        on(node, 'click', () => {
          const targetIdx = Number(node.getAttribute('data-pipeline-target')) || 1;
          completePreviousScenes(targetIdx);
        });
      });

      // Cambio de idioma en vivo (ES <-> EN)
      on(window, 'jw:langchange', () => {
        const met = scenes.get(5);
        if (met && met.handleLangChange) {
          met.handleLangChange();
        }
      });

      // Inicio inmediato de Escena 1 (Hero) con LCP = 0ms
      updateRail(1);
      const hero = scenes.get(1);
      if (hero) {
        if (window.scrollY > (heroSec.offsetHeight * 0.6)) {
          hero.completeImmediately();
        } else {
          hero.start();
        }
      }
      checkScrollFastFinish();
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
        ios: 'En Safari: pulsa Compartir ⎘ y luego «Añadir a la pantalla de inicio» ➕.',
        other: 'Abre el menú del navegador y elige «Instalar app» o «Añadir a la pantalla de inicio». Para volver rápido, guarda esta página en favoritos: jw-solutions.com/#calculadora',
        done: 'Acceso rápido instalado.'
      },
      en: {
        ios: 'In Safari: tap Share ⎘ and then “Add to Home Screen” ➕.',
        other: 'Open the browser menu and choose “Install app” or “Add to Home Screen”. To return quickly, bookmark: jw-solutions.com/#calculadora',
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
      CurrentYear, Analytics, Consent, LegalModals, FxCalculator, FxQuickAccess, MobileCTABar, PWA, Featured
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