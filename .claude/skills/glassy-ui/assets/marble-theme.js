// Marbled-ink theme switch: the new theme floods out from the toggle with a fluid,
// swirling edge (like paper dipped in marbling ink). From the "what if dark/light
// mode had a transition like this" reel.
//
// How: View Transitions snapshot old/new; the NEW snapshot gets a clip-path traced every
// frame (marching squares) from a field: inside = distance-from-toggle + domain-
// warped noise < radius(t). Behind the front, a band of crisp marbling veins (sin
// stripes of a second warped field) mixes the two themes as ink filaments.
// The noise is computed once (cached, warmed on idle); frames only threshold it.
//
//   import { marbleTheme } from './marble-theme.js';
//   button.addEventListener('click', () => marbleTheme(button, () => root.dataset.theme = next));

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

/** Signed "ink" value per grid node for progress p: > 0 means the new theme shows there. */
function inkField(field, p, ox, oy) {
  const { w, h, warp, vein } = field, out = new Float32Array(w * h);
  const aspect = (w - 1) / (h - 1);
  const maxD = Math.hypot(Math.max(ox, 1 - ox) * aspect, Math.max(oy, 1 - oy));
  const radius = -WARP - BAND + p * (1 + 2 * WARP + 2 * BAND);   // hidden at 0, past every corner at 1
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i;
    const d = Math.hypot((i / (w - 1) - ox) * aspect, j / (h - 1) - oy) / maxD;
    const v = d + warp[k] - radius;                               // < 0: inside the front
    // coverage 1 deep inside → 0 at the outer tip of the band; a vein is ink where its stripe
    // value is under the coverage, so filaments thin out toward the front
    out[k] = (1 - smooth(-BAND, BAND, v)) - (0.04 + 0.92 * vein[k]);
  }
  return out;
}

/**
 * Marching squares: trace the outline of everything > 0 as closed loops and return an SVG path
 * (CSS px; use with fill-rule evenodd). Outside the grid counts as outside, so loops always close.
 * A clip-path applies synchronously: no image to encode or decode, unlike a per-frame mask
 * image, which a slow phone shows as blank or as no effect at all (user-tested failure).
 */
export function marbleContour(field, p, ox, oy, vw, vh) {
  const { w, h } = field, s = inkField(field, p, ox, oy);
  const S = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? -1 : s[j * w + i]);
  const cx = vw / (w - 1), cy = vh / (h - 1), W2 = w + 2;
  const pts = new Map(), adj = new Map();
  // edge ids: horizontal edge from node (i,j) to (i+1,j) and vertical edge from (i,j) to (i,j+1)
  const hKey = (i, j) => ((j + 1) * W2 + (i + 1)) * 2, vKey = (i, j) => ((j + 1) * W2 + (i + 1)) * 2 + 1;
  const point = (key, i, j, horizontal) => {
    if (pts.has(key)) return;
    const a = S(i, j), b = horizontal ? S(i + 1, j) : S(i, j + 1), t = a / (a - b);
    pts.set(key, horizontal ? [(i + t) * cx, j * cy] : [i * cx, (j + t) * cy]);
  };
  const link = (k1, k2) => { (adj.get(k1) || adj.set(k1, []).get(k1)).push(k2); (adj.get(k2) || adj.set(k2, []).get(k2)).push(k1); };
  for (let j = -1; j < h; j++) for (let i = -1; i < w; i++) {
    const a = S(i, j), b = S(i + 1, j), c = S(i + 1, j + 1), d = S(i, j + 1);
    const code = (a > 0 ? 8 : 0) | (b > 0 ? 4 : 0) | (c > 0 ? 2 : 0) | (d > 0 ? 1 : 0);
    if (code === 0 || code === 15) continue;
    const T = hKey(i, j), B = hKey(i, j + 1), L = vKey(i, j), R = vKey(i + 1, j);
    const E = { T: [T, i, j, true], B: [B, i, j + 1, true], L: [L, i, j, false], R: [R, i + 1, j, false] };
    const seg = (e1, e2) => { point(...E[e1]); point(...E[e2]); link(E[e1][0], E[e2][0]); };
    const mid = (a + b + c + d) / 4 > 0;
    switch (code) {
      case 1: case 14: seg('L', 'B'); break;
      case 2: case 13: seg('B', 'R'); break;
      case 3: case 12: seg('L', 'R'); break;
      case 4: case 11: seg('T', 'R'); break;
      case 6: case 9: seg('T', 'B'); break;
      case 7: case 8: seg('T', 'L'); break;
      case 5: if (mid) { seg('T', 'L'); seg('B', 'R'); } else { seg('T', 'R'); seg('L', 'B'); } break;
      case 10: if (mid) { seg('T', 'R'); seg('L', 'B'); } else { seg('T', 'L'); seg('B', 'R'); } break;
    }
  }
  const seen = new Set(), parts = [];
  const f = v => Math.round(v * 10) / 10;
  for (const start of adj.keys()) {
    if (seen.has(start)) continue;
    let prev = null, cur = start, out = [];
    while (cur !== undefined && !seen.has(cur)) {
      seen.add(cur); const [x, y] = pts.get(cur); out.push(f(x) + ' ' + f(y));
      const n = adj.get(cur); const next = n[0] !== prev ? n[0] : n[1]; prev = cur; cur = next;
    }
    if (out.length > 2) parts.push('M' + out.join('L') + 'Z');
  }
  return parts.join('');
}

// cache by size; warm it up when idle so the first click doesn't stall
const CELL = 5;                       // CSS px per grid cell: fine filaments, cheap per frame
let cached = null;
const gridSize = () => [Math.ceil(innerWidth / CELL) + 1, Math.ceil(innerHeight / CELL) + 1];
function getField(w, h) {
  if (!cached || cached.w !== w || cached.h !== h) cached = marbleField(w, h, Math.random() * 40);
  return cached;
}
export function prepareMarble() { getField(...gridSize()); }

/**
 * Switch theme with the marbled-ink reveal.
 * @param {Element} origin  element the ink spreads from (the toggle)
 * @param {() => void} apply  synchronous DOM change that applies the new theme
 */
export function marbleTheme(origin, apply, { duration = DURATION } = {}) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clipOk = CSS.supports?.('clip-path', 'path(evenodd, "M0 0L1 0L1 1Z")');
  if (!document.startViewTransition || reduce || !clipOk) { apply(); return Promise.resolve(); }

  const r = origin.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
  const ox = (r.left + r.width / 2) / vw, oy = (r.top + r.height / 2) / vh;
  const field = getField(...gridSize());

  const style = document.createElement('style');
  document.head.appendChild(style);
  const setClip = p => {
    const d = marbleContour(field, p, ox, oy, vw, vh) || 'M0 0Z';
    // the empty keep-alive animation matters: with `animation:none` everywhere the browser
    // sees nothing running and ends the transition after the group's default 0.25s
    style.textContent = `@keyframes marble-hold{}
      ::view-transition-new(root){animation:marble-hold ${duration + 200}ms linear;clip-path:path(evenodd,"${d}")}
      ::view-transition-old(root){animation:none}`;
  };
  setClip(0);

  const vt = document.startViewTransition(apply);
  return vt.ready.then(() => new Promise(resolve => {
    const t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / duration);
      setClip(p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);   // ease-in-out: the edge is on screen long enough to read
      if (p < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  })).catch(() => {}).finally(() => { vt.skipTransition?.(); style.remove(); });
}
