// The laptop picture at the size of frame 282: a generic open laptop on a tray and stand, red floor, dark room.
import { g, RED, plate, box, lin, rad, txt, font, fillPoly, line, rr, group, poly, curve, stroke, hash, at, canvas, on, alpha } from './kit.js';
import { lockup } from './brand.js';
import { stand } from './art_gear.js';
import { person } from './art_figure.js';
import { quad, homography, map } from './warp.js';
const wide = (w, px) => font(w, px, 'Archivo').replace(String(w), `${w} expanded`);
const LID = [[269, 131], [1019, 134], [978, 448], [313, 448]], KEYS = [[325, 454], [970, 454], [986, 503], [308, 503]], PIC = [512, 12, 284, 376];
const COPY = ['Tylga keeps every plan, file and decision in one place, so', 'the people who start a job and the people who finish it', 'always see the same picture. Hand work over in a click,', 'follow it to the last step and know who has it next.', 'Nothing waits in a drawer, nobody asks twice, and the', 'whole team stays warm.'];
const picture = (up) => at(PIC[0], PIC[1], 1, () => { g.beginPath(); g.rect(0, 0, PIC[2], PIC[3]); g.clip(); g.scale(PIC[2] / 270, PIC[3] / 384); person(up); });
function screen() { // 800 x 420
  box('#070607', 0, 0, 800, 420); lockup(27, 142, 62, RED, '#fff');
  ['TOOLS THAT LOCK', 'TOGETHER AND', 'KEEP WORK MOVING.'].forEach((s, i) => txt(s, 38, 109 + i * 26, wide(520, 26.4), '#fff', 'left', -.2));
  COPY.forEach((s, i) => txt(s, 46, 321 + i * 11.8, wide(470, 10.4), '#eef0ee', 'left', 0));
  picture(0);
}
// rows of keys as [x, y, w, h] on a 700 x 84 board
const ROWS = [[14, 1, 9], [14, 11, 13], [14, 25, 14], [13, 40, 14], [12, 55, 14], [0, 70, 13]], SPACE = [40, 40, 40, 54, 252, 54, 40, 56, 56, 56];
export const BOARD = ROWS.flatMap(([n, y, h], r) => { const w = n ? Array.from({ length: n }, (_, i) => (r === 0 ? 1 : i === 0 ? [0, 1, 1.45, 1.75, 2.2][r] : i === n - 1 ? [0, 1.55, 1.3, 1.75, 2.2][r] : 1)) : SPACE, sum = w.reduce((a, b) => a + b); let x = 3; return w.map((v) => { const k = [x, y, v / sum * 694, h, r]; x += k[2]; return k; }); });
function keyboard() {
  box('#15171b', 0, 0, 700, 84);
  BOARD.forEach(([x, y, w, h, r], i) => { rr(x + 1.1, y + .9, w - 2.2, h - 1.8, 2.2); g.fillStyle = lin(0, y, 0, y + h, [0, '#c6d2df'], [.12, '#8f9ca8'], [.55, '#8b98a4'], [1, '#79858f']); g.fill();
    if (r === 5 && w > 100) return; const c = 'rgb(246 250 255 / .92)', m = x + w / 2; if (w > 56) box(c, x + 6, y + h * .52, 11, 1.7); else { box(c, m - 2.6, y + h * .3, 5.2, 1.5); if (r % 2 || i % 3) box(c, m - 1.6, y + h * .56, 3.6, 1.5); } });
}
function room() {
  box(lin(0, -40, 0, 800, [0, '#050404'], [.3, '#090304'], [.39, '#330303'], [.49, '#8d0302'], [.6, '#cc0302'], [.7, '#e60204'], [1, '#ea0205']), -60, -40, 1420, 860);
  g.save(); g.translate(640, 210); g.scale(1, .56); box(rad(0, 0, 620, [0, 'rgb(6 3 3 / .9)'], [.5, 'rgb(8 3 3 / .55)'], [.75, 'rgb(8 3 3 / .2)'], [1, 'rgb(8 2 2 / 0)']), -700, -620, 1420, 1240); g.restore();
  box(lin(-20, 0, 300, 0, [0, 'rgb(30 0 0 / .24)'], [1, 'rgb(30 0 0 / 0)']), -60, -40, 370, 860);
}
// sway pushes the slack of the cables sideways
function cables(s) {
  const run = (p) => { for (const [w, c, d] of [[5.6, '#0e0506', 0], [2, '#6a5a5c', -.8]]) { g.beginPath(); g.moveTo(p[0][0], p[0][1] + d); for (let i = 1; i < p.length; i++) g.bezierCurveTo(...p[i].map((v, j) => (j % 2 ? v + d : v))); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.stroke(); } };
  run([[278, 463], [188 + s, 456, 160 + s * 2, 520, 158 + s * 2.4, 580], [156 + s * 2.8, 690 + s, 380 + s * 2, 672 - s * .6, 470 + s, 678], [560 + s * .4, 682, 590, 700, 606, 736]]);
  run([[1014, 463], [1122 + s, 458, 1120 + s * 2, 520, 1070 + s * 1.6, 556], [1020 + s * 2.4, 612, 990 + s * 3, 640, 1040 + s * 2.4, 670], [1100 + s * 2, 700, 1060 + s, 694, 960, 720]]);
}
function tray(m) { // brushed bar: flat plate with a rolled rim, its outer end turned up into a hook
  const X = (x) => (m ? 1284 - x : x), T = (p) => p.map(([x, y]) => [X(x), y]), shape = (p, c) => { g.beginPath(); T(p).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.lineJoin = 'round'; g.fillStyle = c; g.fill(); };
  const body = [[204, 552], [209, 549], [215, 551], [216, 558], [226, 562], [428, 562], [438, 566], [442, 574], [443, 584], [214, 588], [206, 583], [203, 574]];
  shape(body, lin(0, 548, 0, 589, [0, '#cfd4d7'], [.3, '#a2a8ab'], [.42, '#e2e6e9'], [.5, '#6f7577'], [.74, '#8c9294'], [.9, '#56595b'], [1, '#1f1b1c'])); g.lineWidth = 1; g.strokeStyle = 'rgb(16 14 16 / .7)'; g.stroke();
  stroke(T([[218, 566], [320, 567], [428, 567], [437, 573]]), 'rgb(255 255 255 / .75)', 1.6, .4); shape([[203, 556], [212, 553], [213, 560], [205, 566]], '#1b1a1c'); stroke(T([[212, 586], [330, 585], [440, 582]]), 'rgb(20 14 16 / .8)', 2, .6);
}
function front() {
  at(642, 130, 1 / 1.013, () => { g.translate(-642 + 559, -128.4 + 540); g.scale(1 / 3.97, 1 / 3.97); stand(); });
  fillPoly([[430, 552], [860, 552], [852, 567], [438, 567]], '#0a0809'); tray(false); tray(true);
  for (const m of [0, 1]) { const X = (x) => (m ? 1290 - x : x); fillPoly([[X(262), 457], [X(300), 453], [X(300), 469], [X(262), 468]], lin(0, 453, 0, 469, [0, '#eceff2'], [.35, '#a9afb3'], [.7, '#4a4c50'], [1, '#17171a'])); fillPoly([[X(276), 452], [X(300), 448], [X(300), 456], [X(276), 457]], '#c3c9cd'); }
  // lid: thin rim, bright line along its top edge
  const rim = [[264, 129], [1024, 132], [982, 452], [309, 452]]; g.lineJoin = 'round'; fillPoly(rim, '#0f0d0f'); poly(rim); g.lineWidth = 5; g.strokeStyle = '#0f0d0f'; g.stroke();
  quad(plate('lap-screen', 800, 420, 2.6, screen), LID);
  g.lineWidth = 3.4; g.lineCap = 'round'; g.strokeStyle = lin(262, 0, 1028, 0, [0, '#a9abae'], [.1, '#4c4a4c'], [.5, '#77787a'], [.86, '#c9ccd0'], [.95, '#fbfcff'], [1, '#8f9194']); g.beginPath(); g.moveTo(261, 133); g.quadraticCurveTo(262, 126.5, 270, 126.5); g.lineTo(1018, 129.5); g.quadraticCurveTo(1026, 130, 1027, 136); g.stroke();
  // deck
  const deck = [[300, 448], [990, 448], [1046, 541], [243, 541]]; fillPoly(deck, lin(0, 450, 0, 541, [0, '#7c848e'], [.4, '#a2aebf'], [.7, '#b7c4de'], [1, '#c8d6ee'])); fillPoly(deck, lin(243, 0, 1046, 0, [0, 'rgb(236 242 255 / .35)'], [.3, 'rgb(150 160 190 / .06)'], [.62, 'rgb(236 244 255 / .16)'], [1, 'rgb(60 66 84 / .34)']));
  fillPoly([[306, 447], [985, 447], [988, 454], [303, 454]], '#0a0a0c'); quad(plate('lap-keys', 700, 84, 2.6, keyboard), KEYS);
  poly([[488, 507], [806, 507], [816, 538], [476, 538]]); g.fillStyle = lin(480, 507, 812, 540, [0, '#c4d1ec'], [.5, '#cddaf2'], [1, '#b3bfd6']); g.fill(); g.lineWidth = 1.1; g.strokeStyle = 'rgb(52 58 76 / .7)'; g.stroke();
  g.beginPath(); g.moveTo(243, 541); g.lineTo(1046, 541); g.lineTo(1047, 551); g.quadraticCurveTo(1046, 558, 1036, 558); g.lineTo(253, 558); g.quadraticCurveTo(243, 558, 242, 551); g.closePath(); g.fillStyle = lin(0, 541, 0, 558, [0, '#eef4ff'], [.12, '#848b96'], [.3, '#17171a'], [1, '#070607']); g.fill();
  rr(574, 541, 140, 9, 4); g.fillStyle = lin(0, 541, 0, 550, [0, '#7d8694'], [.4, '#c3cfe4'], [1, '#dbe6fb']); g.fill();
}
const live = canvas(PIC[2] * 2.2, PIC[3] * 2.2).getContext('2d'), wave = canvas(700 * 1.6, 84 * 1.6).getContext('2d');
let screenAt = null; const onScreen = (x, y) => { screenAt ||= homography(LID); return map(screenAt, x / 800, y / 420); };
// extra: { sway, breath, keys(i, key) -> 0..1, gloss 0..1 } or nothing for the plain picture
export function drawLaptop(extra) {
  g.drawImage(plate('lap-room', 1400, 840, 1, () => { g.translate(60, 40); room(); g.filter = 'blur(12px)'; box('rgb(60 0 0 / .4)', 260, 580, 780, 10); g.filter = 'none'; }), -60, -40, 1400, 840);
  cables(extra ? extra.sway : 0); g.drawImage(plate('lap-front', 1400, 840, 1.6, () => { g.translate(60, 40); front(); }), -60, -40, 1400, 840);
  if (!extra) return;
  on(live, () => { g.setTransform(2.2, 0, 0, 2.2, -PIC[0] * 2.2, -PIC[1] * 2.2); picture(extra.breath); });
  const [x, y, w, h] = PIC; quad(live.canvas, [onScreen(x, y), onScreen(x + w, y), onScreen(x + w, y + h), onScreen(x, y + h)]);
  if (extra.keys) { on(wave, () => { g.setTransform(1.6, 0, 0, 1.6, 0, 0); g.clearRect(0, 0, 700, 84); BOARD.forEach((k, i) => { const a = extra.keys(k, i); if (a < .01) return; rr(k[0] + 1, k[1] + .8, k[2] - 2, k[3] - 1.6, 2.2); g.fillStyle = `rgb(255 ${40 + 120 * a} ${20 + 40 * a} / ${.85 * a})`; g.fill(); }); }); quad(wave.canvas, KEYS); }
  if (extra.gloss > 0 && extra.gloss < 1) { const c = 180 + 920 * extra.gloss, sheen = (a) => lin(c - 120, 30, c + 120, -30, [0, 'rgb(255 255 255 / 0)'], [.5, `rgb(255 250 246 / ${a})`], [1, 'rgb(255 255 255 / 0)']); group(() => { g.globalCompositeOperation = 'lighter'; fillPoly([[243, 541], [300, 504], [990, 504], [1046, 541]], sheen(.34)); fillPoly([[262, 126], [1026, 129], [1026, 132], [262, 129.5]], sheen(.9)); fillPoly([[216, 562], [440, 562], [442, 584], [214, 586]], sheen(.4)); fillPoly([[844, 562], [1068, 562], [1070, 586], [842, 584]], sheen(.4)); }); }
}
