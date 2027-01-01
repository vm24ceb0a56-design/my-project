// Frames 62-118: streaks, the two halves meet, the name rises, the mark opens into the next picture.
import { g, W, H, M, RED, EMBER, NIGHT, key, keys, hash, seg, cl, smooth, mix, full, group, alpha, clip, lin, poly, canvas, on, S } from './kit.js';
import { mark, markPath, wordmark, MW } from './brand.js';
import { split } from './s_split.js';
import { EXTRAS } from './switch.js';
import { lockHeat, rush } from './heat.js';
import * as T from './times.js';
const N = Math.hypot(1, M);
function streak({ c, w, k }, f) {
  if (f < k[0][0] || f > k[k.length - 1][0]) return;
  const hot = seg(f, k[1][0], k[1][0] + 1), [a, b] = keys(f, k), dx = w / 2 * M / N, dy = w / 2 / N, P = (x, s) => [x + s * dx, c - M * x + s * dy];
  poly([P(a, -1), P(b, -1), P(b, 1), P(a, 1)]);
  g.fillStyle = lin(a, c - M * a, b, c - M * b, [0, '#e00000'], [.22, '#f51d00'], [.55, mix('#f01000', '#ff6400', hot)], [.82, mix('#ee0000', '#ff8600', hot)], [1, mix('#e80000', '#ff4a00', hot)]); g.fill();
}
const echo = (f, back, col, a) => alpha(a, () => half(f - back, col));
function half(f, col) {
  const [x, , w] = [key(f, T.MARK, 1), 0, key(f, T.MARK, 2) * .985], dx = f < 80 ? key(f, T.JOIN) : 0;
  mark(x, 360, w, col, dx / Math.cos(34 * Math.PI / 180) * MW / w);
}
export function opening(f) {
  full(NIGHT);
  for (const s of T.STREAKS) streak(s, f);
  const fast = f < 80 ? key(f, T.JOIN) - key(f + .5, T.JOIN) : Math.abs(key(f, T.MARK) - key(f - 1, T.MARK)), tr = smooth(cl(fast / 14));
  if (f > 64.6) { const lag = f < 80 ? 1 : .62; echo(f, 1.05 * lag, '#7a0006', tr * tr * .9); echo(f, .6 * lag, '#e00500', tr); half(f, mix('#ff6a00', EMBER, seg(f, 66, 71))); }
  if (EXTRAS) lockHeat(f, T.LOCK, 646, 360, .885);
  if (f > 84) wordmark(574, 931, 402, '#fff', (i) => key(f - T.LETTERS - i * T.LETTER_GAP, T.LETTER_UP), 448);
}
// the frame seen through the mark
const layer = canvas(W * S, H * S).getContext('2d');
export function dive(f) {
  const [s, ex, ey] = keys(f, T.DIVE), u = s * 185 / MW, cx = ex + 98.8 * u, cy = ey - 34 * u, open = smooth(seg(f, ...T.OPEN));
  if (u > 1e-6 && f > 119.5) { split(f); return; }
  full(NIGHT);
  if (open < 1) { g.save(); g.translate(cx, cy); g.scale(u, u); markPath(); g.restore(); g.fillStyle = mix(EMBER, '#f00000', smooth(seg(f, ...T.TURN_RED))); g.fill(); }
  if (open > 0) {
    layer.setTransform(1, 0, 0, 1, 0, 0); layer.globalCompositeOperation = 'source-over'; layer.clearRect(0, 0, W * S, H * S); layer.setTransform(S, 0, 0, S, 0, 0);
    on(layer, () => { split(f); g.globalCompositeOperation = 'destination-in'; g.save(); g.translate(cx, cy); g.scale(u, u); markPath(); g.restore(); g.fillStyle = '#000'; g.fill(); });
    alpha(open, () => g.drawImage(layer.canvas, 0, 0, W, H));
  }
  if (EXTRAS) {
    const k = open * (1 - smooth(seg(f, 115.5, 118.5))); // light catches the edge of the window
    if (k > .01) group(() => { g.globalCompositeOperation = 'lighter'; g.translate(cx, cy); g.scale(u, u); g.lineJoin = 'round'; for (const [w, a] of [[9, .1], [3.2, .3], [1.1, .95]]) { markPath(); g.lineWidth = w * Math.min(2, .8 + s * .05) / u; g.strokeStyle = lin(-160, 110, 160, -110, [0, `rgb(255 60 14 / ${a * k * .5})`], [.55, `rgb(255 150 50 / ${a * k})`], [1, `rgb(255 226 170 / ${a * k})`]); g.stroke(); } });
    const z = Math.log(s), dz = z - Math.log(key(f - .45, T.DIVE)); rush(z, dz, 130, 610, 360, smooth(seg(f, 105.5, 109)) * (1 - smooth(seg(f, 117, 119.5))));
  }
  if (f < 115) group(() => { g.translate(cx, cy); g.scale(s, s); wordmark(121.3, 478.3, 42, '#fff'); });
}
