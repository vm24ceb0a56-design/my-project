// A dark canvas bag on brown and yellow paving. 1280 px coordinates of reference frame 1045.
import { poly, box, line, lin, rad, rng, text, lerp } from '../kit.js';
import { plate, lay, inside } from '../tex.js';
import { lockup } from '../brand.js';

// Herringbone paving seen at a slant: a = along a brick, b = across it.
const A = [.883, -.47], B = [.62, .785], L = 298, S = 149;
function paving(g) {
  box(g, -300, -420, 1900, 1500, '#1a100b'); const r = rng(61), brown = ['#ab8867', '#b99269', '#a27b59', '#ba966e', '#9a7655', '#a88560'], yel = ['#cf7e00', '#dc8b02', '#c97a00', '#d48502'];
  const quad = (u, v, w, h) => { const e = 6.4, P = (a, b) => [640 + A[0] * a + B[0] * b, 300 + A[1] * a + B[1] * b], j = () => (r() - .5) * 3; return [P(u + e + j(), v + e + j()), P(u + w - e + j(), v + e + j()), P(u + w - e + j(), v + h - e + j()), P(u + e + j(), v + h - e + j())]; };
  const bricks = []; for (let i = -9; i < 10; i++) for (let j = -9; j < 10; j++) { const u = (i + 2 * j) * S + 52, v = (2 * j - i) * S + 30; bricks.push(quad(u, v, L, S), quad(u + L, v, S, L)); } // a two by one herringbone
  const paint = (q, c, dark) => { g.save(); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = c; g.lineWidth = 6; g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill(); g.stroke(); g.clip(); line(g, [q[0], q[1]], 'rgba(255,240,205,.32)', 7); line(g, [q[1], q[2]], dark, 9); line(g, [q[2], q[3]], dark, 9); g.restore(); };
  bricks.forEach((q) => paint(q, brown[Math.floor(r() * brown.length)], 'rgba(60,34,18,.3)'));
  // The painted yellow field.
  inside(g, [[980, 190], [1120, 214], [1130, 226], [1500, 268], [1500, 1100], [250, 1100], [338, 708], [372, 600], [560, 640]], () => { bricks.forEach((q) => paint(q, yel[Math.floor(r() * yel.length)], 'rgba(120,64,0,.32)')); });
  inside(g, [[-300, -420], [1600, -420], [1600, 1080], [-300, 1080]], () => { lay(g, 'rough', .34, 'overlay', .5); lay(g, 'fine', .55, 'overlay', 1.5); lay(g, 'cloud', .32, 'overlay', .6); });
  for (let i = 0; i < 700; i++) { g.fillStyle = r() > .5 ? 'rgba(40,24,14,.5)' : 'rgba(255,238,210,.3)'; g.beginPath(); g.arc(-200 + r() * 1600, -400 + r() * 1400, .6 + r() * 1.5, 0, 6.3); g.fill(); }
  [[128, 74, '#d2721a'], [196, 690, '#b4561a'], [212, 706, '#8f4216']].forEach(([x, y, c]) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - 14, y + 4); g.bezierCurveTo(x - 6, y - 12, x + 8, y - 6, x + 16, y - 5); g.bezierCurveTo(x + 8, y + 4, x - 2, y + 8, x - 14, y + 4); g.fill(); });
}
function strap(g, P, w) { const draw = (c, l) => { g.strokeStyle = c; g.lineWidth = l; g.lineJoin = 'round'; g.beginPath(); g.moveTo(...P[0]); g.bezierCurveTo(...P[1], ...P[2], ...P[3]); if (P[4]) g.bezierCurveTo(...P[4], ...P[5], ...P[6]); g.stroke(); }; g.save(); g.shadowColor = 'rgba(20,10,4,.75)'; g.shadowBlur = 8; g.shadowOffsetX = -8; g.shadowOffsetY = 6; draw('#d6dbda', w); g.restore(); draw('#f0f5f3', w - 4); draw('rgba(150,154,156,.16)', w - 14); }
function bag(g) {
  g.filter = 'blur(7px)'; poly(g, [[190, 474], [558, 34], [600, 60], [735, 720], [702, 772], [196, 502]], 'rgba(14,8,4,.75)'); poly(g, [[712, 756], [992, 318], [1006, 326], [730, 752]], 'rgba(14,8,4,.45)'); g.filter = 'none';
  strap(g, [[712, 78], [762, -52], [806, -152], [896, -152], [1034, -152], [1046, -20], [912, 156]], 38);
  const P = 'M556 40C566 20 588 18 604 24C740 78 900 150 1004 198C1014 204 1012 214 1010 226C1008 262 1002 296 988 312C904 436 806 590 741 712L717 754C712 764 704 767 693 761C530 672 370 584 206 495C190 486 184 470 194 456C320 318 440 180 556 40Z', p = new Path2D(P);
  g.fillStyle = lin(g, 420, 160, 760, 700, [[0, '#454547'], [.35, '#3c3c3f'], [.7, '#36363a'], [1, '#28282b']]); g.fill(p); g.save(); g.clip(p); lay(g, 'cloth', .3, 'overlay', .55); lay(g, 'cloud', .16, 'overlay', .9);
  g.filter = 'blur(20px)'; poly(g, [[720, 120], [780, 140], [560, 620], [500, 590]], 'rgba(255,255,255,.055)'); poly(g, [[830, 200], [1010, 260], [860, 520], [740, 440]], 'rgba(8,8,12,.32)'); poly(g, [[560, 60], [640, 90], [420, 400], [340, 330]], 'rgba(255,255,255,.04)'); g.filter = 'none';
  // Hem and seams.
  g.strokeStyle = 'rgba(12,12,14,.7)'; g.lineWidth = 3; g.beginPath(); g.moveTo(548, 66); g.bezierCurveTo(700, 122, 860, 190, 1002, 254); g.stroke(); g.strokeStyle = 'rgba(160,160,168,.22)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(546, 70); g.bezierCurveTo(698, 126, 858, 194, 1000, 258); g.stroke(); line(g, [[214, 482], [699, 745]], 'rgba(12,12,14,.6)', 2.6); line(g, [[699, 745], [728, 704], [862, 474], [976, 304]], 'rgba(12,12,14,.5)', 2.4); g.strokeStyle = 'rgba(190,190,198,.28)'; g.lineWidth = 2; g.stroke(p); g.restore();
  g.save(); g.transform(.875, .484, -.46, .85, 362, 417); lockup(g, 0, 0, 66, '#f4f7f3'); g.restore();
  const note = (s, x, y, w = 640) => { g.save(); g.transform(.89, .455, -.45, .89, x, y); text(g, s, 0, 0, 10.4, w, '#e4e6e2', { ls: 0 }); g.restore(); }; note('CARRY SOMETHING', 539, 104); note('HOME TODAY', 596, 146); note('ONE DOOR', 588, 158, 760); note('AT A TIME', 550, 208, 760);
}
export const tote = plate('tote', [-120, -500, 2040, 1400], 1.25, (g) => { g.save(); g.scale(1.5, 1.5); paving(g); bag(g); g.restore(); });
