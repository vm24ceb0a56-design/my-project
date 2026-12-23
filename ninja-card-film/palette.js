// Scene 5 (183-253): four colour bars sweep in from the right over the panels and settle into a palette.
import { g, W, H, key, seg, alpha, img, mesh, txt, F, line, rect, oCub, width } from './kit.js';
import { T } from './timing.js';
let M; const X = [0, 325, 641, 957], BW = [325, 316, 316, 323];
const mono = (w, s) => `${w} ${s}px "JetBrains Mono"`;
const INFO = [['Harbour Blue', '#0028F1', 'RGB 0,40,241', '#f4f8ff', 32], ['Lagoon Glass', '#00E8EC', 'RGB 0,232,236', '#f3fefd', 355], ['Midnight Ink', '#001141', 'RGB 0,17,65', '#f6f9ff', 670], ['Soft Linen', '#F6F8F7', 'RGB 246,248,247', '#4c6075', 987]];
export const buildPalette = () => { M = [mesh(['0025f2 0023f2 0026f1', '0121f1 0026f1 0029f2', '0023f3 0029f4 022df3', '0126f4 012cf6 0031ed', '0029f6 002ef5 0134f2', '0031f1 0030f9 0137f7']),
  mesh(['02b7eb 00bce7 00c3e7 00c9e9', '02c2e9 00c6e9 00d0e8 01d7ea', '01caea 01d3e9 00dcea 00e4ee', '01d4e9 01ddeb 01e6eb 01e7ec', '01dcec 01e6ed 01e7f0 00e7f1', '00e4ee 01e7f0 00e7f1 00e7ef', '00e7ea 00e7ef 00e7f1 00e7f1', '01e7ec 00e7f0 01e7f2 01e7f0', '01e7f1 00e7f2 01e8f3 00e7f0']),
  mesh(['00103c 00103c 000f38', '001141 00103e 021240', '001141 001141 011544', '03123f 00103e 021341']), mesh(['f8fbfa f8faf9 f6f8f7', 'f7fbf8 f5f9f8 f5f7f6', 'f6faf7 f6f8f7 f2f4f3', 'f8faf7 f7f7f9 f4f6f3'])]; };
export function palette(f) {
  M.forEach((m, i) => {
    const x = X[i] + key(f, T.bars[i]); if (x >= W) return; img(m, x, 0, BW[i] + 1, H);
    const [n, h, r, c, tx] = INFO[i], dx = x - X[i], t0 = T.barName[i], k = seg(f, t0, t0 + 3.4), k2 = seg(f, t0 + 1, t0 + 4.4);
    alpha(k, () => txt(n, tx + dx, 86 + 13 * (1 - oCub(k)), F(600, 27), c, -.2));
    alpha(k2 * [1, .75, 1, .55][i], () => { txt(h, tx - 1 + dx, 643, mono(700, 9.4), c, 1); }); alpha(k2 * [.62, .45, .85, .4][i], () => txt(r, tx - 1 + dx, 658.5, mono(600, 8.8), c, .75));
    const L = oCub(seg(f, T.barLine[i], T.barLine[i] + 13)); if (L > 0) line(tx - 1, 614, tx - 1 + 262 * L, 614, ['rgba(114,170,255,.55)', 'rgba(255,255,255,.28)', 'rgba(105,160,244,.9)', 'rgba(118,139,161,.28)'][i], 1.2);
  });
}
