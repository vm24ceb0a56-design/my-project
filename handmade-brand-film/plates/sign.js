// A light box on a stone wall, and a felt slab with a peeling strip. Both in 1280 px coordinates of reference frame 880.
import { poly, box, line, lin, rad, rng, text, lerp } from '../kit.js';
import { plate, lay, inside, warp } from '../tex.js';
import { lockup, mark, NAME, SITE } from '../brand.js';

export const sign = plate('sign', [-200, -180, 1240, 1300], 1.3, (g) => {
  g.save(); g.scale(1.5, 1.5); const X0 = -134, X1 = 828, Y0 = -120, Y1 = 868;
  box(g, X0, Y0, 320, 990, lin(g, X0, 0, 172, 0, [[0, '#3d3434'], [.6, '#4b4140'], [1, '#6b5c57']]));
  const W = [[182, Y0], [X1, Y0], [X1, Y1], [98, Y1], [110, 720], [168, 440]]; poly(g, W, lin(g, 150, 0, 700, 720, [[0, '#e9e0d0'], [.5, '#ecdfcd'], [1, '#e3d6c8']]));
  inside(g, [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], () => { lay(g, 'rough', .34, 'overlay', .5); lay(g, 'fine', .5, 'overlay', 1.4); lay(g, 'concrete', .45); });
  box(g, X0, 364, 290, 22, '#161516'); box(g, X0, 360, 290, 5, 'rgba(120,100,92,.6)');
  const J = 'rgba(60,46,40,.55)'; [[306, -120, 304, 74], [455, -120, 455, 108], [388, 160, 386, 236], [536, 120, 534, 320], [231, 460, 230, 640], [378, 460, 376, 640], [536, 420, 534, 700]].forEach(([a, b, c, d]) => line(g, [[a, b], [c, d]], J, 2)); line(g, [[536, 220], [535, 300]], '#2d2422', 3); line(g, [[232, 460], [231, 580]], '#2d2422', 3);
  g.filter = 'blur(5px)'; poly(g, [[208, Y0], [330, Y0], [322, 20], [214, 74]], 'rgba(100,104,120,.6)'); poly(g, [[540, 390], [574, 440], [620, 560], [636, 740], [560, 740]], 'rgba(62,58,66,.74)'); g.filter = 'none';
  // Two dark bands that climb to the right, the upper one with a blue reflection.
  poly(g, [[188, 230], [X1, -92], [X1, -60], [250, 232]], '#1a1514'); poly(g, [[250, 232], [X1, -60], [X1, -12], [330, 240]], lin(g, 250, 0, 700, 0, [[0, '#7f94a6'], [.5, '#a9c0d4'], [1, '#c4daec']])); [330, 480].forEach((x) => line(g, [[x, 190 - (x - 330) * .5], [x + 2, 226 - (x - 330) * .5]], 'rgba(40,40,50,.6)', 2)); poly(g, [[110, 712], [X1, 484], [X1, 540], [120, 772]], '#1c1614'); poly(g, [[110, 712], [X1, 484], [X1, 492], [110, 720]], '#3b302b'); poly(g, [[X0, 720], [112, 712], [112, 772], [X0, 800]], '#110f10');
  // Bracket and light box.
  poly(g, [[486, 306], [553, 312], [551, 416], [486, 420]], lin(g, 486, 0, 553, 0, [[0, '#33363a'], [.4, '#4d5054'], [1, '#5a5d61']])); poly(g, [[123, 246], [170, 230], [166, 446], [122, 454]], lin(g, 122, 0, 170, 0, [[0, '#eef2ee'], [.6, '#ffffff'], [1, '#e8ece9']])); poly(g, [[122, 454], [166, 444], [486, 456], [474, 468]], '#d9cbb0');
  poly(g, [[170, 230], [488, 254], [486, 458], [166, 444]], '#dfe5e6'); poly(g, [[170, 230], [488, 254], [488, 258], [170, 234]], '#fbfffd'); [[132, 262], [132, 440], [160, 436], [161, 246]].forEach(([x, y]) => { g.fillStyle = '#9aa09c'; g.beginPath(); g.arc(x, y, 1.6, 0, 6.3); g.fill(); });
  warp(g, 316, 206, [[174, 235], [483, 258], [481, 451], [170, 438]], (q) => { box(q, 0, 0, 316, 206, lin(q, 0, 0, 316, 206, [[0, '#25242b'], [1, '#1d1c22']])); lockup(q, 52, 78, 37, '#edf0ec'); }); g.restore();
});

