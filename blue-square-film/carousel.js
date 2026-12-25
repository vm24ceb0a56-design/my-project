// Frames 317 to 428: the dark world opens behind the square, thirteen shop boards slide and then snap past, the last one collapses into the square.
import { g, DARK, WHITE, BLUE, key, out, cl, fill, alpha, clip } from './kit.js';
import { line, rise, box } from './type.js';
import { T, square } from './copy.js';
import { BOARD, BW, BH } from './stores.js';
import { SLOW } from './time.js';
const SLIDE = [328.4, 336, 343.9, 351.45, 359], CUT = [374.3, 381.6, 389.1, 396.7, 404.3, 411.8, 419.5], PITCH = 585;
// share of one slide against frames since its start, measured: it leans in for a frame, then runs out long
const PUSH = [[-1.4, 0], [-.7, .002], [-.3, .025], [0, .18], [1, .53], [2, .755], [3, .885], [4, .955], [5.5, 1], [6.5, 1]];
const SIZE = [[78, 641, 496, 917.5], [72, 647, 491, 943], [64, 656, 483, 985], [52, 667, 473, 1034], [40, 679, 462, 1089], [26, 692, 450, 1150], [13, 710, 440, 1214], [0, 720, 440, 1276]];
const ENTER = [[320, 1290], [320.5, 960], [321, 775], [322, 645], [323, 588], [324, 545], [325, 520], [326, 506], [327, 500], [328, 497], [329, 496]];
const SHUT = [[422.4, 1], [423, .965], [424, .89], [425, .745], [426, .5], [426.6, .23], [427, .1], [427.7, 0]];
function board(i, [x0, x1, y0, y1], r = 10, near = 1) {
  const w = x1 - x0, h = y1 - y0; if (w < 1 || h < 1) return; const s = Math.max(w / BW, h / BH) * near, pw = BW * s, ph = BH * s;
  clip(x0, y0, w, h, () => { g.imageSmoothingQuality = 'high'; g.drawImage(BOARD[i][0], x0 + (w - pw) / 2, y0 + (h - ph) / 2, pw, ph); }, r);
}
export function carousel(f) {
  fill(DARK);
  if (f < CUT[0]) {
    // near: the slow cut drifts closer while the last one rests
    const near = SLOW ? 1 + .0022 * Math.max(0, f - 362) ** 1.15 : 1, x = SLIDE.reduce((s, t) => s - PITCH * key(f - t, PUSH), 0), dy = key(f, ENTER) - 496;
    for (let i = 0; i < 7; i++) { const u = x + i * PITCH; if (u < 660 && u > -660) board(i, [78 + u, 641 + u, 496 + dy, 917.5 + dy], 10, near); }
  } else {
    let n = 0; const b = [...SIZE[0]]; CUT.forEach((t, i) => { if (f < t) return; n = i; const e = out(f - t, .95); for (let k = 0; k < 4; k++) b[k] += (SIZE[i + 1][k] - b[k]) * e; });
    const s = f > 422.4 ? key(f, SHUT) : 1, cy = 681 + ((b[2] + b[3]) / 2 - 681) * s, w = (b[1] - b[0]) / 2 * s, h = (b[3] - b[2]) / 2 * s;
    if (s > .004) { const q = [360 - w, 360 + w, cy - h, cy + h]; board(6 + n, q, 10 * s); alpha(cl((.62 - s) * 1.7), () => { g.fillStyle = BLUE; g.fillRect(q[0], q[2], 2 * w, 2 * h); }); }
  }
  if (f < 422.6) { rise(T.weBuild, 267, WHITE, f, 319.4, 0, { rate: 1.6 }); rise(T.build, 352, WHITE, f, 320.55, .03, { rate: 1.35 }); } else {
    const d = 22 * Math.max(0, f - 422.7) ** 2; if (d < 36) box(T.weBuild, 267, () => line(T.weBuild, 267 - d, WHITE)); if (d < 90) box(T.build, 352, () => line(T.build, 352 - d, WHITE), .24);
  }
  if (f > 322) square.ring(g, f, .09); square.draw(g, f);
}
// The flip from light to dark: a dark frame grows out from behind the square
const OPEN = [[316.6, 78], [317, 81], [318, 88], [318.6, 104], [319, 160], [319.4, 260], [319.7, 420], [320, 720], [320.4, 1300], [320.7, 2600]];
export function flip(f, light) {
  light(f); const s = key(f, OPEN);
  clip(400 - s / 2, 602 - s / 2, s, s, () => carousel(f)); square.draw(g, f);
}
