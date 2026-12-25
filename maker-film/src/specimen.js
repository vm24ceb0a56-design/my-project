// Frames 0-26: the specimen sheet. Spectacles grow inside a construction square, tear, turn into tiles, then go blue and fly past.
import { g, W, H, RED, CREAM, INK, key, keys, seg, cl, lerp, hash, fill, rect, line, sq, save, clip, letter, label } from './kit.js';
import { A } from './assets.js';
import { tear } from './filters.js';
const LEFT = [[0, 568], [1, 548], [2, 534], [3, 520.5], [4, 510], [5, 498], [6, 488], [7, 478], [8, 468], [9, 460], [10, 450], [11, 442], [12, 436], [13, 428.5], [14, 422], [15, 417], [16, 413], [18, 410.5], [19, 408.5], [20, 407], [21, 404], [22, 402.5], [23, 400], [24, 397.5], [25, 395]];
const RIGHT = [[0, 704], [1, 726], [2, 744], [3, 758], [4, 770], [5, 782], [6, 792], [7, 801], [8, 808], [9, 814], [10, 822], [11, 826], [12, 832], [13, 836.5], [14, 842], [15, 848], [16, 853], [18, 861], [19, 864], [20, 868], [21, 873], [22, 876], [23, 882], [24, 885], [25, 889]];
const TOP = [[0, 300], [1, 278], [2, 262], [3, 247], [4, 234], [5, 222], [6, 212], [7, 202], [8, 192.3], [9, 186], [10, 178], [11, 172], [12, 166], [13, 162], [14, 156], [15, 152], [16, 148], [18, 144], [19, 142], [20, 140], [21, 134.5], [22, 132.5], [23, 128], [24, 124], [25, 130]];
// ink box of the spectacles: left, top, width
const FAR = [[0, 588, 335, 115], [1, 573, 325, 152], [2, 560, 319, 182], [3, 546, 312, 219], [4, 534, 304, 240]];
const FACE = [[3.9, 526, 304, 270], [5, 513, 296, 295], [6, 501, 289, 319], [7, 488, 282, 348], [8, 459, 271, 396], [9, 445, 266, 420], [10, 428, 262, 443], [11, 412, 259, 463], [12, 400, 256, 480]];
const SIDE = [[12, 372, 239, 545], [13, 359, 234, 568], [14, 347, 229, 587], [15, 341, 224, 600], [16, 336, 220, 612], [18, 318, 211, 638], [19, 302, 207, 662], [20, 292, 204, 674], [21, 280, 197, 688], [22, 269, 193, 701], [23, 247, 187, 741], [24, 221, 175, 781], [25, 74, 118, 1040], [26, -560, -250, 2300]];
const INFO = ['SPECIMEN: SPECTACLES', 'TYPE: FULL RIM', 'FORM: RECTANGULAR', 'FRAME: BLACK ACETATE', 'TEMPLE: BRUSHED STEEL', 'STATE: OPEN', 'CAPTURE: THREE-QUARTER STUDY'];
const CO = [0, 1.262, 2.58, 3.945, 4.38, 5.54];

