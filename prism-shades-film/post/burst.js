// The burst (frames 25-86): cards, yellow slabs, black squares, pixel rows, thin lines and axis arrows around the bar.
import { lerp, clamp, seg, smooth, out3, track, hash, poly, rect, line, arrow, cross, rgb, mix } from './kit.js';
import { BACK, CARDS, FRONT, SLABS, keys } from './burst-data.js';
import { barColour } from './bar.js';
import { drawDisc } from './disc.js';
const sets = [BACK, CARDS, FRONT].map((s) => Object.entries(s).map(([name, [t0, t1, c0, c1, o]]) => ({ name, t0, t1, c0, c1, path: keys(o) })));
const near = keys(SLABS.near), far = keys(SLABS.far), at = (f, ...k) => track(k, f);
function box(p) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } return [x0, y0, x1, y1]; }
const shrink = (p, k) => { const [x0, y0, x1, y1] = box(p), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; return p.map((v, i) => (i % 2 ? cy + (v - cy) * k : cx + (v - cx) * k)); };
function card(g, o, f) {
  if (f < o.t0 || f >= o.t1) return;
  const p = shrink(track(o.path, f), lerp(.72, 1, out3(seg(f, o.t0 - .3, o.t0 + 1.2)))), [x0, y0, x1, y1] = box(p), q = g.createLinearGradient(x0, y0, lerp(x0, x1, .35), y1); q.addColorStop(0, o.c0); q.addColorStop(1, o.c1); poly(g, p, q);
  const quad = p.length === 8 && y1 - y0 > 18;
  if (quad && f > 71) { const c = o.c1; line(g, p[4], p[5], p[6], p[7], c, 2.2); line(g, p[4], p[5], p[6], p[7], 'rgba(0,30,60,.16)', 2); }
  if (o.name === 'red') { // two darker sides of the cube
    const n = (i) => [p[i * 2], p[i * 2 + 1]], cx = lerp(p[2], p[8], .55), cy = lerp(p[3], p[9], .62), k = smooth(seg(f, 38, 48));
    poly(g, [cx, cy, ...n(3), ...n(4), ...n(5), ...n(6)], `rgba(170,0,20,${.16 * k})`); poly(g, [cx, cy, ...n(1), ...n(2), ...n(3)], `rgba(255,30,50,${.12 * k})`);
  }
  if (o.name === 'fold') { poly(g, [p[0] + 2, p[1] + 3, p[2], p[3] + 4, p[4] - 8, p[5] + 1, lerp(p[0], p[4], .55), p[1] + 13, p[0] + 5, p[1] + 9], '#d9bb24'); poly(g, [p[0], lerp(p[1], p[11], .55), lerp(p[0], p[6], .75), lerp(p[1], p[7], .42), p[8], p[9], p[10], p[11]], 'rgba(248,228,90,.45)'); }
}
function slabs(g, f) {
  if (f < 24 || f >= 79) return;
  const a = track(near, f), b = track(far, f), count = f < 77 ? 6 : 2;
  for (let i = 0; i < count; i++) {
    const born = i ? 25.2 + i * 1.5 : 23.6, k = i ? out3(seg(f, born, born + 7)) : smooth(seg(f, born, 29.4)); if (k <= 0) continue;
    const p0 = mix(b, a, i / 5), ax = p0[6], ay = p0[7], p = k < 1 ? p0.map((v, n) => (n % 2 ? ay - 4 + (v - ay + 4) * k : lerp(ax, p0[4], .25) + (v - lerp(ax, p0[4], .25)) * k)) : p0;
    const face = mix([240, 176, 28], [203, 168, 22], smooth(seg(f, 40, 62)) * (i / 5)), light = mix([248, 206, 52], [240, 200, 36], i / 5), th = lerp(1.6, 3.4, clamp(k)), w = Math.sign(p[2] - p[0]) * th;
    const q = g.createLinearGradient(p[0], p[1], p[4], p[5]); q.addColorStop(0, rgb(mix(face, [252, 196, 44], .5))); q.addColorStop(1, rgb(face));
    poly(g, [p[2] - .5, p[3], p[2] + w, p[3] - th * .5, p[4] + w, p[5] - th * .8, p[4] - .5, p[5]], rgb(light)); poly(g, p, q); line(g, p[0], p[1], p[2], p[3], rgb(light), 1.6); line(g, p[0], p[1], p[6], p[7], rgb(light, .8), 1);
  }
}
function topStrips(g, f) {
  const dx = at(f, [33, -14], [36, -4], [40, 0], [60, 11.8], [72, 19], [79, 22]), y = 306, K = '#0c0c0c', pink = '#dfd6da';
  if (f >= 33 && f < 82) {
    const lead = 375 + dx + 26 * (1 - seg(f, 34.5, 37)) + (f < 34.6 ? 70 : 0), k = seg(f, 33, 39), xr = lerp(620, 713, k) + dx * .3;
    const R = (x0, x1, y0, y1, c) => { const a = Math.max(lead, 60 + x0 / 2.879 + dx), b = Math.min(xr, 60 + x1 / 2.879 + dx); if (b > a) rect(g, a, 200 + y0 / 2.879, b, 200 + y1 / 2.879, c); };
    R(988, 1285, 304, 318, pink); R(1290, 1592, 308, 334, pink); if (f < 71) R(906, 988, 304, 326, K); R(942, 1116, 318, 336, K); R(1118, 1285, 317, 337, K); R(1290, 1333, 303, 307, K); R(1290, 1333, 325, 329, K); R(1500, 1715, 302, 307, K); R(1500, 1548, 312, 316, K); R(1543, 1548, 312, 328, K); R(1592, 1888, 305, 335, K); R(1560, 1715, 309, 316, '#e6e2e5');
    if (f >= 71) { R(906, 1010, 304, 336, K); R(1010, 1120, 326, 334, K); }
    if (f < 36) rect(g, lerp(565, 580, seg(f, 33, 36)), 306, lerp(650, 668, seg(f, 33, 36)), 310, K);
  }
  if (f >= 28 && f < 87) { // yellow to violet line; its left end is eaten away
    const x0 = at(f, [28, 324], [30, 330], [32, 333], [36, 339], [40, 344], [60, 370], [72, 421], [75, 442], [77, 479], [78, 495], [79, 513], [80, 534], [81, 559], [82, 600], [84, 658], [85, 711], [86, 713]), x1 = at(f, [28, 340], [29, 364], [30, 402], [31, 486], [32, 547], [33, 588], [34, 619], [35, 642], [36, 662], [38, 690], [40, 713], [60, 770], [72, 799], [78, 807], [84, 815], [86, 817]);
    const q = g.createLinearGradient(330, 0, 640, 0); [[0, '#ece63c'], [.2, '#e8d52e'], [.42, '#e0b41c'], [.52, '#e07a14'], [.62, '#dd1a14'], [.75, '#d00024'], [.86, '#9c0090'], [1, '#8f00ae']].forEach(([p, c]) => q.addColorStop(p, c)); g.globalAlpha = f < 31 ? seg(f, 26.5, 31) : 1; g.fillStyle = q; g.fillRect(x0, 317, x1 - x0, 4.6); g.globalAlpha = 1;
  }
}
/** Two rows of colour pixels that fly out to the right and settle. */
const CYCLE = [[12, 12, 12], [12, 12, 12], [24, 38, 142], [30, 116, 214], [30, 164, 220], [38, 200, 220], [188, 236, 232], [222, 220, 222], [232, 210, 52], [222, 106, 20], [224, 0, 26], [150, 0, 112]];
function pixelRows(g, f) {
  if (f < 32.6 || f >= 87) return; const w = 11.1, eat = at(f, [77, 640], [78, 694], [79, 716], [80, 740], [81, 772], [82, 817], [84, 917], [85, 975], [86, 1041]), lead = at(f, [33, 713], [34, 806], [35, 875], [36, 938], [37, 1003], [38, 1028], [39, 1068], [42, 1096]), drift = at(f, [40, 0], [72, 7], [80, 9]);
  for (let row = 0; row < 2; row++) for (let i = 0; i < 40; i++) {
    const x = (row ? 688 : 654) + i * w; if (x > (row ? 1078 : 1042)) break;
    const settle = x < 905 ? lerp(34.5, 40, (x - 650) / 255) : x < 1017 ? lerp(40, 60, (x - 905) / 112) : lerp(60, 73, (x - 1017) / 61), born = 32.6 + 6.4 * clamp((x - 690) / 330) ** .9 + hash(i, row) * 1.2; if (f < born) continue;
    const spread = 30 + 74 * hash(i, row + 5), k = clamp((f - born) / (settle - born)), px = x + drift * (row ? 1.3 : 1) + spread * (1 - k ** .8) * Math.min(1, (f - born + .5) / 3); if (px < eat || px > lead) continue;
    const c = CYCLE[(i + (row ? 9 : 0)) % 12], y = row ? 340.6 : 329.6, loose = k < .9 && f > 37 && hash(i, row + 8) > .72;
    if (loose) { for (let n = 0; n < 4; n++) rect(g, px, y + n * 2.8, px + w, y + n * 2.8 + 1.6, rgb(c, .55)); continue; }
    rect(g, px, y, px + w + (k >= 1 ? .4 : 0), y + 11.2, rgb(c));
  }
}
function mesh(g, f) {
  if (f < 31.6 || f >= 78) return;
  const x0 = at(f, [32, 90], [40, 92], [60, 99], [77, 105]), x1 = at(f, [31.6, 150], [32, 188], [33, 279], [34, 345], [35, 401], [36, 446], [37, 485], [38, 518], [39, 546], [40, 573], [42, 582], [60, 589], [77, 594]); g.save(); g.beginPath(); g.rect(x0, 394, x1 - x0, 24); g.clip(); rect(g, x0, 394, x1, 418, '#0b0b0b');
  g.strokeStyle = 'rgba(150,142,136,.62)'; g.lineWidth = .8; g.beginPath();
  const turn = (f - 40) * .012; for (let x = 60; x < 640; x += 13.5) { const k = (x - 60) / 520, s1 = lerp(12, 22, k) + turn * 14, s2 = lerp(46, 26, k) - turn * 20; g.moveTo(x, 418); g.lineTo(x + s1, 394); g.moveTo(x - 20, 394); g.lineTo(x - 20 + s2, 418); } g.stroke(); g.restore();
}
/** Stack of thin square outlines with a black square in front, above the bar. */
function upperSquares(g, f) {
  if (f < 29.6 || f >= 39) return; const n = Math.floor(f), front = [[30, 686, 250], [31, 692, 257], [32, 702, 265], [33, 710, 272], [34, 718, 280.6], [35, 725, 286], [36, 725, 286], [37, 725, 286], [38, 725, 286]].find((v) => v[0] === n) || [n, 725, 286], left = [[30, 686], [33, 686], [34, 692], [35, 702], [36, 708.6], [37, 718], [38, 725]], sx = track(left, n);
  for (let x = sx, y = front[2] - (front[1] - sx); x < front[1] - 1; x += 3.3, y += 3.2) { rect(g, x, y, x + 31, y + 31, '#e5e5e7'); g.strokeStyle = '#1a1a1a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y + 31); g.lineTo(x, y); g.lineTo(x + 31, y); g.stroke(); }
  rect(g, front[1], front[2], front[1] + 31.5, front[2] + 31.5, n === 31 || n === 33 ? '#e4e4e5' : '#0c0c0c');
}
/** The big black square and the frames it leaves behind, below the bar. */
function lowerSquares(g, f) {
  if (f < 32.6 || f >= 83) return; const x = at(f, [33, 788], [34, 773], [35, 761], [36, 750], [37, 737], [38, 731], [40, 729], [60, 713], [72, 707], [82, 704.6]), y = at(f, [33, 360], [34, 377], [35, 389], [36, 402], [37, 413], [38, 420.5], [40, 421], [60, 432.7], [72, 437], [78, 438.6]), K = '#0b0b0b', y0 = 396;
  const L = (k40, k60, k72) => track([[40, k40], [60, k60], [72, k72], [80, k72 + 1.5]], f);
  if (f >= 37 && f < 79) { rect(g, 790, y0, L(866, 869, 876), L(439, 470, 472.5), K); const q = g.createLinearGradient(0, y0, 0, 470); q.addColorStop(0, '#c4e4ec'); q.addColorStop(.45, '#e4ecec'); q.addColorStop(1, '#ecedec'); if (f > 41) rect(g, 790, y0, L(858, 863, 869), L(431, 468.4, 468), q); }
  if (f >= 37 && f < 81) { rect(g, 770, y0 + 6, L(850, 835.5, 837), L(466, 483, 485), K); rect(g, 746, L(405, 407.5, 406), L(846, 828.5, 829), L(460, 486.5, 487), '#e2e9f0'); if (f > 44) rect(g, 746, 418, 816, 419.4, 'rgba(12,12,12,.8)'); }
  if (f >= 37 && f < 82) rect(g, 730, at(f, [40, 409], [60, 422], [72, 431]), L(820, 826.7, 830), L(496, 512, 506), '#e2e2e4');
  if (f > 44 && f < 82) rect(g, L(731, 730.5, 722), f > 80 ? 429 : y0, L(746, 746.5, 748), 440, K);
  if (f >= 33.6 && f < 37) for (let i = 0; i < 6; i++) { const e = 80 + x + i * 5.5 * seg(f, 33, 35); if (e < 874) rect(g, e, 396, e + 2.8, y + 70 - i * 11, i % 2 ? '#e9a13a' : '#141414'); }
  const n = Math.floor(f), pale = n === 35 || n === 37; rect(g, x, y, x + 80.3, y + 80, pale ? '#ebebed' : K);
}
function outlines(g, f) {
  const O = (x0, y0, x1, y1, a, w = 1) => { if (a <= 0) return; g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.strokeRect(x0, y0, x1 - x0, y1 - y0); };
  if (f >= 30 && f < 79) O(507, at(f, [30, 285], [33, 272], [40, 244], [60, 217], [72, 209]), at(f, [30, 564], [33, 564], [40, 626], [60, 675], [72, 690]), at(f, [30, 316], [33, 307], [40, 306], [72, 306]), .42 * seg(f, 30, 33) * (1 - seg(f, 72, 79)));
  if (f >= 33 && f < 83) O(796.5, 402.5, at(f, [33, 850], [40, 846], [60, 910], [72, 925], [82, 929]), at(f, [33, 420], [40, 432], [60, 444], [72, 449], [78, 451]), .95 * (1 - .5 * seg(f, 76, 80)) * (1 - seg(f, 81, 83)), at(f, [33, 1.6], [50, 1.1]));
  if (f >= 31 && f < 80) O(at(f, [31, 266.5], [71, 267], [72, 274], [74, 286], [75, 298], [77, 352], [78, 433], [79, 449]), 452.8, at(f, [31, 322], [32, 343], [33, 361], [34, 377], [35, 392], [36, 404], [38, 426], [40, 443], [44, 466], [60, 520], [72, 540], [79, 550]), 459.5, .95, 1.4);
}
function blueLine(g, f) {
  if (f < 26.8 || f >= 86.5) return; const x0 = at(f, [27, 650], [30, 658], [32, 669], [36, 684], [40, 695], [60, 800], [72, 819], [75, 828], [77, 841], [78, 861], [79, 885], [80, 913], [81, 948], [82, 1055], [84, 1081], [85, 1113], [86, 1118]), x1 = at(f, [27, 652], [28, 668], [30, 697], [32, 740], [34, 850], [36, 934], [38, 964], [40, 981], [60, 1053], [72, 1086], [77, 1100], [80, 1108], [84, 1119], [86, 1121]);
  const q = g.createLinearGradient(820, 0, 1110, 0), pale = seg(f, 44, 58), w = mix([24, 34, 160], [196, 236, 238], pale); q.addColorStop(0, rgb(w)); q.addColorStop(at(f, [50, .2], [60, .5], [72, .55], [80, .6]), rgb(w)); q.addColorStop(at(f, [50, .4], [60, .72], [72, .72], [80, .72]), rgb(mix([24, 34, 160], [34, 190, 214], pale))); q.addColorStop(at(f, [50, .5], [60, .74], [72, .84], [80, .86]), '#1822a0'); q.addColorStop(1, '#1822a0'); g.fillStyle = q; g.fillRect(x0, 383, x1 - x0, 3);
}
function axes(g, f) {
  if (f < 36.6 || f >= 88) return;
  const big = f < 79, y = (v) => 180 + v / 1.3636, x = (v) => 60 + v / 1.3636, P = big
    ? track([[37, [632, 126, 623, 132, 611, 131, 646, 176]], [38, [642, 123, 622, 127, 611, 130, 656, 174]], [40, [658, 117, 617, 116, 611, 127, 667, 172]], [44, [680, 113, 611, 103, 618, 119, 681, 171]], [48, [696, 110, 613, 90, 648, 113, 682, 171]], [54, [718, 107, 624, 75, 716, 106, 690, 171]], [60, [735, 86, 641, 39, 760, 82, 699, 169]], [66, [747, 79, 664, 25, 797, 71, 710, 165]], [72, [759, 74, 692, 12, 835, 64, 721, 161]], [75, [763, 71, 706, 7, 849, 61, 732, 156]], [77, [769, 68, 725, 0, 863, 57, 746, 151]], [78, [776, 65, 738, -8, 872, 55, 762, 142]]], f)
    : track([[79, [778, 61, 771, 38, 814, 58, 777, 89]], [80, [783, 59, 779, 35, 818, 56, 785, 85]], [82, [790, 55, 797, 28, 824, 52, 803, 79]], [84, [798, 50, 813, 22, 820, 47, 821, 72]], [85, [801, 48, 821, 19, 812, 45, 829, 70]], [86, [804, 46, 827, 17, 800, 44, 833, 69]], [87, [806, 45, 831, 15, 790, 44, 838, 68]]], f), [ox, oy, bx, by, gx, gy, rx, ry] = P;
  if (big) { const long = (ax, ay) => Math.hypot(ax - ox, ay - oy); const tip = (ax, ay, c) => { if (long(ax, ay) < 30 || f < 42) { line(g, x(ox), y(oy), x(ax), y(ay), c, 1.1); g.fillStyle = c; g.beginPath(); g.arc(x(ax), y(ay), 3, 0, 7); g.fill(); } else arrow(g, x(ox), y(oy), x(ax), y(ay), c, 1.1, 7.5); }; line(g, x(ox), y(oy), x(rx), y(ry), '#b01838', 1.1); tip(gx, gy, '#12a050'); tip(bx, by, '#1870d0'); g.fillStyle = '#1a6ac4'; g.beginPath(); g.arc(x(ox), y(oy), 2.8, 0, 7); g.fill(); return; }
  const a = 1 - seg(f, 86, 88) * .7; for (const [ax, ay, c] of [[rx, ry, '#a02030'], [gx, gy, '#207040'], [bx, by, '#204080']]) { line(g, x(ox), y(oy), x(ax), y(ay), rgb([110, 110, 116], .75 * a), .6); rect(g, x(ax) - 1, y(ay) - 1, x(ax) + 1, y(ay) + 1, c); } rect(g, x(ox) - 1, y(oy) - 1, x(ox) + 1, y(oy) + 1, '#333');
}
function smears(g, f) { // pale motion lines under the slabs
  if (f < 33 || f >= 79) return; for (let i = 0; i < 9; i++) { const y = 419 + i * 3.6, x = at(f, [33, 150], [40, 170], [77, 80]) + 90 * hash(i, 41), len = 120 + 150 * hash(i, 42), q = g.createLinearGradient(x, 0, x + len, 0); q.addColorStop(0, 'rgba(190,205,216,0)'); q.addColorStop(.6, 'rgba(186,204,214,.75)'); q.addColorStop(1, 'rgba(210,215,222,0)'); g.fillStyle = q; g.fillRect(x, y, len, 1.4); }
}
export function drawBurstBack(g, f) { topStrips(g, f); if (f >= 32) for (const o of sets[0]) card(g, o, f); upperSquares(g, f); }
export function drawBurst(g, f) {
  mesh(g, f); smears(g, f); pixelRows(g, f); lowerSquares(g, f); blueLine(g, f); outlines(g, f);
  for (const o of sets[1]) card(g, o, f); slabs(g, f); for (const o of sets[2]) card(g, o, f);
  if (f >= 33.6 && f < 83) drawDisc(g, at(f, [33.6, 440], [34, 446], [36, 462], [40, 482], [42, 490], [50, 514], [60, 532], [72, 548], [75, 556], [77, 567], [79, 584], [80, 597], [81, 613], [82, 636]), at(f, [34, 425], [81, 426], [82, 422]), at(f, [36, 23], [48, 20.5], [72, 20.5], [80, 22]), at(f, [34, .62], [36, .4], [38, .2], [40, .06], [42, .3], [45, .42], [50, .55], [60, .64], [72, .66], [75, .6], [77, .4], [79, .24], [80, .14], [81, .1], [82, .3]), (f < 40.5 ? at(f, [34, 40], [36, 62], [38, 72], [40.5, 77]) : at(f, [40.5, -103], [42, -95], [45, -88], [50, -70], [60, -56], [72, -30], [75, -10], [77, 0], [79, 15], [80, 32], [81, 50], [82, 76])) * Math.PI / 180, 13, f < 40.5 ? 'violet' : 'steel');
  axes(g, f);
  const ax = at(f, [35.5, 868], [36, 871], [37, 887], [40, 911], [60, 1019.5], [72, 1077], [75, 1094], [77, 1107], [78, 1119], [79, 1132], [80, 1150], [82, 1191], [84, 1246], [85, 1277], [86, 1312]); if (f >= 35.6 && f < 86) arrow(g, ax - at(f, [36, 5], [37, 17], [40, 29], [50, 50], [60, 61], [72, 53], [80, 45], [85, 41]), 413.8, ax, 413.8, '#141414', 1.2, 7);
}
const CROSS = [[0, 620], [1, 624], [2, 630], [3, 635], [4, 642], [6, 656], [8, 672.6], [10, 690], [12, 709], [14, 730], [15, 741], [17, 766], [20, 810], [22, 838], [24, 868], [26, 896], [28, 924], [30, 946], [33, 971], [36, 988], [38, 995.7], [40, 1003], [50, 1040], [60, 1084], [72, 1138], [74, 1147], [75, 1152], [77, 1161], [78, 1172], [79, 1184], [80, 1201], [81, 1219], [82, 1242], [83, 1278], [84, 1320]];
export function drawCross(g, f) { if (f >= 84) return; const v = track(CROSS, f + .5) - track(CROSS, f - .5); cross(g, track(CROSS, f), at(f, [0, 396], [8, 403], [17, 408], [22, 411], [40, 417], [60, 421], [78, 423]), 15.5, 'rgba(70,72,78,.8)', .9, clamp(1.15 - v / 16, .08, 1)); }
