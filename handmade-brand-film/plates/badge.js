// Left: a clear badge in a dark two-armed stand. Right: engraved metal cards. 1280 px coordinates of reference frame 970.
import { poly, box, line, lin, rad, text, rr, lerp } from '../kit.js';
import { plate, lay, inside, warp } from '../tex.js';
import { lockup, mark, SITE } from '../brand.js';

export const badge = plate('badge', [-90, -260, 1080, 1340], 1.3, (g) => {
  g.save(); g.scale(1.5, 1.5); box(g, -60, -180, 800, 1100, lin(g, 0, 0, 640, 720, [[0, '#f6fcf8'], [.4, '#fdfffa'], [1, '#e6ebea']]));
  poly(g, [[190, 262], [362, 266], [366, 402], [192, 397]], lin(g, 190, 260, 360, 400, [[0, '#a1a2aa'], [1, '#92949c']]));
  g.save(); g.lineJoin = 'round'; g.beginPath(); g.moveTo(180, 116); g.quadraticCurveTo(180, 90, 208, 90); g.lineTo(336, 95); g.quadraticCurveTo(362, 97, 362, 122); g.lineTo(368, 380); g.lineTo(344, 402); g.lineTo(190, 396); g.closePath(); g.strokeStyle = '#4a4c55'; g.lineWidth = 3; g.stroke(); g.restore();
  line(g, [[183, 118], [190, 392]], '#c9ccd2', 3.4); for (let i = 0; i < 34; i++) line(g, [[357, 118 + i * 7.6], [365, 121 + i * 7.6]], i % 3 ? 'rgba(60,62,70,.5)' : 'rgba(250,252,252,.9)', 2.4);
  poly(g, [[358, 118], [366, 118], [370, 380], [362, 384]], 'rgba(190,194,202,.35)');
  g.save(); g.transform(1, .037, .022, 1, 194, 97); rr(g, 0, 0, 160, 166, 18, '#fdfffc'); g.strokeStyle = '#6d7079'; g.lineWidth = 2.4; g.stroke(); text(g, '©2026', 15, 15, 9, 560, '#3a3a40'); mark(g, 46, 40, 82, '#101013'); text(g, SITE, 82, 151, 13.5, 480, '#141417', { align: 'center', ls: -.03 }); g.restore();
  // Stand: a plain black clamp. Two straight arms with round pads are pinned to a stepped block.
  const K = '#141318', arm = (x0, y0, x1, y1, w) => { g.save(); g.lineCap = 'round'; line(g, [[x0, y0], [x1, y1]], K, w); g.restore(); };
  arm(181, 372, 112, 560, 66); arm(376, 372, 470, 560, 66); poly(g, [[80, 570], [145, 573], [196, 572], [226, 508], [362, 508], [392, 560], [437, 573], [502, 570], [596, 770], [668, 960], [96, 960], [112, 690]], K);
  [[181, 372], [376, 372], [112, 566], [470, 566]].forEach(([x, y], i) => { g.fillStyle = '#25242b'; g.beginPath(); g.arc(x, y, i < 2 ? 21 : 13, 0, 6.3); g.fill(); g.strokeStyle = '#34333c'; g.lineWidth = 1.6; g.stroke(); line(g, [[x - 7, y + 4], [x + 7, y - 4]], '#0c0b0f', 3); });
  line(g, [[196, 584], [392, 584]], '#25242b', 2); line(g, [[150, 690], [560, 690]], '#211f27', 2.4); g.restore();
});

const T = [.848, -.53], P = (x, y, u, v = 0) => [x + T[0] * u + .62 * v, y + T[1] * u + .785 * v]; // directions on the top card
function slab(g, dx, dy, hi, lo, edge) {
  const X = 700 + dx, Y = 318 + dy; const shape = (o) => { g.beginPath(); g.moveTo(1420, -146 + dy + o); g.lineTo(X + 62, Y - 52 + o); g.bezierCurveTo(X + 12, Y - 18 + o, X - 8, Y + 14 + o, X + 10, Y + 62 + o); g.bezierCurveTo(X + 18, Y + 84 + o, X + 30, Y + 98 + o, X + 46, Y + 118 + o); g.lineTo(X + 420, Y + 556 + o); g.lineTo(1420, 900); g.closePath(); };
  shape(26); g.fillStyle = lin(g, X, Y, X + 300, Y + 400, edge); g.fill(); shape(0); g.fillStyle = lin(g, X, Y - 40, X + 420, Y + 420, [[0, hi], [1, lo]]); g.fill(); g.save(); g.clip(); lay(g, 'brushed', .28, 'overlay', .8, -32); g.restore(); shape(0); g.strokeStyle = 'rgba(224,230,246,.6)'; g.lineWidth = 1.6; g.stroke();
}
export const metal = plate('metal', [860, -180, 2110, 1260], 1.3, (g) => {
  g.save(); g.scale(1.5, 1.5); box(g, 560, -140, 900, 1000, '#121216'); const E = [[0, '#a6acbd'], [.3, '#5b5f6d'], [.7, '#3a3c47'], [1, '#2c2d36']];
  slab(g, 40, 328, '#5c6070', '#34353f', E); slab(g, 28, 222, '#747a8c', '#3d3e4b', E); slab(g, 14, 114, '#959db0', '#4b4c5a', E); g.filter = 'blur(12px)'; poly(g, [[740, 440], [1130, 900], [1040, 900], [716, 500]], 'rgba(14,14,20,.75)'); g.filter = 'none'; slab(g, 0, 0, '#bccae0', '#4a4b60', E);
  // Engraving: a dark cut with a bright lower lip.
  const cut = (fn) => { g.save(); g.translate(1.2, 1.8); fn('rgba(222,230,246,.5)'); g.restore(); fn('rgba(74,80,100,.82)'); }, on = (x, y, f) => { g.save(); g.transform(T[0], T[1], .53, .848, x, y); f(); g.restore(); };
  cut((c) => on(838, 378, () => lockup(g, 0, 0, 78, c, { weight: 250 })));
  const dots = (cx, cy, test) => { for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) if (test(i, j)) { const [x, y] = [cx + (T[0] * i + .53 * j) * 7.1, cy + (T[1] * i + .848 * j) * 7.1]; g.fillStyle = '#33353f'; g.beginPath(); g.arc(x, y, 2.3, 0, 6.3); g.fill(); g.fillStyle = 'rgba(210,218,236,.4)'; g.beginPath(); g.arc(x + .8, y + 2.2, 1, 0, 6.3); g.fill(); } };
  dots(1028, 518, (i, j) => i * i + j * j < 18); dots(1123, 453, (i, j) => Math.abs(i) < 5 && Math.abs(j) < 5); dots(1212, 392, (i, j) => Math.abs(i) < 4 && j < 4 && j > -4 + Math.abs(i) * 1.6 - 1); dots(1292, 334, (i, j) => i * i + j * j < 18);
  cut((c) => on(1100, 624, () => text(g, ['Brushed, not polished.', 'Made to be handled,', 'dropped and kept.'], 0, 0, 27, 330, c.replace('.82', '.45'), { ls: -.01, lh: 1.12 }))); g.restore();
});
