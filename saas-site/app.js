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
