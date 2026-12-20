// Reelglass transitions and state changes. Timings live in styles.css (--dur-*, --ease-*); motion.css has the poses.
//   - headings rise word by word out of a mask when their block comes on screen (and again each time it returns)
//   - the story band and the signup block open out to full bleed as they scroll in; the example sheet's
//     corners flatten as it reaches the top
//   - a marker under the nav slides to the section you're reading
//   - the phone menu grows out of its button; Esc, a link or a tap outside closes it
//   - prices roll digit by digit when you switch Monthly / Yearly, and the toggle's thumb slides
//   - FAQ answers open and close in place (no animation when opened from the keyboard)
//   - the signup button turns into "You're in"; a bad email shakes the field once
//   - each orbit's ball rides its curve as its section scrolls past, and the spheres drift at their own depth
//     (data-depth: px of travel across the pass; more = nearer, negative = farther back). Both follow scroll on a
//     spring, so when the page stops they run a little past and settle back, like physical balls.
//   - reel ornaments (editorial.css): [data-in] gets .in on screen and loses it off screen, so sparkles, the
//     ticker band and the drop band replay; the drop band knocks a paper-coloured copy of the stakes line out
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  // ---------- headings: words rise out of a mask ----------
  const WORD_STEP = 40;   // ms between words
  const WORD_CAP = 8;     // words after the eighth arrive with it
  function maskWords(heading) {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.ELEMENT_NODE) { walk(child); return; }
        if (child.nodeType !== Node.TEXT_NODE || !child.textContent.trim()) return;
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const outer = document.createElement('span');
          outer.className = 'wm';
          const inner = document.createElement('span');
          inner.textContent = part;
          inner.style.setProperty('--i', String(Math.min(i++, WORD_CAP)));
          outer.append(inner);
          frag.append(outer);
        });
        child.replaceWith(frag);
      });
    };
    walk(heading);
    heading.closest('.reveal')?.classList.add('has-words');
  }
  if (!reducedMotion) {
    document.documentElement.style.setProperty('--word-step', `${WORD_STEP}ms`);
    $$('.sec-head h2, .story-grid h2, .final h2').forEach(maskWords);
  }

  // ---------- scroll-linked: bands open, sheet corners flatten, nav marker ----------
  const bands = $$('.band, .final');
  const sheet = $('.reel-sec');
  const navLinks = $$('.nav nav a');
  const navTargets = navLinks.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  const marker = document.createElement('i');
  marker.className = 'nav-marker';
  marker.setAttribute('aria-hidden', 'true');
  if (navLinks.length) $('.nav nav').append(marker);
  const BAND_INSET = 64;   // px each side while a band is still below the fold
  const BAND_RADIUS = 40;  // px corner radius at the same moment
  const SHEET_RADIUS = 48;
  const orbits = $$('[data-orbit]').map((el) => {
    const from = Number(el.dataset.from) || 0;
    el.style.setProperty('--from', String(from));
    return { el, host: el.parentElement, from, sweep: Number(el.dataset.sweep) || 0 };
  });

  const drifters = $$('[data-depth]').map((el) => ({ el, host: el.parentElement, depth: Number(el.dataset.depth) || 0 }));

  // p runs 0 → 1 from the section's top entering the viewport to its bottom leaving it
  const passProgress = (host) => {
    const r = host.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return null;
    return clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
  };
  // ---------- springs: each ball and sphere chases its scroll target, overshoots a little, settles ----------
  const SPRING_K = 90;        // stiffness (mass 1): about a 0.65s swing
  const SPRING_ZETA = 0.55;   // damping ratio: ~12% overshoot, settled in well under a second
  const SPRING_C = 2 * SPRING_ZETA * Math.sqrt(SPRING_K);
  const REST = 0.01;
  const springs = [
    ...orbits.map((o) => ({ el: o.el, prop: '--orbit-a', unit: 'deg', target: (p) => o.from + p * o.sweep, host: o.host })),
    ...drifters.map((d) => ({ el: d.el, prop: '--drift', unit: 'px', target: (p) => (0.5 - p) * d.depth, host: d.host, plain: '--drift-n' })),
  ].map((s) => ({ ...s, x: null, v: 0, goal: null }));
  let springRaf = 0, lastT = 0;

  function stepSprings(now) {
    const dt = Math.min(0.032, (now - lastT) / 1000 || 0.016);
    lastT = now;
    let moving = false;
    springs.forEach((s) => {
      if (s.goal === null) return;
      if (s.x === null) { s.x = s.goal; s.v = 0; }
      const a = -SPRING_K * (s.x - s.goal) - SPRING_C * s.v;
      s.v += a * dt;
      s.x += s.v * dt;
      if (Math.abs(s.x - s.goal) < REST && Math.abs(s.v) < REST) { s.x = s.goal; s.v = 0; } else moving = true;
      s.el.style.setProperty(s.prop, `${s.x.toFixed(2)}${s.unit}`);
      if (s.plain) s.el.style.setProperty(s.plain, s.x.toFixed(2));
    });
    springRaf = moving ? requestAnimationFrame(stepSprings) : 0;
  }

  function updateOrbits() {
    springs.forEach((s) => {
      const p = passProgress(s.host);
      if (p === null) { s.x = null; return; }   // off screen: snap on return, never swing in from afar
      s.goal = s.target(p);
    });
    if (!springRaf) { lastT = performance.now(); springRaf = requestAnimationFrame(stepSprings); }
  }

  function updateBands() {
    bands.forEach((band) => {
      const top = band.getBoundingClientRect().top;
      const p = clamp((innerHeight - top) / (innerHeight * 0.75), 0, 1); // 0: just entering, 1: three quarters up
      const e = 1 - (1 - p) ** 3;
      band.style.setProperty('--open-x', `${((1 - e) * Math.min(BAND_INSET, innerWidth * 0.05)).toFixed(1)}px`);
      band.style.setProperty('--open-r', `${((1 - e) * BAND_RADIUS).toFixed(1)}px`);
    });
    if (sheet) {
      const top = sheet.getBoundingClientRect().top;
      sheet.style.setProperty('--sheet-r', `${(clamp(top / (innerHeight * 0.5), 0, 1) * SHEET_RADIUS).toFixed(1)}px`);
    }
  }

  function updateMarker() {
    const probe = innerHeight * 0.4;
    let active = -1;
    navTargets.forEach((t, i) => {
      if (!t) return;
      const r = t.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) active = i;
    });
    navLinks.forEach((a, i) => a.classList.toggle('here', i === active));
    if (active < 0) { marker.style.opacity = '0'; return; }
    const link = navLinks[active], box = link.parentElement.getBoundingClientRect(), r = link.getBoundingClientRect();
    marker.style.opacity = '1';
    marker.style.transform = `translateX(${(r.left - box.left).toFixed(1)}px) scaleX(${r.width.toFixed(1)})`;
  }

  // ---------- reel ornaments: on-screen state, and the knocked-out copy under the drop band ----------
  $$('[data-drop]').forEach((sec) => {
    const wrap = sec.querySelector('.wrap');
    if (!wrap) return;
    const knock = document.createElement('div');
    knock.className = 'knock';
    knock.setAttribute('aria-hidden', 'true');
    const copy = wrap.cloneNode(true);
    copy.querySelectorAll('.reveal').forEach((el) => el.classList.remove('reveal'));
    copy.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style')); // drop fx.js's per-word fade snapshot
    knock.append(copy);
    sec.append(knock);
  });
  const inView = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle('in', e.isIntersecting));
  }, { rootMargin: '0px 0px -12% 0px' });
  $$('[data-in]').forEach((el) => inView.observe(el));

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      if (!reducedMotion) { updateBands(); updateOrbits(); }
      updateMarker();
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // ---------- phone menu ----------
  const menuBtn = $('[data-menu]');
  const menu = $('#m-menu');
  if (menuBtn && menu) {
    const setMenu = (open) => {
      menu.toggleAttribute('data-open', open);
      menu.inert = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.hasAttribute('data-open')) { setMenu(false); menuBtn.focus(); }
    });
    document.addEventListener('pointerdown', (e) => {
      if (menu.hasAttribute('data-open') && !menu.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
    });
  }

  // ---------- prices: per-digit roll, sliding toggle thumb ----------
  const ROLL_MS = 340, ROLL_EASE = 'cubic-bezier(.33, 1, .68, 1)', SLOTS = 3;
  function roller(el) {
    const sr = document.createElement('span');
    sr.className = 'sr-only';
    const vis = document.createElement('span');
    vis.className = 'roll';
    vis.setAttribute('aria-hidden', 'true');
    const cells = Array.from({ length: SLOTS }, () => {
      const cell = document.createElement('span');
      cell.className = 'cell';
      const glyph = document.createElement('span');
      glyph.className = 'glyph';
      cell.append(glyph);
      vis.append(cell);
      return cell;
    });
    el.replaceChildren(sr, vis);
    let value = null;
    return (v, animate) => {
      const text = `$${v}`;
      sr.textContent = text;
      const dir = value === null || v >= value ? 1 : -1; // the value sets the direction, never the digit
      value = v;
      cells.forEach((cell, k) => {
        const ch = text.charAt(text.length - SLOTS + k);
        const old = cell.lastElementChild;
        if (old.textContent === ch) return;
        const glyph = document.createElement('span');
        glyph.className = 'glyph';
        glyph.textContent = ch;
        if (!animate) { old.replaceWith(glyph); return; }
        old.classList.add('leaving');
        cell.append(glyph);
        const travel = reducedMotion ? 0 : 0.6;
        const blur = reducedMotion ? '0' : '.1em';
        old.animate([
          { transform: 'none', opacity: 1, filter: 'blur(0)' },
          { opacity: 0, offset: 0.7 },
          { transform: `translateY(${-travel * dir}em)`, opacity: 0, filter: `blur(${blur})` },
        ], { duration: reducedMotion ? 150 : ROLL_MS, easing: ROLL_EASE }).finished.then(() => old.remove(), () => old.remove());
        glyph.animate([
          { transform: `translateY(${travel * dir}em)`, opacity: 0, filter: `blur(${blur})` },
          { transform: 'none', opacity: 1, filter: 'blur(0)' },
        ], { duration: reducedMotion ? 150 : ROLL_MS, easing: ROLL_EASE });
      });
    };
  }
  const toggle = $('.toggle');
  const prices = $$('.price span[data-m]').map((el) => ({ el, set: roller(el) }));
  prices.forEach((p) => p.set(Number(p.el.dataset.m), false));
  if (toggle) {
    const thumb = document.createElement('i');
    thumb.className = 'toggle-thumb';
    thumb.setAttribute('aria-hidden', 'true');
    toggle.prepend(thumb);
    const placeThumb = () => {
      const on = $('button.on', toggle);
      if (!on) return;
      const box = toggle.getBoundingClientRect(), r = on.getBoundingClientRect();
      toggle.style.setProperty('--thumb-l', `${(r.left - box.left).toFixed(1)}px`);
      toggle.style.setProperty('--thumb-r', `${(box.right - r.right).toFixed(1)}px`);
    };
    $$('button', toggle).forEach((btn) => btn.addEventListener('click', () => {
      $$('button', toggle).forEach((b) => {
        const on = b === btn;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', String(on));
      });
      placeThumb();
      const key = btn.dataset.period === 'year' ? 'y' : 'm';
      prices.forEach((p) => p.set(Number(p.el.dataset[key]), true));
    }));
    placeThumb();
    addEventListener('resize', placeThumb);
    document.fonts?.ready.then(placeThumb);
  }

  // ---------- FAQ: answers open and close in place ----------
  const CLOSE_MS = parseInt(css('--dur-collapse'), 10) || 190;
  $$('.faq details').forEach((d) => {
    const summary = $('summary', d);
    let timer = 0;
    summary.addEventListener('click', (e) => {
      e.preventDefault();
      clearTimeout(timer);
      const instant = reducedMotion || e.detail === 0; // a keyboard press opens at once
      d.classList.toggle('instant', instant);
      if (!d.hasAttribute('data-open')) {
        d.open = true;
        if (instant) { d.setAttribute('data-open', ''); return; }
        requestAnimationFrame(() => requestAnimationFrame(() => d.setAttribute('data-open', '')));
      } else {
        d.removeAttribute('data-open');
        if (instant) { d.open = false; return; }
        timer = setTimeout(() => { d.open = false; }, CLOSE_MS);
      }
    });
  });

  // ---------- signup: the button becomes the confirmation; a bad email shakes once ----------
  const form = $('#signup');
  if (form) {
    form.addEventListener('signup:done', () => form.classList.add('done'));
    form.addEventListener('signup:error', () => {
      if (reducedMotion) return;
      form.animate([0, -10, 10, -6, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 360, easing: 'linear' });
    });
    form.addEventListener('input', () => form.classList.remove('done'));
  }

  /* Ticker: runs at its own pace, and scrolling down pushes it further along. The scroll sets a target;
     the band glides after it each frame (frame-rate independent), so a flick reads as one smooth surge.
     The push is a separate `translate` on top of the keyframed transform, wrapped at one copy of the items. */
  const tickerTrack = !reducedMotion && document.querySelector('.ticker-track');
  if (tickerTrack) {
    const TICKER_PUSH = 1.2;     // px of ticker per px scrolled down
    const TICKER_GLIDE = 4;      // how fast it catches up, per second (higher = snappier)
    let lastY = scrollY, target = 0, shown = 0, last = 0, rafId = 0;
    const glide = (now) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now;
      shown += (target - shown) * (1 - Math.exp(-TICKER_GLIDE * dt));
      tickerTrack.style.translate = `${-(shown % (tickerTrack.scrollWidth / 2))}px 0`;
      if (target - shown > 0.3) rafId = requestAnimationFrame(glide);
      else { rafId = 0; last = 0; }
    };
    addEventListener('scroll', () => {
      const dy = scrollY - lastY; lastY = scrollY;
      if (dy <= 0) return;   // down only
      target += dy * TICKER_PUSH;
      if (!rafId) rafId = requestAnimationFrame(glide);
    }, { passive: true });
  }
})();
