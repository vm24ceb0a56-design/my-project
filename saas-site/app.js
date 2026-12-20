// Reelglass landing page: nav, reveals, count-up, pricing toggle, signup. The hero lives in hero.js.
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.documentElement.classList.add('js');

  // ---- nav border once scrolled ----
  const nav = document.querySelector('.nav');
  const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---- reveal on scroll ----
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    // Replays every time: an element hides again once it leaves the screen, remembering which
    // edge it left by, so it comes back down from above when you scroll up and up from below on the way down.
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          return;
        }
        e.target.classList.remove('in');
        const rootTop = e.rootBounds ? e.rootBounds.top : 0;
        e.target.dataset.from = e.boundingClientRect.top < rootTop ? 'top' : 'bottom';
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => revealObserver.observe(el));

    // The intro parts (headline block, then the example's monitor stage and editor panel) each play their intro when they are
    // a fifth on screen, and reset only once fully off screen, so it replays every time you come back up.
    const headline = document.querySelector('[data-thump]');
    const partObserver = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.intersectionRatio >= 0.2) e.target.classList.add('part-in');
        else if (!e.isIntersecting) {
          e.target.classList.remove('part-in');
          if (headline && e.target.contains(headline)) headline.classList.remove('thump'); // the intro, not the last cut, plays on return
        }
      });
    }, { threshold: [0, 0.2] });
    document.querySelectorAll('.hero-grid, .reel-sec .stage, .reel-sec .studio').forEach((el) => partObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // ---- count-up on the "numbers" tile ----
  const counter = document.querySelector('[data-count]');
  if (counter && !reducedMotion && 'IntersectionObserver' in window) {
    const target = Number(counter.dataset.count);
    let runId = 0;
    const run = () => {
      const id = ++runId; // a newer run cancels an older one
      const start = performance.now();
      const step = (now) => {
        if (id !== runId) return;
        const p = Math.min(1, (now - start) / 1800);
        const eased = 1 - Math.pow(1 - p, 4);
        counter.textContent = Math.round(target * eased).toLocaleString('en-US');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    // counts up again each time the tile comes into view
    const countObserver = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) run();
      else { runId += 1; counter.textContent = '0'; } // stop any count still running
    });
    countObserver.observe(counter);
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
