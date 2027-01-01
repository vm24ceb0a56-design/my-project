// Frames 110-172: the listening wave, the scanning light, the disc stretched into a bar, and the flight into the bars.
import { g, W, H, cl, seg, lerp, key, keys, smooth, alpha, disc, lin, rad, hash, mode, glow, canvas, on } from './kit.js';
import { mesh } from './bg.js';
import { silk, button, listenRings, deepGlow } from './tap.js';
import { line } from './text.js';
import { mark } from './mark.js';
import { outline } from './wavedata.js';
import { tube } from './tubes.js';
const SCANX = [[129, 975], [130, 938], [131, 903], [132, 860], [133, 812], [134, 756], [135, 694], [136, 624], [137, 550], [138, 474], [139, 396], [140, 320], [141, 246], [142, 180], [143, 116], [144, 62], [145, 10], [146, -44], [148, -150]];
// 1 while the light passes the disc: the wave closes up behind it and the disc is rimmed with glare
const crossing = (f) => seg(f, 135.8, 137.4) * (1 - seg(f, 139.8, 141.6));
// Bar spacing in the wave and in the flight into it, measured per frame.
const ZOOM = [[144, 10.9], [145, 10.95], [146, 11.15], [147, 11.4], [148, 11.8], [149, 12.3], [150, 13], [151, 13.8], [152, 14.75], [153, 15.9], [154, 17.25], [155, 18.85], [156, 20.85], [157, 23.45], [158, 27], [159, 32], [160, 39], [161, 48], [162, 62], [163, 78], [164, 94], [165, 112], [166, 132], [167, 146], [168, 154]];
// one bar of the wave: half heights above and below the middle, how lit it is, how present it is
function amp(x, f) {
  const [u, d, lit] = outline(x, f), lead = f < 118 ? cl((key(f, [[107.8, -60], [109, 260], [110, 560], [111, 860], [112, 1160]]) - x) / 160) * smooth(seg(f, 107.8, 110.2)) : 1, side = Math.abs(x - 480), rest = smooth(cl((side - 52 + 60 * crossing(f)) / 26));
  const near = f < 147 ? lerp(f < 114 ? lerp(smooth(cl((side - 65) / 50)), rest, seg(f, 112.5, 114)) : rest, 1, seg(f, 145, 147)) : 1; // while it arrives, the wave tapers to nothing at the disc
  return [Math.max(3.4, u * near * lead), Math.max(3.4, d * near * lead), lit * near, near * lead];
}
const mixed = (p, m, q, k, a = 1) => `rgba(${p.map((v, i) => Math.round(k < .5 ? lerp(v, m[i], k * 2) : lerp(m[i], q[i], k * 2 - 1))).join()},${a})`; // blue, then cyan, then white
function bar(x, up, dn, w, lit, a, r) {
  g.fillStyle = lin(0, 270 - up, 0, 270 + dn, [0, mixed([30, 180, 244], [50, 214, 252], [170, 250, 255], lit, a)], [.22, mixed([16, 146, 250], [44, 206, 255], [232, 255, 255], lit, a)], [.5, mixed([10, 104, 250], [40, 178, 255], [236, 255, 255], lit, a)], [.78, mixed([10, 78, 246], [36, 140, 255], [190, 240, 255], lit, a)], [1, mixed([24, 116, 246], [50, 150, 255], [120, 220, 255], lit, a)]);
  g.beginPath(); g.roundRect(x - w / 2, 270 - up, w, up + dn, r); g.fill();
}
export function wave(f, a = 1) {
  const z = key(f, ZOOM), w = z * .6, r = w / 2 * (1 - .8 * seg(f, 149, 152.5)), n = Math.ceil(500 / z), D = [];
  for (let i = -n; i <= n; i++) { const x = 480 + i * z; if (f < 147 && Math.abs(x - 480) < 63 * (1 - crossing(f))) continue; D.push([x, ...amp(x, f)]); }
  mode('screen', () => D.forEach(([x, u, d, l]) => { if (l > .2) for (const [m, k] of [[1, .22 * l], [2.6, .13 * l]]) { const e = 34 * m; g.fillStyle = lin(0, 270 - u - e, 0, 270 + d + e, [0, 'rgba(20,150,255,0)'], [.3, `rgba(50,190,255,${k * l * a})`], [.7, `rgba(40,170,255,${k * l * a})`], [1, 'rgba(20,150,255,0)']); g.fillRect(x - 14 * m, 270 - u - e, 28 * m, u + d + 2 * e); } }));
  D.forEach(([x, u, d, l, v]) => { const q = lerp(1, .8 + .4 * hash(Math.round((x - 480) / z) + 50), seg(f, 150, 153)); bar(x, u * q, d * q, w, l, a * Math.min(1, v * 3), r); });
  if (f < 151) D.forEach(([x, u, d, , v]) => { // the dotted echo: the outline of a moment ago, a little larger
    const [pu, pd, pl] = outline(x, f - 1.1), k = a * v * cl((pl - .1) * 2) * .55 * (1 - seg(f, 148, 151)); if (k < .02) return; g.fillStyle = `rgba(110,200,255,${k})`; for (const y of [270 - pu * 1.14 - 6, 270 + pd * 1.14 + 6]) if (y < 268 - u || y > 272 + d) { disc(x, y, 1.2); g.fill(); }
  });
}
function scan(f) { // the light that sweeps back: a bowed blade with a white core and star caps
  if (f < 129 || f > 147) return; const x = key(f, SCANX), t = key(f, [[130, 140], [133, 130], [136, 138], [140, 118], [143, 94], [146, 100]]), b = key(f, [[130, 406], [133, 412], [136, 420], [140, 446], [144, 455]]);
  g.fillStyle = 'rgba(8,60,230,.5)'; g.beginPath(); g.moveTo(x - 15, t + 24); g.quadraticCurveTo(x - 24, 270, x - 15, b - 24); g.lineTo(x - 3, b); g.quadraticCurveTo(x - 12, 270, x - 3, t); g.fill();
  mode('screen', () => {
    glow(x, 270, 190, '20,110,255', .4); g.lineCap = 'round';
    for (const [w, c, a] of [[44, '20,120,255', .16], [24, '30,190,255', .3], [12, '60,230,255', .5], [5, '150,250,255', .9], [2, '255,255,255', 1]]) { g.strokeStyle = `rgba(${c},${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, t); g.quadraticCurveTo(x - 13, 270, x, b); g.stroke(); }
    for (const y of [t, b]) { glow(x, y, 34, '120,230,255', .9); g.fillStyle = lin(x - 34, 0, x + 34, 0, [0, 'rgba(150,240,255,0)'], [.5, 'rgba(230,255,255,1)'], [1, 'rgba(150,240,255,0)']); g.fillRect(x - 34, y - 1.2, 68, 2.4); }
  });
}
const STRETCH = [[144, 61.5, 61.5], [145, 60, 65], [146, 57, 71], [147, 48, 83], [148, 36, 96], [149, 23.5, 113], [150, 14, 134], [151, 7, 155], [152, 5, 180], [153, 5, 204], [154, 5.5, 226], [155, 6.2, 248], [156, 7.5, 268], [157, 9, 320], [160, 14, 420]];
function plug(f) { // the disc squeezed and pulled into one bar of the wave
  const [a, b] = keys(f, STRETCH); glow(480, 270, 60 + b, '20,90,255', .35); const q = seg(f, 149, 154), mix = (p, r) => `rgb(${p.map((v, i) => lerp(v, r[i], q)).join()})`; g.fillStyle = lin(0, 270 - b, 0, 270 + b, [0, mix([24, 189, 242], [96, 236, 255])], [.45, mix([12, 116, 240], [120, 236, 255])], [1, mix([10, 66, 230], [56, 176, 250])]); g.beginPath(); g.roundRect(480 - a, 270 - b, 2 * a, 2 * b, key(f, [[146, 57], [148, 35], [149, 20], [150, 6], [152, 1]])); g.fill();
  alpha(1 - seg(f, 145.6, 148.4), () => { g.translate(480, 270); g.scale(a / 138, a / 138 * Math.min(1.5, (b / a) ** .5)); mark('#fff'); });
}
// ---- flight into the bars ----
const PAN = [[158, 480], [160, 476], [162, 462], [163, 446], [164, 420], [165, 372], [166, 272], [167, 130], [168, -10], [172, -420]]; // where bar 0 sits
const LEAN = [[156, 0], [158, 1], [160, 2.2], [163, 4], [165, 5], [167, 6.6], [170, 7]];
const UP = [[153, 82], [154, 104], [155, 128], [156, 156], [157, 184], [158, 206], [159, 224], [160, 236], [163, 244], [168, 256]], DN = [[153, 92], [154, 108], [155, 132], [156, 156], [157, 186], [158, 210], [159, 228], [160, 238], [163, 246], [168, 256]];
export function bars(f, a = 1) {
  if (a < .004) return; // canvas ignores a negative alpha and would draw at full strength
  const z = key(f, ZOOM), x0 = key(f, PAN), lean = Math.tan(key(f, LEAN) * Math.PI / 180), h = seg(f, 153, 156.5), cy = smooth(seg(f, 158.4, 163)), n = Math.ceil(560 / z) + 6;
  mode('screen', () => { for (let i = -14; i < 15; i++) { g.fillStyle = `rgba(24,60,240,${.2 * seg(f, 152, 155) * hash(i + 60) * a})`; g.fillRect(480 + i * 36 * (z / 20) ** .3, -10, 10 + 26 * hash(i), 560); } });
  for (let i = -n; i <= n * 2; i++) {
    const x = x0 + i * z, w = z * lerp(.6, .8, seg(f, 154, 160)); if (x < -z * 2 || x > W + z * 2) continue;
    const [u0, d0, lit] = amp(cl(x, 0, 960), Math.min(f, 154)), j = lerp(1, .8 + .4 * hash(i + 50), 1 - h), up = key(f, UP) * (.86 + .28 * u0 / 104) + (hash(i * 1.7 + 11) - .5) * 60, dn = key(f, DN) * (.86 + .28 * d0 / 108) + (hash(i + 31) - .5) * 58;
    const u = lerp(u0 * j, up, h), d = lerp(d0 * j, dn, h), c = Math.max(Math.exp(-(((x - 480) / 120) ** 2)), lit * .4) * lerp(1, .5, seg(f, 157.5, 160.5)), v = hash(i * 5.3 + 1), e = .7 * smooth(cl((Math.abs(x - 480) - 250) / 230)), top = 270 - u, bot = 270 + d;
    g.save(); g.globalAlpha *= a; g.transform(1, 0, lean, 1, -lean * 270, 0);
    if (cy < 1) { // flat look: cyan head, blue body, a lavender haze low down, brighter towards the middle
      g.fillStyle = lin(0, top, 0, bot, [0, `rgb(${34 + 46 * c + 20 * e},${188 + 60 * c},${238 + 16 * c})`], [.3, `rgb(${16 + 74 * c + 14 * v + 30 * e},${132 + 120 * c + 44 * v + 40 * e},255)`], [.55, `rgb(${18 + 92 * c + 40 * e},${108 + 146 * c + 40 * e},255)`], [.76, `rgb(${92 + 30 * c},${146 + 80 * c},255)`], [.9, `rgb(${50 + 60 * c},${100 + 110 * c},246)`], [1, `rgb(${70 + 40 * c},${118 + 90 * c},${220 + 30 * c})`]); g.fillRect(x - w / 2, top, w, u + d);
      g.fillStyle = `rgba(4,40,200,${.42 * h * (1 - c) * hash(i * 7.7 + 3) ** 1.6})`; g.fillRect(x - w / 2, top, w, u + d);
    }
    if (cy > 0) { g.globalAlpha = a * cy; tube(i, x - w / 2, top, w, u + d, a * cy, .4 * smooth(cl((Math.abs(x - 480) - 200) / 100)) * (1 - seg(f, 162.5, 164))); }
    g.restore();
  }
}
// runs `draw` with the sides of the frame out of focus: sharp in the middle, `k` x 3 units of blur at the edges
const SHARP = canvas(W * 2, H * 2), SOFT = canvas(W * 2, H * 2);
function sideBlur(k, draw) {
  if (k <= .02) { draw(); return; }
  const mask = (inv) => { g.globalCompositeOperation = 'destination-in'; g.fillStyle = lin(0, 0, W, 0, ...[[0, 1], [.14, 1], [.36, 0], [.64, 0], [.86, 1], [1, 1]].map(([o, v]) => [o, `rgba(0,0,0,${inv ? 1 - v : v})`])); g.fillRect(0, 0, W, H); };
  const clean = () => { g.setTransform(2, 0, 0, 2, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H); };
  on(SHARP.getContext('2d'), () => { clean(); draw(); }); on(SOFT.getContext('2d'), () => { clean(); g.filter = `blur(${6 * k}px)`; g.drawImage(SHARP, 0, 0, W, H); g.filter = 'none'; mask(false); });
  on(SHARP.getContext('2d'), () => { mask(true); g.globalCompositeOperation = 'lighter'; g.drawImage(SOFT, 0, 0, W, H); g.globalCompositeOperation = 'source-over'; }); g.drawImage(SHARP, 0, 0, W, H);
}
export function listen(f) {
  mesh('s2', Math.min(f, 150)); const deep = seg(f, 151, 156); if (deep > 0) { g.save(); g.translate(480, 270); g.scale(1.9, 1); g.fillStyle = rad(0, 0, 330, [0, 'rgba(0,4,60,0)'], [.45, `rgba(0,4,60,${.06 * deep})`], [1, `rgba(0,3,46,${.78 * deep})`]); g.fillRect(-600, -400, 1200, 800); g.restore(); }
  if (f < 155) silk(f); if (f < 127) listenRings(f); alpha(1 - seg(f, 157, 160), () => deepGlow(f));
  if (f > 155) mode('screen', () => { g.fillStyle = lin(0, 0, 0, H, [0, 'rgba(10,20,220,.3)'], [.45, 'rgba(14,50,255,.5)'], [1, 'rgba(6,30,130,.2)']); alpha(seg(f, 156, 160), () => g.fillRect(0, 0, W, H)); });
  const into = smooth(seg(f, 151.5, 154)); sideBlur(.9 * seg(f, 144, 149) * (1 - seg(f, 157, 161)), () => { if (into < 1) wave(f); if (into > 0) bars(f, into); }); const hot = seg(f, 153, 155.5) * (1 - seg(f, 159, 162)); if (hot > 0) mode('screen', () => { g.save(); g.translate(480, 290); g.scale(1, 1.2); glow(0, 0, 210, '40,190,255', .62 * hot); g.restore(); }); scan(f);
  if (f < 146) { const c = crossing(f); if (c > 0) mode('screen', () => { glow(480, 270, 150, '40,190,255', .75 * c); glow(480 + (key(f, SCANX) - 480) * .4, 270, 104, '190,252,255', c); }); button(f); if (c > 0) mode('screen', () => { for (const [w, a] of [[14, .22], [7, .4], [2.5, .8]]) { disc(480, 270, 61); g.strokeStyle = `rgba(110,240,255,${a * c})`; g.lineWidth = w; g.stroke(); } }); } else if (f < 158) plug(f);
  listenLine(f);
}
export function listenLine(f) {
  line('Listening...', 480, 106, 40, f, { t0: 106.4, step: .72, out: 142.3, outStep: .45, drift: key(f, [[112, 6], [121, 4], [133, 0], [143, -2]]), late: (i) => (i > 8 ? 12 + (i - 9) * 2.6 : undefined) });
}