// Slab plane: x along the long edge (up to the right), y towards the viewer.
const SLAB = [[600, 312], [980, 128], [1236, 350], [560, 700]];
function peel(g) {
  const teeth = 9; g.fillStyle = '#dfe8f4'; for (let i = -3; i < teeth; i++) { const k = i / teeth, x = lerp(642, 900, k), y = lerp(478, 340, k), w = 30, h = 15; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y - 13); g.lineTo(x + w, y - 24); g.lineTo(x + w + 1, y - 8); g.lineTo(x + w - 9, y - 2); g.lineTo(x + 7, y + h - 5); g.closePath(); g.fill(); }
  // The strip curls up and over: flat links along a smooth curve.
  const C = [[892, 342], [866, 306], [838, 250], [850, 180], [900, 118], [970, 86], [1036, 98], [1066, 148]], pt = (t) => { const n = C.length - 1, u = Math.min(n - 1e-6, t * n), i = Math.floor(u), f = u - i, p = (j) => C[Math.max(0, Math.min(n, j))], c = (a) => .5 * (2 * p(i)[a] + (p(i + 1)[a] - p(i - 1)[a]) * f + (2 * p(i - 1)[a] - 5 * p(i)[a] + 4 * p(i + 1)[a] - p(i + 2)[a]) * f * f + (3 * p(i)[a] - p(i - 1)[a] - 3 * p(i + 1)[a] + p(i + 2)[a]) * f ** 3); return [c(0), c(1)]; };
  g.save(); g.shadowColor = 'rgba(20,20,30,.4)'; g.shadowBlur = 10; for (let i = 0; i < 15; i++) { const a = pt(i / 15), b = pt((i + 1.06) / 15), an = Math.atan2(b[1] - a[1], b[0] - a[0]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = lerp(20, 30, Math.sin(i / 15 * Math.PI)) * (i > 12 ? .72 : 1); g.save(); g.translate(...a); g.rotate(an); const s = 218 + 30 * Math.sin(i * .5 + .6); poly(g, [[0, -w / 2], [l * .8, -w / 2 - 2], [l + 2, -w / 2 + 5], [l + 1, w / 2 + 2], [l * .3, w / 2 + 2], [0, w / 2 - 4]], `rgb(${s - 6},${s},${Math.min(255, s + 10)})`); g.restore(); } g.restore();
}
export const felt = plate('felt', [800, -340, 2140, 1420], 1.3, (g) => {
  g.save(); g.scale(1.5, 1.5); box(g, 533, -227, 900, 1180, lin(g, 640, 0, 1280, 720, [[0, '#f3f8f8'], [.5, '#eef5fd'], [1, '#e4ebf8']]));
  g.filter = 'blur(12px)'; poly(g, [[560, 770], [1262, 392], [1240, 352], [560, 640]], 'rgba(36,36,44,.92)'); g.filter = 'none'; poly(g, [[533, 760], [1236, 384], [1236, 348], [533, 640]], lin(g, 640, 0, 1236, 0, [[0, '#101011'], [1, '#1c1b1d']]));
  poly(g, SLAB, lin(g, 980, 128, 800, 620, [[0, '#33343b'], [.4, '#25262b'], [1, '#17171a']])); poly(g, [[533, 344], [600, 312], [560, 700], [533, 714]], '#1d1e22');
  inside(g, [[533, 344], [980, 128], [1236, 350], [533, 714]], () => { lay(g, 'felt', .5, 'overlay', .75); g.filter = 'blur(12px)'; poly(g, [[880, 330], [1000, 300], [1240, 240], [1240, 270], [1010, 350], [900, 366]], 'rgba(8,8,10,.7)'); poly(g, [[900, 170], [1000, 140], [1060, 200], [960, 230]], 'rgba(120,124,138,.13)'); g.filter = 'none'; }); line(g, [[533, 344], [980, 128], [1236, 350]], 'rgba(120,122,134,.45)', 1.6);
  const on = (x, y, fn) => { g.save(); g.transform(.893, -.46, .3, .78, x, y); fn(); g.restore(); }; g.save(); g.shadowColor = 'rgba(0,0,0,.65)'; g.shadowBlur = 3; g.shadowOffsetY = 2;
  on(656, 588, () => text(g, NAME + '.', 0, 0, 131, 420, '#f2f7f5', { ls: -.012 })); g.save(); g.transform(.88, -.475, .49, .72, 908, 186); mark(g, 0, 0, 86, '#f1f6f5'); g.restore(); on(1046, 414, () => text(g, SITE, 0, 0, 22, 460, '#c9ced3', { ls: -.02 })); g.restore(); peel(g); g.restore();
});
