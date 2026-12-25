// Frames 256-307: the icon turns out to sit on a phone lying on lime; the picture then drops out of frame.
import { g, W, H, WARM, key, keys, seg, cl, smooth, full, box, plate, group, clip, rr, poly, fillPoly, line, lin, rad, txt, font, alpha, rgba } from './kit.js';
import { icon as brandIcon, NAME } from './brand.js';
import * as T from './times.js';
const TOP = 215; // the picture reaches this far above the frame
const OUT = () => { g.moveTo(670, -250); g.lineTo(330, -8); g.bezierCurveTo(250, 48, 205, 95, 170, 150); g.bezierCurveTo(120, 215, 108, 280, 132, 340); g.bezierCurveTo(160, 400, 230, 465, 290, 525); g.lineTo(500, 720); g.lineTo(600, 813); };
const INN = (d = 0) => { g.moveTo(712 - d, -250); g.lineTo(357 - d, 0); g.bezierCurveTo(290 - d, 48, 255 - d, 82, 232 - d, 118); g.bezierCurveTo(196 - d, 176, 196 - d, 238, 238 - d, 312); g.bezierCurveTo(262 - d, 348, 330 - d, 410, 390 - d, 464); g.lineTo(676 - d, 722); g.lineTo(780 - d, 815); };
const closed = (p, ...a) => { g.beginPath(); p(...a); g.lineTo(1500, 815); g.lineTo(1500, -250); g.closePath(); };

// the phone's own flat grid: the brand icon is 424 x 382 around 0,0
const face = (fn) => group(() => { g.translate(612.2, 376); g.transform(.334, -.273, .437, .384, 0, 0); fn(); });
const tile = (cx, cy, bg, fn) => group(() => { g.translate(cx, cy); rr(-212, -191, 424, 382, 100); g.fillStyle = bg; g.fill(); g.clip(); fn(); });
const label = (s, cx, cy) => txt(s, cx, cy + 306, font(520, 82), '#f3e4da', 'center', -.5);

