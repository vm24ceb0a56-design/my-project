// Reelglass interaction layer: custom cursor, magnetic buttons, click ripples,
// lifting 3D cards, scroll progress bar + section rail, scroll-linked type.
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  const SECTIONS = [
    ['top', 'Intro'], ['example', 'Example'], ['features', 'Styles'], ['story', 'Story'], ['how', 'Steps'],
    ['pricing', 'Pricing'], ['faq', 'FAQ'], ['start', 'Start'],
  ].filter(([id]) => document.getElementById(id));
  const DARK_ZONES = '.band, .studio, .final, .tile-tall, .plan-pro, .screen';
  const INTERACTIVE = 'a, button, summary, [data-cursor], .lanes';
  const MAGNET_PULL = 0.28;
  const TILT_MAX = 9; // deg

  // ---------- cursor: exact dot + springy ring with a label ----------
  function initCursor() {
    if (!finePointer || reducedMotion) return;
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    const label = document.createElement('span');
    dot.className = 'cur-dot';
    ring.className = 'cur-ring';
    ring.append(label);
    document.body.append(dot, ring);
    document.documentElement.classList.add('cursor-on');

    const pos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100, vx: 0, vy: 0 };
    let shown = false;

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!shown) { ringPos.x = pos.x; ringPos.y = pos.y; shown = true; document.documentElement.classList.add('cursor-shown'); }
      dot.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      const el = e.target instanceof Element ? e.target : null;
      const hot = el && el.closest(INTERACTIVE);
      const typing = el && el.closest('input, textarea, select');
      ring.classList.toggle('hot', Boolean(hot) && !typing);
      ring.classList.toggle('typing', Boolean(typing));
      ring.classList.toggle('metal', Boolean(el && el.closest('.holo'))); // the glare is the cursor there
      dot.classList.toggle('typing', Boolean(typing));
      const light = Boolean(el && el.closest(DARK_ZONES));
      ring.classList.toggle('light', light);
      dot.classList.toggle('light', light);
      const text = hot && hot.dataset ? hot.dataset.cursor || '' : '';
      if (label.textContent !== text) label.textContent = text;
      ring.classList.toggle('labelled', Boolean(text));
    }, { passive: true });
    document.addEventListener('pointerleave', () => document.documentElement.classList.remove('cursor-shown'));
    document.addEventListener('pointerenter', () => { if (shown) document.documentElement.classList.add('cursor-shown'); });
    window.addEventListener('pointerdown', () => ring.classList.add('down'));
    window.addEventListener('pointerup', () => ring.classList.remove('down'));

    const STIFF = 0.18;
    const DAMP = 0.62;
    const step = () => {
      ringPos.vx = (ringPos.vx + (pos.x - ringPos.x) * STIFF) * DAMP;
      ringPos.vy = (ringPos.vy + (pos.y - ringPos.y) * STIFF) * DAMP;
      ringPos.x += ringPos.vx;
      ringPos.y += ringPos.vy;
      const speed = Math.hypot(ringPos.vx, ringPos.vy);
      const angle = Math.atan2(ringPos.vy, ringPos.vx);
      const stretch = 1 + Math.min(0.45, speed / 40); // the ring smears along its motion
      ring.style.transform = `translate(${ringPos.x}px, ${ringPos.y}px) rotate(${angle}rad) scale(${stretch}, ${1 / stretch})`;
      label.style.transform = `rotate(${-angle}rad)`;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- click ripple ----------
  function initRipples() {
    if (reducedMotion) return;
    window.addEventListener('pointerdown', (e) => {
      const r = document.createElement('span');
      r.className = 'ripple';
      if (e.target instanceof Element && e.target.closest(DARK_ZONES)) r.classList.add('light');
      r.style.left = `${e.clientX}px`;
      r.style.top = `${e.clientY}px`;
      document.body.append(r);
      r.addEventListener('animationend', () => r.remove(), { once: true });
    });
  }

  // ---------- magnetic buttons ----------
  function initMagnets() {
    if (!finePointer || reducedMotion) return;
    $$('.btn, .btn-link, .tbtn, .toggle button, .rail a').forEach((el) => {
      el.classList.add('magnet');
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.translate = `${(dx * MAGNET_PULL).toFixed(1)}px ${(dy * MAGNET_PULL).toFixed(1)}px`;
        // where the metallic glare sits, in the button's own box
        el.style.setProperty('--bx', `${(e.clientX - r.left).toFixed(1)}px`);
        el.style.setProperty('--by', `${(e.clientY - r.top).toFixed(1)}px`);
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  // ---------- metallic buttons: chrome glare at the pointer, brushed grain, repeating sweep ----------
  function initHolo() {
    if (!finePointer || reducedMotion) return;
    $$('.btn, .tbtn').forEach((el) => {
      el.classList.add('holo');
      ['glint', 'shine'].forEach((name) => {
        const layer = document.createElement('i');
        layer.className = name;
        layer.setAttribute('aria-hidden', 'true');
        el.append(layer);
      });
      el.addEventListener('pointerenter', () => {
        el.classList.remove('sweep');
        void el.offsetWidth; // restart the sweep on every entry
        el.classList.add('sweep');
      });
      el.addEventListener('pointerleave', () => el.classList.remove('sweep'));
    });
  }

  // ---------- lifting cards: 3D tilt toward the pointer, glare, press ----------
  function initLift() {
    if (!finePointer || reducedMotion) return;
    $$('.tile, .plan, .steps li').forEach((card) => {
      card.classList.add('liftable');
      const glare = document.createElement('span');
      glare.className = 'glare';
      glare.setAttribute('aria-hidden', 'true');
      card.append(glare);
      let frame = 0;
      card.addEventListener('pointermove', (e) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const r = card.getBoundingClientRect();
          const nx = clamp((e.clientX - r.left) / r.width, 0, 1);
          const ny = clamp((e.clientY - r.top) / r.height, 0, 1);
          card.style.setProperty('--ry', `${((nx - 0.5) * TILT_MAX * 2).toFixed(2)}deg`);
          card.style.setProperty('--rx', `${((0.5 - ny) * TILT_MAX * 2).toFixed(2)}deg`);
          card.style.setProperty('--gx', `${(nx * 100).toFixed(1)}%`);
          card.style.setProperty('--gy', `${(ny * 100).toFixed(1)}%`);
        });
      });
      card.addEventListener('pointerenter', () => card.classList.add('lifted', 'lifting'));
      card.addEventListener('pointerleave', () => {
        cancelAnimationFrame(frame);
        card.classList.remove('lifted', 'lifting', 'pressed');
        ['--rx', '--ry'].forEach((p) => card.style.removeProperty(p));
      });
      card.addEventListener('pointerdown', () => card.classList.add('pressed'));
      card.addEventListener('pointerup', () => card.classList.remove('pressed'));
    });
  }

  // ---------- scroll: progress bar, section rail, scroll-linked type ----------
  function initScroll() {
    const bar = document.createElement('div');
    bar.className = 'progress';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = `<i class="progress-fill"></i>${SECTIONS.map(() => '<b></b>').join('')}`;
    document.body.append(bar);
    const fill = $('.progress-fill', bar);
    const ticks = $$('b', bar);

    const rail = document.createElement('nav');
    rail.className = 'rail';
    rail.setAttribute('aria-label', 'Sections');
    rail.innerHTML = `<span class="rail-line" aria-hidden="true"><i></i></span>${SECTIONS.map(([id, name]) => `<a href="#${id}"><span>${name}</span></a>`).join('')}`;
    document.body.append(rail);
    const railFill = $('.rail-line i', rail);
    const railLinks = $$('a', rail);

    const words = splitWords($('.stakes-line'));
    const heroGrid = $('.hero-grid');

    let tops = [];
    const measure = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      tops = SECTIONS.map(([id]) => document.getElementById(id).getBoundingClientRect().top + scrollY);
      ticks.forEach((t, i) => { t.style.left = `${clamp(tops[i] / max, 0, 1) * 100}%`; });
    };

    let ticking = false;
    const update = () => {
      ticking = false;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const p = clamp(scrollY / max, 0, 1);
      fill.style.transform = `scaleX(${p})`;
      railFill.style.transform = `scaleY(${p})`;
      const probe = scrollY + innerHeight * 0.4;
      let active = 0;
      tops.forEach((t, i) => { if (probe >= t) active = i; });
      ticks.forEach((t, i) => t.classList.toggle('on', scrollY + 2 >= tops[i] - innerHeight * 0.6));
      railLinks.forEach((a, i) => {
        a.classList.toggle('on', i === active);
        if (i === active) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      rail.classList.toggle('show', scrollY > innerHeight * 0.3);

      if (words.length) {
        const box = words[0].parentElement.closest('.stakes').getBoundingClientRect();
        const wp = clamp((innerHeight * 0.85 - box.top) / (box.height + innerHeight * 0.3), 0, 1);
        const lit = wp * words.length * 1.15;
        words.forEach((w, i) => { w.style.opacity = String(clamp(0.16 + (lit - i), 0.16, 1)); });
      }
      if (heroGrid && !reducedMotion) {
        const y = Math.min(scrollY, innerHeight);
        heroGrid.style.transform = `translateY(${(y * 0.18).toFixed(1)}px)`;
        heroGrid.style.opacity = String(clamp(1 - y / (innerHeight * 0.9), 0, 1));
      }
    };
    const request = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', () => { measure(); request(); });
    window.addEventListener('load', () => { measure(); request(); });
    measure();
    update();
  }

  // wrap each word of an element's text (inside nested tags too) in a span
  function splitWords(root) {
    if (!root) return [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const span = document.createElement('span');
        span.className = 'sw';
        span.textContent = part;
        frag.append(span);
      });
      node.replaceWith(frag);
    });
    return $$('.sw', root);
  }

  initCursor();
  initRipples();
  initScroll();
  initMagnets();
  initHolo();
  initLift();
})();
