// Reelglass landing page: beat map synced to the example reel, reveals, pricing toggle, signup.
(() => {
  'use strict';

  const CUTS = [4.0, 5.04, 6.0, 7.0, 7.96, 8.92, 9.88, 10.88]; // measured cut times (s)
  const LENGTH = 12; // timeline length (s)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.classList.add('js');

  const pct = (t) => `${(t / LENGTH) * 100}%`;
  const formatTime = (t) => {
    const s = Math.max(0, t);
    return `00:${String(Math.floor(s)).padStart(2, '0')}.${String(Math.floor((s % 1) * 100)).padStart(2, '0')}`;
  };

  // ---- build the beat ruler (hero) and cut timeline (story band) ----
  function buildRuler(track) {
    CUTS.forEach((t) => {
      const tick = document.createElement('i');
      tick.className = 'tick';
      tick.style.left = pct(t);
      track.append(tick);
    });
    return [...track.querySelectorAll('.tick')];
  }

  function buildTimeline(track) {
    const bounds = [0, ...CUTS, LENGTH];
    const segments = bounds.slice(0, -1).map((start, i) => {
      const seg = document.createElement('div');
      seg.className = i === 0 ? 'tl-seg intro' : 'tl-seg';
      seg.style.left = pct(start);
      seg.style.width = `calc(${pct(bounds[i + 1] - start)} - 4px)`;
      const label = document.createElement('span');
      label.textContent = i === 0 ? 'Intro' : start.toFixed(2);
      seg.append(label);
      track.append(seg);
      return seg;
    });
    return segments;
  }

  const ruler = document.querySelector('[data-beats]');
  const timeline = document.querySelector('[data-cuts]');
  const ticks = ruler ? buildRuler(ruler) : [];
  const segments = timeline ? buildTimeline(timeline) : [];
  const playheads = [...document.querySelectorAll('[data-playhead]')];
  const timecode = document.getElementById('tc');
  const video = document.getElementById('reel');

  function renderTime(t) {
    playheads.forEach((p) => { p.style.left = pct(t); });
    if (timecode) timecode.textContent = formatTime(t);
    ticks.forEach((tick, i) => tick.classList.toggle('hit', t >= CUTS[i] && t < CUTS[i] + 0.35));
    const active = [0, ...CUTS].filter((c) => t >= c).length - 1;
    segments.forEach((seg, i) => seg.classList.toggle('live', i === active && i > 0));
  }

  if (video) {
    const tick = () => {
      renderTime(video.currentTime);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    if (reducedMotion) video.pause();
  }

  // ---- "Watch the example": bring the reel into view and replay from the top ----
  const watch = document.getElementById('watch');
  if (watch && video) {
    watch.addEventListener('click', () => {
      document.getElementById('example').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      video.currentTime = 0;
      video.play().catch(() => { /* autoplay blocked: poster stays visible */ });
    });
  }

  // ---- nav border once scrolled ----
  const nav = document.querySelector('.nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- reveal on scroll ----
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // ---- count-up on the "numbers" tile ----
  const counter = document.querySelector('[data-count]');
  if (counter && !reducedMotion && 'IntersectionObserver' in window) {
    const target = Number(counter.dataset.count);
    const run = () => {
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / 1800);
        const eased = 1 - Math.pow(1 - p, 4);
        counter.textContent = Math.round(target * eased).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) { run(); obs.disconnect(); }
    }).observe(counter);
  }

  // ---- pricing toggle ----
  const toggleButtons = document.querySelectorAll('.toggle button');
  toggleButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const period = btn.dataset.period;
      toggleButtons.forEach((b) => {
        const on = b === btn;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      document.querySelectorAll('.price span').forEach((el) => {
        el.textContent = `$${period === 'year' ? el.dataset.y : el.dataset.m}`;
      });
    });
  });

  // ---- signup (concept: nothing is sent) ----
  const form = document.getElementById('signup');
  const msg = document.getElementById('formMsg');
  if (form && msg) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.textContent = 'Please enter a valid email address.';
        form.email.focus();
        return;
      }
      msg.textContent = 'You\u2019re in. This is a concept page, so no email was sent.';
      form.reset();
    });
  }
})();
