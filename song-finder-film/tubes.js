// The lit glass tubes the bars turn into: baked once pixel by pixel, eight different ones.
import { g, canvas, cl, lerp, hash, noise, smooth, mode, lin } from './kit.js';
const TW = 96, TH = 270, KINDS = 8;
const TONE = [[0, 4, 20, 84], [.2, 8, 33, 123], [.42, 18, 74, 226], [.58, 26, 110, 254], [.78, 40, 190, 255], [1, 93, 255, 255]];
const tone = (v) => { v = cl(v); let i = 0; while (i < TONE.length - 2 && v > TONE[i + 1][0]) i++; const k = cl((v - TONE[i][0]) / (TONE[i + 1][0] - TONE[i][0])); return [1, 2, 3].map((c) => lerp(TONE[i][c], TONE[i + 1][c], k)); };
function bake(n) {
  const c = canvas(TW, TH), k = c.getContext('2d'), im = k.createImageData(TW, TH), peak = .08 + .07 * hash(n + 2), wide = .42 + .26 * hash(n + 9);
  for (let y = 0; y < TH; y++) {
    const v = y / TH, run = .84 + .3 * smooth(noise(v * 2.4 + n * 3.7, n)), dark = smooth(cl((noise(v * 2.1 + 20, n * 5.3) - .3) * 2.2));
    for (let x = 0; x < TW; x++) {
      const u = x / TW, streak = u < peak ? .72 + .28 * smooth(u / peak) : Math.exp(-(((u - peak) / wide) ** 2)), body = lerp(.64, .16, smooth(cl((u - .45) / .55)) * (.55 + .45 * dark)) - .16 * dark * smooth(cl((u - .25) / .3)), o = (y * TW + x) * 4, [r, G, b] = tone(Math.max(body, streak * run) + .04 * (u > .95 ? (u - .95) * 20 : 0));
      im.data[o] = r; im.data[o + 1] = G; im.data[o + 2] = b; im.data[o + 3] = 255;
    }
  }
  k.putImageData(im, 0, 0); return c;
}
const KIND = [];
export function tube(i, x, y, w, h, a = 1, calm = 0) { // number i along the row; some are dim, some blaze; calm takes the streak down towards the body colour
  const n = Math.floor(hash(i * 3 + 2) * KINDS), c = KIND[n] || (KIND[n] = bake(n)), dim = hash(i * 2.3 + 7) ** 2.6; g.drawImage(c, x, y, w, h);
  g.fillStyle = `rgba(10,70,220,${.3 * dim})`; g.fillRect(x, y, w, h); if (calm > 0) { g.fillStyle = `rgba(16,82,214,${calm})`; g.fillRect(x, y, w, h); }
  mode('screen', () => { g.fillStyle = lin(x - w * .3, 0, x + w * .4, 0, [0, 'rgba(20,70,255,0)'], [.45, `rgba(30,150,255,${.45 * (1 - dim) * (1 - calm) * a})`], [1, 'rgba(20,90,255,0)']); g.fillRect(x - w * .3, y, w * .7, h); });
}
