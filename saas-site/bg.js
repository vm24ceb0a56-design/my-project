// Reelglass hero background, "the beat engine": one canvas behind the headline draws
//   - a perspective grid floor that rolls toward you and flares on every beat,
//   - a striped sun and a spectrum on the horizon, with rings rippling out across the floor,
//   - three 3D film strips carrying the 24 shots of the element reel, weaving in depth,
//   - dust that links into a constellation around the pointer; strips and dust shy away from it.
// Sunset Coral shades only. Paused while off screen or in a hidden tab; one still frame for reduced motion.
(() => {
  const canvas = document.querySelector('[data-bg]');
  if (!canvas) return;
  const hero = canvas.closest('[data-hero]') || canvas.parentElement;
  const ctx = canvas.getContext('2d');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // palette.css Sunset Coral, as RGB for canvas alpha
  const INK = [53, 16, 22], DEEP = [165, 46, 54], CORAL = [226, 84, 84], PEACH = [255, 128, 106], BLUSH = [255, 178, 157], MIST = [255, 229, 222];
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  const BEAT = 0.5;             // seconds per beat (120 BPM)
  const MAX_DPR = 1.5;
  const HORIZON = 0.66;         // horizon height, as a fraction of the hero
  const FOCAL = 2.4;            // perspective strength for the strips
  const GRID_ROWS = 16;
  const GRID_COLS = 13;         // lines either side of the vanishing point
  const SPECTRUM_BARS = 72;
  const RING_LIFE = 2.2;        // seconds a beat ring takes to fade
  const PUSH_RADIUS = 170;      // px around the pointer that strips and dust avoid
  const LINK = 120;             // px: dust within this of the pointer joins the constellation
  const TEXT_FADE = 70;         // px over which strips dissolve as they pass behind the copy

  const STRIPS = [
    { y: -0.62, amp: 0.16, z: 0.9, zamp: 0.9, freq: 1.4, phase: 0.0, speed: 0.035, size: 1.0 },
    { y: -0.12, amp: 0.22, z: 1.6, zamp: 1.1, freq: 1.0, phase: 2.1, speed: -0.025, size: 0.9 },
    { y: 0.38, amp: 0.12, z: 0.2, zamp: 0.6, freq: 1.8, phase: 4.2, speed: 0.045, size: 1.1 },
  ];
  const thumbs = Array.from({ length: 24 }, (_, i) => {
    const img = new Image();
    img.src = `assets/el/e${String(i).padStart(2, '0')}.jpg`;
    return img;
  });

  let W = 0, H = 0, small = false, t = 0, last = 0, running = false, onScreen = true, lastBeat = -1;
  const pointer = { x: -1e4, y: -1e4, sx: -1e4, sy: -1e4 };
  const rings = [];
  let dust = [];
  const copyBlocks = [...hero.querySelectorAll('.hero-copy, .hero-side')];
  let textBoxes = [];

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, MAX_DPR);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    small = W < 700;
    const count = small ? 36 : 90;
    dust = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H * HORIZON * 1.1,
      vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 6, r: 0.8 + Math.random() * 1.8,
    }));
    if (reducedMotion && hero.dataset.bg === 'engine') draw(1.3, 0.016);
  }

  // where the floor's lines meet; drifts a little with the pointer for parallax
  const vanish = () => ({ x: W * 0.5 + (pointer.sx > -1e3 ? (pointer.sx - W / 2) * -0.05 : 0), y: H * HORIZON });

  function drawSun(vp, kick) {
    const r = Math.min(W, H) * (small ? 0.3 : 0.26) * (1 + kick * 0.025);
    const g = ctx.createLinearGradient(0, vp.y - r, 0, vp.y);
    g.addColorStop(0, rgba(BLUSH, 0.75)); g.addColorStop(1, rgba(PEACH, 0.85));
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, vp.y); ctx.clip();
    ctx.beginPath(); ctx.arc(vp.x, vp.y, r, Math.PI, 0); ctx.fillStyle = g; ctx.fill();
    ctx.globalCompositeOperation = 'destination-out'; // slats cut through the lower half, scrolling down
    for (let k = 0; k < 7; k++) {
      const f = (k + ((t * 0.6) % 1)) / 7;
      ctx.fillRect(vp.x - r, vp.y - r * 0.55 + f * r * 0.55, r * 2, 1 + f * r * 0.06);
    }
    ctx.restore();
  }

  function drawSpectrum(vp, kick) {
    const span = W * (small ? 0.95 : 0.78), bw = span / SPECTRUM_BARS;
    for (let i = 0; i < SPECTRUM_BARS; i++) {
      const u = i / (SPECTRUM_BARS - 1), win = Math.sin(Math.PI * u);
      const wave = 0.5 + 0.5 * Math.sin(i * 0.42 + t * 3.1) * Math.sin(i * 0.13 - t * 1.7);
      const h = (6 + wave * 46 + kick * 34 * win) * win * (small ? 0.6 : 1);
      const x = vp.x - span / 2 + i * bw;
      ctx.fillStyle = rgba(CORAL, 0.18 + 0.32 * win);
      ctx.fillRect(x, vp.y - h, bw * 0.55, h);
      ctx.fillStyle = rgba(CORAL, 0.08 * win); // reflection on the floor
      ctx.fillRect(x, vp.y + 2, bw * 0.55, h * 0.45);
    }
  }

  function drawFloor(vp, kick) {
    const floorH = H - vp.y;
    const g = ctx.createLinearGradient(0, vp.y, 0, H);
    g.addColorStop(0, rgba(DEEP, 0)); g.addColorStop(1, rgba(DEEP, 0.32 + kick * 0.25));
    ctx.strokeStyle = g; ctx.lineWidth = 1;
    ctx.beginPath();
    const scroll = (t * 1.6) % 1; // rows per second rolling toward you
    for (let k = 0; k < GRID_ROWS; k++) {
      const y = vp.y + floorH * (1.15 / (k + 1 - scroll + 0.15)) * 0.9;
      if (y > H) continue;
      ctx.moveTo(0, y); ctx.lineTo(W, y);
    }
    const spread = W / (GRID_COLS * 0.55);
    for (let i = -GRID_COLS; i <= GRID_COLS; i++) {
      ctx.moveTo(vp.x, vp.y); ctx.lineTo(vp.x + i * spread, H);
    }
    ctx.stroke();
  }

  function drawRings(vp) {
    ctx.save();
    ctx.beginPath(); ctx.rect(0, vp.y, W, H - vp.y); ctx.clip();
    ctx.lineWidth = 2;
    for (let i = rings.length - 1; i >= 0; i--) {
      const age = t - rings[i];
      if (age > RING_LIFE) { rings.splice(i, 1); continue; }
      const p = age / RING_LIFE, r = (1 - (1 - p) ** 3) * W * 0.75;
      ctx.strokeStyle = rgba(CORAL, 0.5 * (1 - p));
      ctx.beginPath(); ctx.ellipse(vp.x, vp.y, r, r * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // a point of strip s at world x, projected to the screen
  function stripPoint(s, x) {
    const y = s.y + s.amp * Math.sin(x * s.freq + s.phase + t * 0.45);
    const z = s.z + s.zamp * Math.sin(x * 0.8 + s.phase * 1.7 + t * 0.28);
    const sc = FOCAL / (FOCAL + z + 1);
    return { x: W / 2 + x * sc * W * 0.62, y: H * 0.42 + y * sc * H * 0.62, z, sc };
  }

  function stripFrames() {
    const perStrip = small ? 9 : 15, frames = [];
    STRIPS.forEach((s, si) => {
      for (let j = 0; j < perStrip; j++) {
        const u = (((j / perStrip + t * s.speed) % 1) + 1) % 1;
        const wx = -1.7 + u * 3.4;
        const p = stripPoint(s, wx), q = stripPoint(s, wx + 0.02);
        const dx = p.x - pointer.sx, dy = p.y - pointer.sy, d = Math.hypot(dx, dy) || 1;
        const push = Math.exp(-((d / PUSH_RADIUS) ** 2)) * 70;
        frames.push({
          x: p.x + (dx / d) * push, y: p.y + (dy / d) * push, z: p.z, sc: p.sc * s.size,
          angle: Math.atan2(q.y - p.y, q.x - p.x), lift: push / 70,
          edge: Math.min(u, 1 - u) * 8, img: thumbs[(j + si * 8) % thumbs.length],
        });
      }
    });
    return frames.sort((a, b) => b.z - a.z); // far first
  }

  // the copy's boxes on the canvas, so the strips can dissolve behind the words
  function measureText() {
    const c = canvas.getBoundingClientRect();
    textBoxes = copyBlocks.map((el) => {
      const r = el.getBoundingClientRect();
      return { l: r.left - c.left, t: r.top - c.top, r: r.right - c.left, b: r.bottom - c.top };
    });
  }
  function textVeil(x, y) {
    let v = 1;
    textBoxes.forEach((b) => {
      const dx = Math.max(b.l - x, 0, x - b.r), dy = Math.max(b.t - y, 0, y - b.b);
      v = Math.min(v, 0.12 + 0.88 * clamp(Math.hypot(dx, dy) / TEXT_FADE, 0, 1));
    });
    return v;
  }

  function drawFrame(f, kick) {
    const fw = W * (small ? 0.2 : 0.112) * f.sc, fh = fw * 0.74;
    const iw = fw * 0.86, ih = iw * 9 / 16;
    ctx.save();
    ctx.globalAlpha = clamp(f.edge, 0, 1) * clamp(0.18 + f.sc * 0.75, 0, 0.92) * textVeil(f.x, f.y);
    ctx.translate(f.x, f.y); ctx.rotate(f.angle + f.lift * 0.25); ctx.scale(1 + f.lift * 0.12, 1 + f.lift * 0.12);
    ctx.fillStyle = rgba(INK, 1);
    ctx.fillRect(-fw / 2 - 0.5, -fh / 2, fw + 1, fh);
    ctx.fillStyle = rgba(MIST, 0.85); // sprocket holes, top and bottom
    const hole = fw / 10, holeY = (fh - ih) / 4;
    for (let k = 0; k < 5; k++) {
      const hx = -fw / 2 + hole * 0.5 + k * hole * 2;
      ctx.fillRect(hx, -fh / 2 + holeY - hole * 0.25, hole, hole * 0.5);
      ctx.fillRect(hx, fh / 2 - holeY - hole * 0.25, hole, hole * 0.5);
    }
    if (f.img.complete && f.img.naturalWidth) ctx.drawImage(f.img, -iw / 2, -ih / 2, iw, ih);
    else { ctx.fillStyle = rgba(DEEP, 1); ctx.fillRect(-iw / 2, -ih / 2, iw, ih); }
    if (f.lift > 0.05 || kick > 0.6) { // frames near the pointer, and every frame on the kick, catch light
      ctx.strokeStyle = rgba(PEACH, Math.max(f.lift, kick * 0.35));
      ctx.lineWidth = 2; ctx.strokeRect(-iw / 2, -ih / 2, iw, ih);
    }
    ctx.restore();
  }

  function stepDust(dt) {
    dust.forEach((p) => {
      const dx = p.x - pointer.sx, dy = p.y - pointer.sy, d = Math.hypot(dx, dy) || 1;
      const push = Math.exp(-((d / PUSH_RADIUS) ** 2)) * 90;
      p.x += (p.vx + (dx / d) * push) * dt; p.y += (p.vy + (dy / d) * push) * dt;
      if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
    });
  }

  function drawDust() {
    const near = [];
    dust.forEach((p) => {
      ctx.fillStyle = rgba(DEEP, 0.35);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      if (Math.hypot(p.x - pointer.sx, p.y - pointer.sy) < PUSH_RADIUS + LINK) near.push(p);
    });
    ctx.lineWidth = 1;
    near.forEach((a, i) => {
      const da = Math.hypot(a.x - pointer.sx, a.y - pointer.sy);
      ctx.strokeStyle = rgba(CORAL, 0.5 * (1 - da / (PUSH_RADIUS + LINK)));
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.sx, pointer.sy); ctx.stroke();
      for (let j = i + 1; j < near.length; j++) {
        const b = near[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > LINK) continue;
        ctx.strokeStyle = rgba(DEEP, 0.35 * (1 - d / LINK));
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    });
  }

  function draw(now, dt) {
    t = now;
    const beat = Math.floor(t / BEAT);
    if (beat !== lastBeat) { lastBeat = beat; if (beat % 2 === 0) rings.push(t); }
    const kick = Math.exp(-((t % BEAT) / BEAT) * 6);
    pointer.sx += (pointer.x - pointer.sx) * 0.12; pointer.sy += (pointer.y - pointer.sy) * 0.12;
    ctx.clearRect(0, 0, W, H);
    const vp = vanish();
    measureText();
    drawSun(vp, kick);
    drawFloor(vp, kick);
    drawRings(vp);
    drawSpectrum(vp, kick);
    const frames = stripFrames();
    frames.filter((f) => f.z >= 0.9).forEach((f) => drawFrame(f, kick));
    stepDust(dt); drawDust();
    frames.filter((f) => f.z < 0.9).forEach((f) => drawFrame(f, kick));
  }

  function loop(ms) {
    if (!running) return;
    const dt = Math.min(0.05, (ms - last) / 1000 || 0.016);
    last = ms;
    draw(t + dt, dt);
    requestAnimationFrame(loop);
  }
  function setRunning() {
    const chosen = hero.dataset.bg === 'engine';
    if (!chosen) ctx.clearRect(0, 0, W, H);
    else if (reducedMotion) draw(1.3, 0.016);
    const want = chosen && !reducedMotion && onScreen && !document.hidden;
    if (want && !running) { running = true; last = performance.now(); requestAnimationFrame(loop); }
    running = want;
  }

  if (!reducedMotion) {
    hero.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top;
      if (pointer.sx < -1e3) { pointer.sx = pointer.x; pointer.sy = pointer.y; }
      hero.style.setProperty('--mx', `${(pointer.x / W) * 100}%`);
      hero.style.setProperty('--my', `${(pointer.y / H) * 100}%`);
    });
    hero.addEventListener('pointerleave', () => { pointer.x = -1e4; pointer.y = -1e4; pointer.sx = -1e4; pointer.sy = -1e4; });
  }
  new ResizeObserver(size).observe(canvas);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { onScreen = entries[0].isIntersecting; setRunning(); }).observe(hero);
  }
  document.addEventListener('visibilitychange', setRunning);
  hero.addEventListener('backdrop', setRunning);
  size();
  setRunning();
})();
