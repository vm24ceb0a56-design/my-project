// An invented person in near darkness: short curly hair, one slit of red light across the eyes. Units: the frame at 139.
import { g, S, curve, blob, stroke, glow, plate, canvas, on, lin, rad, box, hash, cl, clip, group, alpha, grain } from './kit.js';
const BLACK = '#130d0b', A = [-20, -20, 700, 800]; // plate area
const HEAD = [[126, 132], [112, 168], [106, 204], [107, 232], [101, 262], [96, 298], [99, 338], [107, 374], [108, 402], [103, 420], [109, 440], [113, 468], [118, 498], [132, 526], [160, 543], [205, 546], [234, 548], [240, 600], [236, 668], [214, 712], [170, 760], [480, 760], [452, 470], [474, 440], [505, 428], [522, 398], [529, 350], [529, 280], [516, 218], [492, 156], [456, 102], [408, 62], [350, 37], [288, 27], [220, 38], [166, 72], [138, 106]];
const HAIR = [[126, 134], [138, 106], [166, 72], [220, 38], [288, 27], [350, 37], [408, 62], [456, 102], [492, 156], [516, 218], [529, 280]];
const EAR = [[478, 306], [492, 287], [514, 281], [534, 289], [544, 311], [541, 337], [530, 360], [515, 377], [500, 375], [491, 360], [480, 344]];
function silhouette() {
  blob(HEAD, BLACK);
  // curls break the edge of the hair
  g.fillStyle = BLACK; for (let i = 0; i < HAIR.length - 1; i++) for (let k = 0; k < 30; k++) { const u = k / 30, n = i * 30 + k, [x0, y0] = HAIR[i], [x1, y1] = HAIR[i + 1], x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, r = 2 + 3.6 * hash(n + 3); g.beginPath(); g.arc(x + (320 - x) * .012 + 3 * (hash(n) - .5), y + (270 - y) * .012 + 3 * (hash(n + 50) - .5), r, 0, 7); g.fill(); }
  blob(EAR, '#160d0c');
}
const inHead = (fn) => clip(() => curve(HEAD), fn);
function dim() { // what the bounce light shows outside the slit
  inHead(() => {
    glow(166, 164, 70, 74, '78 13 20', .3, .55); glow(176, 128, 74, 30, '46 9 13', -.2);
    g.fillStyle = BLACK; for (let i = 0; i < 420; i++) { const u = hash(i), x = 116 + 230 * u, y = 128 - 62 * Math.sin(u * 1.7) + 20 * (hash(i + 400) - .5) + 30 * u * u; g.beginPath(); g.arc(x, y, 1.5 + 4 * hash(i + 90), 0, 7); g.fill(); } // hairline
    blob([[104, 214], [126, 199], [154, 198], [176, 209], [154, 217], [126, 219]], '#0d0606', 3);
    group(() => { curve([[92, 276], [136, 284], [140, 304], [134, 330], [130, 350], [138, 372], [126, 398], [100, 410], [92, 350]]); g.filter = 'blur(5px)'; g.fillStyle = lin(96, 0, 144, 0, [0, 'rgb(70 11 20 / .9)'], [.45, 'rgb(118 18 32 / .85)'], [1, 'rgb(40 7 12 / .5)']); g.fill(); g.filter = 'none'; }); // far cheek, up to the edge of the nose
    box(lin(0, 330, 0, 412, [0, 'rgb(19 13 11 / 0)'], [1, 'rgb(19 13 11 / .85)']), 90, 330, 60, 84);
    blob([[140, 374], [152, 366], [168, 364], [176, 374], [164, 380], [150, 383]], 'rgb(96 19 28 / .55)', 4); stroke([[148, 380], [160, 377], [172, 380]], 'rgb(6 2 2 / .9)', 5, 2);
    blob([[112, 424], [128, 413], [142, 416], [158, 413], [186, 424], [160, 427], [132, 428]], 'rgb(38 9 12 / .8)', 4); blob([[118, 434], [140, 435], [168, 433], [156, 443], [138, 446], [124, 442]], 'rgb(66 14 20 / .6)', 4.6); stroke([[112, 428], [134, 426], [150, 429], [182, 426]], '#080303', 2.6, 1.5);
    glow(158, 486, 30, 22, '84 15 24', .35, .5); glow(120, 470, 12, 40, '70 12 19', -.2);
  });
}
const pt = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], along = (p, u) => { const j = cl(u) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(j)); return pt(p[i], p[i + 1], j - i); };
function eye(x, y, k, look) { // k = width against the near eye
  const P = (a, b) => [x + a * k, y + b], lid = [P(-48, 8), P(-34, -.5), P(-12, -6.5), P(12, -6), P(36, 1), P(54, 10)], low = [P(54, 10), P(34, 14), P(8, 16), P(-20, 15), P(-48, 8)];
  blob([...low.map(([a, b]) => [a, b - 1]), P(-30, 21), P(-4, 26), P(26, 24)], 'rgb(196 30 50 / .8)', 2.6); // lower lid
  group(() => { curve([...lid, ...low.slice(1, -1)]); g.fillStyle = lin(x - 46 * k, 0, x + 54 * k, 0, [0, '#c4485a'], [.28, '#d2586a'], [.55, '#6d1826'], [1, '#1c0509']); g.fill(); g.clip();
    g.filter = 'blur(1.1px)'; g.beginPath(); g.ellipse(x + look * k, y + 1, 16.5 * Math.min(1, k * 1.3), 15.5, 0, 0, 7); g.fillStyle = rad(x + (look - 2) * k, y + 5, 16, [0, '#080203'], [.5, '#0b0304'], [.72, '#2c090e'], [1, '#0a0203']); g.fill();
    g.filter = 'blur(3px)'; stroke(lid.map(([a, b]) => [a, b]), 'rgb(5 1 2 / .98)', 11, 3); stroke([low[0], low[1], low[2]], 'rgb(8 2 3 / .85)', 5, 2.4);
    g.filter = 'blur(.6px)'; g.beginPath(); g.ellipse(x + (look + 3) * k, y + 1.5, 2.1, 1.7, 0, 0, 7); g.fillStyle = '#e8aab0'; g.fill(); g.filter = 'none'; });
  blob([P(-50, 9), P(-34, -3), P(-12, -10), P(12, -10.5), P(38, -4), P(66, 9), P(54, 11), P(36, 3), P(12, -4.5), P(-12, -5), P(-33, 1)], '#070203', 1.2);
  for (let i = 0; i < 13; i++) { const u = .35 + .65 * i / 12, p = along(lid, u), l = 5 + 6 * u * hash(i + 3); stroke([p, [p[0] + l * .6 * k, p[1] - 2.2], [p[0] + l * 1.5 * k, p[1] - 3 - 2 * hash(i)]], 'rgb(7 2 3 / .7)', 1.3, .7); const q = along(low, .08 + .6 * i / 12); stroke([q, [q[0] + 2 * k, q[1] + 3 + 2 * hash(i + 8)]], 'rgb(20 3 6 / .5)', 1, .6); }
  stroke([P(-40, -3), P(-22, -14), P(4, -20.5), P(32, -16), P(54, -3)], 'rgb(30 2 7 / .75)', 2.6, 1.2); stroke([P(-20, -20), P(8, -26), P(34, -21)], 'rgb(214 36 56 / .3)', 6, 4); // crease, and the fold above it
}
function lit() { // the face as if the light reached all of it; the slit decides what is seen
  inHead(() => {
    box(lin(94, 0, 470, 0, [0, '#7a101b'], [.08, '#c0263a'], [.25, '#e03a50'], [.42, '#da2f45'], [.6, '#bc1d32'], [.76, '#7e0c18'], [.88, '#3a060d'], [1, '#130a0a']), 90, 150, 390, 260);
    glow(150, 252, 50, 26, '26 3 8', .1, .55); glow(318, 224, 100, 22, '24 2 6', .2, .62); // sockets, under the brow
    glow(108, 294, 22, 12, '222 72 88', -.2); glow(322, 287, 100, 12, '222 26 50', .15, .5); glow(268, 279, 32, 10, '240 74 94', .16, .5);
    stroke([[96, 238], [132, 226], [160, 217]], 'rgb(16 3 5 / .8)', 12, 6); stroke([[226, 206], [262, 208], [312, 216], [352, 232], [398, 260], [446, 292]], 'rgb(16 3 5 / .7)', 10, 9);
    blob([[104, 224], [126, 208], [156, 206], [180, 217], [156, 221], [128, 226]], '#0b0304', 3.4);
    for (let i = 0; i < 40; i++) { const u = hash(i + 7), x = 108 + 66 * u, y = 224 - 12 * Math.sin(u * 2.6) + 5 * hash(i + 60); stroke([[x, y], [x + 8, y - 5 + 7 * u]], 'rgb(10 3 3 / .8)', 1.4, .6); }
    eye(134, 261, .54, 5); eye(299, 250, 1, 1);
    g.globalCompositeOperation = 'lighter'; // where the skin turns to the lamp
    blob([[190, 218], [208, 222], [207, 238], [196, 254], [176, 272], [172, 266], [181, 248]], 'rgb(120 44 52)', 7); blob([[197, 224], [204, 229], [198, 243], [187, 256], [181, 258], [187, 240]], 'rgb(150 104 108)', 6.5);
    blob([[228, 238], [238, 236], [240, 248], [258, 260], [286, 270], [256, 270], [236, 262]], 'rgb(112 38 46)', 7); blob([[233, 244], [239, 245], [245, 253], [259, 261], [246, 263], [235, 256]], 'rgb(144 96 102)', 6.2);
    glow(396, 290, 34, 9, '100 8 22', .5); g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 190; i++) { const x = 388 + 60 * hash(i), y = 256 + 62 * hash(i + 200); stroke([[x, y], [x + 4, y - 5]], `rgb(14 4 5 / ${.7 * cl((x - 392) / 44)})`, 1.6, .5); } // short temple hair eats the light
  });
  g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .4; const q = grain(780, 520, 2, 41, .42, '#30000a', 1.5); g.drawImage(q, 90, 150, 390, 260); g.globalAlpha = .1; g.drawImage(grain(780, 520, 2, 77, .5, '#ffb0b8', 1.5), 90, 150, 390, 260); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function ear() {
  clip(() => curve(EAR), () => {
    box('#160a0b', 460, 270, 100, 120);
    blob([[506, 284], [526, 284], [541, 300], [543, 322], [538, 344], [528, 362], [524, 358], [531, 338], [532, 312], [522, 296]], '#a32034', 3); blob([[484, 300], [492, 290], [498, 294], [494, 310], [486, 316]], '#7a1524', 3); // rim, front fold
    blob([[498, 350], [506, 332], [512, 314], [522, 310], [526, 330], [522, 352], [512, 372], [500, 372]], '#b8283c', 4); glow(484, 350, 9, 12, '120 22 34');
    g.globalCompositeOperation = 'lighter'; blob([[506, 350], [510, 332], [516, 322], [521, 334], [518, 352], [511, 364]], 'rgb(190 80 92)', 4); blob([[508, 352], [511, 338], [515, 334], [517, 344], [514, 356], [510, 360]], 'rgb(214 150 156)', 3.4); blob([[535, 304], [541, 316], [539, 332], [534, 344], [534, 324]], 'rgb(160 74 86)', 2.4);
    g.globalCompositeOperation = 'source-over'; blob([[498, 304], [512, 300], [516, 308], [508, 320], [501, 338], [495, 334], [494, 318]], '#0d0405', 3.6); stroke([[527, 306], [530, 326], [525, 350]], 'rgb(44 6 10 / .75)', 2.6, 1.6);
  });
}
const SLIT = [[90, 233], [132, 220], [160, 210], [182, 204], [214, 202], [262, 205], [312, 214], [352, 232], [398, 261], [448, 292], [448, 325], [402, 324], [360, 320], [316, 315], [274, 309], [244, 300], [220, 282], [202, 274], [186, 286], [166, 304], [134, 314], [90, 320]];
const part = (id, fn) => plate(id, A[2], A[3], 2, () => { g.translate(-A[0], -A[1]); fn(); });
const put = (c) => g.drawImage(c, ...A);
const layer = canvas(A[2] * S, A[3] * S).getContext('2d');
// dy: how far the slit has moved; warm(x) spots: [x, strength] of a brighter patch travelling along it
export function portrait(dy = 0, spot = 0, power = 0) {
  put(part('por-dark', () => { silhouette(); dim(); }));
  on(layer, () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.setTransform(S, 0, 0, S, -A[0] * S, -A[1] * S);
    put(part('por-lit', lit)); g.globalCompositeOperation = 'destination-in'; g.save(); g.translate(0, dy); put(part('por-slit', () => blob(SLIT, '#000', 6))); g.restore();
    g.globalCompositeOperation = 'source-over'; put(part('por-ear', ear));
  });
  put(layer.canvas);
  if (power > .01) { on(layer, () => { g.globalCompositeOperation = 'destination-in'; g.fillStyle = lin(spot - 80, 0, spot + 80, 0, [0, 'rgb(0 0 0 / 0)'], [.5, 'rgb(0 0 0 / 1)'], [1, 'rgb(0 0 0 / 0)']); g.fillRect(A[0], A[1], A[2], A[3]); }); group(() => { g.globalCompositeOperation = 'lighter'; g.globalAlpha = power; put(layer.canvas); }); }
}
