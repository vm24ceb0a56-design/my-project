// Shared kit. Every time value `f` is a frame number of the 30 fps reference, so measured beats can be used as they are.
export const W = 1920, H = 1080;
export let g = null;
export const use = (c) => { g = c; };
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (f, a, b) => cl((f - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const oCub = (k) => 1 - (1 - k) ** 3, oExp = (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k)), iCub = (k) => k ** 3;
export const io = (k) => (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
export const smooth = (k) => k * k * k * (k * (k * 6 - 15) + 10);
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// monotone cubic through measured keys [[frame, value], ...]: follows the measurement without overshoot
export function key(f, K) {
  const n = K.length; if (f <= K[0][0]) return K[0][1]; if (f >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (f > K[i + 1][0]) i++;
  const d = (j) => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]);
  const m = (j) => { if (j === 0) return d(0); if (j === n - 1) return d(n - 2); const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * K[i + 1][1] + (t3 - t2) * h * m(i + 1);
}
export const key2 = (f, K) => K[0].slice(1).map((_, i) => key(f, K.map((k) => [k[0], k[i + 1]])));
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const fill = (c) => { g.fillStyle = c; g.fillRect(-40, -40, W + 80, H + 80); };
export const at = (x, y, s, fn, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); fn(); g.restore(); };
export const alpha = (a, fn) => { if (a <= .003) return; g.save(); g.globalAlpha *= cl(a); fn(); g.restore(); };
export const on = (c, fn) => { const p = g; g = c; fn(); g = p; };
export const rr = (x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
export const poly = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
export const line = (x0, y0, x1, y1, c, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
export const lin = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
export const rad = (x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
export const SANS = '"DM Sans"', MONO = 'Mono';
const MC = canvas(8, 8).getContext('2d');
export const width = (s, font) => { MC.font = font; return MC.measureText(s).width; };
export function txt(s, x, y, font, c, align = 'left') { g.font = font; g.fillStyle = c; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); }
export function para(lines, x, y, lh, font, c) { lines.forEach((s, i) => txt(s, x, y + i * lh, font, c)); }

// glyph scramble in fixed slots: the final letter positions never move, only the glyph in each slot changes
const GL = 'abcdefghijklmnopqrstuvwxz';
export function scramble(s, x, y, font, f, settle, col, { from = -1, seed = 0, wild } = {}) {
  g.font = font; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const n = s.length;
  for (let i = 0; i < n; i++) {
    if (s[i] === ' ' || f < from) continue;
    const done = wild ? !wild(i) : f >= settle(i), px = x + width(s.slice(0, i), font);
    let ch = s[i];
    if (!done) { const h = Math.floor(hash(i * 7.3 + seed + Math.floor(f) * 3.7) * GL.length); ch = GL[h]; if (s[i] !== s[i].toLowerCase()) ch = ch.toUpperCase(); }
    g.fillStyle = typeof col === 'function' ? col(done, i) : col;
    g.fillText(ch, px, y);
  }
}
// the brand: name, symbol (two leaves and a dot) and the end-card mark (three slanted signal bars)
export const NAME = 'Signal';
export function symbol(x, y, s, c) { // s = width
  const r = s / 2; g.save(); g.translate(x, y); g.fillStyle = c;
  for (const k of [1, -1]) {
    g.beginPath(); g.moveTo(k * -r, k * -.08 * r); g.arcTo(k * -r, k * -.86 * r, 0, k * -.86 * r, r * .72); g.lineTo(k * r, k * -.86 * r);
    g.bezierCurveTo(k * r, k * -.34 * r, k * .52 * r, k * -.08 * r, k * .1 * r, k * -.08 * r); g.closePath(); g.fill();
  }
  g.restore();
}
export function lockup(x, y, size, c) { // symbol + name, baseline y; returns the width
  symbol(x + size * .42, y - size * .35, size * .84, c); txt(NAME, x + size * 1.06, y, `600 ${size}px ${SANS}`, c); return size * 1.06 + width(NAME, `600 ${size}px ${SANS}`);
}
export function cursor(x, y, s = 1, c = '#111') { g.save(); g.translate(x, y); g.scale(s, s); poly([[0, 0], [0, 22], [5, 17.5], [9, 26], [13, 24], [9, 16], [16, 16]]); g.fillStyle = c; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke(); g.restore(); }
