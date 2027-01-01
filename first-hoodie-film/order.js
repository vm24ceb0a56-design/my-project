// Frames 636-679: the order notice rises, turns over its own axis and comes round as the shipping label.
import { g, key, key2, seg, lerp, lin, rr, alpha, canvas, on, poly } from './kit.js';
import { warp } from './photos.js';
import { hoodie } from './hoodie.js';
import { emb } from './script.js';
import { label, LW, LH } from './label.js';
import { paper, letters, spring, INK, spanOf } from './type.js';
import { storefront } from './ui.js';
import { weave, paperGrain } from './cloth.js';
const F = '"DM Display"', card = canvas(1670, 506).getContext('2d');
// corners tl, tr, br, bl
const CARD = [[634.4, 548, 640, 732, 640, 732, 712, 548, 712], [635, 500, 612, 784, 612, 784, 700, 500, 700], [636, 466, 584, 818, 584, 818, 676, 466, 676], [637, 420, 544, 858, 544, 858, 641, 420, 641], [638, 366, 481, 916, 484, 916, 601, 366, 598], [639, 305, 414, 976, 418, 976, 559, 305, 554], [640, 254, 341, 1027, 346, 1027, 529, 254, 523], [641, 209, 278, 1070, 283, 1070, 502, 209, 498], [642, 181, 227, 1097, 230, 1097, 490, 181, 487], [643, 166, 193, 1112, 195, 1112, 487, 166, 485], [644, 163, 181, 1118, 182, 1118, 481, 163, 480], [645, 164, 181, 1115, 181, 1115, 474, 164, 474], [646, 172, 186, 1103, 186, 1103, 474, 172, 474], [648, 196, 203, 1085, 203, 1085, 475, 196, 475], [650, 212, 221, 1067, 221, 1067, 481, 212, 481], [652, 222, 234, 1057, 234, 1057, 489, 222, 489], [655, 222, 240, 1057, 240, 1057, 493, 222, 493], [658, 218, 238, 1059, 239, 1059, 494, 218, 492], [660, 211, 232, 1062, 238, 1062, 495, 211, 488], [663, 205, 217, 1061, 240, 1056, 499, 209, 476], [664, 205, 217, 1060, 241, 1052, 497, 214, 470], [666, 206, 219, 1058, 241, 1042, 483, 220, 455], [667, 207, 222, 1056, 241, 1038, 468, 221, 446], [668, 209, 228, 1053, 240, 1030, 445, 230, 434], [669, 211, 245, 1052, 254, 1014, 426, 250, 412], [670, 212, 266, 1056, 271, 1007, 396, 262, 386], [671, 216, 289, 1052, 291, 1000, 357, 269, 351], [671.8, 219, 312, 1044, 303, 1020, 315, 240, 322]];
const TURN = [[671.8, 220, 318, 1042, 302, 1043, 306, 219, 322], [672.2, 226, 308, 1034, 294, 1042, 304, 221, 325], [673, 266, 251, 997, 242, 1033, 323, 230, 341], [674, 280, 187, 989, 176, 1017, 345, 249, 359], [675, 290, 151, 982, 142, 1003, 390, 266, 402], [676, 305, 143, 970, 137, 988, 454, 287, 463], [677, 314, 146, 961, 140, 979, 515, 296, 518], [678, 320, 144, 959, 143, 976, 556, 303, 559], [679, 320, 148, 958, 145, 973, 580, 305, 583], [680, 323, 145, 952, 142, 967, 586, 308, 586]];
const quad = (f, K) => { const q = key2(f, K); return [0, 2, 4, 6].map((i) => [q[i], q[i + 1]]); };
const pop = (u, k = .8) => (u <= 0 ? 0 : u > 18 ? 1 : 1 - spring(u * k));
function face(f, veil) { // laid out 835 x 253, painted at twice that
  g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 835, 253); rr(0, 0, 835, 253, 42); g.fillStyle = lin(0, 0, 600, 253, [0, '#ffffff'], [1, '#fdfdfb']); g.fill();
  const t = seg(f, 639, 643); alpha(t, () => { rr(31, 29, 194, 195, 30); g.fillStyle = '#ebebea'; g.fill(); });
  const s = key(f, [[637.6, .008], [638, .012], [639, .035], [640, .072], [641, .105], [642, .134], [643, .165], [644, .186], [646, .186], [648, .172], [651, .162], [655, .16]]), r = key(f, [[638, .3], [640, .2], [642, .13], [644, .06], [647, 0]]), hy = 58 + key(f, [[638, 90], [640, 62], [642, 34], [644, 8], [646, 0]]);
  if (f > 637.6) { const x = 128, y = hy + 36 * s / .16 - 26; hoodie('black', x, y, s, r, { sh: .16, dy: 8, dx: 0, blur: 5, tint: '40,38,36' }); if (s > .1) { g.save(); g.translate(x, y + 188 * s); g.rotate(r); const z = s * 62; emb('dry', 'orange', -643 / 400 * z, 98 / 400 * z, z, { sh: 0 }); g.restore(); } }
  letters('New order', { size: 67.5, weight: 700, x: 249, y: 104, track: -.045, family: F, f, at: (i) => 637.6 + i * .34, stops: [[0, [150, 150, 152]], [1.8, INK]], from: [.05, .24, .14] });
  letters('Dry Run  /  Black', { size: 39, weight: 500, x: 250, y: 186, track: -.02, family: F, f, at: (i) => 640.6 + i * .2, stops: [[0, [180, 180, 182]], [2, [92, 92, 96]]], from: [.05, .2, .1] });
  const w = spanOf('New order', `700 67.5px ${F}`, 67.5, -.045), d = pop(f - 643.6) * (1 - seg(f, 657, 661)), h = seg(f, 645.4, 648.6); if (d > .02) { g.fillStyle = '#d8402a'; g.beginPath(); g.arc(249 + w + 38, 80, 8.2 * d, 0, 7); g.fill(); if (h > 0 && h < 1) { g.strokeStyle = `rgba(220,80,60,${1 - h})`; g.lineWidth = 1.6; g.beginPath(); g.arc(249 + w + 38, 80, 8 + 13 * h, 0, 7); g.stroke(); } }
  const b = pop(f - 641.6); if (b > .02) alpha(seg(f, 641.6, 644), () => { const q = 124 * b; rr(711 - q / 2, 125 - q / 2, q, q, 24 * b); g.fillStyle = '#e9eefb'; g.fill(); });
  const z = key(f, [[642.6, 0], [643, 6], [644, 26], [645, 64], [646, 86], [647.4, 102], [649, 97], [652, 84], [655, 82]]); if (z > 1) { g.save(); g.translate(711, 126); g.rotate(.09); storefront(0, 2, z * .92, '#3a5bb8', { awning: '#5a7fe0', hole: '#f3f6fe' }); g.restore(); }
  if (veil > 0) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(251,250,247,${veil})`; g.fillRect(0, 0, 835, 253); g.globalCompositeOperation = 'source-over'; } // tinted here, before the warp: a second see-through warp shows its seams
}
export function orderCard(f) {
  if (f >= 671.8) return; const q = quad(f, CARD), flat = seg(f, 668, 671.6); on(card, () => face(f, flat * .22));
  const lift = key(f, [[636, 10], [644, 26], [652, 20], [663, 26], [671, 4]]), a = 1 - flat * .7;
  g.save(); g.filter = 'blur(26px)'; g.fillStyle = `rgba(66,58,52,${.36 * a})`; poly(q.map(([x, y], i) => [x + (i === 0 || i === 3 ? -8 : 8), y + lift * .8 + (i < 2 ? 4 : 0)])); g.fill(); g.filter = 'blur(5px)'; g.fillStyle = `rgba(66,58,52,${.16 * a})`; poly(q.map(([x, y], i) => [x + (i === 0 || i === 3 ? 14 : -14), y + (i < 2 ? 20 : 5)])); g.fill(); g.restore();
  g.imageSmoothingQuality = 'high'; warp(card.canvas, q, 80);
}
function lid(f) { // the box rises behind the label: tape, then kraft board
  const [l, r, h, bl] = key2(f, [[674, 900, 960, 100, 26], [674.6, 660, 730, 120, 24], [675, 490, 560, 150, 22], [676, 222, 258, 128, 13], [677, 64, 80, 130, 7], [678, 6, 8, 116, 2.6], [679, -4, -3, 114, 1], [680, -8, -8, 118, .6]]); if (l > 740) return;
  g.save(); if (bl > .8) g.filter = `blur(${bl}px)`; const at = (d, c) => { g.fillStyle = c; poly([[-60, l + d], [1340, r + d], [1340, 900], [-60, 900]]); g.fill(); }; at(0, '#ee6666'); at(h, '#e4a06a'); g.restore();
  const glow = seg(f, 676.4, 679); g.save(); g.globalAlpha = .9 * glow; weave(paperGrain(), .7, 0, 0, 1280, 720, 1.2); g.restore();
}
export function order(f) {
  paper(); if (f < 671.8) { orderCard(f); return; }
  lid(f); const q = quad(f, TURN), d = seg(f, 672, 678.6), lift = key(f, [[671.8, 0], [673, 46], [674, 96], [675, 92], [676, 34], [677, 16], [678, 7], [679.4, 2]]);
  g.save(); g.filter = `blur(${lerp(24, 3, d)}px)`; g.fillStyle = `rgba(60,42,30,${lerp(.2, .42, d)})`; poly(q.map(([x, y], i) => [x + (i % 3 ? -8 : 8), y + lift + (i < 2 ? 30 * (1 - d) : 0)])); g.fill(); g.restore();
  const v = key(f, [[671.8, .3], [672.4, .5], [673, .62], [674, .635], [675, .66], [676, .7], [677, .79], [678, .87], [679, .985], [680, 1]]); g.imageSmoothingQuality = 'high'; warp(dim(v), q, 70);
}
const shade = canvas(LW, LH).getContext('2d'); // the label in shadow while it is turning
function dim(v) { shade.globalCompositeOperation = 'source-over'; shade.clearRect(0, 0, LW, LH); shade.drawImage(label(), 0, 0); shade.globalCompositeOperation = 'source-atop'; shade.fillStyle = `rgba(10,5,0,${1 - v})`; shade.fillRect(0, 0, LW, LH); return shade.canvas; }
