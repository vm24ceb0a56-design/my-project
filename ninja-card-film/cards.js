// Scene 8 (322-371): four tall cards rise one after another on cyan, then drift slowly closer.
import { g, W, H, key, at, rect, img, mesh, sprite, blur, box, rr, clip, lin, rad, poly, disc, txt, F, hash, line, glow, canvas, S } from './kit.js';
import { mark, lockup, pattern, PAL } from './brand.js';
import { lockL } from './mock.js';
import { T } from './timing.js';
const CW = 236, CH = 412, R = 2.2; let bg, art = [], sh;
const foot = (c) => { lockL(18, 387, 6.6, c); [0, 1].forEach((i) => rect(132 + i * 4, 380 + i * 5, 92 - i * 8, 1.1, 'rgba(255,255,255,.28)')); };
const one = () => { rect(0, 0, CW, CH, '#000de3'); const r = (x, y, q, ...s) => { g.fillStyle = rad(x, y, q, ...s); g.fillRect(0, 0, CW, CH); };
  r(-8, -6, 244, [0, 'rgb(190,253,252)'], [.13, 'rgb(128,250,249)'], [.2, 'rgb(62,249,248)'], [.27, 'rgb(6,248,246)'], [.36, 'rgb(0,241,244)'], [.43, 'rgb(0,216,240)'], [.5, 'rgb(0,185,235)'], [.57, 'rgb(0,154,230)'], [.645, 'rgb(0,122,227)'], [.72, 'rgb(0,95,226)'], [.79, 'rgb(0,69,226)'], [.87, 'rgb(0,42,227)'], [.94, 'rgb(0,22,227)'], [1, 'rgb(0,13,227)']); r(276, 318, 150, [0, 'rgba(6,114,228,.95)'], [.5, 'rgba(2,83,227,.55)'], [1, 'rgba(0,13,227,0)']);
  lockup(118, 208, 23.5, '#f7faff'); foot('#f2f6ff'); };
const two = () => { rect(0, 0, CW, CH, '#010fe5'); // a brochure lying on its box, seen from a corner
  poly([[0, 14], [70, -4], [96, 44], [0, 118]], '#05183e'); poly([[0, 0], [76, 0], [84, 30], [0, 78]], '#043e90'); [0, 1, 2].forEach((i) => line(0, 86 + i * 9, 90, 36 + i * 6, 'rgba(33,108,194,.5)', .8));
  poly([[176, 0], [236, 0], [236, 86]], '#02123c'); poly([[-10, 262], [124, 356], [250, 246], [250, 330], [128, 420], [-10, 330]], '#010515'); poly([[-10, 238], [124, 334], [250, 222], [250, 250], [126, 362], [-10, 264]], '#06397b');
  [0, 1, 2, 3].forEach((i) => { line(-10, 243 + i * 6, 125, 339 + i * 6, 'rgba(83,157,223,.4)', .7); line(125, 339 + i * 6, 250, 227 + i * 6, 'rgba(54,119,204,.4)', .7); });
  const top = () => { g.beginPath(); g.moveTo(154, 40); g.lineTo(262, 116); g.lineTo(262, 212); g.lineTo(124, 330); g.lineTo(-12, 236); g.lineTo(-12, 158); g.closePath(); };
  clip(top, () => { rect(-12, 30, 280, 310, lin(20, 60, 220, 320, [0, '#03a7e6'], [.42, '#0173e0'], [1, '#0255da'])); g.fillStyle = lin(0, 190, 200, 330, [0, '#0012e5'], [1, '#0161e0']); g.beginPath(); g.arc(18, 330, 150, 0, 7); g.fill(); g.fillStyle = lin(180, 60, 240, 260, [0, '#024edf'], [1, '#0279e2']); g.beginPath(); g.arc(300, 150, 118, 0, 7); g.fill(); });
  g.save(); g.translate(62, 262); g.transform(.83, .56, -.32, .95, 0, 0); lockL(0, 0, 12, '#f3f9ff'); g.restore(); poly([[190, 360], [236, 352], [236, 412], [204, 412]], '#081b4a'); foot('#f2f6ff'); };
