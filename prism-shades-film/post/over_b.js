// Overlays of the second half: block glitch (434-438), measuring frames (439-477), arm swap (520-549), dotted line (550-554).
import { clamp, lerp, seg, track, hash, rect, line, pixels, scramble, ramp, rgb } from './kit.js';
import { BLOCKS } from './swap-data.js';
import { snap, columns, groundAt, box, ROW, COL } from './glitch.js';
// per frame: emptied cells [x0, y0, x1, y1], then colour strips [x0, x1, row, stops]; row 2 is y 144-216
const RED = '#c40002', LENS = [[0, '#d2a4c8'], [.18, '#cc9ac2'], [.2, '#ad84aa'], [.3, '#8d8c8d'], [.36, '#1c1b1c'], [.44, '#2d2c2d'], [.5, '#807d80'], [.58, '#dedce0'], [1, '#eeeef0']];
const COLD = [[0, '#010010'], [.2, '#030050'], [.45, '#050c88'], [.65, '#06409a'], [.85, '#0a7296'], [1, '#0d8a96']], WARM = [[0, '#40101a'], [.05, '#2a0001'], [.09, '#b00005'], [.17, RED], [.24, '#880007'], [.32, '#4e0002'], [.46, '#380002'], [.52, '#050000'], [.78, '#030000'], [.79, '#b0afb0'], [1, '#a4a3a5']];
const WARM2 = [[0, '#2c0006'], [.08, '#1c0000'], [.11, '#a42804'], [.18, '#a00c02'], [.24, '#5a060a'], [.32, '#4a0005'], [.5, '#560008'], [.56, '#0c0000'], [.68, '#080001'], [.7, '#8c8a89'], [.76, '#b6b4b6'], [.84, '#a6a4a6'], [.86, '#100e0f'], [.89, '#a4a2a3'], [1, '#a6a5a8']];
const WARM3 = [[0, '#280809'], [.08, '#1a0000'], [.13, '#82381a'], [.2, '#a0401f'], [.24, '#750c08'], [.32, '#3c0202'], [.42, '#380004'], [.46, '#850e12'], [.55, RED], [.62, '#62000c'], [.64, '#aeacae'], [.76, '#a2a0a2'], [.79, '#e5e5e9'], [.85, '#e5e5e9'], [.87, '#030005'], [.9, '#918f90'], [1, '#a4a2a3']];
const SEA = [[0, '#010001'], [.06, '#0e0a0c'], [.1, '#484e62'], [.2, '#63636a'], [.24, '#020002'], [.4, '#020050'], [.56, '#04088c'], [.72, '#083c96'], [.8, '#0b68a4'], [.85, '#1cb0c6'], [.95, '#60c8cc'], [1, '#b0d6d8']], SEA2 = [[0, '#0a0a0b'], [.12, '#545454'], [.35, '#1e2434'], [.48, '#000003'], [.55, '#8c8a98'], [.64, '#04044c'], [1, '#060f8e']];
const TOP_WARM = [[0, '#3e3c39'], [.1, '#460116'], [.25, '#820039'], [.35, '#46002f'], [.45, '#070010'], [.5, '#000'], [1, '#000']], TOP_COLD = [[0, '#403f3e'], [.1, '#a09c9b'], [.2, '#484746'], [.28, '#4a4745'], [.32, '#00001e'], [.5, '#06088c'], [.68, '#08389a'], [.8, '#0c7ca0'], [.85, '#10a0ae'], [.9, '#c0d6dc'], [1, '#e7e7ec']], GOLD = [[0, '#e6e6e8'], [.5, '#e7e4e2'], [.56, '#e2dc60'], [.72, '#8c6a12'], [.88, '#c4843a'], [1, '#d8a850']];
const RIGHT = [[931, 1060, 2, TOP_WARM], [915, 1086, 3, TOP_COLD], [955, 1047, 1, GOLD]], PINK = [853, 893, 3, [[0, '#d8b0cc'], [.5, '#a88aa4'], [1, '#8a7a86']]], RED_BIT = [284, 363, 4, [[0, '#b49c62'], [.2, '#784a16'], [.4, '#480806'], [.75, '#3b0508'], [.9, '#ced0d4'], [1, '#d2d0d6']]], GREYS = [[0, '#bababd'], [.7, '#aeaeb0'], [1, '#dad8de']];
const CUT = {
  434: [[[866, 360, 1034, 432], [470, 290, 660, 372]], [[543, 558, 4, GREYS], [595, 647, 4, [[0, '#0e0e10'], [.4, '#383836'], [.7, '#474746'], [.9, '#a2a2a4']]], [827, 1034, 4, LENS], [233, 479, 5, [[0, '#010000'], [.4, '#000'], [.44, '#965b0a'], [.5, '#5a1702'], [.55, '#2e2524'], [.64, '#020002'], [.76, '#010002'], [.79, '#b2b2b4'], [.93, '#acacae'], [.96, '#020005'], [1, '#020005']]], [233, 413, 6, COLD], PINK]],
  435: [[[866, 360, 1034, 432], [470, 290, 660, 372]], [[543, 608, 4, GREYS], [621, 647, 4, GREYS], [827, 1034, 4, LENS], [232, 479, 5, [[0, '#010000'], [.42, '#000'], [.44, '#aeadb0'], [.6, '#9c9b9e'], [.64, '#020002'], [.72, '#b4b3b6'], [.82, '#050505'], [.95, '#020005'], [1, '#020005']]], [232, 414, 6, COLD], PINK]],
  436: [[[168, 504, 233, 560], [413, 280, 640, 474], [980, 288, 1112, 360], [866, 360, 1034, 432]], [...RIGHT, PINK, RED_BIT, [568, 620, 4, GREYS], [827, 980, 4, LENS], [77, 440, 5, WARM], [117, 413, 6, SEA]]],
  437: [[[168, 504, 233, 560], [413, 280, 640, 474], [980, 288, 1112, 360], [866, 360, 1034, 432]], [...RIGHT, PINK, [310, 323, 4, [[0, '#908f93']]], [568, 581, 4, GREYS], [827, 980, 4, LENS], [77, 440, 5, WARM2], [117, 413, 6, SEA]]],
  438: [[[168, 504, 233, 560], [285, 504, 420, 576], [285, 290, 640, 506], [970, 288, 1112, 360]], [...RIGHT, [879, 970, 4, [[0, '#787672'], [.2, '#9a9a9c'], [.3, '#d6d6da'], [1, '#dddbe0']]], [77, 414, 5, WARM3], [140, 285, 6, SEA2]]] };
