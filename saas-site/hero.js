// Reelglass hero: one clock (the element reel) drives the 3D shot orbit, the cut FX,
// the headline thump and the editor timeline. Everything reads video.currentTime.
(() => {
  'use strict';

  // The element reel, from fx-elements/scenes.js: start time (s), the function that draws the shot,
  // and the transition out of it (type, half-length in s on the 1.7x clock).
  const SHOTS = [
    [0, 'keyhole', 'fade', 0.24], [5.59, 'orbit', 'fade', 0.24], [13.59, 'riseType', 'ink', 0.35],
    [16.42, 'laserWrite', 'slices', 0.18], [19.71, 'liquidMetal', 'fade', 0.24], [24.18, 'tileWave', 'slices', 0.18],
    [27.48, 'chromaSlam', 'glitch', 0.15], [28.54, 'echoWall', 'slices', 0.18], [29.71, 'viewfinder', 'defocus', 0.29],
    [31.12, 'blurIn', 'flash', 0.08], [33.01, 'odometer', 'blocks', 0.29], [36.65, 'particleMorph', 'radial', 0.29],
    [40.3, 'uiCard', 'iris', 0.35], [43.24, 'blobDots', 'ink', 0.29], [46.77, 'tagPop', 'blocks', 0.26],
    [48.65, 'dropBand', 'smear', 0.24], [50.54, 'trackIn', 'flash', 0.08], [52.3, 'trackIn', 'slices', 0.18],
    [54.18, 'labelBurst', 'blocks', 0.26], [56.18, 'elbowLabel', 'ink', 0.29], [58.18, 'bigGlyph', 'leak', 0.29],
    [60.18, 'spreadType', 'fade', 0.29], [62.18, 'lockup', 'fade', 0.29], [64.3, 'dotDrop', null, 0],
  ].map(([t, name, tx, half], i) => ({ t, name, tx, half, img: `assets/el/e${String(i).padStart(2, '0')}.jpg` }));
  const CUTS = SHOTS.slice(1).map((s) => s.t);
  const LENGTH = 66.3; // reel length (s)
  const FRAMES = 3978; // 66.3 s at 60 fps
  const TAU = Math.PI * 2;
  const ORBIT_TILT = -0.08; // rad
  const ORBIT_DRIFT = 0.05; // rad/s between cuts
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];
  const video = $('#reel');
  if (!video) return;

  const css = getComputedStyle(document.documentElement);
  const shade = (n) => css.getPropertyValue(`--p-${n}`).trim();
  const P = { 1: shade(1), 2: shade(2), 3: shade(3), 4: shade(4), 5: shade(5), 6: shade(6) };
  const rgba = (hex, a) => {
    const n = parseInt(hex.replace('#', ''), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
  };

  const pct = (t) => `${(t / LENGTH) * 100}%`;
  const shotAt = (t) => CUTS.filter((c) => t >= c).length;
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmt = (t) => {
    const s = Math.max(0, t);
    return `${pad2(Math.floor(s / 60))}:${pad2(Math.floor(s % 60))}.${pad2(Math.floor((s % 1) * 100))}`;
  };

  const images = SHOTS.map((s) => {
    const img = new Image();
    img.src = s.img;
    return img;
  });

  // ---------- timeline build ----------
  const ruler = $('[data-ruler]');
  const clipsLane = $('[data-clips]');
  const transLane = $('[data-trans]');
  const cutLane = $('[data-cutmarks]');
  const lanes = $('[data-scrub]');
  const playheads = $$('[data-playhead]');

  if (ruler) {
    const parts = [];
    for (let t = 0; t <= LENGTH; t += 1) {
      const major = t % 5 === 0;
      parts.push(`<i class="${major ? 'major' : ''}" style="left:${pct(t)}"></i>`);
      if (major && t < LENGTH - 2) parts.push(`<span style="left:${pct(t)}">${t}s</span>`);
    }
    ruler.innerHTML = parts.join('');
  }
  if (clipsLane) {
    clipsLane.innerHTML = SHOTS.map((s, i) => {
      const end = i + 1 < SHOTS.length ? SHOTS[i + 1].t : LENGTH;
      return `<div class="clip" title="${s.name} · ${s.t.toFixed(2)} s" style="left:${pct(s.t)};width:calc(${pct(end - s.t)} - 2px);background-image:url(${s.img})"><span>${s.name}</span></div>`;
    }).join('');
  }
  if (transLane) {
    transLane.innerHTML = SHOTS.slice(0, -1).map((s, i) => {
      const at = SHOTS[i + 1].t;
      return `<i style="left:${pct(at)};width:${pct(s.half * 2)}"></i><b style="left:${pct(at)}" class="${i % 2 ? 'lo' : ''}">${s.tx}</b>`;
    }).join('');
  }
  if (cutLane) cutLane.innerHTML = CUTS.map((c) => `<i style="left:${pct(c)}"></i>`).join('');
  const clipEls = $$('.clip');
  const cutEls = $$('[data-cutmarks] i');
  const transEls = $$('[data-trans] i');

  // ---------- 3D orbit + cut FX on two canvases (behind and in front of the monitor) ----------
  const stage = $('[data-tilt]');
  const screen = $('[data-phone]');
  const back = $('[data-fx="back"]');
  const front = $('[data-fx="front"]');
  const floor = $('[data-floor]');
  const geo = { w: 0, h: 0, cx: 0, cy: 0, rx: 0, ry: 0, card: 0, dpr: 1, sw: 0, sh: 0, scy: 0 };
  const fx = { rings: [], sparks: [], beams: [] };
  const orbit = { base: Math.PI / 2, target: Math.PI / 2 };

  function sizeCanvases() {
    if (!back || !front || !screen) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = back.clientWidth;
    const h = back.clientHeight;
    [back, front].forEach((c) => {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    });
    const top = screen.offsetTop - back.offsetTop;
    Object.assign(geo, {
      w, h, dpr,
      sw: screen.offsetWidth,
      sh: screen.offsetHeight,
      scy: top + screen.offsetHeight / 2,
      cx: screen.offsetLeft + screen.offsetWidth / 2 - back.offsetLeft,
      cy: top + screen.offsetHeight * 1.08,
      rx: Math.min(w * 0.47, screen.offsetWidth * 0.66),
      card: Math.max(54, screen.offsetWidth * 0.15),
    });
    geo.ry = geo.rx * 0.2;
  }

  function cardPositions() {
    const n = SHOTS.length;
    const cos = Math.cos(ORBIT_TILT);
    const sin = Math.sin(ORBIT_TILT);
    return SHOTS.map((_, i) => {
      const a = orbit.base + (i * TAU) / n;
      const dx = geo.rx * Math.cos(a);
      const dy = geo.ry * Math.sin(a);
      return { i, z: Math.sin(a), x: geo.cx + dx * cos - dy * sin, y: geo.cy + dx * sin + dy * cos };
    });
  }

  function drawCard(ctx, c, active) {
    const s = 0.55 + 0.5 * ((c.z + 1) / 2);
    const w = geo.card * s * (active ? 1.15 : 1);
    const h = w * (9 / 16);
    const x = c.x - w / 2;
    const y = c.y - h / 2;
    ctx.globalAlpha = 0.35 + 0.65 * ((c.z + 1) / 2);
    ctx.fillStyle = rgba(P[1], 0.2);
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 7, w, h, 7 * s);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 7 * s);
    ctx.clip();
    const img = images[c.i];
    if (img.complete && img.naturalWidth) ctx.drawImage(img, x, y, w, h);
    else { ctx.fillStyle = P[2]; ctx.fill(); }
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 7 * s);
    ctx.lineWidth = active ? 2.5 : 1;
    ctx.strokeStyle = active ? P[3] : 'rgba(255, 255, 255, 0.75)';
    if (active) { ctx.shadowColor = P[4]; ctx.shadowBlur = 22; }
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  function drawOrbitDots(ctx, frontHalf, now) {
    const n = 140;
    const cos = Math.cos(ORBIT_TILT);
    const sin = Math.sin(ORBIT_TILT);
    for (let k = 0; k < n; k += 1) {
      const a = (k / n) * TAU;
      const z = Math.sin(a);
      if ((z >= 0) !== frontHalf) continue;
      const dx = geo.rx * 1.12 * Math.cos(a);
      const dy = geo.ry * 1.25 * Math.sin(a);
      const trace = (Math.sin(a - now * 1.4) + 1) / 2; // a bright run travels the ring
      ctx.globalAlpha = 0.18 + 0.6 * trace ** 6;
      ctx.fillStyle = trace > 0.9 ? P[3] : P[2];
      ctx.beginPath();
      ctx.arc(geo.cx + dx * cos - dy * sin, geo.cy + dx * sin + dy * cos, 1.3 + 1.4 * ((z + 1) / 2), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function fireCut(cards, shot) {
    const now = performance.now();
    fx.rings.push({ t0: now });
    const card = cards.find((c) => c.i === shot);
    if (card) fx.beams.push({ t0: now, x: card.x, y: card.y });
    const colors = [P[2], P[3], P[4], P[5]];
    for (let k = 0; k < 34; k += 1) {
      const a = Math.random() * TAU;
      const speed = 3 + Math.random() * 6;
      fx.sparks.push({
        x: geo.cx + Math.cos(a) * geo.sw * 0.5,
        y: geo.scy + Math.sin(a) * geo.sh * 0.5,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed * 0.7 - 1,
        life: 0, max: 40 + Math.random() * 30, r: 1.5 + Math.random() * 2.5,
        c: colors[k % colors.length], front: Math.random() < 0.3,
      });
    }
  }

  function drawFx(ctxB, ctxF, now) {
    fx.rings = fx.rings.filter((r) => now - r.t0 < 850);
    fx.rings.forEach((r) => {
      const p = (now - r.t0) / 850;
      const e = 1 - (1 - p) ** 3;
      ctxB.globalAlpha = (1 - p) * 0.8;
      ctxB.strokeStyle = P[3];
      ctxB.lineWidth = 6 * (1 - p) + 0.5;
      ctxB.beginPath();
      ctxB.ellipse(geo.cx, geo.scy, geo.sw * 0.55 + e * geo.w * 0.2, geo.sh * 0.6 + e * geo.h * 0.22, 0, 0, TAU);
      ctxB.stroke();
    });
    fx.beams = fx.beams.filter((b) => now - b.t0 < 380);
    fx.beams.forEach((b) => {
      const p = (now - b.t0) / 380;
      const grad = ctxF.createLinearGradient(b.x, b.y, geo.cx, geo.scy);
      grad.addColorStop(0, P[3]);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctxF.globalAlpha = 1 - p;
      ctxF.strokeStyle = grad;
      ctxF.lineWidth = 10 * (1 - p) + 1;
      ctxF.lineCap = 'round';
      ctxF.beginPath();
      ctxF.moveTo(b.x, b.y);
      ctxF.lineTo(geo.cx, geo.scy);
      ctxF.stroke();
    });
    fx.sparks = fx.sparks.filter((s) => s.life < s.max);
    fx.sparks.forEach((s) => {
      s.life += 1;
      s.x += s.vx; s.y += s.vy;
      s.vx *= 0.94; s.vy = s.vy * 0.94 + 0.05;
      const ctx = s.front ? ctxF : ctxB;
      ctx.globalAlpha = 1 - s.life / s.max;
      ctx.fillStyle = s.c;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fill();
    });
    ctxB.globalAlpha = 1;
    ctxF.globalAlpha = 1;
  }

  function drawStage(now, shot) {
    if (!back || !front || !geo.w) return;
    const ctxB = back.getContext('2d');
    const ctxF = front.getContext('2d');
    [ctxB, ctxF].forEach((ctx) => {
      ctx.setTransform(geo.dpr, 0, 0, geo.dpr, 0, 0);
      ctx.clearRect(0, 0, geo.w, geo.h);
    });
    const cards = cardPositions().sort((a, b) => a.z - b.z);
    drawOrbitDots(ctxB, false, now / 1000);
    cards.filter((c) => c.z < 0).forEach((c) => drawCard(ctxB, c, c.i === shot));
    drawOrbitDots(ctxF, true, now / 1000);
    cards.filter((c) => c.z >= 0).forEach((c) => drawCard(ctxF, c, c.i === shot));
    drawFx(ctxB, ctxF, now);
  }

  // the playing shot's card swings to the front of the ring on each cut
  function aimOrbit(shot) {
    let target = Math.PI / 2 - (shot * TAU) / SHOTS.length;
    while (target < orbit.target) target += TAU;
    orbit.target = target;
  }

  // ---------- pointer: tilt the stage, move the glow ----------
  const hero = $('[data-reel]'); // the example section: tilt follows the pointer there, and drawing pauses when it is off screen
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  if (hero && !reducedMotion) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      hero.style.setProperty('--mx', `${nx * 100}%`);
      hero.style.setProperty('--my', `${ny * 100}%`);
      tilt.tx = (nx - 0.5) * 10;
      tilt.ty = (ny - 0.5) * -7;
    });
    hero.addEventListener('pointerleave', () => { tilt.tx = 0; tilt.ty = 0; });
  }

  // ---------- per-cut reactions in the DOM ----------
  const h1 = $('[data-thump]');
  const flash = $('[data-flash]');
  const counter = $('[data-cutcount]');
  const shotLabel = $('[data-shot]');
  const restart = (el, cls) => {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth; // reflow so the animation plays again
    el.classList.add(cls);
  };

  function onShotChange(shot, forward) {
    clipEls.forEach((c, i) => c.classList.toggle('live', i === shot));
    cutEls.forEach((c, i) => c.classList.toggle('hit', i < shot));
    transEls.forEach((c, i) => c.classList.toggle('hit', i < shot));
    if (shotLabel) shotLabel.textContent = SHOTS[shot].name;
    if (counter) counter.textContent = pad2(shot + 1);
    aimOrbit(shot);
    if (!forward || reducedMotion) return;
    document.dispatchEvent(new CustomEvent('reel:cut', { detail: { shot } })); // the hero's grooves surge on the same clock
    restart(h1, 'thump');
    restart(screen, 'punch');
    restart(flash, 'on');
    restart(counter && counter.closest('.chip'), 'bump');
  }

  // ---------- the clock ----------
  const tcEls = $$('[data-tc]');
  const frameEl = $('[data-frame]');
  let lastShot = -1;
  let lastNow = performance.now();
  let visible = true;

  function frame(now) {
    const dt = Math.min(0.05, (now - lastNow) / 1000);
    lastNow = now;
    const t = video.currentTime;
    const shot = shotAt(t);
    if (shot !== lastShot) {
      const forward = shot === lastShot + 1;
      onShotChange(shot, forward);
      if (forward && !reducedMotion) fireCut(cardPositions(), shot);
      lastShot = shot;
    }

    playheads.forEach((p) => { p.style.left = pct(t); });
    tcEls.forEach((el) => { el.textContent = fmt(t); });
    if (frameEl) frameEl.textContent = `F ${String(Math.min(FRAMES, Math.floor(t * 60) + 1)).padStart(4, '0')}/${FRAMES}`;
    if (lanes) {
      lanes.setAttribute('aria-valuenow', t.toFixed(2));
      lanes.setAttribute('aria-valuetext', `${fmt(t)}, element ${shot + 1} of ${SHOTS.length}: ${SHOTS[shot].name}`);
    }

    if (visible) {
      if (!reducedMotion) {
        orbit.target += ORBIT_DRIFT * dt;
        orbit.base += (orbit.target - orbit.base) * Math.min(1, dt * 6);
        tilt.x += (tilt.tx - tilt.x) * Math.min(1, dt * 6);
        tilt.y += (tilt.ty - tilt.y) * Math.min(1, dt * 6);
        if (stage) stage.style.transform = `rotateY(${tilt.x.toFixed(2)}deg) rotateX(${tilt.y.toFixed(2)}deg)`;
        if (floor) floor.style.backgroundPosition = `0 ${(t * 92).toFixed(1)}px`;
      }
      drawStage(now, shot);
    }
    requestAnimationFrame(frame);
  }

  // ---------- transport + scrubbing ----------
  const playBtn = $('[data-play]');
  const viewer = $('[data-toggle-play]');
  const syncPlayBtn = () => {
    if (!playBtn) return;
    playBtn.classList.toggle('paused', video.paused);
    playBtn.setAttribute('aria-label', video.paused ? 'Play the reel' : 'Pause the reel');
    if (viewer) viewer.dataset.cursor = video.paused ? 'Play' : 'Pause';
  };
  const play = () => video.play().catch(() => { /* autoplay refused: stays paused, button shows Play */ });
  const togglePlay = () => (video.paused ? play() : video.pause());
  const seekTo = (t) => { video.currentTime = Math.max(0, Math.min(LENGTH - 0.02, t)); };
  const jump = (dir) => {
    const shot = shotAt(video.currentTime + 0.01);
    const target = Math.max(0, Math.min(SHOTS.length - 1, shot + dir));
    seekTo(SHOTS[target].t + 0.01);
  };

  video.addEventListener('play', syncPlayBtn);
  video.addEventListener('pause', syncPlayBtn);
  if (playBtn) playBtn.addEventListener('click', togglePlay);
  if (viewer) viewer.addEventListener('click', togglePlay);
  const prevBtn = $('[data-prev]');
  const nextBtn = $('[data-next]');
  if (prevBtn) prevBtn.addEventListener('click', () => jump(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => jump(1));

  if (lanes) {
    let wasPlaying = false;
    const timeAt = (e) => {
      const r = lanes.getBoundingClientRect();
      return ((e.clientX - r.left) / r.width) * LENGTH;
    };
    lanes.addEventListener('pointerdown', (e) => {
      lanes.setPointerCapture(e.pointerId);
      wasPlaying = !video.paused;
      video.pause();
      seekTo(timeAt(e));
    });
    lanes.addEventListener('pointermove', (e) => {
      if (lanes.hasPointerCapture(e.pointerId)) seekTo(timeAt(e));
    });
    const release = (e) => {
      if (!lanes.hasPointerCapture(e.pointerId)) return;
      lanes.releasePointerCapture(e.pointerId);
      if (wasPlaying) play();
    };
    lanes.addEventListener('pointerup', release);
    lanes.addEventListener('pointercancel', release);
    lanes.addEventListener('keydown', (e) => {
      const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 };
      if (e.key in steps) seekTo(video.currentTime + steps[e.key]);
      else if (e.key === 'PageUp') jump(-1);
      else if (e.key === 'PageDown') jump(1);
      else if (e.key === 'Home') seekTo(0);
      else if (e.key === 'End') seekTo(LENGTH);
      else if (e.key === ' ') togglePlay();
      else return;
      e.preventDefault();
    });
  }

  const watch = $('#watch');
  if (watch) {
    watch.addEventListener('click', () => {
      $('#example .stage').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      seekTo(0);
      play();
    });
  }

  // ---------- boot ----------
  const resizeObserver = new ResizeObserver(sizeCanvases);
  if (back) resizeObserver.observe(back);
  if (hero && 'IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; });
    heroObserver.observe(hero);
  }
  if (reducedMotion) video.pause();
  syncPlayBtn();
  sizeCanvases();
  requestAnimationFrame(frame);
})();
