// Cut list in reference frames (30 fps) and the compositor. window.render(t) draws time t in seconds.
import { use, S, W, H, canvas } from './kit.js';
import { hook } from './hook.js';
import { tap } from './tap.js';
import { listen } from './listen.js';
import { carousel } from './carousel.js';
import { match } from './match.js';
import { brand } from './brand.js';
export const FPS = 30, END = 429;
const CUTS = [[0, hook], [55.3, tap], [112.5, listen], [167.1, carousel], [232, match], [308.4, brand]];
// Fast passages are drawn as many moments spread over part of a frame and averaged exactly: [from, to, samples, shutter in frames, sideways smoothing in pixels].
// The samples lie so close together that no separate copies show; the smoothing closes what is left between them.
const BLUR = [[3, 12.5, 10, .3], [51.5, 55.2, 24, .32], [61, 70, 12, .3], [163.5, 171, 32, .32, 6], [171, 176, 16, .3, 5], [176, 182, 10, .2, 2], [224, 230, 8, .3], [296, 304, 36, .3, 2], [308.5, 314, 10, .3], [335, 341, 8, .25]];
const C = document.getElementById('c'), M = C.getContext('2d'), T = canvas(W * S, H * S), TX = T.getContext('2d', { willReadFrequently: true });
const cut = (f) => { let i = CUTS.length - 1; while (f < CUTS[i][0]) i--; return i; };
function paint(f, c) { c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.filter = 'none'; c.globalCompositeOperation = 'source-over'; c.shadowColor = 'transparent'; use(c); c.save(); CUTS[cut(f)][1](f); c.restore(); }
window.DUR = END / FPS;
const NP = W * S * H * S, SUM = new Float32Array(NP * 3), ROW = new Float32Array(W * S * 3);
function smear(r) { // running mean over 2r+1 pixels along every row
  const w = W * S, n = 2 * r + 1; for (let y = 0; y < H * S; y++) { const o = y * w * 3; for (let c = 0; c < 3; c++) { let s = 0; for (let x = -r; x <= r; x++) s += SUM[o + Math.min(w - 1, Math.max(0, x)) * 3 + c]; for (let x = 0; x < w; x++) { ROW[x * 3 + c] = s / n; s += SUM[o + Math.min(w - 1, x + r + 1) * 3 + c] - SUM[o + Math.max(0, x - r) * 3 + c]; } } SUM.set(ROW, o); }
}
window.render = (t) => {
  const f = Math.min(END - .01, t * FPS + 1e-6), b = BLUR.find(([p, q]) => f >= p && f <= q); if (!b) { paint(f, M); return; }
  const [, , n, open, r = 0] = b; let im; SUM.fill(0);
  for (let i = 0; i < n; i++) { paint(f + open * ((i + .5) / n - .5), TX); im = TX.getImageData(0, 0, W * S, H * S); const d = im.data; for (let p = 0, q = 0; p < d.length; p += 4, q += 3) { SUM[q] += d[p]; SUM[q + 1] += d[p + 1]; SUM[q + 2] += d[p + 2]; } }
  if (r) smear(r); const d = im.data; for (let p = 0, q = 0; p < d.length; p += 4, q += 3) { d[p] = SUM[q] / n + .5; d[p + 1] = SUM[q + 1] / n + .5; d[p + 2] = SUM[q + 2] / n + .5; } M.setTransform(1, 0, 0, 1, 0, 0); M.putImageData(im, 0, 0);
};
