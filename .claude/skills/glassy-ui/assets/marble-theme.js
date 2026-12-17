// Marbled-ink theme switch: the new theme floods out from the toggle with a fluid,
// swirling edge (like paper dipped in marbling ink). From the "what if dark/light
// mode had a transition like this" reel.
//
// How: View Transitions snapshot old/new; the NEW snapshot gets a mask-image that
// we recompute every frame on a small canvas: inside = distance-from-toggle + domain-
// warped noise < radius(t). Behind the front, a band of crisp marbling veins (sin
// stripes of a second warped field) mixes the two themes as ink filaments.
// The noise is computed once (cached, warmed on idle); frames only threshold it.
//
//   import { marbleTheme } from './marble-theme.js';
//   button.addEventListener('click', () => marbleTheme(button, () => root.dataset.theme = next));

const GRID_W = 560;               // mask resolution; the browser smooths the upscale
const DURATION = 1800;            // ms
const BAND = 0.13;                // depth of the marbled zone where ink filaments mix
const WARP = 0.22;                // how far the ink front wanders
const VEINS = 3.2;                 // stripes per unit of the warped field: filament density

// --- tiny value noise + fbm + domain warp ---
function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y) {
  let s = 0, amp = 0.5;
  for (let o = 0; o < 4; o++) { s += amp * noise(x, y); x *= 2.03; y *= 2.03; amp *= 0.5; }
  return s;
}
// domain-warped field: the swirls of marbling ink
function marble(x, y) {
  const qx = fbm(x, y), qy = fbm(x + 5.2, y + 1.3);
  return fbm(x + 3.4 * qx, y + 3.4 * qy);
}

const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

/**
 * The expensive part, done ONCE per size+seed: the front's wobble (warp) and the
 * vein phase (0..1 stripes that follow the swirls). Frames then only threshold.
 */
export function marbleField(w, h, seed = 0) {
  // noise at half resolution (4× cheaper), then bilinear-upsampled: the shapes are smooth anyway
  const sw = Math.ceil(w / 2) + 1, sh = Math.ceil(h / 2) + 1, aspect = w / h;
  const sWarp = new Float32Array(sw * sh), sVein = new Float32Array(sw * sh);
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) {
    const x = (2 * i) / w * aspect * 1.8 + seed, y = (2 * j) / h * 1.8 + seed;
    const m = marble(x, y);
    sWarp[j * sw + i] = (m - 0.5) * 2 * WARP;
    const f = marble(x * 0.9 + 9.1, y * 0.9 - 3.3) + 0.6 * m;
    sVein[j * sw + i] = 0.5 + 0.5 * Math.sin(f * VEINS * Math.PI * 2);
  }
  const warp = new Float32Array(w * h), vein = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const fx = i / 2, fy = j / 2, i0 = Math.floor(fx), j0 = Math.floor(fy), u = fx - i0, v = fy - j0;
    const k = j0 * sw + i0, lerp2 = a => (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + sw] * (1 - u) + a[k + sw + 1] * u) * v;
    warp[j * w + i] = lerp2(sWarp); vein[j * w + i] = lerp2(sVein);
  }
  return { w, h, warp, vein };
}

/** Draw the mask for progress p (0..1); origin in 0..1 page coordinates. */
export function drawMarbleMask(ctx, field, p, ox, oy) {
  const { w, h, warp, vein } = field;
  const img = ctx.createImageData(w, h), px = img.data;
  const aspect = w / h;
  const maxD = Math.hypot(Math.max(ox, 1 - ox) * aspect, Math.max(oy, 1 - oy));
  const radius = -WARP - BAND + p * (1 + 2 * WARP + 2 * BAND);   // hidden at 0, past every corner at 1
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i;
    const d = Math.hypot((i / w - ox) * aspect, j / h - oy) / maxD;
    const v = d + warp[k] - radius;            // < 0: inside the new theme
    // coverage 1 deep inside → 0 at the outer tip of the band; a vein is "ink" when its
    // stripe value is under the coverage, so filaments thin out toward the front
    if (v >= BAND) continue;                   // outside: alpha stays 0
    if (v <= -BAND) { px[k * 4 + 3] = 255; continue; }
    const cover = 1 - smooth(-BAND, BAND, v);
    const a = smooth(-0.025, 0.025, cover - (0.04 + 0.92 * vein[k]));   // crisp, lightly anti-aliased
    px[k * 4 + 3] = Math.round(a * 255);
  }
  ctx.putImageData(img, 0, 0);
}

// cache by size; warm it up when idle so the first click doesn't stall
let cached = null;
function getField(w, h) {
  if (!cached || cached.w !== w || cached.h !== h) cached = marbleField(w, h, Math.random() * 40);
  return cached;
}
export function prepareMarble() {
  getField(GRID_W, Math.round(GRID_W * innerHeight / innerWidth));
}

/**
 * Switch theme with the marbled-ink reveal.
 * @param {Element} origin  element the ink spreads from (the toggle)
 * @param {() => void} apply  synchronous DOM change that applies the new theme
 */
export function marbleTheme(origin, apply, { duration = DURATION } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduce) { apply(); return Promise.resolve(); }

  const r = origin.getBoundingClientRect();
  const ox = (r.left + r.width / 2) / innerWidth, oy = (r.top + r.height / 2) / innerHeight;
  const h = Math.round(GRID_W * innerHeight / innerWidth);
  const canvas = document.createElement('canvas');
  canvas.width = GRID_W; canvas.height = h;
  const ctx = canvas.getContext('2d');
  const field = getField(GRID_W, h);

  const style = document.createElement('style');
  document.head.appendChild(style);
  const setMask = p => {
    drawMarbleMask(ctx, field, p, ox, oy);
    const url = canvas.toDataURL();
    // the empty keep-alive animation matters: with `animation:none` everywhere the browser
    // sees nothing running and ends the transition after the group's default 0.25s
    style.textContent = `@keyframes marble-hold{}
      ::view-transition-new(root){animation:marble-hold ${duration + 200}ms linear;-webkit-mask:url(${url}) 0 0/100% 100% no-repeat;mask:url(${url}) 0 0/100% 100% no-repeat}
      ::view-transition-old(root){animation:none}`;
  };
  setMask(0);

  const vt = document.startViewTransition(apply);
  return vt.ready.then(() => new Promise(resolve => {
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / duration);
      setMask(p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);   // ease-in-out: the edge is on screen long enough to read
      if (p < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  })).finally(() => { vt.skipTransition?.(); style.remove(); });
}
