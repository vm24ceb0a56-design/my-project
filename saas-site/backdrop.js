// Reelglass hero backdrops. Six directions for the space behind the headline, switchable live from the
// "Backdrop" control (and ?bg=<id>); the choice is remembered. Each lives only in the backdrop, never over the type,
// and drifts a little toward the pointer.
//   silk    Coral silk     Paper mesh gradient, slow, with film grain
//   marble  Marbled ink    Paper warp: coral marbling, like the reel's liquid-metal element
//   groove  Groove         Paper swirl: record grooves turning behind the copy
//   ink     Ink cuts       a generative flow field; every two bars the field cuts to a new direction
//   word    Giant word     Paper grain gradient with "cut." set huge behind the copy
//   engine  Beat engine    the canvas scene in bg.js (film strips, grid floor, spectrum)
import { paper } from './kit/paper.js';

const hero = document.querySelector('[data-hero]');
const host = hero && hero.querySelector('[data-shader]');
const inkCanvas = hero && hero.querySelector('[data-ink]');
const picker = hero && hero.querySelector('[data-backdrops]');
if (hero && host && inkCanvas && picker) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORE = 'reelglass-backdrop';
  const DEFAULT = 'groove'; // the record grooves: the beat made visible, bold on the right, calm behind the headline
  // Sunset Coral (palette.css) and the page ground (--bg)
  const C = { ink: '#351016', deep: '#A52E36', coral: '#E25454', peach: '#FF806A', blush: '#FFB29D', mist: '#FFE5DE', bg: '#FFF4F1' };

  const SHADERS = {
    silk: ['mesh-gradient', { fit: 'cover', colors: [C.bg, C.peach, C.mist, C.coral, C.bg, C.blush, C.mist], distortion: 1, swirl: 0.9,
      grainMixer: 0.08, grainOverlay: 0.1, speed: 0.3, scale: 0.75 }],
    marble: ['warp', { fit: 'cover', colors: [C.bg, C.blush, C.mist, C.peach], proportion: 0.42, softness: 1, distortion: 0.22,
      swirl: 0.85, swirlIterations: 10, shapeScale: 0.16, shape: 'stripes', speed: 0.22, rotation: 20 }],
    groove: ['swirl', { fit: 'cover', colorBack: C.bg, colors: [C.mist, C.blush, C.bg, C.peach], bandCount: 5, twist: 0.32,
      center: 0.12, proportion: 0.5, softness: 0.65, noise: 0.18, noiseFrequency: 0.35, speed: 0.18, scale: 1.25, offsetX: 0.28, offsetY: 0.05 }],
    word: ['grain-gradient', { fit: 'cover', colorBack: C.bg, colors: [C.peach, C.blush, C.coral], shape: 'blob', softness: 0.7,
      intensity: 0.45, noise: 0.5, speed: 0.35, scale: 0.9, offsetX: 0.3, offsetY: 0.15 }],
  };

  let current = null, mount = null, token = 0, stopInk = null, onScreen = true;
  new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; }).observe(hero);
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

  async function mountShader(id) {
    const my = ++token;
    const [name, params] = SHADERS[id];
    const next = await paper(host, name, params);
    if (my !== token) { next.mount.dispose(); return; } // switched again while this one loaded
    if (mount) mount.mount.dispose();
    mount = next;
    [...host.querySelectorAll('canvas')].slice(0, -1).forEach((c) => c.remove());
  }

  async function choose(id) {
    if (!(id in SHADERS) && id !== 'ink' && id !== 'engine') id = DEFAULT;
    if (id === current) return;
    current = id;
    hero.dataset.bg = id;
    picker.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.bgPick === id)));
    try { localStorage.setItem(STORE, id); } catch { /* private mode: just don't remember */ }
    if (stopInk) { stopInk(); stopInk = null; }
    if (id in SHADERS) await mountShader(id);
    else { token += 1; if (mount) { mount.mount.dispose(); mount = null; } host.replaceChildren(); }
    if (id === 'ink') stopInk = startInk(inkCanvas);
    hero.dispatchEvent(new CustomEvent('backdrop', { detail: id }));
  }

  // the shader drifts toward the pointer: a light hand on the backdrop, never on the type
  if (!reducedMotion) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / r.width - 0.5; pointer.y = (e.clientY - r.top) / r.height - 0.5;
    });
    hero.addEventListener('pointerleave', () => { pointer.x = 0; pointer.y = 0; });
    const drift = () => {
      pointer.sx += (pointer.x - pointer.sx) * 0.05; pointer.sy += (pointer.y - pointer.sy) * 0.05;
      if (mount && onScreen) {
        const p = mount.params;
        mount.mount.setUniforms({ u_offsetX: (p.offsetX || 0) - pointer.sx * 0.08, u_offsetY: (p.offsetY || 0) + pointer.sy * 0.08 });
      }
      requestAnimationFrame(drift);
    };
    requestAnimationFrame(drift);
  }

  picker.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bg-pick]');
    if (b) choose(b.dataset.bgPick);
  });

  // ---------- Ink cuts: a seeded flow field ----------
  // Thousands of particles follow layered value noise and leave coral ink; the paper slowly takes it back.
  // Every two bars (4 s at 120 BPM) the field cuts to a new seed, and all the strokes turn at once, like a cut.
  function startInk(canvas) {
    const ctx = canvas.getContext('2d');
    const CUT_EVERY = 4, STEP = 1.6, FADE = 0.035, FIELD = 0.0021;
    const INKS = ['rgba(165,46,54,.42)', 'rgba(226,84,84,.5)', 'rgba(255,128,106,.6)', 'rgba(255,178,157,.8)'];
    let W = 0, H = 0, parts = [], seed = 1, run = true, t0 = performance.now(), cut = 0;
    const blocks = [...hero.querySelectorAll('.hero-copy, .hero-side')];
    const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
    const smooth = (a) => a * a * (3 - 2 * a);
    function noise(x, y, z) {
      const xi = Math.floor(x), yi = Math.floor(y), xf = smooth(x - xi), yf = smooth(y - yi);
      const a = hash(xi, yi, z), b = hash(xi + 1, yi, z), c = hash(xi, yi + 1, z), d = hash(xi + 1, yi + 1, z);
      return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
    }
    const angle = (x, y) => (noise(x * FIELD, y * FIELD, seed) * 0.7 + noise(x * FIELD * 2.3, y * FIELD * 2.3, seed + 9) * 0.3) * Math.PI * 4;
    const spawn = () => ({ x: Math.random() * W, y: Math.random() * H, life: 60 + Math.random() * 160, ink: INKS[Math.floor(Math.random() * INKS.length)] });
    function size() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = Array.from({ length: W < 700 ? 700 : 1800 }, spawn);
    }
    // ink thins out as it nears the words, over 90 px, so the copy sits on clean paper
    function textAlpha(x, y, boxes) {
      let v = 1;
      for (const b of boxes) {
        const d = Math.hypot(Math.max(b.l - x, 0, x - b.r), Math.max(b.t - y, 0, y - b.b));
        v = Math.min(v, 0.08 + 0.92 * Math.min(1, d / 90));
      }
      return v;
    }
    function step() {
      const c = canvas.getBoundingClientRect();
      const boxes = blocks.map((el) => { const r = el.getBoundingClientRect(); return { l: r.left - c.left, t: r.top - c.top, r: r.right - c.left, b: r.bottom - c.top }; });
      ctx.globalCompositeOperation = 'destination-out'; // fade to clear, not to a colour: no grey residue
      ctx.fillStyle = `rgba(0,0,0,${FADE})`;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      const px = (pointer.sx + 0.5) * W, py = (pointer.sy + 0.5) * H, stir = pointer.x || pointer.y ? 1 : 0;
      ctx.lineWidth = 1.1;
      for (const p of parts) {
        let a = angle(p.x, p.y);
        const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
        if (stir && d2 < 40000) a = Math.atan2(dy, dx) + Math.PI / 2 * (1 - d2 / 40000) + a * (d2 / 40000); // curl round the pointer
        const nx = p.x + Math.cos(a) * STEP, ny = p.y + Math.sin(a) * STEP;
        ctx.globalAlpha = textAlpha(nx, ny, boxes);
        ctx.strokeStyle = p.ink;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
        p.x = nx; p.y = ny; p.life -= 1;
        if (p.life < 0 || nx < 0 || nx > W || ny < 0 || ny > H) Object.assign(p, spawn());
      }
      ctx.globalAlpha = 1;
    }
    function frame(ms) {
      if (!run) return;
      const n = Math.floor((ms - t0) / 1000 / CUT_EVERY);
      if (n !== cut) { cut = n; seed += 1; }
      if (onScreen) for (let i = 0; i < 2; i++) step();
      requestAnimationFrame(frame);
    }
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    size();
    if (reducedMotion) for (let i = 0; i < 260; i++) step(); // one still drawing
    else requestAnimationFrame(frame);
    return () => { run = false; ro.disconnect(); };
  }

  const fromUrl = new URLSearchParams(location.search).get('bg');
  let saved = null;
  try { saved = localStorage.getItem(STORE); } catch { /* ignore */ }
  choose(fromUrl || saved || DEFAULT);
}
