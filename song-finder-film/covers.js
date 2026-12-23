// Ten original, abstract album covers (no people, no real artwork), baked once as 512 px squares, and a tilted-quad painter for them.
import { g, on, canvas, disc, lin, rad, glow, hash, noise, poly, spline, mode, alpha } from './kit.js';
const N = 512, B = {};
const bg = (c) => { g.fillStyle = c; g.fillRect(0, 0, N, N); }, box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const stroke = (P, w, c, n = 16) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); spline(P, n).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const grain = (n, a, sd) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${hash(i + sd) > .5 ? '255,255,255' : '0,0,0'},${a * hash(i + 3)})`; g.fillRect(hash(i * 1.7 + sd) * N, hash(i * 2.3 + sd) * N, 2, 2); } };
const scribble = (x, y, w, sd) => { for (let q = 0, k = 0; q < w; k++) { const n = 5 + Math.floor(7 * hash(k * 3 + sd)); stroke(Array.from({ length: n }, (_, i) => [x + q + i * 5.4 + 4 * (hash(i + k * 11 + sd) - .5), y + (i % 2 ? 5 : -4) * (.3 + hash(i * 3 + k + sd)) + (hash(i * 7 + k * 5 + sd) > .82 ? (hash(i + sd) - .6) * 34 : 0)]), 2.4, '#f6f8f4', 5); q += n * 5.4 + 9; } }; // unreadable handwriting, word by word
const ART = [
  () => { bg('#f1f3f8'); g.lineWidth = 16; g.strokeStyle = '#15161c'; g.beginPath(); g.ellipse(256, 230, 80, 130, 0, 0, 7); g.stroke(); box(228, 160, 56, 150, '#15161c'); box(170, 420, 172, 10, '#555b6a'); },
  () => { bg('#081238'); glow(180, 60, 260, '190,24,40', .9); glow(360, 200, 240, '20,50,150', .8); for (let i = 0; i < 9; i++) box(60 + 40 * hash(i), 330 + i * 16, 150 + 210 * hash(i + 5), 7, 'rgba(226,234,255,.75)'); },
  () => { bg('#cfd4dd'); g.fillStyle = lin(0, 0, 0, N, [0, '#f4f6fa'], [1, '#8d94a4']); g.fillRect(0, 0, 200, N); for (let i = 0; i < 6; i++) box(20, 230 + i * 44, 150, 22, '#4b5160'); poly([[210, 512], [240, 180], [330, 60], [430, 170], [470, 512]]); g.fillStyle = '#0b0d14'; g.fill(); stroke([[270, 460], [330, 220], [420, 460]], 10, '#59606f'); },
  () => { bg('#040706'); stroke([[120, 520], [170, 260], [300, 100], [420, 40]], 90, 'rgba(18,110,112,.75)'); stroke([[260, 520], [330, 300], [470, 170]], 60, 'rgba(34,140,130,.55)'); for (let i = 0; i < 26; i++) box(270 + 200 * hash(i), 160 + i * 13, 60 * hash(i + 4), 4, 'rgba(190,240,232,.6)'); glow(150, 270, 90, '255,196,140', 1); disc(150, 270, 26, '#fff0dc'); },
  () => { bg('#f5f5f8'); for (const [y, s] of [[110, 1], [290, -1]]) { box(110, y, 292, 150, '#0b0b0f'); g.fillStyle = rad(256, y + 75, 110, [0, '#ffffff'], [.6, '#c9c9d2'], [1, '#77777f']); g.beginPath(); g.ellipse(256, y + 75, 112, 44, s * .1, 0, 7); g.fill(); disc(256 + 34 * s, y + 66, 40, '#0b0b0f'); } for (let i = 0; i < 22; i++) box(112 + i * 13, 74, 8, 18, '#33333c'); },
  () => { bg('#0c2119'); for (let k = 0; k < 9; k++) stroke(Array.from({ length: 15 }, (_, i) => { const a = i / 14 * 6.28, r = 34 + k * 25 + 22 * noise(i * .8, k); return [300 + r * Math.cos(a), 250 + r * 1.05 * Math.sin(a)]; }), 13, k % 2 ? 'rgba(196,70,26,.92)' : 'rgba(120,34,18,.9)'); stroke([[60, 130], [150, 210], [170, 420]], 46, 'rgba(206,84,34,.85)'); glow(300, 250, 60, '10,20,16', 1); },
  () => { bg('#fdfdfe'); g.fillStyle = '#08080b'; g.beginPath(); g.arc(256, 176, 78, Math.PI, 0); g.fill(); box(178, 186, 156, 30, '#08080b'); for (let i = 0; i < 8; i++) { const w = 134 - 4 * i; box(256 - w / 2, 236 + i * 19, w, 12, '#08080b'); } poly([[186, 392], [326, 392], [430, 446], [430, 456], [82, 456], [82, 446]]); g.fill(); box(196, 128, 26, 9, '#fff'); box(236, 116, 40, 9, '#fff'); box(292, 128, 22, 9, '#fff'); },
  () => { // the matched song: a street at night, seen as light only
    bg('#0a1512'); g.fillStyle = lin(0, 0, 0, N, [0, '#14251f'], [.6, '#0a1311'], [1, '#060a0b']); g.fillRect(0, 0, N, N);
    box(18, 14, 232, 300, '#e9f1ec'); g.fillStyle = lin(18, 0, 250, 0, [0, 'rgba(60,110,100,.55)'], [.5, 'rgba(255,255,255,0)'], [1, 'rgba(30,60,54,.7)']); g.fillRect(18, 14, 232, 300);
    for (const [x, y, w, h] of [[34, 30, 60, 116], [108, 30, 60, 116], [182, 30, 54, 116], [34, 162, 60, 140], [182, 162, 54, 140]]) box(x, y, w, h, x === 108 ? '#ffffff' : '#0f211d');
    for (let i = 0; i < 7; i++) stroke([[250 + i * 12, 520], [292 + i * 14, 300 - i * 12], [390 + i * 9, 170 - i * 14], [540, 70 - i * 10]], 9 - i * .6, `rgba(${40 + i * 14},${150 + i * 10},${146 + i * 8},${.62 - i * .05})`);
    for (let i = 0; i < 5; i++) stroke([[-10, 380 + i * 20], [110, 350 + i * 16], [250, 420 + i * 14], [420, 520]], 12, `rgba(16,${50 + i * 12},${48 + i * 10},.8)`);
    stroke([[236, 330], [300, 296], [372, 318], [440, 300]], 34, '#1b77b4'); stroke([[250, 322], [310, 292], [370, 312]], 9, '#58b8ec'); glow(152, 424, 78, '236,132,92', 1); disc(150, 424, 34, '#f2a582'); disc(176, 436, 22, '#d98564');
    for (let i = 0; i < 80; i++) { const a = hash(i) * 6.28, r = 60 * Math.sqrt(hash(i + 9)); box(410 + r * Math.cos(a), 420 + r * Math.sin(a), 5 * hash(i + 3), 2.4, 'rgba(190,220,214,.7)'); }
    for (let k = 0; k < 5; k++) scribble(66 + 22 * hash(k), 226 + k * 23, 330 - 50 * hash(k + 4), k * 31); grain(3200, .16, 5);
  },
  () => { bg('#0c1626'); glow(280, 200, 260, '34,58,92', .9); for (let i = 0; i < 260; i++) { const y = hash(i) ** .7, x = (hash(i * 1.9) - .5) * (60 + 300 * y); box(270 + x, 70 + 360 * y, 4 + 5 * hash(i + 2), 4 + 5 * hash(i + 2), `rgba(206,222,240,${.25 + .65 * hash(i + 7)})`); } g.fillStyle = '#04070d'; poly([[0, 512], [0, 330], [70, 270], [150, 420], [200, 512]]); g.fill(); },
  () => { bg('#0a0c12'); for (let i = 0; i < 7; i++) { const x = i * 76 - 10, h = 120 + 170 * hash(i + 3); box(x, 512 - 90 - h, 70, h, '#dfe3ea'); for (let a = 0; a < 3; a++) for (let b = 0; b < h / 34 - 1; b++) box(x + 10 + a * 19, 512 - 78 - h + b * 32, 11, 18, '#12151d'); } box(0, 420, N, 92, '#2a303c'); },
];
// `soft` is the same picture smeared up and down, for the fast strip
export function cover(i, soft = false) {
  const k = i + (soft ? 's' : ''); if (B[k]) return B[k]; const c = canvas(N, N);
  if (soft) { const src = cover(i); on(c.getContext('2d'), () => { for (let j = 0; j < 26; j++) { g.globalAlpha = 1 / (j + 1); g.drawImage(src, 0, (hash(j) - .5) * 190, N, N * 1.02); } g.globalAlpha = .16; g.fillStyle = '#4a8cff'; g.fillRect(0, 0, N, N); }); } else on(c.getContext('2d'), () => { g.save(); ART[i](); g.restore(); });
  return (B[k] = c);
}
// Q = [TLx,TLy,TRx,TRy,BRx,BRy,BLx,BLy]; drawn as thin upright slices so the far side shrinks properly
export const corners = (Q) => [[Q[0], Q[1]], [Q[2], Q[3]], [Q[4], Q[5]], [Q[6], Q[7]]];
export function quad(img, Q, { sh = .5, tint = 0, rim = .35, ox = -6, oy = 16, blur = 40 } = {}) {
  const [a, b, c, d] = corners(Q), m = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k], n = 40, sw = N / n;
  if (sh > 0) { g.save(); g.shadowColor = `rgba(0,8,40,${sh})`; g.shadowBlur = blur * 2; g.shadowOffsetX = ox * 2; g.shadowOffsetY = oy * 2; poly([a, b, c, d]); g.fillStyle = '#0a1420'; g.fill(); g.restore(); }
  for (let i = 0; i < n; i++) { const t0 = m(a, b, i / n), t1 = m(a, b, (i + 1) / n), b0 = m(d, c, i / n), e = i < n - 1 ? 1.6 : 0; g.save(); g.transform((t1[0] - t0[0]) / sw, (t1[1] - t0[1]) / sw, (b0[0] - t0[0]) / N, (b0[1] - t0[1]) / N, t0[0], t0[1]); g.drawImage(img, i * sw, 0, sw + e, N, 0, 0, sw + e, N); g.restore(); }
  if (tint > 0) { poly([a, b, c, d]); g.fillStyle = `rgba(30,84,235,${tint})`; g.fill(); }
  alpha(rim, () => { poly([a, b, c, d]); g.strokeStyle = 'rgba(190,226,255,.9)'; g.lineWidth = 1; g.stroke(); });
}
// a band of light sliding over a cover: k = 0 left edge, 1 right edge
export function sheen(Q, k, a, w = .2) { if (a <= .01) return; const P = corners(Q), x = P[0][0] + (P[1][0] - P[0][0]) * k; g.save(); poly(P); g.clip(); mode('screen', () => { g.fillStyle = lin(x - 200 * w * 2, 230, x + 200 * w * 2, 310, [0, 'rgba(120,180,255,0)'], [.42, `rgba(150,205,255,${.35 * a})`], [.5, `rgba(226,244,255,${.62 * a})`], [.58, `rgba(150,205,255,${.35 * a})`], [1, 'rgba(120,180,255,0)']); g.fillRect(-100, -100, 1200, 800); }); g.restore(); }
