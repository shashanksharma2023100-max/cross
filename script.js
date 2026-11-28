/* ============================================================
   CrossxKiller portfolio — interactions
   ============================================================ */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Intro curtain ---------- */
  const intro = $('#intro');
  if (intro) {
    if (reduced) {
      intro.remove();
    } else {
      window.setTimeout(() => {
        intro.classList.add('is-done');
        window.setTimeout(() => intro.remove(), 350);
      }, 1600);
    }
  }

  /* ---------- Word-by-word text reveal ---------- */
  function splitWords(el) {
    const text = el.textContent.replace(/\s+/g, ' ').trim();
    if (!text) return;
    const highlight = (el.dataset.highlight || '').toLowerCase();
    const words = text.split(' ');

    el.textContent = '';

    const frag = document.createDocumentFragment();
    words.forEach((word, i) => {
      const mask = document.createElement('span');
      mask.className = 'w-mask';

      const span = document.createElement('span');
      span.className = 'w';
      span.style.setProperty('--wd', `${i * 55}ms`);
      span.textContent = word;

      const clean = word.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (clean === highlight) span.classList.add('hl');

      mask.appendChild(span);
      frag.appendChild(mask);
      if (i < words.length - 1) frag.appendChild(document.createTextNode(' '));
    });
    el.appendChild(frag);
  }
  $$('[data-split]').forEach(splitWords);

  /* ---------- Marquee content ---------- */
  const icon = (path) => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  const icons = {
    zap: icon('<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>'),
    flame: icon('<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>'),
    spark: icon('<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>'),
    pad: icon('<path d="M17.3 5H6.7a4 4 0 0 0-4 4c0 5-1 7-1 7a3 3 0 0 0 3 3c1.5 0 2-1 2.5-2l1-1.5h6.6l1 1.5c.5 1 1 2 2.5 2a3 3 0 0 0 3-3s-1-2-1-7a4 4 0 0 0-4-4Z"/><path d="M7 10h3M8.5 8.5v3M15.5 10h.01M18 12h.01"/>'),
    play: icon('<path d="m8 5 11 7-11 7z"/>')
  };
  const marqueeLabels = [
    ['Every great video deserves a killer thumbnail.', 'spark'],
    ['10+ featured works', 'zap'],
    ['I am CrossxKiller - thumbnail artist', 'play'],
    ['100% original design', 'flame'],
    ['Cinematic / high-CTR artwork', 'spark'],
    ['YouTube ready 16:9', 'pad'],
    ['Explore Work', 'play'],
    ['Hire Me', 'zap'],
    ['Impossible to scroll past', 'flame']
  ];
  const marqueeHTML = marqueeLabels
    .map(([label, key]) => `<span class="marquee-item">${label}${icons[key]}</span>`)
    .join('');
  const heroStrip = document.getElementById('heroStrip');
  if (heroStrip) heroStrip.innerHTML = marqueeHTML + marqueeHTML;

  /* ---------- Scroll reveals ---------- */
  const revealEls = $$('[data-reveal]');
  if (reduced) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Number count-up ---------- */
  $$('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count) || 0;
    if (reduced) { el.textContent = String(target); return; }
    let started = false;
    const obs = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting || started) return;
      started = true;
      const start = performance.now();
      const duration = 1300;
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.disconnect();
    }, { threshold: 0.6 });
    obs.observe(el);
  });

  /* ---------- Header, progress, active nav ---------- */
  const header = $('.site-header');
  const progress = $('#progress');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.setProperty('--p', `${max > 0 ? (window.scrollY / max) * 100 : 0}%`);
      header.classList.toggle('is-scrolled', window.scrollY > 30);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const navLinks = $$('.nav__link');
  const sections = ['home', 'about', 'services', 'portfolio', 'faqs', 'contact']
    .map((id) => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });
    sections.forEach((section) => navObserver.observe(section));
  }

  /* ---------- Mobile menu ---------- */
  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');
  function closeMenu() {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    mobileMenu.classList.remove('is-open');
  }
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('is-open', open);
  });
  $$('a', mobileMenu).forEach((link) => link.addEventListener('click', closeMenu));
  document.addEventListener('click', (e) => {
    if (!mobileMenu.contains(e.target) && !menuToggle.contains(e.target)) closeMenu();
  });

  /* ---------- 3D tilt ---------- */
  if (!reduced && finePointer) {
    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', `${(x * 11).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-y * 11).toFixed(2)}deg`);
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--rx', '0deg');
      });
    });
  }

  /* ---------- Hero mouse parallax ---------- */
  const hero = $('.hero');
  const deck = $('.hero__showcase');
  if (hero && deck && finePointer && !reduced) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      deck.style.setProperty('--px', (((e.clientX - r.left) / r.width) - 0.5) * 2);
      deck.style.setProperty('--py', (((e.clientY - r.top) / r.height) - 0.5) * 2);
    });
    hero.addEventListener('pointerleave', () => {
      deck.style.setProperty('--px', 0);
      deck.style.setProperty('--py', 0);
    });
  }

  /* ---------- Cursor halo ---------- */
  const cursorGlow = $('#cursorGlow');
  if (cursorGlow && finePointer && !reduced) {
    window.addEventListener('pointermove', (e) => {
      cursorGlow.style.left = `${e.clientX}px`;
      cursorGlow.style.top = `${e.clientY}px`;
      cursorGlow.classList.add('is-on');
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursorGlow.classList.remove('is-on'));
  }

  /* ---------- Data source from the grid ---------- */
  const works = $$('#workGrid .work').map((btn, i) => ({
    src: btn.dataset.src,
    title: btn.dataset.title,
    alt: btn.querySelector('img').alt,
    index: i
  }));
  const total = works.length;
  const step = 360 / total;

  /* ---------- Lightbox ---------- */
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightboxImg');
  const lightboxTitle = $('#lightboxTitle');
  const lightboxCount = $('#lightboxCount');
  let lightboxIndex = 0;
  let lastFocused = null;

  function renderLightbox() {
    const item = works[lightboxIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxTitle.textContent = item.title;
    lightboxCount.textContent = `${lightboxIndex + 1} / ${total}`;
  }
  function openLightbox(i) {
    if (i < 0 || i >= total) return;
    lastFocused = document.activeElement;
    lightboxIndex = i;
    renderLightbox();
    lightbox.hidden = false;
    document.body.classList.add('is-locked');
    $('#lightboxClose').focus();
    stopAuto();
  }
  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImg.removeAttribute('src');
    document.body.classList.remove('is-locked');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    if (autoOn) startAuto();
  }
  function stepLightbox(dir) {
    lightboxIndex = (lightboxIndex + dir + total) % total;
    renderLightbox();
  }

  $('#lightboxClose').addEventListener('click', closeLightbox);
  $('#lightboxPrev').addEventListener('click', () => stepLightbox(-1));
  $('#lightboxNext').addEventListener('click', () => stepLightbox(1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  $$('#workGrid .work').forEach((btn, i) => {
    btn.addEventListener('click', () => openLightbox(i));
  });

  /* ---------- 3D drag carousel ---------- */
  const carousel = $('#carousel');
  const ring = $('#ring');
  const dotsWrap = $('#ringDots');
  const prevBtn = $('#ringPrev');
  const nextBtn = $('#ringNext');
  const autoBtn = $('#ringAuto');
  const autoLabel = $('#ringAutoLabel');

  carousel.style.setProperty('--step', `${step}deg`);

  works.forEach((item, i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'ring-card';
    card.dataset.index = String(i);
    card.style.setProperty('--i', String(i));
    card.setAttribute('aria-label', `${String(i + 1).padStart(2, '0')} — View ${item.title}`);
    card.innerHTML = `<img src="${item.src}" alt="${item.alt}" loading="lazy" decoding="async"><span class="ring-card__tag">${String(i + 1).padStart(2, '0')}</span>`;
    ring.appendChild(card);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to thumbnail ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  const cards = $$('.ring-card', ring);
  const dots = $$('button', dotsWrap);

  /* Keep the ring geometry valid for any number of cards:
     adjacent cards must be at least one card-width apart around the circle. */
  function updateRingGeometry() {
    const cardWidth = cards[0] ? cards[0].offsetWidth : 280;
    const gap = 18;
    const radius = (cardWidth / 2 + gap) / Math.sin((step * Math.PI) / 360);
    carousel.style.setProperty('--radius', `${Math.round(radius)}px`);
    carousel.style.setProperty('--perspective', `${Math.round(radius * 3)}px`);
  }
  updateRingGeometry();
  window.addEventListener('resize', updateRingGeometry);

  let angle = 0;
  let activeIndex = 0;
  let dragging = false;
  let captured = false;
  let moved = 0;
  let startX = 0;
  let startAngle = 0;
  let hovered = false;
  let autoOn = !reduced;
  let autoTimer = null;

  const normalize = (deg) => ((deg % 360) + 360) % 360;

  function updateRing() {
    ring.style.setProperty('--angle', `${angle}deg`);
    let best = 0;
    let bestFacing = -Infinity;

    cards.forEach((card, i) => {
      const facing = Math.cos(normalize(i * step + angle) * Math.PI / 180);
      const strength = Math.max(0, (facing + 1) / 2);
      card.style.opacity = (0.2 + 0.8 * strength).toFixed(3);
      card.style.filter = `brightness(${(0.48 + 0.52 * strength).toFixed(3)})`;
      card.tabIndex = facing < -0.1 ? -1 : 0;
      if (facing > bestFacing) { bestFacing = facing; best = i; }
    });

    activeIndex = best;
    cards.forEach((card, i) => card.classList.toggle('is-active', i === best));
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === best));
  }

  function goTo(index) {
    const target = -index * step;
    const delta = ((target - angle + 540) % 360) - 180;
    angle += delta;
    updateRing();
  }

  function stopAuto() {
    if (autoTimer) window.clearInterval(autoTimer);
    autoTimer = null;
  }
  function startAuto() {
    stopAuto();
    if (!autoOn || reduced) return;
    autoTimer = window.setInterval(() => {
      if (!dragging && !hovered && document.visibilityState === 'visible' && lightbox.hidden) {
        goTo((activeIndex + 1) % total);
      }
    }, 3200);
  }

  prevBtn.addEventListener('click', () => goTo((activeIndex - 1 + total) % total));
  nextBtn.addEventListener('click', () => goTo((activeIndex + 1) % total));
  autoBtn.addEventListener('click', () => {
    autoOn = !autoOn;
    autoBtn.setAttribute('aria-pressed', String(autoOn));
    autoLabel.textContent = autoOn ? 'Auto-spin on' : 'Auto-spin off';
    if (autoOn) startAuto(); else stopAuto();
  });

  carousel.addEventListener('mouseenter', () => { hovered = true; });
  carousel.addEventListener('mouseleave', () => { hovered = false; });

  ring.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragging = true;
    captured = false;
    moved = 0;
    startX = e.clientX;
    startAngle = angle;
    ring.classList.add('is-dragging');
  });

  ring.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 5 && !captured) {
      try { ring.setPointerCapture(e.pointerId); captured = true; } catch (_) { /* noop */ }
    }
    angle = startAngle + dx * 0.32;
    updateRing();
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    ring.classList.remove('is-dragging');
    if (captured) {
      try { ring.releasePointerCapture(e.pointerId); } catch (_) { /* noop */ }
      captured = false;
    }
    const snapped = Math.round(-angle / step);
    goTo(((snapped % total) + total) % total);
  }
  ring.addEventListener('pointerup', endDrag);
  ring.addEventListener('pointercancel', endDrag);

  cards.forEach((card, i) => {
    card.addEventListener('click', () => {
      if (moved > 6) return;
      openLightbox(i);
    });
  });

  ring.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo((activeIndex + 1) % total); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo((activeIndex - 1 + total) % total); }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!lightbox.hidden) closeLightbox();
      else closeMenu();
    }
    if (lightbox.hidden) return;
    if (e.key === 'ArrowRight') stepLightbox(1);
    if (e.key === 'ArrowLeft') stepLightbox(-1);
  });

  updateRing();
  startAuto();

  /* ---------- Show more ---------- */
  const showMore = $('#showMore');
  const workGrid = $('#workGrid');
  showMore.addEventListener('click', () => {
    const expanded = workGrid.classList.toggle('show-all');
    showMore.setAttribute('aria-expanded', String(expanded));
    showMore.firstChild.textContent = expanded ? 'Show Less ' : 'Show More ';
    if (expanded) $$('.work.is-extra', workGrid).forEach((el) => el.classList.add('is-visible'));
  });

  /* ---------- FAQ accordion ---------- */
  const faqButtons = $$('.faq-q');
  faqButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const willOpen = btn.getAttribute('aria-expanded') !== 'true';
      faqButtons.forEach((other) => {
        other.setAttribute('aria-expanded', 'false');
        other.nextElementSibling.classList.remove('is-open');
      });
      if (willOpen) {
        btn.setAttribute('aria-expanded', 'true');
        btn.nextElementSibling.classList.add('is-open');
      }
    });
  });

  /* ---------- Placeholder link helper ---------- */
  const toast = $('#toast');
  let toastTimer = null;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
  }
  $$('[data-placeholder]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (link.getAttribute('href') === '#') {
        e.preventDefault();
        showToast(`Add your ${link.dataset.placeholder} link in index.html`);
      }
    });
  });

  /* ---------- Live Discord availability ---------- */
  const statusEl = $('[data-live-status]');
  if (statusEl) {
    const label = $('[data-status-label]', statusEl);
    const detail = $('[data-status-detail]', statusEl);
    const time = $('[data-status-time]', statusEl);
    const api = location.protocol === 'file:' ? 'http://localhost:8787' : '';
    let stream = null;
    let poll = null;

    function renderStatus(data) {
      statusEl.dataset.state = data.state || 'error';
      label.textContent = data.label || 'Status unavailable';
      detail.textContent = data.detail || 'Live presence is temporarily unavailable';
      time.textContent = data.checkedAt
        ? new Date(data.checkedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : '—';
      statusEl.title = `${data.label || 'Status'}${data.detail ? ' — ' + data.detail : ''}`;
    }

    function startFallback() {
      if (poll) return;
      const tick = async () => {
        try {
          const res = await fetch(`${api}/api/status`, { cache: 'no-store' });
          if (res.ok) renderStatus(await res.json());
        } catch {
          renderStatus({
            state: 'error',
            label: 'Live status unavailable',
            detail: 'Run npm start to connect the Discord presence server'
          });
        }
      };
      tick();
      poll = window.setInterval(tick, 1000);
    }

    try {
      if (typeof EventSource !== 'undefined') {
        stream = new EventSource(`${api}/api/status/stream`);
        stream.onmessage = (e) => {
          try { renderStatus(JSON.parse(e.data)); } catch { /* ignore malformed frames */ }
        };
        stream.onerror = () => {
          if (stream) { stream.close(); stream = null; }
          startFallback();
        };
      } else {
        startFallback();
      }
    } catch {
      startFallback();
    }
  }
})();
