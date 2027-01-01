// Shared helpers. Every scene draws in reference units: 1280 x 720, 25 fps; the stage is 1920 x 1080.
export const FPS = 25, W = 1280, H = 720, S = 1.5;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, seg = (f, a, b) => clamp((f - a) / (b - a));
export const smooth = (k) => k * k * (3 - 2 * k), out3 = (k) => 1 - (1 - k) ** 3;
export const hash = (n, s = 0) => { const v = Math.sin(n * 127.1 + s * 311.7 + 1.3) * 43758.5453; return v - Math.floor(v); };
export const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
export const mix = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/** Measured path: track([[frame, value], ...], f); smooth, never overshoots; a value may be a flat array. */
export function track(keys, f) {
  const n = keys.length - 1;
  if (f <= keys[0][0]) return keys[0][1];
  if (f >= keys[n][0]) return keys[n][1];
  const i = keys.findIndex((k) => k[0] > f) - 1, h = keys[i + 1][0] - keys[i][0], x = (f - keys[i][0]) / h;
  const one = (get) => {
    const d = (j) => (get(keys[j + 1][1]) - get(keys[j][1])) / (keys[j + 1][0] - keys[j][0]);
    const m = (j) => { if (j === 0) return d(0); if (j === n) return d(n - 1); const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
    const a = get(keys[i][1]), b = get(keys[i + 1][1]);
    return a * (1 + 2 * x) * (1 - x) ** 2 + m(i) * h * x * (1 - x) ** 2 + b * x * x * (3 - 2 * x) + m(i + 1) * h * x * x * (x - 1);
  };
  return Array.isArray(keys[0][1]) ? keys[0][1].map((_, c) => one((v) => v[c])) : one((v) => v);
}
export const layer = (w = 1920, h = 1080) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: w < 1920 }); g.c = c; return g; };
export const reset = (g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; };
export const font = async (family, src, weight = '100 900') => { const f = new FontFace(family, `url(${src})`, { weight }); document.fonts.add(await f.load()); };
/** Filled polygon from a flat list x0, y0, x1, y1 ... */
export const poly = (g, p, fill) => { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fillStyle = fill; g.fill(); };
export const rect = (g, x0, y0, x1, y1, fill) => { g.fillStyle = fill; g.fillRect(x0, y0, x1 - x0, y1 - y0); };
export const line = (g, x0, y0, x1, y1, stroke, w = 1) => { g.strokeStyle = stroke; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
/** Arrow with a filled triangular head. */
export function arrow(g, x0, y0, x1, y1, col, w = 1.3, head = 8) {
  const a = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(a), s = Math.sin(a), bx = x1 - c * head, by = y1 - s * head, k = head * .4;
  line(g, x0, y0, bx, by, col, w); poly(g, [x1, y1, bx - s * k, by + c * k, bx + s * k, by - c * k], col);
}
export const cross = (g, x, y, r, col, w = 1, upright = 1) => { line(g, x - r, y, x + r, y, col, w); if (upright > 0) { g.save(); g.globalAlpha *= upright; line(g, x, y - r, x, y + r, col, w); g.restore(); } };
/** Colour ramp: stops [[position, [r,g,b]], ...] to a function of position. */
export const ramp = (stops) => (p) => { if (p <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) if (p < stops[i][0]) return mix(stops[i - 1][1], stops[i][1], (p - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return stops[stops.length - 1][1]; };
const GLYPHS = 'NKVRXW3508%&#=*+$/]})!?;:.<>|LTYcdgjhmnpwz';
/** Scrambled code text: uneven, partly overlapping letters. `skip` is the share of letters left out. */
export function scramble(g, x, y, n, seed, col, size = 13, skip = .16, step = .6) {
  g.font = `300 ${size}px "Inter Tight"`; g.fillStyle = col; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  for (let i = 0, px = x; i < n; i++) { if (hash(i, seed) > skip) g.fillText(GLYPHS[Math.floor(hash(i, seed + 7) * GLYPHS.length)], px, y); px += size * step * (.72 + .56 * hash(i, seed + 3)); }
}
/** Small data pixels: list of [x, y, opacity, rows=1] in one colour. */
export const pixels = (g, list, col, w = 8.8, h = 7.3) => { for (const [x, y, a, rows = 1] of list) rect(g, x, y, x + w, y + h * rows, rgb(col, a)); };