// tree canopy against the sky: fine leaves, with bright sky dapples gathered where a slow noise field is high
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, s = (k) => k * k * (3 - 2 * k), h = (a, b) => hash(a * 13.7 + b * 57.3); return (h(i, j) * (1 - s(u)) + h(i + 1, j) * s(u)) * (1 - s(v)) + (h(i, j + 1) * (1 - s(u)) + h(i + 1, j + 1) * s(u)) * s(v); };
const LEAF = ['#1a2c27', '#2b4238', '#42583f', '#647748', '#8c9a5f', '#b3bd86', '#d6dcb6'], SKY = ['#a9d3e4', '#d3edf6', '#f8fdff'];
const leaves = (h) => { rect(0, 0, CW, h, '#30473c');
  const layer = (n, seed, size, a) => { for (let i = 0; i < n; i++) { const x = hash(i + seed + .3) * CW, y = hash(i + seed + .6) * h, slow = vn(x / 34 + 3, y / 24 + 7), fine = vn(x / 8 + 40, y / 6.5 + 11), q = hash(i + seed + .9), sun = vn(x / 40 + 21, y / 30 + 2);
    const sky = fine > .98 - .60 * slow, k = .5 * fine + .4 * q + .45 * sun * sun; g.globalAlpha = a; g.fillStyle = sky ? SKY[Math.floor(q * 3)] : LEAF[Math.min(6, Math.floor(k * k * 9))];
    g.beginPath(); g.ellipse(x, y, size * (.7 + hash(i + .11)), size * (.5 + hash(i + .53) * .6), hash(i + .77) * 3.1, 0, 7); g.fill(); } g.globalAlpha = 1; };
  blur(1.6, () => layer(1500, 0, 5, .8)); blur(.5, () => layer(4200, 9000, 2, .85));
  [[[92, h], [74, 70], [60, 50], [78, 26], [112, 8]], [[60, 50], [30, 38], [0, 34]], [[176, h], [184, 62], [206, 30]]].forEach((b) => b.slice(1).forEach((p, i) => line(b[i][0], b[i][1], p[0], p[1], '#1a2a27', 2 - i * .4)));
  g.save(); g.globalCompositeOperation = 'multiply'; rect(0, 0, CW, h, '#c3dcf4'); g.restore(); };
const three = () => { rect(0, 0, CW, CH, '#035a9c'); leaves(106); g.save(); g.translate(0, 104); pattern(0, 0, CW, 202, PAL.deep, 1); g.restore();
  txt('Earn, Store, Share.', 22, 218, F(600, 19.4), '#f2f8ff', -.35); lockL(30, 279, 9.6, '#f2f8ff');
  rect(0, 306, CW, 5, '#7ab2d6'); rect(0, 311, CW, 40, lin(0, 311, CW, 351, [0, '#f5f8fa'], [.7, '#fbfcfa'], [1, '#c6edee'])); rect(0, 351, CW, 6, '#98c3d7'); rect(0, 357, CW, 8, '#022a4c'); rect(0, 365, CW, 50, lin(0, 365, 0, 412, [0, '#0464a1'], [1, '#034b83'])); foot('#e9f3fb'); };
const four = () => { rect(0, 0, CW, CH, '#f5f5f3'); box(35, 104, 158, 90, 8, '#0531e0'); clip(() => rr(35, 104, 158, 90, 8), () => { pattern(35, 104, 158, 90, PAL.deep, 1); }); txt('Earn, Store, Share.', 62, 152, F(600, 11), '#f2f8ff', -.2);
  disc(66, 187, 23, '#f5f5f3'); disc(66, 187, 20.5, lin(50, 170, 82, 206, [0, '#007fdb'], [1, '#00a8da'])); mark(66, 187, 13, '#fff'); txt('Ferrowick', 44, 233, F(600, 12.6), '#283a4d'); box(124, 222, 56, 19, 9.5, lin(124, 0, 180, 0, [0, '#078eca'], [1, '#03b0d5'])); txt('Follow', 152, 234.6, F(700, 7), '#e8faff', 0, 'center'); };
