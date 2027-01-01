// An old stone front with a long banner, seen from below. 1280 px coordinates of reference frame 760.
import { poly, box, line, lin, rad, rng, text, lerp } from '../kit.js';
import { plate, lay, inside, warp } from '../tex.js';
import { lockup, BANNER } from '../brand.js';

const at = (P, Q, k) => [lerp(P[0], Q[0], k), lerp(P[1], Q[1], k)];
// A moulding that runs up to the right: a strip between two sloping edges.
const band = (g, a, b, t, u, c) => poly(g, [a, b, [b[0], b[1] + u], [a[0], a[1] + t]], c);
function arch(g, r, c, w, a0 = Math.PI, a1 = Math.PI * 1.97) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(716 - r, 420); g.lineTo(716 - r, 250); g.arc(716, 250, r, a0, a1); g.stroke(); }
function windows(g) {
  const P = [[361, 272], ...Array.from({ length: 61 }, (_, i) => { const a = Math.PI * (1 + i / 61 * .9); return [716 + 355 * Math.cos(a), 250 + 355 * Math.sin(a)]; }), [1034, 160]];
  poly(g, P, lin(g, 362, 0, 1034, 0, [[0, '#33251f'], [.4, '#2a2019'], [1, '#1d1814']]));
  inside(g, P, () => {
    g.globalAlpha = .75; for (let x = 330; x < 1040; x += 62) for (let y = -170; y < 300; y += 62) { g.save(); g.translate(x + 31, y + 31 - (x - 700) * .16); g.strokeStyle = x < 780 ? '#5e4c3e' : '#382d25'; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-31, 0); g.lineTo(31, 0); g.stroke(); } g.beginPath(); g.arc(0, 0, 12, 0, 6.3); g.stroke(); g.restore(); } g.globalAlpha = 1;
    g.filter = 'blur(16px)'; poly(g, [[800, -200], [1060, -200], [1060, 170], [800, 190]], 'rgba(14,11,10,.72)'); poly(g, [[340, -200], [470, -200], [420, 300], [340, 300]], 'rgba(20,14,12,.55)'); g.filter = 'none';
  });
  inside(g, P, () => [[526, 584, 236, 512, 580], [752, 798, 184, 742, 806]].forEach(([a, b, y, c, d]) => { poly(g, [[a, -200], [b, -200], [b, y - 50], [a, y - 38]], lin(g, a, 0, b, 0, [[0, '#a9b6be'], [.3, '#e0eaee'], [1, '#b9c4ca']])); poly(g, [[a - 4, y - 46], [b + 4, y - 58], [d, y - 12], [d, y - 4], [c, y + 2], [c, y - 8]], lin(g, c, 0, d, 0, [[0, '#c3ccd0'], [.4, '#e8eef0'], [1, '#aeb6ba']])); line(g, [[c, y - 20], [d, y - 32]], 'rgba(90,86,88,.4)', 2); }));
}
function pilaster(g) {
  poly(g, [[-80, -220], [58, -220], [47, 300], [40, 900], [-80, 900]], lin(g, 0, -100, 0, 600, [[0, '#c6b8b5'], [.6, '#ccc0bd'], [1, '#d3ccca']])); line(g, [[58, -220], [47, 300], [40, 900]], 'rgba(130,112,108,.55)', 4);
  poly(g, [[56, 380], [186, 372], [250, 540], [246, 900], [40, 900]], lin(g, 40, 0, 250, 0, [[0, '#e0ecf8'], [.2, '#e4f1fc'], [.75, '#e3f2f3'], [.88, '#e0ecee'], [1, '#c2cbd0']]));
  for (const [x, u] of [[84, 78], [150, 150]]) line(g, [[x, 384], [u, 900]], 'rgba(120,112,116,.35)', 3);
  poly(g, [[36, 262], [148, 234], [208, 262], [186, 384], [170, 372], [58, 388]], lin(g, 36, 240, 200, 380, [[0, '#d9bfa2'], [.5, '#c39a74'], [1, '#a5805f']])); poly(g, [[36, 262], [148, 234], [208, 262], [206, 272], [146, 246], [38, 276]], '#ead9c5'); poly(g, [[40, 292], [146, 266], [202, 284], [200, 294], [146, 278], [42, 306]], '#eed6b6'); poly(g, [[48, 350], [150, 326], [192, 342], [188, 354], [150, 340], [50, 364]], '#e2c6a6');
  for (let i = 0; i < 17; i++) { const [x, y] = at([48, 312], [146, 288], i / 17); box(g, x, y, 3.4, 13, '#7f5637'); } for (let i = 0; i < 8; i++) { const [x, y] = at([152, 288], [198, 302], i / 8); box(g, x, y, 3.2, 12, '#6b472e'); }
}
function banner(g) {
  poly(g, [[264, 326], [1034, 162], [1042, 388], [254, 528]], '#8d7a6c'); g.filter = 'blur(6px)'; poly(g, [[268, 500], [1030, 366], [1040, 402], [262, 542]], 'rgba(40,26,18,.55)'); g.filter = 'none';
  warp(g, 760, 206, [[275, 325], [1018, 167], [1025, 385], [266, 522]], (q) => {
    box(q, 0, 0, 760, 206, lin(q, 0, 0, 760, 60, [[0, '#f7f8f3'], [.6, '#fbfdf8'], [1, '#eef1ee']])); q.filter = 'blur(12px)'; for (let i = 0; i < 9; i++) box(q, 40 + i * 88, 0, 22, 206, i % 2 ? 'rgba(120,120,130,.07)' : 'rgba(255,255,255,.5)'); q.filter = 'none';
    text(q, BANNER, 18, 68, 49, 300, '#1a1a1c', { ls: -.035, lh: 1.02 }); lockup(q, 578, 84, 28, '#19191b'); });
  for (let i = 0; i <= 12; i++) { const [x, y] = at([275, 325], [1018, 167], i / 12), [u, v] = at([266, 522], [1025, 385], i / 12); box(g, x - 1, y - 6, 2, 7, '#5b4a3e'); box(g, u - 1, v, 2, 7, '#5b4a3e'); }
}
function cornice(g) {
  band(g, [268, 292], [1036, 122], 32, 39, lin(g, 268, 0, 1036, 0, [[0, '#d9d2c9'], [.5, '#eee9e1'], [1, '#d3cdc6']])); line(g, [[268, 304], [1036, 134]], 'rgba(120,86,60,.5)', 3); line(g, [[268, 315], [1036, 149]], 'rgba(120,86,60,.35)', 2); line(g, [[268, 325], [1036, 161.6]], 'rgba(60,40,30,.75)', 3);
  band(g, [250, 540], [1048, 396], 34, 32, lin(g, 250, 0, 1048, 0, [[0, '#dcd7d0'], [.6, '#efece6'], [1, '#cfc8c0']])); line(g, [[250, 556], [1048, 410]], 'rgba(130,96,70,.4)', 2.4);
  band(g, [254, 572], [1048, 428], 44, 40, lin(g, 254, 0, 1048, 0, [[0, '#b98f68'], [.5, '#c9a27b'], [1, '#a98465']])); for (let i = 0; i < 62; i++) { const [x, y] = at([266, 584], [1044, 442], i / 62); box(g, x, y, 5.6, 15, '#e6c9a5'); box(g, x + 5.6, y + 2, 4.4, 15, '#7b5434'); }
  band(g, [256, 612], [1050, 466], 18, 18, '#e2d2bd'); band(g, [260, 630], [1050, 484], 56, 66, lin(g, 260, 0, 1050, 0, [[0, '#d6c4ad'], [.4, '#e6dccd'], [1, '#cfc3b4']])); line(g, [[262, 646], [1050, 500]], 'rgba(120,84,56,.35)', 2); line(g, [[262, 684], [1050, 550]], 'rgba(90,60,38,.6)', 4);
  [[296, 655], [407, 635], [523, 617], [644, 601], [766, 580], [898, 560], [1036, 538]].forEach(([x, y]) => { g.fillStyle = '#b79c80'; g.beginPath(); g.arc(x + 1.5, y + 2, 11, 0, 6.3); g.fill(); g.fillStyle = '#efe6d9'; g.beginPath(); g.arc(x, y, 9.6, 0, 6.3); g.fill(); });
}
// A rolled capital end: one line winding inwards, thinner towards the eye.
function scroll(g, u, v, side) {
  g.fillStyle = '#e9d0b1'; g.beginPath(); g.arc(u, v, 15, 0, 6.3); g.fill(); g.strokeStyle = '#8a6040'; g.lineCap = 'round'; const at = (t) => { const a = -Math.PI / 2 - side * t * Math.PI * 5, r = 14.5 * (1 - t) ** 1.15 + 1.6; return [u + r * Math.cos(a), v + r * Math.sin(a)]; };
  for (let i = 0; i < 70; i++) line(g, [at(i / 70), at((i + 1.2) / 70)], '#8a6040', 2.9 - 1.5 * i / 70); g.fillStyle = '#7a5236'; g.beginPath(); g.arc(u, v, 2.2, 0, 6.3); g.fill(); g.lineCap = 'butt';
}
function portico(g) {
  poly(g, [[256, 690], [1050, 552], [1050, 900], [256, 900]], lin(g, 256, 600, 1050, 800, [[0, '#8f6242'], [.5, '#76503a'], [1, '#5e4331']]));
  // Frieze of small stepped squares.
  [[392, 690, 500, 670], [622, 652, 752, 630], [868, 612, 1000, 590]].forEach(([a, b, c, d]) => { band(g, [a, b], [c, d], 34, 34, '#b08762'); const n = Math.round((c - a) / 21); for (let i = 0; i < n; i++) { const [x, y] = at([a + 3, b + 7], [c, d + 7], i / n); g.strokeStyle = '#5d3c26'; g.lineWidth = 2; g.strokeRect(x, y, 14, 18); g.strokeRect(x + 4.6, y + 5.6, 4.8, 6.6); } });
  poly(g, [[392, 734], [1000, 636], [1000, 652], [392, 750]], '#d2ae88'); poly(g, [[600, 716], [752, 692], [752, 900], [600, 900]], '#1b1513'); poly(g, [[862, 678], [1002, 656], [1002, 900], [862, 900]], '#171212'); poly(g, [[392, 750], [500, 734], [500, 900], [392, 900]], '#33231a');
  [[545, 640, 1], [800, 598, 1.12]].forEach(([x, y, s]) => { // columns with rolled capitals
    g.save(); g.translate(x, y); g.scale(s, s); g.filter = 'blur(6px)'; box(g, 26, 10, 38, 300, 'rgba(40,24,14,.6)'); g.filter = 'none'; box(g, -31, 40, 62, 300, lin(g, -31, 0, 31, 0, [[0, '#a98a70'], [.35, '#efdcc6'], [.7, '#cdb094'], [1, '#77543c']])); for (let i = -4; i <= 4; i++) line(g, [[i * 6.6, 48], [i * 6.6, 340]], 'rgba(110,74,48,.55)', 2);
    poly(g, [[-60, 12], [58, -8], [68, 4], [52, 14], [44, 34], [-40, 44], [-46, 26]], '#d8b996'); poly(g, [[-66, 6], [60, -16], [72, -6], [70, 2], [-62, 20]], '#f0dec8'); [[-42, 26, 1], [44, 14, -1]].forEach(([u, v, side]) => scroll(g, u, v, side)); for (let i = 0; i < 5; i++) { g.fillStyle = '#8a6040'; g.beginPath(); g.ellipse(-20 + i * 11, 28 - i * 2, 3, 6, 0, 0, 6.3); g.fill(); } g.restore(); });
  poly(g, [[256, 690], [330, 676], [388, 690], [372, 900], [256, 900]], lin(g, 256, 0, 388, 0, [[0, '#dccdbb'], [.6, '#c5a88c'], [1, '#9a785c']]));
}
function right(g) {
  poly(g, [[1034, 110], [1046, -260], [1140, -260], [1120, 900], [1050, 900], [1050, 560]], lin(g, 1034, 0, 1140, 0, [[0, '#a3adb2'], [.35, '#d8e2e7'], [1, '#b8c1c7']])); poly(g, [[1060, 14], [1140, -4], [1140, 150], [1120, 150], [1098, 90], [1070, 76]], '#b29a86'); poly(g, [[1060, 14], [1140, -4], [1140, 12], [1062, 32]], '#e4dbd1'); for (let i = 0; i < 6; i++) box(g, 1104 + i * 6, 58 - i, 3, 14, '#6d5442'); poly(g, [[980, 570], [1056, 556], [1056, 590], [1050, 900], [1004, 900], [1004, 610]], '#cfc6bb');
  const C = lin(g, 1132, 0, 1310, 0, [[0, '#b7c2ca'], [.25, '#eaf5f4'], [.6, '#e4eef2'], [1, '#c5cfd8']]); poly(g, [[1138, -260], [1400, -260], [1400, 900], [1122, 900]], C); for (let i = 0; i < 12; i++) { line(g, [[1146 + i * 17, -260], [1132 + i * 17.8, 900]], 'rgba(120,132,146,.42)', 3); line(g, [[1151 + i * 17, -260], [1137 + i * 17.8, 900]], 'rgba(255,255,255,.55)', 3); }
}
export const facade = plate('facade', [-90, -290, 2010, 1290], 1.25, (g) => {
  g.save(); g.scale(1.5, 1.5); box(g, -80, -220, 1500, 1120, lin(g, 0, 0, 1280, 300, [[0, '#d2dce4'], [.4, '#dfe8e9'], [1, '#d3dde3']]));
  for (let y = -200; y < 900; y += 62) line(g, [[-80, y + 60], [360, y - 20]], 'rgba(110,104,112,.17)', 1.6); [18, 40].forEach((x) => line(g, [[x + 26, -220], [x, 900]], 'rgba(130,118,116,.5)', 5));
  [[648, '#cdb9a4', 26], [612, '#dbe0e1', 48], [576, '#cbbcac', 5], [548, '#dfe6e8', 54], [518, '#b79a80', 4], [490, '#d9cfc4', 52], [462, '#a98a70', 5], [440, '#e4e2dd', 40], [417, '#b9957a', 4], [396, '#dcd6ce', 38], [374, '#a5866c', 5], [361, '#e6e2dc', 22]].forEach(([r, c, w]) => arch(g, r, c, w));
  windows(g);
  for (let i = 0; i < 130; i++) { const a = Math.PI * (1 + i / 130 * .93), r = 648; g.save(); g.translate(716 + Math.cos(a) * r, 250 + Math.sin(a) * r); g.rotate(a); box(g, -6, -4, 12, 8, i % 2 ? '#b89a80' : '#efe4d6'); g.restore(); }
  poly(g, [[196, 300], [272, 292], [252, 900], [240, 900], [236, 540], [186, 400]], lin(g, 190, 0, 270, 0, [[0, '#dbe3e8'], [.7, '#d3dade'], [1, '#a9adb0']])); pilaster(g); portico(g); cornice(g); right(g);
  // Weather streaks and grain.
  const r = rng(12); for (let i = 0; i < 260; i++) { const x = 262 + r() * 780, y = 300 - (x - 260) * .21 + (r() > .5 ? 250 : 2) + r() * 24, w = 2 + r() * 7, h = 10 + r() * 34, a = .03 + r() * .1; box(g, x, y, w, h, lin(g, 0, y, 0, y + h, [[0, 'rgba(134,88,52,0)'], [.3, `rgba(134,88,52,${a})`], [1, 'rgba(134,88,52,0)']])); } banner(g);
  lay(g, 'concrete', .3, 'overlay', .9); lay(g, 'cloud', .3, 'overlay', .7); g.fillStyle = rad(g, 640, 330, 900, [[0, 'rgba(255,240,215,.08)'], [1, 'rgba(60,50,70,.12)']]); g.fillRect(-80, -220, 1500, 1120); g.restore();
});
