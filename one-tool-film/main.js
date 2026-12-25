// Time line. Film second t is reference frame 60 + 30 t, so every measured frame number can be used as it is.
import { sheet, seg, cl, smooth, alpha } from './kit.js';
import { pearl, night } from './light.js';
import { openWords, toolWords, think, counter } from './type.js';
import { panel, boardPointers } from './board.js';
import { tile } from './folder.js';
import { phones } from './phones.js';
import { bar } from './bar.js';
import { ready, glowTiles } from './cards.js';
import { goals } from './page.js';
import { ending } from './end.js';
const FIRST = 60, LAST = 978, out = document.getElementById('c').getContext('2d', { willReadFrequently: true });
const A = sheet(1920, 1080), BG = sheet(1920, 1080), DK = sheet(1920, 1080);
[A, BG, DK].forEach((s) => s.setTransform(2, 0, 0, 2, 0, 0));
// how dark the room is: three turns of the light, each a little over one reference frame long
const dark = (f) => (f < 800 ? smooth(seg(f, 676.3, 678)) * (1 - smooth(seg(f, 759.8, 761.5))) : smooth(seg(f, 831.7, 834.3)) * (f >= 880.7 ? 0 : 1));
function room(f) { const k = dark(f); if (k < 1) pearl(BG, f); if (k > 0) { night(k < 1 ? DK : BG, f); if (k < 1) alpha(BG, k, () => BG.drawImage(DK.canvas, 0, 0, 960, 540)); } }
function scene(g, f) {
  g.drawImage(BG.canvas, 0, 0, 960, 540);
  if (f < 285) openWords(g, f);
  panel(g, f); tile(g, f); boardPointers(g, f);
  if (f > 392 && f < 554) toolWords(g, f);
  if (f > 570 && f < 678) alpha(g, 1 - seg(f, 676.2, 677.3), () => { bar(g, Math.min(f, 676)); if (f > 596) counter(g, f); }); phones(g, f);
  if (f > 676.3 && f < 763) { ready(g, f); glowTiles(g, f); }
  alpha(g, f > 800 ? 1 - dark(f) : 1, () => goals(g, f)); if (f > 832 && f < 880.7) alpha(g, smooth(seg(f, 831.6, 832.8)), () => think(g, f)); ending(g, f);
}
// open shutter where something is fast: [first, last, samples]; the shutter opens and closes over two frames
const FAST = [[111, 126, 8], [155, 176, 8], [194, 213, 18], [217.6, 234, 18], [268, 272, 6], [277, 296, 20], [326, 335, 6], [346, 373, 5], [372, 385.6, 16, .2], [385.6, 393.4, 28], [408, 452, 10], [436, 446, 20], [481.6, 499, 20], [505, 537, 8], [545.4, 556, 24], [553, 573, 14], [571, 602, 10, .4], [598, 616, 12, .4], [640, 652, 8], [676.3, 690, 6], [711, 718, 8], [732.6, 745, 84, .85], [742, 750, 40], [756, 780, 14], [767, 775, 74], [788, 806, 10], [822, 835, 10], [835, 857, 5], [872, 880.7, 8], [880.8, 898, 14], [908, 928, 10]];
const SHUTTER = .62;
function shutter(f) { let n = 1, open = 0; for (const [a, b, s, w = SHUTTER] of FAST) if (f > a && f < b) { n = Math.max(n, s); open = Math.max(open, w * Math.min(1, (f - a) / 1.2, (b - f) / 1.2)); } return [open > .02 ? n : 1, open]; }
const SUM = new Uint16Array(1920 * 1080 * 4), MEAN = new ImageData(1920, 1080);
window.DUR = (LAST - FIRST) / 30;
window.frameOf = (t) => FIRST + t * 30;
window.render = (t) => {
  const f = Math.min(FIRST + t * 30, LAST - .5), [n, open] = shutter(f); room(f);
  if (n === 1) { scene(A, f); out.drawImage(A.canvas, 0, 0); return; }
  SUM.fill(0); // whole-number sums, so no sample is lost to rounding
  for (let i = 0; i < n; i++) {
    const q = f + ((i + .5) / n - .5) * open; scene(A, f >= 880.7 ? Math.max(q, 880.71) : Math.min(q, 880.69));
    const d = A.getImageData(0, 0, 1920, 1080).data; for (let j = 0; j < d.length; j++) SUM[j] += d[j];
  }
  const p = MEAN.data; for (let j = 0; j < p.length; j++) p[j] = SUM[j] / n; // the store rounds to the nearest whole level
  out.putImageData(MEAN, 0, 0);
};
export { cl };
