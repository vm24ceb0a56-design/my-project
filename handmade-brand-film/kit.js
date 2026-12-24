// Small shared kit. Every time value `f` is a frame number of the 30 fps reference, so measured keys are used as they are.
export const W = 1920, H = 1080, FONT = '"Inter Tight"';
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (f, a, b) => cl((f - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const rng = (seed) => { let s = seed * 7919 + 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
export const canvas = (w = W, h = H) => Object.assign(document.createElement('canvas'), { width: Math.round(w), height: Math.round(h) });

// Smooth curve through measured keys [[frame, value], ...]; it never overshoots them.
export function key(f, K, c = 1) {
  const n = K.length; if (f <= K[0][0]) return K[0][c]; if (f >= K[n - 1][0]) return K[n - 1][c];
  let i = 0; while (f > K[i + 1][0]) i++;
  const slope = (j) => (K[j + 1][c] - K[j][c]) / (K[j + 1][0] - K[j][0]);
  const tan = (j) => { if (j === 0) return slope(0); if (j === n - 1) return slope(n - 2); const p = slope(j - 1), q = slope(j); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
  const h = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][c] + (t3 - 2 * t2 + t) * h * tan(i) + (3 * t2 - 2 * t3) * K[i + 1][c] + (t3 - t2) * h * tan(i + 1);
}
export const keys = (f, K) => K[0].slice(1).map((_, i) => key(f, K, i + 1));

export const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export function poly(g, P, c) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } }
export function rr(g, x, y, w, h, r, c) { g.beginPath(); g.roundRect(x, y, w, h, r); if (c) { g.fillStyle = c; g.fill(); } }
export function line(g, P, c, w = 1) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
export function lin(g, x0, y0, x1, y1, list) { const q = g.createLinearGradient(x0, y0, x1, y1); list.forEach(([o, c]) => q.addColorStop(o, c)); return q; }
export function rad(g, x, y, r, list, r0 = 0) { const q = g.createRadialGradient(x, y, r0, x, y, r); list.forEach(([o, c]) => q.addColorStop(o, c)); return q; }
export const clip = (g, path, fn) => { g.save(); path(); g.clip(); fn(); g.restore(); };
export const fade = (g, a, fn) => { if (a <= .002) return; g.save(); g.globalAlpha *= cl(a); fn(); g.restore(); };

// Soft step list for gradients: one smooth profile, no visible band edges.
export const softStops = (a, b, rgb, n = 12, flip = false) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, k = smooth(t); return [t, `rgba(${rgb},${lerp(a, b, flip ? 1 - k : k).toFixed(4)})`]; });

export function font(g, size, weight, ls = -.02) { g.font = `${weight} ${size}px ${FONT}`; g.letterSpacing = `${ls * size}px`; }
export function text(g, s, x, y, size, weight = 400, color = '#fff', o = {}) {
  font(g, size, weight, o.ls); g.fillStyle = color; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
  (Array.isArray(s) ? s : [s]).forEach((t, i) => g.fillText(t, x, y + i * size * (o.lh || 1.1)));
}
export const widthOf = (g, s, size, weight, ls = -.02) => { font(g, size, weight, ls); return g.measureText(s).width; };

// Text (or anything) rising from behind an invisible line. RISE and EXIT are offsets in line heights, measured on the reel.
export const RISE = [[0, 1.15], [1, .82], [2, .5], [3, .29], [4, .175], [5, .1], [6, .06], [7, .034], [8, .018], [9, .008], [10.5, 0]];
export const EXIT = [[0, 0], [1, .07], [2, .23], [3, .6], [4, 1.15]];
export function rise(g, f, t0, y0, y1, fn, out = 1e9) {
  const h = y1 - y0; if (f <= t0 || f >= out + 4) return;
  const d = (key(f - t0, RISE) - key(f - out, EXIT)) * h; if (d >= h) return;
  g.save(); g.beginPath(); g.rect(-4000, y0, 9000, h); g.clip(); g.translate(0, d); fn(); g.restore();
}

// Similarity camera: base-frame centre lands on centre + (cx, cy), scaled by s.
export function cam(g, s, cx, cy, fn) { g.save(); g.translate(W / 2 + cx, H / 2 + cy); g.scale(s, s); g.translate(-W / 2, -H / 2); fn(); g.restore(); }
