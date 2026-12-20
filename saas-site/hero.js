// Reelglass hero: one clock (the example video) drives the 3D shot orbit, beat FX,
// the headline thump and the editor timeline. Everything reads video.currentTime.
(() => {
  'use strict';

  const CUTS = [4.0, 5.04, 6.0, 7.0, 7.96, 8.92, 9.88, 10.88]; // measured cut times (s)
  const SHOTS = ['Intro', 'Panels', 'Fan', 'Count-up', 'Card', 'Ribbon', 'Words', 'Tap-through', 'Outro'];
  const LENGTH = 12; // timeline length (s)
  const FRAMES = 713; // frames in the rendered example
  const TAU = Math.PI * 2;
  const ORBIT_TILT = -0.16; // rad
  const ORBIT_DRIFT = 0.12; // rad/s between cuts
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
  const fmt = (t) => {
    const s = Math.max(0, t);
    return `00:${String(Math.floor(s)).padStart(2, '0')}.${String(Math.floor((s % 1) * 100)).padStart(2, '0')}`;
  };
  const duration = () => (Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 11.87);

  // ---------- shot images (also used by the timeline clips) ----------
  const images = SHOTS.map((_, i) => {
    const img = new Image();
    img.src = `assets/shots/s${i}.jpg`;
    return img;
  });

  // ---------- timeline build ----------
  const ruler = $('[data-ruler]');
  const clipsLane = $('[data-clips]');
  const cutLane = $('[data-cutmarks]');
  const lanes = $('[data-scrub]');
  const played = $('[data-played]');
  const playheads = $$('[data-playhead]');

  function buildRuler() {
    const parts = [];
    for (let q = 0; q <= LENGTH * 4; q += 1) {
      const t = q / 4;
      const major = q % 4 === 0;
      parts.push(`<i class="${major ? 'major' : ''}" style="left:${pct(t)}"></i>`);
      if (major && t < LENGTH) parts.push(`<span style="left:${pct(t)}">${t}s</span>`);
    }
    ruler.innerHTML = parts.join('');
  }

  function buildClips() {
    const bounds = [0, ...CUTS, duration()];
    clipsLane.innerHTML = SHOTS.map((name, i) => {
      const start = bounds[i];
      const label = i === 0 ? name : `${start.toFixed(2)} · ${name}`;
      return `<div class="clip" style="left:${pct(start)};width:calc(${pct(bounds[i + 1] - start)} - 3px);background-image:url(assets/shots/s${i}.jpg)"><span>${label}</span></div>`;
    }).join('');
    cutLane.innerHTML = CUTS.map((c) => `<i style="left:${pct(c)}"></i>`).join('');
  }

  if (ruler && clipsLane && cutLane) {
    buildRuler();
    buildClips();
    video.addEventListener('loadedmetadata', buildClips, { once: true });
  }
  const clipEls = () => $$('.clip');
  const cutEls = () => $$('[data-cutmarks] i');

  // ---------- waveform (illustrative: kicks land on the cut times) ----------
  const waveDim = $('[data-wave]');
  const waveHot = $('[data-wave-hot]');
  const beatGap = (CUTS[CUTS.length - 1] - CUTS[0]) / (CUTS.length - 1);
  const bpmEl = $('[data-bpm]');
  if (bpmEl) bpmEl.textContent = String(Math.round(60 / beatGap));
  const kicks = [];
  for (let k = CUTS[0] - beatGap; k > 0; k -= beatGap) kicks.push({ t: k, a: 0.45 });
  CUTS.forEach((c) => kicks.push({ t: c, a: 1 }));

  function amplitude(t, seed) {
    let a = 0.1 + 0.08 * Math.abs(Math.sin(seed * 12.9898) * 43758.5453 % 1);
    kicks.forEach((k) => {
      if (t >= k.t) a += k.a * 0.85 * Math.exp(-(t - k.t) / 0.11);
      const hat = k.t + beatGap / 2;
      if (t >= hat) a += k.a * 0.22 * Math.exp(-(t - hat) / 0.04);
    });
    return Math.min(1, a);
  }

  function drawWave(canvas, color, width, height) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.fillStyle = color;
    const step = 3;
    for (let x = 0, i = 0; x < width; x += step, i += 1) {
      const a = amplitude((x / width) * LENGTH, i);
      const h = Math.max(1.5, a * (height - 14));
      ctx.fillRect(x, (height - h) / 2, step - 1, h);
    }
  }

  function renderWaves() {
    if (!waveDim || !waveHot) return;
    const lane = waveDim.parentElement;
    const { clientWidth: w, clientHeight: h } = lane;
    if (!w) return;
    drawWave(waveDim, rgba(P[5], 0.3), w, h);
    drawWave(waveHot, P[4], w, h);
  }

  // ---------- 3D orbit + beat FX on two canvases (behind and in front of the phone) ----------
  const stage = $('[data-tilt]');
  const phone = $('[data-phone]');
  const back = $('[data-fx="back"]');
  const front = $('[data-fx="front"]');
  const floor = $('[data-floor]');
  const geo = { w: 0, h: 0, cx: 0, cy: 0, rx: 0, ry: 0, card: 0, dpr: 1, phoneW: 0, phoneH: 0, phoneCy: 0 };
  const fx = { rings: [], sparks: [], beams: [] };
  const orbit = { base: Math.PI / 2, target: Math.PI / 2 };

  function sizeCanvases() {
    if (!back || !front || !phone) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = back.clientWidth;
    const h = back.clientHeight;
    [back, front].forEach((c) => {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    });
    const phoneCx = phone.offsetLeft + phone.offsetWidth / 2 - back.offsetLeft;
    const phoneTop = phone.offsetTop - back.offsetTop;
    Object.assign(geo, {
      w, h, dpr,
      phoneW: phone.offsetWidth,
      phoneH: phone.offsetHeight,
      phoneCy: phoneTop + phone.offsetHeight / 2,
      cx: phoneCx,
      cy: phoneTop + phone.offsetHeight * 0.74,
      rx: Math.min(w * 0.44, phone.offsetWidth * 1.25),
      card: phone.offsetWidth * 0.26,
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
      const z = Math.sin(a); // +1 = nearest the viewer
      return { i, z, x: geo.cx + dx * cos - dy * sin, y: geo.cy + dx * sin + dy * cos };
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawCard(ctx, c, active) {
    const s = 0.62 + 0.4 * ((c.z + 1) / 2);
    const w = geo.card * s;
    const h = w * (16 / 9);
    const x = c.x - w / 2;
    const y = c.y - h / 2;
    ctx.globalAlpha = 0.4 + 0.6 * ((c.z + 1) / 2);
    ctx.fillStyle = rgba(P[1], 0.22);
    roundRect(ctx, x + 4, y + 10, w, h, 10 * s);
    ctx.fill();
    ctx.save();
    roundRect(ctx, x, y, w, h, 10 * s);
    ctx.clip();
    const img = images[c.i];
    if (img.complete && img.naturalWidth) ctx.drawImage(img, x, y, w, h);
    else { ctx.fillStyle = P[2]; ctx.fill(); }
    ctx.restore();
    roundRect(ctx, x, y, w, h, 10 * s);
    ctx.lineWidth = active ? 2.5 : 1;
    ctx.strokeStyle = active ? P[3] : 'rgba(255, 255, 255, 0.7)';
    if (active) { ctx.shadowColor = P[4]; ctx.shadowBlur = 22; }
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  function drawOrbitDots(ctx, frontHalf, now) {
    const n = 90;
    const cos = Math.cos(ORBIT_TILT);
    const sin = Math.sin(ORBIT_TILT);
    for (let k = 0; k < n; k += 1) {
      const a = (k / n) * TAU;
      const z = Math.sin(a);
      if ((z >= 0) !== frontHalf) continue;
      const dx = geo.rx * 1.08 * Math.cos(a);
      const dy = geo.ry * 1.08 * Math.sin(a);
      const trace = (Math.sin(a - now * 1.6) + 1) / 2; // a bright run travels the ring
      ctx.globalAlpha = 0.18 + 0.6 * trace ** 6;
      ctx.fillStyle = trace > 0.9 ? P[3] : P[2];
      ctx.beginPath();
      ctx.arc(geo.cx + dx * cos - dy * sin, geo.cy + dx * sin + dy * cos, 1.4 + 1.4 * ((z + 1) / 2), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function fireBeat(cards, shot) {
    const now = performance.now();
    fx.rings.push({ t0: now, x: geo.cx, y: geo.phoneCy });
    const card = cards.find((c) => c.i === shot);
    if (card) fx.beams.push({ t0: now, x: card.x, y: card.y });
    const colors = [P[2], P[3], P[4], P[5]];
    for (let k = 0; k < 26; k += 1) {
      const a = Math.random() * TAU;
      const speed = 2.5 + Math.random() * 5;
      fx.sparks.push({
        x: geo.cx + Math.cos(a) * geo.phoneW * 0.5,
        y: geo.phoneCy + Math.sin(a) * geo.phoneH * 0.45,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 1,
        life: 0, max: 40 + Math.random() * 30, r: 1.5 + Math.random() * 2.5,
        c: colors[k % colors.length], front: Math.random() < 0.35,
      });
    }
  }

  function drawFx(ctxB, ctxF, now) {
    fx.rings = fx.rings.filter((r) => now - r.t0 < 800);
    fx.rings.forEach((r) => {
      const p = (now - r.t0) / 800;
      const e = 1 - (1 - p) ** 3;
      ctxB.globalAlpha = (1 - p) * 0.8;
      ctxB.strokeStyle = P[3];
      ctxB.lineWidth = 6 * (1 - p) + 0.5;
      ctxB.beginPath();
      ctxB.ellipse(r.x, r.y, geo.phoneW * 0.5 + e * geo.w * 0.42, geo.phoneW * 0.5 + e * geo.w * 0.3, 0, 0, TAU);
      ctxB.stroke();
    });
    fx.beams = fx.beams.filter((b) => now - b.t0 < 380);
    fx.beams.forEach((b) => {
      const p = (now - b.t0) / 380;
      const g = ctxF.createLinearGradient(b.x, b.y, geo.cx, geo.phoneCy);
      g.addColorStop(0, P[3]);
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctxF.globalAlpha = 1 - p;
      ctxF.strokeStyle = g;
      ctxF.lineWidth = 10 * (1 - p) + 1;
      ctxF.lineCap = 'round';
      ctxF.beginPath();
      ctxF.moveTo(b.x, b.y);
      ctxF.lineTo(geo.cx, geo.phoneCy);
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
    if (!back || !front || !geo.w) return [];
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
    return cards;
  }

  // the active shot's card swings to the front on each cut
  function aimOrbit(shot) {
    const want = Math.PI / 2 - (shot * TAU) / SHOTS.length;
    let target = want;
    while (target < orbit.target) target += TAU;
    orbit.target = target;
  }

  // ---------- pointer: tilt the stage, move the glow ----------
  const hero = $('[data-hero]');
  const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  if (hero && !reducedMotion) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      hero.style.setProperty('--mx', `${nx * 100}%`);
      hero.style.setProperty('--my', `${ny * 100}%`);
      tilt.tx = (nx - 0.5) * 14;
      tilt.ty = (ny - 0.5) * -10;
    });
    hero.addEventListener('pointerleave', () => { tilt.tx = 0; tilt.ty = 0; });
  }

  // ---------- per-cut reactions in the DOM ----------
  const h1 = $('[data-thump]');
  const flash = $('[data-flash]');
  const cutCount = $('[data-cutcount]');
  const shotLabel = $('[data-shot]');
  const restart = (el, cls) => {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth; // reflow so the animation plays again
    el.classList.add(cls);
  };

  function onShotChange(shot, forward) {
    clipEls().forEach((c, i) => c.classList.toggle('live', i === shot));
    cutEls().forEach((c, i) => c.classList.toggle('hit', i < shot));
    if (shotLabel) shotLabel.textContent = SHOTS[shot];
    if (cutCount) cutCount.textContent = String(shot);
    aimOrbit(shot);
    if (!forward || shot === 0 || reducedMotion) return;
    restart(h1, 'thump');
    restart(phone, 'punch');
    restart(flash, 'on');
    restart(cutCount && cutCount.closest('.chip'), 'bump');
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
      onShotChange(shot, shot > lastShot && lastShot !== -1);
      const cards = cardPositions();
      if (shot > lastShot && lastShot !== -1 && shot > 0 && !reducedMotion) fireBeat(cards, shot);
      lastShot = shot;
    }

    playheads.forEach((p) => { p.style.left = pct(t); });
    if (played) played.style.width = pct(t);
    tcEls.forEach((el) => { el.textContent = fmt(t); });
    if (frameEl) frameEl.textContent = `F ${String(Math.min(FRAMES, Math.max(1, Math.round((t / duration()) * FRAMES)))).padStart(3, '0')}/${FRAMES}`;
    if (lanes) {
      lanes.setAttribute('aria-valuenow', t.toFixed(2));
      lanes.setAttribute('aria-valuetext', `${t.toFixed(2)} seconds, ${SHOTS[shot]}`);
    }

    if (visible) {
      if (!reducedMotion) {
        orbit.target += ORBIT_DRIFT * dt;
        orbit.base += (orbit.target - orbit.base) * Math.min(1, dt * 7);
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
  const syncPlayBtn = () => {
    if (!playBtn) return;
    playBtn.classList.toggle('paused', video.paused);
    playBtn.setAttribute('aria-label', video.paused ? 'Play the reel' : 'Pause the reel');
  };
  const play = () => video.play().catch(() => { /* autoplay refused: stays paused, button shows Play */ });
  video.addEventListener('play', syncPlayBtn);
  video.addEventListener('pause', syncPlayBtn);
  if (playBtn) playBtn.addEventListener('click', () => (video.paused ? play() : video.pause()));
  const restartBtn = $('[data-restart]');
  if (restartBtn) restartBtn.addEventListener('click', () => { video.currentTime = 0; });

  function seekTo(t) {
    video.currentTime = Math.max(0, Math.min(duration() - 0.01, t));
  }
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
      const steps = { ArrowLeft: -0.5, ArrowRight: 0.5, ArrowDown: -0.5, ArrowUp: 0.5 };
      if (e.key in steps) seekTo(video.currentTime + steps[e.key]);
      else if (e.key === 'Home') seekTo(0);
      else if (e.key === 'End') seekTo(LENGTH);
      else if (e.key === ' ') video.paused ? play() : video.pause();
      else return;
      e.preventDefault();
    });
  }

  const watch = $('#watch');
  if (watch) {
    watch.addEventListener('click', () => {
      $('#example').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      video.currentTime = 0;
      play();
    });
  }

  // ---------- boot ----------
  function layout() {
    sizeCanvases();
    renderWaves();
  }
  const resizeObserver = new ResizeObserver(layout);
  [back, waveDim && waveDim.parentElement].filter(Boolean).forEach((el) => resizeObserver.observe(el));
  if (hero && 'IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; });
    heroObserver.observe(hero);
  }
  if (reducedMotion) video.pause();
  syncPlayBtn();
  layout();
  requestAnimationFrame(frame);
})();
