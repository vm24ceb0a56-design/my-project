// Original brand: "Ferrowick". Mark = a solid disc beside a quarter-round sail. Wordmark = wide lowercase grotesque (Archivo Expanded).
import { g, at, width, hex } from './kit.js';
export const NAME = 'ferrowick', FONT = 'Archivo Expanded';
export const MW = 1.87; // mark width for height 1
export const NAVY = '#00081b', PAPER = '#f0f2f0', CYAN = '#00e7ef', BLUE = '#002cfc', INK = '#0a1731';
export const discPath = () => { g.beginPath(); g.arc(-MW / 2 + .5, 0, .5, 0, Math.PI * 2); };
const SX = -MW / 2 + 1.08;
export const sailPath = () => { g.beginPath(); g.moveTo(SX, .5); g.lineTo(SX, -.5); g.ellipse(SX, .5, MW / 2 - SX, 1, 0, -Math.PI / 2, 0); g.closePath(); };
export const mark = (x, y, h, c, c2 = c) => at(x, y, h, () => { discPath(); g.fillStyle = c; g.fill(); sailPath(); g.fillStyle = c2; g.fill(); });
// lockup metrics for mark height 1: the word starts at 2.28 and is 4.84 wide, like the reference's proportions
export const WX = 2.28, WW = 4.84, LW = WX + WW;
let size = 0; const adv = [];
const metrics = () => { if (size) return; size = WW / (width(NAME, `600 100px "${FONT}"`) / 100); for (let i = 0; i < NAME.length; i++) adv.push(width(NAME.slice(0, i), `600 100px "${FONT}"`) / 100 * size); };
export const letters = () => { metrics(); return [...NAME].map((c, i) => [c, WX - MW / 2 + adv[i]]); };
const setFont = () => { metrics(); g.font = `600 100px "${FONT}"`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; };
export const BASE = .36;
// run fn with the canvas scaled so that a 100 px font has lockup size (keeps glyph outlines precise at any size)
export const glyph = (dx, fn) => { g.save(); g.translate(dx, BASE); g.scale(size / 100, size / 100); setFont(); fn(size / 100); g.restore(); };
export const word = (x, y, h, c) => at(x, y, h, () => { metrics(); glyph(WX - MW / 2, () => { g.fillStyle = c; g.fillText(NAME, 0, 0); }); });
// whole lockup centred on x, y
export const lockup = (x, y, h, c, c2 = c) => { const mx = x - (LW / 2 - MW / 2) * h; mark(mx, y, h, c2); word(mx, y, h, c); };
// brand pattern: huge discs and sails cut by the frame; tones run from pale to deep
export function pattern(x, y, w, h, P, seed = 0) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y);
  const gr = (a, b, x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  const arc = (cx, cy, r, f) => { g.beginPath(); g.arc(cx * w, cy * h, r * w, 0, 7); g.fillStyle = f; g.fill(); }, f = seed ? -1 : 1;
  if (f < 0) { g.translate(w, 0); g.scale(-1, 1); }
  g.fillStyle = gr(P[0], P[1], 0, h, w, 0); g.fillRect(0, 0, w, h);
  arc(1.12, .1, .62, gr(P[2], P[1], w * .5, 0, w, h)); arc(.16, 1.02, .52, gr(P[0], P[3], 0, h, w * .6, h * .3)); arc(.92, 1.34, .50, gr(P[4], P[2], w * .5, h, w, h * .5));
  g.restore();
}
export const PAL = { blue: ['#0183df', '#014af1', '#0156f1', '#049aeb', '#002bf5'], teal: ['#00e7e8', '#028fe1', '#00a3e0', '#00d9e5', '#006eda'], deep: ['#016ce2', '#001ee4', '#012fe0', '#017fe1', '#000de3'] };
export const grad = (a, b, k) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join()})`; };
