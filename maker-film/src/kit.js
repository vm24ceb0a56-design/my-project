// Shared kit. Everything is drawn in the reference's own units: 1280x720 pixels and 30 fps frame numbers `f`.
export const W = 1280, H = 720;
export const RED = '#e92c26', CREAM = '#f0ece0', PAPER = '#faf8f4', INK = '#070605';
export let g = null;
export const use = (c) => { g = c; };
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (f, a, b) => cl((f - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const hash = (n, m = 0) => { const x = Math.sin(n * 127.1 + m * 269.5 + 311.7) * 43758.5453; return x - Math.floor(x); };
// monotone cubic through measured keys [[frame, value], ...]: follows the measurement, never overshoots it
export function key(f, K) {
  const n = K.length; if (f <= K[0][0]) return K[0][1]; if (f >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (f > K[i + 1][0]) i++;
  const d = (j) => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]);
  const m = (j) => { if (j === 0) return d(0); if (j === n - 1) return d(n - 2); const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * K[i + 1][1] + (t3 - t2) * h * m(i + 1);
}
export const keys = (f, K) => K[0].slice(1).map((_, i) => key(f, K.map((k) => [k[0], k[i + 1]])));
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export const fill = (c) => { g.fillStyle = c; g.fillRect(-10, -10, W + 20, H + 20); };
export const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const line = (x0, y0, x1, y1, c, w = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
export const sq = (x, y, s, c = '#fff') => rect(x - s / 2, y - s / 2, s, s, c);
export const save = (fn) => { g.save(); fn(); g.restore(); };
export const clip = (x, y, w, h, fn) => save(() => { g.beginPath(); g.rect(x, y, w, h); g.clip(); fn(); });

// ---- letters. Each glyph is fitted to the ink box measured in the reference: width as a share of the cap height.
const LET = { C: 1.076, O: 1.152, G: 1.065, I: .174, T: 1.033, S: 1.035, U: 1.049, M: 1.315, E: .909, R: .977, F: .861, A: 1.2 };
const ROUND = new Set(['C', 'O', 'G', 'S']), box = {};
function ink(ch, wt) {
  if (box[ch + wt]) return box[ch + wt];
  const m = canvas(4, 4).getContext('2d'); m.font = `${wt} 1000px Wide`; m.fontStretch = 'ultra-expanded';
  const q = m.measureText(ch), cap = m.measureText('H').actualBoundingBoxAscent;
  return (box[ch + wt] = { x: -q.actualBoundingBoxLeft, w: q.actualBoundingBoxRight + q.actualBoundingBoxLeft, cap });
}
// top-left of the ink, cap height, colour. Returns the width.
export function letter(ch, x, y, cap, c, wt = 510) {
  const b = ink(ch, wt), w = LET[ch] * cap, sy = cap / b.cap, sx = w / b.w;
  g.save(); g.translate(x, y + cap); g.scale(sx, sy); g.font = `${wt} 1000px Wide`; g.fontStretch = 'ultra-expanded'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = c;
  g.fillText(ch, -b.x, 0); g.restore(); return w;
}
export const letterW = (ch, cap) => LET[ch] * cap;
export const isRound = (ch) => ROUND.has(ch);

// small type; the y is drawn as a u with a tail, like the reference's label face
export function label(s, x, y, size, c = '#fff', weight = 600, align = 'left') {
  g.font = `${weight} ${size}px Label`; g.fillStyle = c; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  if (align === 'right') x -= g.measureText(s).width;
  s.split(/(y)/).forEach((p) => {
    if (p !== 'y') { g.fillText(p, x, y); x += g.measureText(p).width; return; }
    g.fillText('u', x, y); const w = g.measureText('u').width, r = x + w * .845, k = size * (.055 + weight * .00006);
    g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(r - k * .35, y - size * .1); g.lineTo(r - k * .35, y + size * .04); g.quadraticCurveTo(r - k * .4, y + size * .185, x + w * .42, y + size * .185); g.lineTo(x + w * .2, y + size * .17); g.stroke(); x += w;
  });
}
export const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('missing ' + src)); i.src = src; });