export function buildCards() {
  bg = mesh(['03a0ea 00a8e8 02b1ed 00bced 00c3eb 01cbeb 00d3eb 00d1e9 00cce7 00c2e4 02b8e4 00ace2', '00a4eb 00aae8 00b5ec 00bdea 01c7e9 01d2ea 00ddeb 01deeb 01dbea 02d2e7 00c3e2 00b3e0', '00a9e9 00b1ea 00bbec 00c6eb 00ceeb 00d8eb 01e0ec 01e2eb 01dce9 01d3e5 00c5df 02bae2', '01adec 00b6ec 00c1ec 00cbec 01d4ec 01dced 00e9ed 00ebeb 01dfe9 00d6e5 00c8df 00c3e1', '02b6ed 00beed 00c8ed 01d2ee 01dbef 00e2ef 01f0ef 01f0ec 00e4e8 01d9e6 00cee1 00cfe4', '00bbee 00c4ee 01cfef 01d9f1 01e2f1 01eef1 01f0ef 01f0ec 01e9e9 01dde7 01d3e4 00d6e5', '00c2ee 00cdef 00d6f1 01e0f3 01eef3 01f2f3 01f0f0 01f0ec 01f0ea 01e2e8 00d9e5 00d9e6', '02c8f1 01d4f1 00e7f1 01f2f5 01f2f4 00f0f0 00f0ef 01f0eb 00f0e9 01f0ea 00f0ea 02dde9']);
  art = [one, two, three, four].map((fn) => sprite(CW, CH, R, () => clip(() => rr(0, 0, CW, CH, 13), fn)));
  sh = sprite(CW + 160, CH + 160, 1, () => { g.globalAlpha = .72; blur(24, () => box(66, 84, CW + 28, CH + 26, 26, '#016dc9')); g.globalAlpha = .6; blur(8, () => box(80, 87, CW, CH + 2, 14, '#025ac5')); });
}
const Q = [[[127, 153], [371, 145], [143, 577], [388, 557]], [[399, 154], [627, 153], [402, 568], [634, 558]], [[655, 155], [874, 163], [646, 557], [870, 560]], [[899, 156], [1114, 172], [882, 549], [1102, 565]]];
const place = (i, f, fn) => { const [a, b, c, d] = Q[i], ux = (b[0] - a[0] + d[0] - c[0]) / 2 / CW, uy = (b[1] - a[1] + d[1] - c[1]) / 2 / CW, vx = (c[0] - a[0] + d[0] - b[0]) / 2 / CH, vy = (c[1] - a[1] + d[1] - b[1]) / 2 / CH, dy = key(f, T.cardY[i]), s = key(f, T.cardS) * (i === 3 ? 1 + Math.min(.10, dy * .0007) : 1);
  const cx = (a[0] + b[0] + c[0] + d[0]) / 4 + key(f, T.cardX[i]), cy = (a[1] + b[1] + c[1] + d[1]) / 4 + dy + (1 - s) * -60 * (dy > 400 ? 0 : 1); const n = key(f, T.cardW[i]); g.save(); g.transform(ux * s * n, uy * s * n, vx * s, vy * s, cx, cy); if (i === 3) g.rotate(-Math.min(.09, dy * .0006)); fn(); g.restore(); };
export function touch(f, top = 0) {
  img(bg, 0, top, W, H); const sg = key(f, T.sheetGlow); if (sg > 0) { g.globalAlpha = sg; glow(640, top + 170, 760, '#00ebe7', 1); g.globalAlpha = 1; } const on = (i) => key(f, T.cardY[i]) < 690;
  for (let i = 0; i < 4; i++) if (on(i)) place(i, f, () => img(sh, -CW / 2 - 80, -CH / 2 - 80, CW + 160, CH + 160));
  for (let i = 0; i < 4; i++) if (on(i)) place(i, f, () => img(art[i], -CW / 2, -CH / 2, CW, CH));
}
