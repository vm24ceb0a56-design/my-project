// 72-83: four close-ups, three frames each. In every one a circle sits exactly where the tag was.
// All objects are drawn here; nothing is a photograph or a real product.
import { W, H, key, seg, cl, lerp, oCub, pic, at, alpha, disc, rr, seq, line, lin, rad, txt, tw, sans, grain, curve, hash } from './kit.js';
import { ICON, glassUI } from './icons.js';
let P;
const blurRect = (g, b, fn) => { g.save(); g.filter = `blur(${b}px)`; fn(g); g.restore(); };

function lens(g, x, y, r) {
  blurRect(g, 14, () => disc(g, x + 4, y + 12, r + 10, 'rgba(0,0,8,.85)'));
  disc(g, x, y, r, '#07080c'); g.lineWidth = 9; g.strokeStyle = lin(g, x - r, y - r, x + r, y + r, [0, '#10131f'], [.42, '#1a2036'], [.62, '#0a0b12'], [1, '#05060a']); disc(g, x, y, r - 5); g.stroke();
  g.lineCap = 'round';
  blurRect(g, 1.2, () => { g.lineWidth = 6; g.strokeStyle = 'rgba(196,212,255,.95)'; g.beginPath(); g.arc(x, y, r - 3, -1.75, -.42); g.stroke(); });
  blurRect(g, .8, () => { g.lineWidth = 1.8; g.strokeStyle = 'rgba(236,228,190,.9)'; g.beginPath(); g.arc(x, y, r - 11, 1.15, 2.85); g.stroke(); g.strokeStyle = 'rgba(225,230,240,.7)'; g.beginPath(); g.arc(x, y, r - 9, -1.6, .35); g.stroke(); });
  disc(g, x, y, r * .82, rad(g, x + 8, y + 6, r * .84, [0, '#191b25'], [.35, '#0c0d13'], [1, '#040406']));
  for (const [k, a] of [[.62, .1], [.44, .16], [.28, .2]]) { g.lineWidth = 2; g.strokeStyle = `rgba(150,160,190,${a})`; disc(g, x, y, r * k); g.stroke(); }
  blurRect(g, 5, () => { g.fillStyle = 'rgba(120,140,190,.3)'; g.beginPath(); g.ellipse(x - 8, y + 22, 26, 12, .5, 0, 7); g.fill(); });
  disc(g, x + 3, y - 2, 7, '#2c3a3a'); disc(g, x + 4, y - 3, 2.6, '#cfe8cf'); line(g, [[x - 6, y - 14], [x + 12, y - 9]], 'rgba(230,200,140,.6)', 1.6);
}
function phoneBack(g) {
  g.fillStyle = lin(g, 0, 0, 300, 200, [0, '#8d8f86'], [.5, '#7c7e75'], [1, '#6c6e65']); g.fillRect(0, 0, W, H);
  blurRect(g, 18, () => { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(-20, 260, 40, 480); });
  g.fillStyle = '#272c44'; for (const [x, w] of [[322, 140], [515, 142]]) { rr(g, x, 128, w, 14, 5); g.fill(); g.fillStyle = '#7d87ac'; rr(g, x + 5, 129, w - 10, 4, 2); g.fill(); g.fillStyle = '#272c44'; }
  const body = () => rr(g, 18, 140, 1100, 900, 128); body(); g.fillStyle = lin(g, 0, 140, 0, 720, [0, '#39415f'], [.3, '#1d2238'], [.62, '#343c4e'], [1, '#6f7b8b']); g.fill();
  g.save(); body(); g.clip(); blurRect(g, 16, () => { g.fillStyle = 'rgba(214,222,240,.75)'; seq(g, [[770, 130], [990, 130], [990, 260], [900, 200]], 1); g.fill(); }); g.restore();
  body(); g.lineWidth = 7; g.strokeStyle = lin(g, 0, 140, 960, 140, [0, '#141a30'], [.35, '#7f8dc4'], [.65, '#c3cdea'], [1, '#8a94bb']); g.stroke();
  blurRect(g, 30, () => { rr(g, 40, 218, 880, 350, 170); g.fillStyle = 'rgba(4,6,20,.95)'; g.fill(); });
  rr(g, 62, 200, 832, 322, 160); g.fillStyle = lin(g, 0, 200, 0, 520, [0, '#1d2340'], [.4, '#13172c'], [1, '#0a0c1b']); g.fill();
  blurRect(g, 5, () => { rr(g, 62, 200, 832, 322, 160); g.lineWidth = 9; g.strokeStyle = 'rgba(84,98,150,.4)'; g.stroke(); }); rr(g, 74, 210, 808, 304, 150); g.lineWidth = 1; g.strokeStyle = 'rgba(130,145,200,.18)'; g.stroke();
  lens(g, 222, 353, 108); lens(g, 480, 360, 116);
  rr(g, 700, 286, 47, 22, 10); g.fillStyle = '#6d6f70'; g.fill(); for (let i = 0; i < 40; i++) disc(g, 704 + (i % 10) * 4.4, 290 + (i / 10 | 0) * 5, 1.2, '#2a2b2e');
  blurRect(g, 8, () => disc(g, 724, 424, 34, 'rgba(150,170,255,.55)')); disc(g, 724, 424, 30, '#f7f8fc');
  blurRect(g, 60, () => { g.lineWidth = 120; g.strokeStyle = 'rgba(0,0,0,.42)'; g.strokeRect(-30, -30, W + 60, H + 60); });
  grain(g, W, H, .13, 3, 1);
}
function gloss(g, x, y, r, a, b, c, icon, label) {
  blurRect(g, 5, () => disc(g, x, y + 7, r, 'rgba(20,20,30,.5)'));
  disc(g, x, y, r, lin(g, 0, y - r, 0, y + r, [0, a], [.5, b], [1, c])); g.save(); disc(g, x, y, r); g.clip();
  g.fillStyle = lin(g, 0, y - r, 0, y + r * .2, [0, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,.08)']); g.beginPath(); g.ellipse(x, y - r * .52, r * 1.05, r * .62, 0, 0, 7); g.fill();
  g.restore(); at(g, x, y, r / 112, 0, () => { g.fillStyle = g.strokeStyle = '#f6f8fa'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 5; g.shadowOffsetY = 3; icon(g); });
  g.save(); g.shadowColor = 'rgba(20,22,30,.7)'; g.shadowBlur = 3; g.shadowOffsetY = 2; if (label) txt(g, label, x, y + r + 52, sans(700, 35), '#f0f3f5', { align: 'center' }); g.restore();
}
function iconGrid(g) {
  g.fillStyle = lin(g, 0, 0, W, 0, [0, '#c9cab8'], [.035, '#cfcfc6'], [.036, '#0d0f1c'], [.044, '#b9bcc2'], [.5, '#c3c7ce'], [.672, '#c6cad0'], [.674, '#090a12'], [.686, '#0e0f18'], [.688, '#c0c1b4'], [.726, '#8f8f84'], [.734, '#c23a3c'], [.75, '#7a1a1e'], [.758, '#080808'], [1, '#050505']); g.fillRect(0, 0, W, H);
  const I = {
    note: () => { g.lineWidth = 15; line(g, [[-22, 50], [-22, -52], [44, -66], [44, 34]], g.strokeStyle, 14); g.beginPath(); g.ellipse(-38, 52, 22, 17, -.3, 0, 7); g.ellipse(28, 36, 22, 17, -.3, 0, 7); g.fill(); },
    film: () => { rr(g, -56, -56, 112, 112, 6); g.lineWidth = 10; g.stroke(); line(g, [[-32, -56], [-32, 56]], g.strokeStyle, 6); line(g, [[32, -56], [32, 56]], g.strokeStyle, 6); line(g, [[-32, 0], [32, 0]], g.strokeStyle, 7); for (const x of [-44, 44]) for (let i = -2; i < 3; i++) g.fillRect(x - 5, i * 20 - 4, 10, 8); },
    walk: () => { g.lineCap = 'round'; line(g, [[-70, 34], [-34, -10], [-6, 22], [28, -34], [70, 10]], g.strokeStyle, 15); disc(g, 28, -58, 12, g.fillStyle); },
    wave: () => { g.lineWidth = 13; g.lineCap = 'round'; for (const r of [36, 62]) for (const s of [0, 1]) { g.beginPath(); g.arc(0, -8, r, s ? 2.35 : -.8, s ? 3.95 : .8); g.stroke(); } disc(g, 0, -8, 14, g.fillStyle); rr(g, -11, 14, 22, 50, 11); g.fill(); },
    card: () => { at(g, -8, 0, 1, -.12, () => { g.lineWidth = 8; g.strokeRect(-54, -46, 74, 84); }); at(g, 14, 12, 1, .1, () => { g.fillStyle = '#5aa6d8'; g.fillRect(-34, -44, 84, 94); g.strokeRect(-34, -44, 84, 94); line(g, [[-24, 36], [0, 0], [16, 20], [28, 4], [42, 36]], '#f6f8fa', 8); }); },
    mast: () => { line(g, [[-26, 90], [0, -30], [26, 90]], g.strokeStyle, 9); line(g, [[-14, 34], [18, 62]], g.strokeStyle, 6); line(g, [[14, 34], [-18, 62]], g.strokeStyle, 6); disc(g, 0, -34, 10, g.fillStyle); g.lineWidth = 9; for (const r of [28, 50, 72]) for (const s of [0, 1]) { g.beginPath(); g.arc(0, -34, r, s ? 2.5 : -.65, s ? 3.8 : .65); g.stroke(); } },
  };
  const c = [[197, 26], [483, 26], [195, 354], [480, 357], [193, 684], [479, 687]];
  gloss(g, ...c[0], 113, '#b8691c', '#d08a17', '#f0d93c', I.note, 'Tunes'); gloss(g, ...c[1], 113, '#2c66b8', '#3680cf', '#64b8f0', I.film, 'Films');
  gloss(g, ...c[2], 113, '#a33a2c', '#8e1a14', '#c23a24', I.walk, 'Moves'); gloss(g, ...c[3], 113, '#a192ee', '#5b45cc', '#7a62e8', I.wave, 'Waves');
  gloss(g, ...c[4], 113, '#8fd0f2', '#58a8dc', '#3b86c4', I.card, ''); gloss(g, ...c[5], 113, '#2a3f74', '#121d44', '#284a86', I.mast, '');
  g.fillStyle = 'rgba(50,60,80,.17)'; for (let y = 0; y < H; y += 3) g.fillRect(43, y, 602, 1); for (let x = 43; x < 645; x += 3) g.fillRect(x, 0, 1, H);
  grain(g, W, H, .1, 5, 1);
}
function stickers(g) { // a pile of made-up stickers, slightly out of focus
  g.fillStyle = '#d9d8d2'; g.fillRect(0, 0, W, H); g.save(); g.filter = 'blur(2.4px)';
  const st = (x, y, r, w, h, c, fn, rad0 = 14) => at(g, x, y, 1, r, () => { g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 9; g.fillStyle = '#f1f0ea'; rr(g, -w / 2 - 9, -h / 2 - 9, w + 18, h + 18, rad0 + 8); g.fill(); g.shadowBlur = 0; g.fillStyle = c; rr(g, -w / 2, -h / 2, w, h, rad0); g.fill(); g.fillStyle = g.strokeStyle = '#f1f0ea'; g.lineWidth = 12; fn?.(g); });
  const T = (s, px, c = '#f1f0ea', y = 0) => txt(g, s, 0, y + px * .35, sans(900, px), c, { align: 'center', track: -px * .04 });
  st(60, 60, -.2, 220, 170, '#17171a', () => T('ORBIT', 62)); st(300, 40, .15, 160, 190, '#8c2e1c', () => { disc(g, 0, -10, 56, '#f1f0ea'); disc(g, 0, -10, 28, '#17171a'); });
  st(520, 30, -.06, 250, 220, '#90301e', () => { g.beginPath(); g.ellipse(0, 20, 72, 92, 0, 0, 7); g.fill(); disc(g, -22, 10, 9, '#17171a'); disc(g, 24, 10, 9, '#17171a'); line(g, [[-18, 48], [0, 58], [18, 48]], '#17171a', 8); });
  st(770, 70, .5, 130, 330, '#f1f0ea', () => { line(g, [[-40, -150], [-40, 150]], '#26255c', 26); line(g, [[20, -150], [20, 150]], '#a23a20', 22); }, 6); st(880, 90, .1, 210, 190, '#f1f0ea', () => { g.lineCap = 'round'; for (const x of [-46, 46]) { g.beginPath(); g.arc(x, -6, 24, .2, 2.9); g.strokeStyle = '#17171a'; g.lineWidth = 9; g.stroke(); } disc(g, 0, 40, 8, '#c2452a'); }, 90);
  st(255, 130, .25, 130, 160, '#24245a', () => T('N°7', 58)); st(90, 262, .12, 330, 100, '#f1f0ea', () => { T('KINDLY', 88, '#17171a'); });
  st(60, 440, -.25, 150, 250, '#8c2e1c', () => { for (let i = 0; i < 5; i++) line(g, [[-60, -90 + i * 44], [0, -120 + i * 44], [60, -90 + i * 44]], '#f1f0ea', 13); }); st(185, 460, .06, 120, 210, '#8c2e1c', () => { g.fillStyle = '#f1f0ea'; seq(g, [[0, -90], [46, -20], [30, 80], [-30, 80], [-46, -20]], 1); g.fill(); disc(g, 0, 10, 22, '#17171a'); });
  st(110, 640, .1, 300, 150, '#17171a', () => { for (let i = 0; i < 6; i++) { g.lineWidth = 9; rr(g, -130 + i * 46, -46, 32, 88, 9); g.stroke(); } }); st(360, 660, -.1, 170, 120, '#efeee8', () => { line(g, [[-70, 0], [70, 0]], '#17171a', 14); line(g, [[-70, 34], [40, 34]], '#17171a', 14); });
  st(450, 690, .04, 210, 130, '#26255c', () => T('hum', 74)); st(810, 400, -.22, 430, 430, '#a2381c', () => { T('slow', 150, '#f1f0ea', -96); T('build', 150, '#f1f0ea', 40); T('club', 60, '#f1f0ea', 150); }); st(700, 690, .2, 160, 90, '#efeee8', () => T('ok!', 70, '#a2381c'));
  st(930, 660, .2, 150, 150, '#26255c', () => { disc(g, 0, 0, 44, '#f1f0ea'); }); g.restore(); g.fillStyle = 'rgba(20,16,10,.12)'; g.fillRect(0, 0, W, H);
}
function watch(g) {
  stickers(g); blurRect(g, 26, () => { g.fillStyle = 'rgba(0,0,0,.75)'; rr(g, 276, 150, 400, 460, 110); g.fill(); });
  g.fillStyle = lin(g, 640, 0, 690, 0, [0, '#3b3a36'], [1, '#6d6b64']); rr(g, 640, 230, 42, 250, 18); g.fill(); g.fillStyle = '#4a4843'; rr(g, 652, 246, 32, 86, 9); g.fill(); for (let i = 0; i < 9; i++) line(g, [[655, 253 + i * 9], [682, 253 + i * 9]], i % 2 ? '#a7a49a' : '#1c1b18', 4);
  rr(g, 287, 137, 370, 440, 104); g.fillStyle = lin(g, 287, 137, 657, 577, [0, '#6a6862'], [.25, '#3d3b37'], [.7, '#2c2b28'], [1, '#55534d']); g.fill(); rr(g, 303, 160, 340, 400, 84); g.fillStyle = '#050505'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#4a4945'; g.stroke();
  const cx = 473, cy = 360; g.lineCap = 'butt'; g.lineWidth = 10;
  for (const [a, b, c] of [[-2.62, -2.36, '#7fcf3c'], [-2.36, -2.12, '#e8c63a'], [-2.12, -1.92, '#d8553a'], [-1.92, -1.72, '#6a5ad0'], [-1.32, -.95, '#c4552a'], [-.95, -.55, '#a03318'], [1.75, 2.35, '#dc8a26']]) { g.beginPath(); g.arc(cx, cy, 156, a, b); g.strokeStyle = c; g.stroke(); }
  txt(g, '9', 373, 226, sans(700, 30), '#f2f2f2', { align: 'center' }); txt(g, '21°', 572, 226, sans(700, 30), '#f2f2f2', { align: 'center' }); txt(g, '7:30', 356, 470, sans(700, 19), '#f2f2f2', { align: 'center' });
  disc(g, cx, cy, 142, '#f3f4f8'); g.lineCap = 'round'; for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832, b = i % 5 ? 129 : 124; line(g, [[cx + Math.cos(a) * b, cy + Math.sin(a) * b], [cx + Math.cos(a) * 137, cy + Math.sin(a) * 137]], '#17181d', i % 5 ? 1.6 : 4); }
  const s = 'NOTHING BOOKED TODAY'; let a = -Math.PI / 2 - .82; for (const c of s) { const w = tw(c, sans(700, 20), 0) / 121; at(g, cx, cy, 1, a + w / 2 + Math.PI / 2, () => txt(g, c, 0, -104, sans(700, 20), '#0c0d12', { align: 'center' })); a += w * 1.02; }
  for (const [x, y] of [[0, -66], [-68, 0], [68, 0]]) disc(g, cx + x, cy + y, 39, '#0a0b0e');
  txt(g, 'FRI', cx, cy - 74, sans(700, 15), '#d3402e', { align: 'center' }); txt(g, '12', cx, cy - 47, sans(600, 27), '#fff', { align: 'center' }); line(g, [[cx + 40, cy + 18], [cx + 62, cy - 22], [cx + 82, cy + 4], [cx + 96, cy + 12]], '#a8aab4', 2); g.lineWidth = 4; g.strokeStyle = '#6fd05a'; g.beginPath(); g.arc(cx - 68, cy, 24, -1.6, 1.4); g.stroke();
  g.lineWidth = 2; g.strokeStyle = '#17181d'; disc(g, cx, cy + 68, 38, '#fafafa'); g.stroke(); txt(g, 'LIS', cx, cy + 59, sans(700, 14), '#17181d', { align: 'center' }); line(g, [[cx, cy + 86], [cx, cy + 68], [cx + 24, cy + 64]], '#c5603a', 2.4);
  line(g, [[cx, cy], [cx - 34, cy + 50]], '#0b0c10', 9); line(g, [[cx, cy], [cx + 118, cy - 30]], '#0b0c10', 8); line(g, [[cx - 120, cy + 8], [cx + 30, cy - 2]], '#c8321f', 2); disc(g, cx, cy, 6, '#c8321f'); g.lineCap = 'butt';
  grain(g, W, H, .1, 9, 1);
}
function keyMacro(g) { // corner of a keyboard on a cutting mat, very close
  g.fillStyle = '#0b0c0b'; g.fillRect(0, 0, W, H); g.save(); g.filter = 'blur(3px)'; g.lineCap = 'butt';
  for (const [a, b] of [[[120, 130], [290, -30]], [[500, -30], [980, 520]], [[960, 110], [640, 420]], [[740, 230], [980, 470]]]) line(g, [a, b], '#a9adb0', 12);
  g.setLineDash([18, 12]); line(g, [[650, 60], [820, -40]], '#6d706e', 4); line(g, [[720, 720], [900, 580]], '#7d807c', 7); g.setLineDash([]); for (const [x, y] of [[380, 68], [796, 86], [774, 502], [438, 96]]) disc(g, x, y, 9, '#9a9c98'); line(g, [[860, 420], [910, 390]], '#8a8d8a', 7); g.restore();
  const slab = () => { g.beginPath(); g.moveTo(-20, 98); g.lineTo(540, 98); g.bezierCurveTo(690, 100, 744, 170, 746, 310); g.lineTo(748, 760); g.lineTo(-20, 760); };
  blurRect(g, 12, () => { slab(); g.fillStyle = 'rgba(0,0,0,.8)'; g.fill(); }); slab(); g.fillStyle = lin(g, 0, 98, 700, 720, [0, '#74766f'], [.5, '#7f817b'], [1, '#8d8f88']); g.fill();
  g.save(); slab(); g.clip(); const n = pic(W, H, 1, (q) => { q.fillStyle = '#7f7f7f'; q.fillRect(0, 0, W, H); grain(q, W, H, 1, 21, 2); }); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .5; g.drawImage(n, 0, 0); g.restore();
  const cap = (path) => { blurRect(g, 3, () => { path(); g.lineWidth = 15; g.strokeStyle = '#0d1122'; g.stroke(); }); path(); g.fillStyle = lin(g, 0, 160, 0, 720, [0, '#e4e5dd'], [.5, '#eeefe8'], [1, '#e2e3db']); g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); };
  cap(() => rr(g, -200, 172, 418, 372, 30)); cap(() => rr(g, 64, 612, 600, 300, 30));
  cap(() => { g.beginPath(); g.moveTo(322, 176); g.lineTo(536, 176); g.bezierCurveTo(630, 180, 668, 230, 670, 330); g.lineTo(670, 512); g.quadraticCurveTo(670, 542, 640, 542); g.lineTo(322, 542); g.quadraticCurveTo(292, 542, 292, 512); g.lineTo(292, 206); g.quadraticCurveTo(292, 176, 322, 176); });
  disc(g, 477, 360, 113, lin(g, 370, 260, 590, 470, [0, '#c3c8c3'], [.5, '#d2d6d1'], [1, '#d8dcd6'])); g.lineWidth = 6; g.strokeStyle = '#171b30'; g.stroke(); blurRect(g, 1.5, () => { g.lineWidth = 5; g.strokeStyle = 'rgba(190,200,230,.7)'; g.beginPath(); g.arc(477, 360, 114, 2.3, 3.3); g.stroke(); });
  g.save(); g.filter = 'blur(.8px)'; txt(g, 'F12', -10, 478, sans(500, 46), '#4d5268'); at(g, 20, 298, 1, 0, () => { g.strokeStyle = '#4d5268'; g.lineWidth = 6; g.lineCap = 'round'; for (const r of [20, 38, 56]) { g.beginPath(); g.arc(0, 0, r, -.68, .68); g.stroke(); } }); g.restore();
  grain(g, W, H, .08, 13, 1);
}
export function prepare() { P = [phoneBack, iconGrid, watch, keyMacro].map((fn, i) => { const raw = pic(W, H, 1.5, fn); return pic(W, H, 1.5, (g) => { g.filter = ['brightness(1.12) saturate(.84)', 'brightness(1.14)', 'contrast(1.12) brightness(.96)', 'none'][i]; g.drawImage(raw, 0, 0, W, H); }); }); }