export const place = (pic, x, y, w) => { const [a, b, c] = pic.box, k = w / (c - a); g.drawImage(pic.img, x - a * k, y - b * k, pic.img.width * k, pic.img.height * k); };
function construction(f) {
  const l = key(f, LEFT), r = key(f, RIGHT), t = key(f, TOP), b = t + (r - l), cx = (l + r) / 2, cy = (t + b) / 2, k = 'rgba(38,34,30,.78)';
  line(l, 0, l, H, k); line(r, 0, r, H, k); line(0, t, W, t, k); line(0, b, W, b, k);
  save(() => { g.globalAlpha = seg(f, .2, 1.2) * .8; g.setLineDash([5.2, 4.2]); g.strokeStyle = '#8b4b40'; g.lineWidth = 1; g.beginPath(); g.moveTo(l, t); g.lineTo(r, b); g.moveTo(r, t); g.lineTo(l, b); g.stroke(); g.beginPath(); g.arc(cx, cy, (r - l) / 2, 0, 7); g.stroke(); });
  return { l, r, t, b, cx, cy };
}
const marks = (q) => { [[q.l, q.t], [q.r, q.t], [q.l, q.b], [q.r, q.b]].forEach(([x, y]) => sq(x, y, 8.6, RED)); };
function tag(x, y, s, white) { rect(x, y, 138 * s, 36.4 * s, RED); label('SPECIMEN_01', x + 14.5 * s, y + 23.6 * s, 15.6 * s, '#fff', 640); }
function info(f, s, c) {
  let n = Math.floor((f - 9.3) * 17.5); g.save(); g.globalAlpha = 1;
  INFO.forEach((q, i) => { if (n > 0) label(q.slice(0, n), lerp(926.5, 938, (s - 1) / .042), 249.5 + (lerp(0, -2, (s - 1) / .042)) + i * 14.7 * s, 9.1 * s, c, 600); n -= q.length; }); g.restore();
}
function headline(s, c) { const x = lerp(215, 199, (s - 1) / .0376), y = lerp(447, 450, (s - 1) / .0376), cap = 103.4 * s; [...'COGITO'].forEach((ch, i) => letter(ch, x + CO[i] * cap, y, cap, c)); }
function tiles(f, grid, size, paint) { // the cut-out as a mosaic
  const [x, y, w] = keys(f, SIDE), [a, , c] = A.side.box, k = w / (c - a); g.save();
  const ox = x, oy = y; for (const q of grid.list) { if (q.a < .22) continue; paint(ox + (q.i + .5) * grid.w * k, oy + (q.j + .5) * grid.w * k, grid.w * k, q); } g.restore();
}
export function specimen(f) {
  const n = Math.floor(f + 1e-4);
  if (f >= 25.9) return flyby(f); // the blue window holds until then
  if (n === 17 || n === 18) {
    fill(RED); headline(1, INK); label('SPECIMEN_01', 426, 598, 15.6, '#fff', 640); info(f, 1, 'rgba(70,8,8,.42)');
    tiles(f, A.gridS, 0, (x, y, w) => { rect(x - w / 2 + .6, y - w / 2 + .6, w - 1.2, w - 1.2, '#fff'); rect(x - 2, y - .8, 4, 1.6, '#111'); rect(x - .8, y - 2, 1.6, 4, '#111'); }); return;
  }
  fill(CREAM); const q = construction(f), s = key(f, [[18, 1], [19, 1.013], [21, 1.0265], [23, 1.0376], [25, 1.06]]);
  if (f >= 13) headline(s, INK);
  if (f >= 9) tag(q.l, key(f, [[18, 574], [21, 580], [24, 582], [25, 584]]), s);
  if (f >= 10) info(f, s, '#25211d');
  marks(q);
  if (f < 4) place(A.far, ...keys(f, FAR)); else if (f < 8) place(A.open, ...keys(f, FACE)); else if (f < 12) place(A.face, ...keys(f, FACE));
  else if (n === 19 || n === 20) tiles(f, A.gridL, 0, (x, y, w, c) => { rect(x - w / 2 + .9, y - w / 2 + .9, w - 1.8, w - 1.8, RED); rect(x - 2, y - 2, 4, 4, `rgba(120,10,10,${.35 * hash(c.i, c.j)})`); });
  else if (f < 24.99) torn(f, n);
  sq(q.cx, q.cy, 9, RED);
  if (f >= 23) blueWindow(f);
}
function torn(f, n) {
  const [x, y, w] = keys(f, SIDE); if (n > 14) { place(A.side, x, y, w); return; }
  const amt = [30, 38, 20][n - 12], zone = [[275, 90], [262, 118], [228, 140]][n - 12], h = w * .5; // only a belt of the picture tears
  clip(0, 0, W, zone[0], () => place(A.side, x, y, w)); clip(0, zone[0] + zone[1], W, H, () => place(A.side, x, y, w));
  tear(g, x, zone[0], w, zone[1], n, amt, (dx) => place(A.side, x + dx, y, w), .55);
  for (let i = 0; i < 9; i++) { const yy = zone[0] - 20 + hash(i, n) * (zone[1] + 40), a = x - 30 + hash(i, n + 5) * 120; rect(a, yy, 240 + hash(i, n + 9) * 330, .9 + hash(i, 3) * 1.2, `rgba(255,253,246,${.5 + .5 * hash(i, n + 2)})`); }
}
// a black window opens on the same picture in blue and swallows the frame
const WIN = [[23, 572, 285, 744, 459], [24, 519, 230, 823, 534], [25, 192, -60, 1082, 780], [25.5, -60, -300, 1340, 1020]];
function blueWindow(f) { const [a, b, c, d] = keys(f, WIN); clip(a, b, c - a, d - b, () => { fill('#000'); place(A.blueSide, ...keys(f, SIDE)); }); }
function flyby(f) { // camera races along the temple: thirty separate exposures, evenly spaced
  fill('#000'); const N = 30, u = seg(f, 25.9, 27); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .1;
  for (let i = 0; i < N; i++) { const k = (i + u * .5) / N, s = 1240 + 60 * k; place(A.blueTrail, lerp(245, -375, k), lerp(-40, 175, k) + 42, s); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'darken'; g.fillStyle = 'rgb(46,106,174)'; g.fillRect(0, 0, W, H); g.restore(); // film runs out of range: no glowing bars
}
