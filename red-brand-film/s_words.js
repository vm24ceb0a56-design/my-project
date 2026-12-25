// Frames 140-236: red bands sweep the picture away, the giant mark slides up, the headline rises, four colour bands cross.
import { g, W, H, M, RED, MAIZE, SOOT, PAPER, NIGHT, key, keys, seg, cl, smooth, mix, full, group, alpha, lin, band, cutBand, inBand, txt, font } from './kit.js';
import { markPath } from './brand.js';
import { split } from './s_split.js';
import { grid } from './s_tiles.js';
import { EXTRAS } from './switch.js';
import { sheen, runner, drift } from './heat.js';
import * as T from './times.js';
const GS = 4.39, INK = 'Inter Tight';
function giantMark(f) {
  const x = key(f, T.GIANT), y = 464 - (x - 518.5) * M, hot = 1 - smooth(seg(f, 146, 158));
  g.save(); g.translate(x + 161.5 * GS, y - 37.7 * GS); g.scale(GS, GS); markPath(); g.restore();
  g.fillStyle = lin(x, y, x + 640, y - 430, [0, '#f60000'], [.35, mix('#f80000', '#ff1800', hot)], [1, mix(RED, '#ff2800', hot)]); g.fill();
  if (EXTRAS && f > 154) group(() => { g.clip(); sheen(x - 260, 1500, 360, seg(f, ...T.SLAB_SHINE), 210, .34, '255 190 130'); });
  if (EXTRAS && f > 154) { const e = (v) => [[x + 20, 464 - (x + 7 - 518.5) * M + v - 20 * M], [1340, 464 - (x + 7 - 518.5) * M + v - (1340 - x) * M]]; runner(e(0), 1.35 * smooth(seg(f, T.SLAB_SHINE[0] - 2, T.SLAB_SHINE[1])), .34, 1.7, .95 * (1 - seg(f, 178, 184)), .95); }
}
const TEXT = [['Lock', 'the', 'Halves.'], ['Let', 'the', 'Heat'], ['Do', 'the', 'Rest.']], FOOT = [133, 218, 303];
function headline(f) {
  const face = font(520, 86, INK);
  TEXT.forEach((words, l) => group(() => {
    g.beginPath(); g.rect(0, FOOT[l] - 110, 900, 137); g.clip(); g.font = face; g.letterSpacing = '-1.6px'; let done = '';
    words.forEach((w, i) => { const t = f - T.HEAD_WORDS[l][i], x = 78 + g.measureText(done).width; done += w + ' '; if (t > -.6) txt(w, x, FOOT[l] + key(t, T.HEAD_UP), face, '#fff', 'left', -1.6); });
  }));
  const k = smooth(seg(f, ...T.SMALL_IN)); alpha(k, () => { const y = 5 * (1 - k); txt('Tylga', 82, 632 + y, font(480, 22, INK), '#f1edee', 'left', -.1); txt('Brand Handbook', 82, 659 + y, font(480, 22, INK), '#f1edee', 'left', -.1); });
}
export function cover(f) { full(NIGHT); giantMark(f); if (EXTRAS) drift(f, 16, [520, 120, 780, 640], .75 * smooth(seg(f, 156, 164)), { seed: 90, rise: 1.6 }); headline(f); }
// the value under a colour name runs up to its final digits
const counted = (hex, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k + (hex === SOOT ? 92 * (1 - k) : 0)).toString(16).padStart(2, '0')).join('').toUpperCase();
export function sweep(f) { // the red bands carry the dark page over the split picture
  const [c0, c1] = keys(f, T.SWEEP);
  if (f < 149.2) split(f);
  const gap = f > 144 && f < 145.75 ? keys(f, T.SWEEP_GAP) : null;
  inBand(-900, f < 149.2 ? (gap ? gap[0] : c1) : 9000, () => { full(NIGHT); if (f > 145.75) giantMark(f); headline(f); });
  if (f < 145.75) for (const [a, b] of gap ? [[c0, gap[0] - gap[1] / 2], [gap[0] + gap[1] / 2, c1]] : [[c0, c1]]) band(a, b, lin(0, c1 / 2, 600, c1 / 2 - 200, [0, '#f40000'], [1, '#fb1400']));
  else if (f < 151) band(key(f, T.SWEEP_2), f < 147.4 ? c1 : 9000, lin(300, 720, 1280, 80, [0, '#f60000'], [.5, '#ff2600'], [1, '#ff3a00']));
}
const LABELS = [['Flare', RED, 85, 104, '#fff', '#ffd9d6'], ['Noon Custard', MAIZE, 370, 306, '#221c00', '#4d4200'], ['Soot', SOOT, 672, 494, '#fff', '#e4e0e0'], ['Oatmilk', PAPER, 961, 640, '#26211c', '#5d564c']];
const FILL = [RED, MAIZE, SOOT, PAPER], EDGE = [-900, ...T.LINES, 9000];
export function bands(f) {
  const inn = f < 212;
  FILL.forEach((c, i) => {
    const q = key(f, (inn ? T.BAND_IN : T.BAND_OUT)[i]), K = (inn ? T.BAND_IN : T.BAND_OUT)[i], gone = inn ? f <= K[0][0] : f >= K[K.length - 1][0], whole = inn ? f >= K[K.length - 1][0] : f <= K[0][0]; if (gone) return;
    const side = (inn ? [-1, 1, -1, 1] : [1, -1, 1, -1])[i], c1 = EDGE[i + 1] + (i < 3 ? .8 : 0);
    if (whole) band(EDGE[i], c1, c); else cutBand(EDGE[i], c1, q, side, c);
  });
  LABELS.forEach(([name, hex, x, y, c, c2], i) => {
    const t = f - T.LABEL_IN[i], dx = key(f, T.LABEL_OUT[i]); if (t <= 0 || Math.abs(dx) > 820) return;
    inBand(EDGE[i], EDGE[i + 1], () => { const yy = y - dx * M + key(t, T.LABEL_RISE);
      alpha(smooth(seg(t, 0, 2.6)), () => txt(name, x + dx, yy, font(430, 34, INK), c, 'left', -.7)); alpha(smooth(seg(t, 1, 4)), () => txt(EXTRAS ? counted(hex, 1 - (1 - seg(t, .5, 10)) ** 3) : hex, x + dx, yy + 31, font(430, 16.5, INK), c2, 'left', .1)); });
  });
}
export const bandsIn = (f) => { if (f < 194.6) cover(f); bands(f); if (EXTRAS && f > 193) T.LINES.forEach((c, i) => { const x0 = -40, x1 = 1320; runner(i % 2 ? [[x1, c - M * x1], [x0, c - M * x0]] : [[x0, c - M * x0], [x1, c - M * x1]], 1.4 * smooth(seg(f, 193.5 + i * 1.6, 208 + i * 1.6)), .4, 2, .9, .97); }); };
export const bandsOut = (f) => { if (f > 228) grid(f); bands(f); };
