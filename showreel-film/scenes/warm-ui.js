// Small parts used by several shots of Part B: fonts, invented marks, icons, colour mixing.
import { font } from '../kit.js';
let ready = null;
export const loadUi = () => (ready ||= font('InterT', 'fonts/inter-tight-latin-wght-normal.woff2').then(() => Promise.all(['400 40px Inter', '600 40px Inter', '700 40px Inter'].map((v) => document.fonts.load(v)))));
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(v)).join(',')},${a})`;
export const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export const grad = (g, x0, y0, x1, y1, list) => { const c = g.createLinearGradient(x0, y0, x1, y1); for (const [p, v] of list) c.addColorStop(p, v); return c; };
// Text with a chosen width: letters are spaced so that the line is exactly `w` wide.
export function fit(g, text, x, y, w, f, { align = 'left' } = {}) {
  g.font = f; g.letterSpacing = '0px'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  if (w) g.letterSpacing = `${(w - g.measureText(text).width) / text.length}px`;
  g.fillText(text, align === 'right' ? x - w : x, y); g.letterSpacing = '0px';
}
// The invented five-petal mark of "luvia": round petals, a round hole. r = distance from centre to petal tip.
export function flower(g, x, y, r, { turn = 0, flat = null, hole = '#ffffff', alpha = 1 } = {}) {
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.rotate(turn);
  const p = new Path2D(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * .4, q = r * .57, s = new Path2D(); s.ellipse(Math.cos(a) * q, Math.sin(a) * q, r * .43, r * .4, a, 0, 7); p.addPath(s); }
  const mid = new Path2D(); mid.arc(0, 0, r * .5, 0, 7); p.addPath(mid);
  g.fillStyle = flat || grad(g, -r * .7, -r * .8, r * .6, r * .9, [[0, '#35a4ff'], [.32, '#1160f5'], [.62, '#0a2fd6'], [1, '#04116e']]); g.fill(p);
  if (!flat) { g.save(); g.clip(p); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i + .5) * Math.PI * .4, x1 = Math.cos(a) * r * .35, y1 = Math.sin(a) * r * .35; g.fillStyle = grad(g, x1 - Math.sin(a) * r * .24, y1 + Math.cos(a) * r * .24, x1, y1, [[0, 'rgba(2,10,90,0)'], [1, 'rgba(2,10,90,.42)']]); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 1.05, a, a + .5); g.closePath(); g.fill(); } g.restore(); }
  g.fillStyle = hole; g.beginPath(); g.arc(0, 0, r * .2, 0, 7); g.fill(); g.restore();
}
// "Lullow": a tall pill with a disc resting against its foot, an l and an o. Box w by h.
export function lullow(g, x, y, w, h) {
  const p = w * .4, r = (w - p) / 2 * .94; g.beginPath(); g.roundRect(x, y, p, h, p / 2);
  g.moveTo(x + w, y + h - r); g.arc(x + w - r, y + h - r, r, 0, Math.PI * 2); g.fill();
}
// Globe with two coast lines, as line art. r = radius.
export function globe(g, x, y, r, color = '#fff', lw = r * .15) {
  g.save(); g.translate(x, y); g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip();
  const line = (p) => { g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a * r, b * r)); g.stroke(); };
  line([[.38, -1.1], [.4, -.35], [-.18, .02], [-.3, .38], [-1.05, .46]]); line([[1.1, -.1], [.62, -.02], [.5, .32], [.72, .5], [.62, .86]]); g.restore();
}
export const plus = (g, x, y, len, w, turn = 0, color = '#fff') => { g.save(); g.translate(x, y); g.rotate(turn); g.fillStyle = color; g.fillRect(-len / 2, -w / 2, len, w); g.fillRect(-w / 2, -len / 2, w, len); g.restore(); };
// Colour field from measured points: [[x, y, 'rrggbb'], ...], blended by distance.
export const field = (pts, near = 60) => { const P = pts.map(([x, y, c]) => [x, y, ...hex(`#${c}`)]); return (x, y) => { let w = 0, r = 0, g = 0, b = 0; for (const q of P) { const d = (x - q[0]) ** 2 + (y - q[1]) ** 2 + near * near, k = 1 / (d * d); w += k; r += q[2] * k; g += q[3] * k; b += q[4] * k; } return [r / w, g / w, b / w]; }; };
