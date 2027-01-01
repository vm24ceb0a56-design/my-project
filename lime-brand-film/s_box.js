// Frames 666-730: lime clears to a box of cards on a white table; the top card lifts and turns to face us.
import { g, W, H, WARM, key, keys, seg, cl, smooth, full, box, group, clip, lin, rad, line, fit, plate, wipe, fillPoly, poly, alpha, hash } from './kit.js';
import { lockup } from './brand.js';
import { quad, homography, map } from './warp.js';
import * as T from './times.js';
const A = [371, 335], B = [699, 142], C = [912, 287], D = [585, 495]; // top face: left, back, right, front
const CARD = [734, 448];
const cardFace = () => plate('card', ...CARD, 2.4, () => { box(lin(0, 0, 734, 448, [0, WARM], [1, '#fdff50']), 0, 0, 734, 448); lockup(142, 596, 247, 61, '#0d0d06'); });
const cardUrl = () => plate('card-url', ...CARD, 2, () => fit('www.voldra.example', 372, 540, 372, 15, 500, '#c3bb2a'));
const table = () => { g.beginPath(); g.moveTo(1500, 6); g.lineTo(1060, 8); g.lineTo(373, 430); g.bezierCurveTo(290, 482, 240, 535, 212, 592); g.bezierCurveTo(188, 640, 192, 690, 206, 724); g.bezierCurveTo(222, 780, 290, 860, 420, 990); g.lineTo(1500, 990); g.closePath(); };

export function stage(url) {
  table(); g.fillStyle = lin(560, 420, 1300, 330, [0, '#ffffff'], [.5, '#fffdff'], [.7, '#f8f0f5'], [.88, '#ece0e7'], [1, '#dccbd5']); g.fill();
  clip(table, () => {
    box(rad(150, 730, 330, [0, 'rgb(176 178 198 / .85)'], [.35, 'rgb(190 192 208 / .6)'], [.7, 'rgb(220 222 232 / .22)'], [1, 'rgb(255 255 255 / 0)']), 0, 380, 520, 620);
    g.filter = 'blur(24px)'; fillPoly([[378, 380], [372, 470], [572, 648], [640, 622], [905, 400], [900, 330], [585, 560]], 'rgb(120 116 132 / .74)'); g.filter = 'none';
  });
  // sides: stacked card edges
  const L = [[A[0], A[1]], [D[0], D[1]], [585, 589], [375, 430]], R = [[D[0], D[1]], [C[0], C[1]], [908, 378], [585, 589]];
  fillPoly(L, lin(371, 380, 585, 540, [0, '#665617'], [.5, '#574912'], [1, '#43360c'])); fillPoly(R, lin(585, 540, 910, 330, [0, '#4a3b0f'], [.35, '#69571a'], [1, '#3f310c']));
  for (let i = 1; i < 26; i++) { const k = i / 26, c = `rgb(${hash(i) > .5 ? '150 130 50' : '30 22 4'} / ${.05 + .12 * hash(i * 3)})`, m = (p, q) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], a = m(L[0], L[3]), b = m(L[1], L[2]), d = m(R[1], R[2]); line(...a, ...b, c, 1); line(...b, ...d, c, 1); }
  line(...D, 585, 589, 'rgb(130 110 38 / .5)', 1.2);
  quad(cardFace(), [A, B, C, D]); if (url > .01) quad(cardUrl(), [A, B, C, D], url);
}
export function tableTop(f) { // table and box alone, with their fade to dark
  full('#030002'); const [sx, sy, tx, ty] = keys(f, T.CAM_BOX);
  if (f < 730.4) group(() => { g.translate(tx, ty); g.scale(sx, sy); stage(1 - seg(f, 702, 711)); });
  const dim = key(f, T.TABLE_DIM); if (dim < 1) group(() => { g.globalCompositeOperation = 'multiply'; full(`rgb(${255 * dim} ${244 * dim * (.9 + .1 * dim)} ${255 * dim})`); });
}
export function boxScene(f) {
  tableTop(f);
  if (f > 713.4) quad(cardFace(), pairs(keys(f, T.CARD_FLY)));
  if (f < 677) wipe(key(f, T.SUN_LEAVES), .69, 110, WARM, 1);
}
const pairs = (v) => [[v[0], v[1]], [v[2], v[3]], [v[4], v[5]], [v[6], v[7]]];