const RINGR = [124, 118, 149, 121], CX = [480, 480, 473, 477];
export function drawPhotos(g, f) {
  const i = Math.min(3, Math.floor((f - 72) / 3)), u = f - 72 - i * 3; g.drawImage(P[i], 0, 0, W, H);
  // over-exposed on arrival, then the light settles
  const d = [.31, .25, .4, .27][i] * oCub(cl(u / 1.4)), hole = [[720, 425, 32], null, [473, 360, 142], null][i]; // the lamp and the watch face keep their own light
  if (d > 0) { const v = Math.round(255 * (1 - d)); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.rect(0, 0, W, H); if (hole) { g.moveTo(hole[0] + hole[2], hole[1]); g.arc(...hole, 0, 7); } g.fill('evenodd'); g.restore(); }
  if (i === 1 && d > 0) alpha(g, .92, () => { for (const [s, x, y] of [['Tunes', 197, 191], ['Films', 483, 191], ['Moves', 195, 519], ['Waves', 480, 522]]) txt(g, s, x, y, sans(700, 35), '#eceff0', { align: 'center' }); }); // labels stay lit
  const r = i % 2 ? 0 : seg(u, 1.3, 2.1); if (r > 0) { g.beginPath(); g.arc(CX[i], 360, RINGR[i], -1.57, -1.57 + 6.2832 * oCub(r)); g.lineWidth = 3; g.strokeStyle = '#fbfbfb'; g.stroke(); }
  glassUI(g, i);
}