/** Columns of 12.8 px, each one flat colour from the ramp. */
function strip(g, x0, x1, row, stops) { const at = ramp(stops.map(([p, c]) => [p, c.length === 4 ? [0, 0, 0] : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))])), n = Math.max(1, Math.round((x1 - x0) / COL)), w = (x1 - x0) / n; for (let i = 0; i < n; i++) rect(g, x0 + i * w, row * ROW, x0 + (i + 1) * w + .35, (row + 1) * ROW + .35, rgb(at((i + .5) / n).map(Math.round))); }
// the arm under the blocks: lower edge at x 0 and 168, then its end piece [right, edge at 233, edge at right, tab]
const UNDER = { 436: [579, 547, [302, 537, 527, [[302, 517], [358, 507], [356, 517], [305, 527]]]], 437: [578, 547, [273, 535, 529, [[273, 520], [325, 510], [324, 521], [277, 531]]]], 438: [577, 548, [262, 528, 520, [[233, 528], [262, 520], [269, 536], [233, 543]]]] };
const RIM = [[0, 'rgba(4,8,90,0)'], [.35, 'rgba(6,14,120,.8)'], [.7, '#0b4eaa'], [.9, '#1f9cc8'], [1, '#48c6d8']];
/** Leaves only the film's thin strip of the arm, whatever the height of the arm in the plate. */
function trim(g, [y0, y1, [xe, a, b, tab]], bg) {
  const k = (y1 - y0) / 168; g.fillStyle = bg; g.beginPath(); for (const p of [[0, y0], [168, y1], [168, 504], [460, 504], [460, 720], [0, 720]]) g.lineTo(...p); g.fill();
  g.save(); g.transform(1, k, 0, 1, 0, y0); g.fillStyle = across(g, 0, -20, 0, 0, RIM); g.fillRect(0, -20, 168, 20); g.restore();
  g.fillStyle = across(g, 0, 504, 0, a, [[0, '#0a4cb0'], [.4, '#1488c4'], [1, '#6ad4dc']]); g.beginPath(); for (const p of [[233, 504], [xe + (xe > 270 ? 40 : 8), 504], [xe, b], [233, a]]) g.lineTo(...p); g.fill();
  g.fillStyle = '#0c0c10'; g.beginPath(); for (const p of tab) g.lineTo(...p); g.fill();
}
export function pull(g, f) {
  const n = Math.floor(f), c = CUT[n]; if (!c) return; const src = snap(g), bg = rgb(groundAt(src, 640, 640));
  for (const [x0, y0, x1, y1] of c[0]) rect(g, x0, y0, x1, y1, bg);
  if (UNDER[n]) trim(g, UNDER[n], bg);
  if (n === 438) for (const [col, ...ps] of [['#a9a9ab', [285, 456], [322, 445], [322, 432], [366, 432], [350, 447], [285, 462]], ['#0c0c0e', [288, 449], [320, 440], [320, 446], [288, 455]]]) { g.fillStyle = col; g.beginPath(); for (const p of ps) g.lineTo(...p); g.fill(); }
  if (n === 436) { g.save(); g.fillStyle = '#b9b9bc'; g.beginPath(); g.moveTo(480, 378); g.lineTo(515, 369); g.lineTo(521, 402); g.lineTo(505, 408); g.lineTo(503, 388); g.lineTo(480, 393); g.fill(); rect(g, 480, 371, 510, 378, '#1a1a1c'); g.restore(); }
  for (const s of c[1]) strip(g, ...s); if (n >= 436) rect(g, 1008, 0, 1021, 72, 'rgba(226,224,230,.8)');
}
const WHITE = 'rgba(255,255,255,.92)', THIN = 'rgba(255,255,255,.62)';
const plus = (g, x, y, r = 7) => { line(g, x - r, y, x + r, y, WHITE, 1); line(g, x, y - r, x, y + r, WHITE, 1); };
function label(g, a, b, x, y, alpha = .9) { g.font = '400 10.5px "Inter Tight"'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = `rgba(255,255,255,${alpha})`; g.fillText(`${a.toFixed(2)}, ${b.toFixed(2)}`, x, y); g.textAlign = 'left'; }
const across = (g, x0, y0, x1, y1, stops) => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
function colourZoom(g, x0, y0, x1, y1) {
  g.fillStyle = across(g, 0, y0, 0, y1, [[0, '#0f6478'], [.06, '#0b4a80'], [.16, '#081078'], [.28, '#04043a'], [.36, '#030306'], [.58, '#050305'], [.66, '#2c0634'], [.72, '#8a0a24'], [.77, '#d8141a'], [.81, '#e06a18'], [.86, '#eec01c'], [1, '#d8b410']]);
  g.fillRect(x0, y0, x1 - x0, y1 - y0); box(g, x0, y0, x1, y1, WHITE, 1);
}
function ribZoom(g, x0, y0, x1, y1) { // thin curved ribs that thicken in the middle; the seam is only a row of small grey dots
  const w = x1 - x0, h = y1 - y0, n = 23, cx = x0 + w * .5; g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); rect(g, x0, y0, x1, y1, '#0c0c0d');
  for (let i = -3; i < n + 2; i++) {
    const k = i / n, y = y0 + h * (i + .5) / n, sag = h * lerp(.07, .035, clamp(k)), half = w * lerp(.17, .23, clamp(k)), right = Math.round(lerp(255, 70, clamp(k * 1.5)));
    const fade = across(g, x0, 0, x1, 0, [[0, '#3a3a3d'], [.12, k > .7 ? '#2a2a2c' : '#6a6a6e'], [.4, '#77777b'], [.6, '#77777b'], [.86, '#5c5c60'], [.95, rgb([right, right, right])], [1, '#48484b']]); g.strokeStyle = fade; g.lineWidth = h / n * .24;
    g.beginPath(); g.moveTo(x0, y + sag); g.quadraticCurveTo(x0 + w * .25, y, cx, y); g.quadraticCurveTo(x0 + w * .75, y, x1, y + sag); g.stroke();
    g.strokeStyle = i % 2 ? '#8a8a8e' : '#747478'; g.lineWidth = h / n * .42; g.beginPath(); g.moveTo(cx - half, y + sag * .1); g.lineTo(cx - w * .045, y); g.moveTo(cx + w * .045, y); g.lineTo(cx + half, y + sag * .12); g.stroke();
    const d = h / n * .4; rect(g, cx - w * .05, y - d / 2, cx + w * .05, y + d / 2, '#2c2c2e'); rect(g, cx - w * .007, y - d / 2, cx + w * .007, y + d / 2, '#a6a6aa'); rect(g, cx + w * .017, y - d / 2, cx + w * .033, y + d / 2, k < .3 ? '#8c8c90' : '#4a4a4d');
  }
  g.restore(); box(g, x0, y0, x1, y1, WHITE, 1);
}
// short-lived measuring points: [first frame, end, x, y, number, number]
const POINTS = [[439, 441, 683, 146, 1022.6, 222.17], [442, 444, 298, 568, 447.19, 853.21], [443, 444, 480, 330, 512.4, 402.7], [444, 447, 461, 336, 698.02, 471.87], [450, 455, 455, 320, 684.3, 482.54], [450, 455, 777, 180, 1165.1, 271.1], [450, 455, 655, 385, 982.6, 577.3], [451, 455, 320, 540, 480.2, 810.4], [457, 459, 730, 265, 1095.3, 397.6], [459, 461, 370, 570, 555.4, 855.1], [461, 464, 325, 600, 487.7, 900.2]];
const ZOOM_A = [[439, [125, 102, 331, 302]], [442, [125, 100, 331, 301]], [444, [125, 90, 343, 302]], [446, [125, 88, 343, 301]], [452, [125, 75, 357, 300]], [460, [125, 75, 357, 300]], [470, [125, 65, 366, 301]], [477, [125, 63, 368, 301]]];
const ZOOM_B = [[439, [921, 424, 1108, 600]], [442, [921, 424, 1108, 600]], [446, [912, 424, 1108, 608]], [452, [904, 424, 1108, 614]], [460, [888, 424, 1108, 629]], [470, [886, 424, 1108, 630]], [477, [885, 424, 1108, 632]]];
const TIP_A = [[439, [264, 440]], [442, [272, 451]], [446, [280, 461]], [452, [276, 474]], [460, [262, 483]], [470, [249, 487]], [477, [240, 490]]], TIP_B = [[439, [902, 250]], [442, [899, 259]], [446, [916, 259]], [452, [925, 260]], [460, [939, 250]], [470, [955, 243]], [477, [962, 236]]];
export function arms(g, f) {
  const n = Math.floor(f), Z = track(ZOOM_A, n), R = track(ZOOM_B, n), A = track(TIP_A, f), B = track(TIP_B, f), r = 26.5;
  line(g, Z[0], Z[3], A[0] - r, A[1] - r, THIN, .9); line(g, B[0] + r, B[1] + r, R[2], R[1], THIN, .9);
  colourZoom(g, ...Z); ribZoom(g, ...R); box(g, A[0] - r, A[1] - r, A[0] + r, A[1] + r, WHITE, 1); plus(g, A[0], A[1]);
  label(g, track([[439, -8.6], [446, 17.3], [452, 10.4], [460, -11.8], [477, -50]], n), track([[439, -53], [446, -30.6], [452, -12], [460, 4.9], [477, 17]], n), A[0], A[1] + 43);
  box(g, B[0] - r, B[1] - r, B[0] + r, B[1] + r, 'rgba(255,255,255,.55)', 1); label(g, B[0] * 1.5 + .28, B[1] * 1.5 + .61, B[0], B[1] - 36, .7);
  const on = POINTS.filter((e) => n >= e[0] && n < e[1]); let prev = n === 439 ? null : A;
  for (const [, , x, y] of on) { if (prev) line(g, prev[0], prev[1], x, y, 'rgba(255,240,215,.5)', .9); prev = [x, y]; }
  for (const [, , x, y, a, b] of on) { box(g, x - 19, y - 19, x + 19, y + 19, 'rgba(255,255,255,.8)', 1); plus(g, x, y, 6); label(g, a, b, x + 19, y + 35, .8); }
}
const FRONT = [[520, 480], [521, 400], [524, 320], [527, 240], [529, -200]];
const WINDOW = [[520, [480, 160, 800, 640]], [521, [400, 166, 806, 690]], [523, [400, 120, 850, 700]], [524, [320, 80, 872, 720]], [526, [0, 0, 1280, 720]]]; // where the new view is let through at first
const step = (keys, n) => keys.reduce((v, k) => (n >= k[0] ? k[1] : v), keys[0][1]);
/** The stage shows the new view; a and b are small copies of the old and new view, oldStage the old one at full size. The change runs from right to left. */
export function swap(g, f, a, b, oldStage) {
  const n = Math.floor(f), x0 = step(FRONT, n);
  const [wx0, wy0, wx1, wy1] = step(WINDOW, n); if (wx1 < 1280) { const bg = rgb(groundAt(b)); rect(g, x0, 0, 1280, wy0, bg); rect(g, wx1, 0, 1280, 720, bg); rect(g, x0, wy1, 1280, 720, bg); }
  if (x0 > 0) { g.save(); g.beginPath(); g.rect(0, 0, x0, 720); if (n < 524) { if (n < 523) g.rect(x0, 370, 490 - x0, 110); g.rect(x0, 480, 565 - x0, 240); } else if (n < 526) g.rect(x0, 540, 480 - x0, 180); g.clip(); g.drawImage(oldStage, 0, 0, 1280, 720); g.restore(); }
  for (const [bx, y0, bx1, y1, view, row, dx] of (BLOCKS[n] || []).map(([p, q, r, t, ...z]) => [p, r, q, t, ...z])) {
    if (view === 2) rect(g, bx, y0, bx1, y1, '#f7f7f8'); else columns(g, view ? b : a, bx, y0, bx1, y1, { w: 13, from: row, dx });
  }
  const grid = .3 * (1 - seg(f, 534, 547)), col = `rgba(255,255,255,${grid})`; if (grid <= 0) return;
  for (let x = 160; x <= 900; x += 80) if (x >= x0) line(g, x, 160, x, 640, col, .8);
  for (let y = 240; y <= 560; y += 80) line(g, Math.max(160, x0), y, 900, y, col, .8);
}
const SLATE = [70, 90, 90], LOWER = [342, 351, 368, 372, 393, 449, 493, 554, 579, 588, 597, 633, 642, 668], UPPER = [219, 237, 263, 272, 307, 345, 354, 362, 388, 424, 432], LAST = [219, 237, 263, 307, 360, 405];
export function lens(g, f) {
  const n = Math.floor(f), row = (xs, y, s) => pixels(g, xs.map((x, i) => [x, hash(i, s) < .55 ? y : y + 7, .55 + .45 * hash(i, s + 1)]), SLATE); if (n > 554) return;
  if (n < 553) row(LOWER, 632, 91); if (n >= 552) { row(n === 552 ? UPPER : LAST, 603, 93); scramble(g, 456, 616, 25, 95, 'rgba(96,104,108,.9)', 15, .1, .62); }
}