function apps() {
  const U = 650, V = 684, P = '#fdf9f6';
  brandIcon(0, 0, 424, 382, WARM, '#030000', .236, .626); label('Voldra', 6, 0);
  tile(U, 0, P, () => { txt('BPM', -8, -72, font(560, 78), '#f0686c', 'center', 4); txt('84', -4, 128, font(250, 218), '#1c2630', 'center', -8); }); label('Tempo', U, 0);
  tile(2 * U, 6, P, () => ['#f2b13c', '#f06a4e', '#e2609a', '#8f6cc8', '#4f86d6', '#3fb6a4', '#8ecb4e'].forEach((c, i) => { rr(-168 + i * 48, -120 + Math.abs(i - 3) * 22, 44, 250 - Math.abs(i - 3) * 44, 22); g.globalAlpha = .88; g.fillStyle = c; g.fill(); })); label('Hues', 2 * U, 6);
  tile(3 * U + 10, -10, '#c9c3c4', () => { g.beginPath(); g.arc(0, 0, 130, 0, 7); g.fillStyle = '#4a4448'; g.fill(); box('#e9e3e2', -14, -128, 28, 120); });
  tile(0, V, lin(-120, -190, 190, 190, [0, '#0a7bff'], [1, '#12c8ff']), () => { rr(-132, -88, 264, 176, 22); g.fillStyle = '#fbfbff'; g.fill(); g.fillStyle = '#1192ff'; for (const x of [-132, 132]) { g.beginPath(); g.arc(x, 0, 30, 0, 7); g.fill(); } for (let i = 0; i < 6; i++) box('#1192ff', 44, -76 + i * 27, 9, 15); rr(-84, -40, 92, 22, 11); g.fill(); rr(-84, 14, 60, 22, 11); g.fill(); }); label('Pass', 0, V);
  tile(U, V, '#efe4e2', () => { box('#f8d63a', -212, -191, 424, 104); g.fillStyle = '#c9a72c'; for (const x of [-110, 0, 110]) { g.beginPath(); g.arc(x, -138, 15, 0, 7); g.fill(); } for (const [x, y, w, c] of [[-150, -44, 190, '#b9bfca'], [-150, 28, 290, '#c9ccd4'], [-150, 100, 130, '#b9bfca']]) { rr(x, y, w, 34, 17); g.fillStyle = c; g.fill(); } }); label('Rota', U, V);
  tile(2 * U, V + 4, '#eef0f4', () => { for (const [r, c] of [[118, '#c4d8ee'], [78, '#eef0f4'], [50, '#2f7fd6']]) { g.beginPath(); g.arc(-70, 0, r, 0, 7); g.fillStyle = c; g.fill(); } });
  txt('8:24', 93, -482, font(640, 122), '#fdf8f4', 'center', -2);
}
function picture() { // drawn once, shifted down by TOP
  g.translate(40, TOP); box(WARM, -40, -TOP, 1400, 1000);
  closed(OUT); g.fillStyle = lin(150, 120, 520, 720, [0, '#ffffff'], [.28, '#fff3e4'], [.6, '#fff2dc'], [1, '#ffefd8']); g.fill();
  group(() => {
    closed(OUT); g.clip();
    g.filter = 'blur(12px)'; g.lineWidth = 22; g.beginPath(); INN(20); g.strokeStyle = '#d9b79f'; g.stroke();
    g.beginPath(); INN(34); g.lineWidth = 9; g.strokeStyle = '#fff'; g.stroke(); g.filter = 'none';
    // brushed dark band where the corner turns
    group(() => { g.translate(178, 336); g.rotate(-.62); g.fillStyle = lin(0, -72, 0, 62, [0, 'rgb(150 112 88 / 0)'], [.35, 'rgb(170 128 104 / .55)'], [.5, '#4a2a1a'], [.6, '#8a6048'], [.68, '#51301f'], [.76, '#8f6750'], [.88, 'rgb(196 160 136 / .55)'], [1, 'rgb(230 205 184 / 0)']); g.fillRect(-90, -72, 200, 134); });
    group(() => { g.translate(310, 492); g.rotate(-.75); box('rgb(255 255 255 / .55)', -50, -9, 110, 18); });
  });
  g.beginPath(); INN(9); g.lineWidth = 7; g.strokeStyle = '#6e4a3a'; g.stroke();
  g.beginPath(); INN(5); g.lineWidth = 4; g.strokeStyle = '#fff4ea'; g.stroke();
  group(() => { g.translate(556, 704); g.rotate(.74); rr(-46, -20, 150, 40, 20); g.fillStyle = lin(0, -20, 0, 20, [0, '#3a2016'], [.25, '#a5785c'], [.6, '#e9c9ae'], [1, '#8a5e46']); g.fill(); g.strokeStyle = '#2a140c'; g.lineWidth = 3; g.stroke(); });
  closed(INN); g.fillStyle = '#030002'; g.fill();
  clip(() => closed(INN), () => face(apps));
}
export function phone(f) {
  full('#000');
  const pic = plate('phone', 1400, 1000, 2, picture), [sx, sy, tx, ty] = keys(f, T.CAM_PHONE);
  group(() => { g.translate(tx, ty + key(f, T.PHONE_DROP)); g.scale(sx, sy); g.drawImage(pic, -40, -TOP, 1400, 1000); });
  if (f < 264) { // darkness that opens from the icon outwards; the icon itself is always lit
    const [r, s] = keys(f, T.PHONE_LIGHT), q = g.createRadialGradient(612, 361, Math.max(0, r - s), 612, 361, r + s);
    for (let i = 0; i <= 10; i++) q.addColorStop(i / 10, `rgb(0 0 0 / ${smooth(i / 10)})`);
    full(q);
    group(() => { g.translate(tx, ty); g.scale(sx, sy); face(() => brandIcon(0, 0, 424, 382, WARM, '#030000', .236, .626)); });
  }
}
