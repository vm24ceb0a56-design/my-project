// Hand lettering. Each word has its pen path (centre line, in the order it is written), so it can be written on, coloured along
// the stroke, and covered in satin stitches that run across the stroke. Units: pixels of the font at 400 px, baseline y 430.
import { g, canvas, cl, hash } from './kit.js';

const o1 = [[343, 305], [320, 303], [285, 332], [250, 362], [231, 395], [237, 420], [262, 420], [295, 395], [322, 360], [342, 325], [340, 303], [310, 310], [292, 335], [300, 358], [325, 372], [365, 370]];
const ONE_E = (dx, dy = 0) => [[dx + 480, 367 + dy], [dx + 515, 345 + dy], [dx + 532, 320 + dy], [dx + 525, 303 + dy], [dx + 500, 304 + dy], [dx + 470, 320 + dy], [dx + 450, 350 + dy], [dx + 440, 382 + dy], [dx + 447, 407 + dy], [dx + 470, 417 + dy], [dx + 510, 410 + dy], [dx + 545, 393 + dy], [dx + 580, 373 + dy]];
const WORDS = {
  dry: { font: 'Damion', text: 'Dry Run', paths: [
    [[113, 240], [150, 200], [200, 173], [255, 164], [295, 175], [318, 200], [329, 245], [318, 300], [285, 350], [245, 385], [200, 407], [160, 417], [137, 416]],
    [[137, 416], [142, 390], [165, 350], [200, 280], [231, 232]],
    [[406, 310], [393, 318], [384, 346], [364, 388], [344, 418]],
    [[376, 372], [392, 346], [414, 324], [445, 311], [474, 308], [482, 320], [468, 345], [442, 374], [424, 398], [432, 413], [460, 408], [495, 392], [540, 368]],
    [[566, 304], [547, 335], [526, 374], [517, 402], [530, 416], [558, 400], [590, 368], [627, 330], [656, 304]],
    [[660, 302], [632, 345], [607, 400], [582, 455], [546, 526]],
    [[584, 440], [597, 422], [640, 402], [698, 376]],
    [[814, 238], [838, 204], [880, 176], [932, 163], [975, 169], [1006, 193], [1015, 232], [1003, 270], [970, 302], [930, 318], [909, 326], [912, 352], [926, 388], [948, 412], [972, 418], [1004, 406], [1030, 394]],
    [[914, 240], [894, 276], [868, 330], [838, 392], [822, 420]],
    [[1082, 303], [1062, 332], [1042, 370], [1036, 402], [1053, 417], [1086, 406], [1122, 376], [1152, 336], [1174, 302]],
    [[1174, 302], [1160, 334], [1143, 374], [1138, 404], [1154, 418], [1184, 406], [1212, 392]],
    [[1256, 308], [1238, 346], [1218, 390], [1202, 420]],
    [[1226, 384], [1250, 346], [1288, 315], [1330, 304], [1346, 318], [1333, 350], [1310, 382], [1303, 406], [1320, 416], [1360, 396], [1408, 362]]] },
  one: { font: 'Damion', text: 'one?', paths: [
    [[185, 320], [163, 305], [130, 312], [103, 345], [90, 390], [100, 412], [125, 415], [155, 403], [180, 375], [191, 340], [188, 315], [195, 365], [220, 374], [262, 366], [285, 345], [298, 305]],
    [[298, 305], [283, 340], [262, 375], [245, 420]],
    [[245, 420], [262, 385], [290, 345], [330, 315], [370, 306], [379, 320], [372, 350], [355, 380], [346, 408], [360, 413], [390, 405], [420, 388], [450, 377], ...ONE_E(0)],
    [[640, 257], [670, 228], [700, 215], [730, 213], [741, 228], [732, 258], [700, 287], [660, 320], [634, 350]], [[625, 400], [607, 416]]] },
  ten: { font: 'Damion', text: 'One, then ten.', paths: [
    [[369, 217], [358, 190], [331, 172], [293, 166], [246, 175], [201, 207], [161, 255], [136, 310], [129, 355], [139, 390], [161, 410], [196, 415], [231, 408], [266, 385], [296, 345], [314, 300], [319, 255], [316, 220]],
    [[394, 308], [381, 340], [361, 375], [340, 420]],
    [[340, 420], [361, 378], [388, 340], [426, 312], [461, 306], [474, 315], [466, 350], [448, 380], [441, 405], [451, 415], [481, 408], [511, 393], [546, 378], [576, 368], [611, 345], [629, 320], [618, 303], [591, 305], [561, 320], [544, 350], [536, 385], [544, 408], [566, 417], [606, 408], [641, 393], [677, 373]],
    [[727, 404], [730, 425], [706, 466]],
    [[999, 213], [974, 260], [949, 310], [924, 360], [912, 395], [921, 415], [954, 405], [989, 385], [1019, 370]],
    [[907, 310], [1049, 307]],
    [[1118, 185], [1091, 240], [1061, 300], [1031, 360], [996, 420], [1021, 380], [1056, 335], [1096, 308], [1124, 310], [1126, 335], [1108, 375], [1096, 405], [1111, 416], [1151, 403], [1196, 368]],
    [...ONE_E(750)],
    [[1371, 305], [1356, 340], [1334, 378], [1316, 420]],
    [[1316, 420], [1334, 385], [1362, 345], [1399, 318], [1439, 306], [1452, 320], [1444, 350], [1426, 385], [1419, 408], [1434, 413], [1469, 400], [1504, 382], [1524, 376]],
    [[1695, 213], [1670, 260], [1645, 310], [1620, 360], [1608, 395], [1617, 415], [1650, 405], [1685, 385], [1715, 370]],
    [[1603, 310], [1745, 307]],
    [...ONE_E(1270)],
    [[1892, 305], [1876, 340], [1854, 378], [1836, 420]],
    [[1836, 420], [1854, 385], [1882, 345], [1920, 318], [1960, 306], [1972, 320], [1964, 350], [1946, 385], [1940, 408], [1954, 413], [1990, 400], [2024, 382], [2044, 376]],
    [[2085, 405], [2095, 408]]] },
  hood: { font: 'Mr Dafoe', text: 'hoodies', paths: [
    [[270, 183], [240, 195], [190, 250], [140, 310], [110, 350], [80, 395], [55, 422]], [[55, 422], [105, 365], [150, 335], [200, 312], [175, 335], [150, 365], [143, 400], [150, 412], [175, 405], [205, 385], [235, 370]],
    o1, o1.map(([x, y]) => [x + 131, y]),
    [[625, 312], [605, 303], [575, 312], [540, 340], [500, 378], [490, 405], [510, 408], [545, 392], [585, 355], [625, 310], [680, 255], [730, 210], [773, 168]],
    [[730, 212], [680, 258], [630, 312], [595, 350], [573, 385], [575, 415], [600, 412], [640, 390], [690, 360], [730, 320], [760, 307], [735, 325], [705, 362], [690, 395], [697, 416], [720, 417], [760, 395], [805, 373], [835, 358]], [[800, 245], [776, 264]],
    [[835, 360], [870, 362], [905, 340], [922, 315], [915, 300], [890, 302], [850, 335], [820, 370], [808, 400], [815, 419], [850, 418], [900, 398], [950, 365], [1000, 325], [1045, 304], [1050, 330], [1042, 365], [1030, 395], [990, 415], [965, 408], [953, 390]], [[1010, 408], [1040, 388], [1070, 378], [1145, 320]]] },
};
const catmull = (p, step = 3) => {
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c, n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); }
  }
  out.push(p[p.length - 1]); return out;
};
const built = {};
// S = arc length at each pixel, V = signed side (-1..1), D = distance to the outline
export function word(k) {
  if (built[k]) return built[k];
  const def = WORDS[k], w = Math.ceil(Math.max(...def.paths.flat().map((p) => p[0])) + 90), h = 620, cv = canvas(w, h), c = cv.getContext('2d', { willReadFrequently: true });
  c.font = `400 400px "${def.font}"`; c.fillText(def.text, 60, 430);
  const A = c.getImageData(0, 0, w, h).data, S = new Float32Array(w * h).fill(-1), V = new Float32Array(w * h), best = new Float32Array(w * h).fill(1e9);
  const pts = []; let s = 0;
  for (const [path, raw] of def.paths.entries()) {
    const q = catmull(raw);
    q.forEach(([x, y], i) => { if (i) s += Math.hypot(x - q[i - 1][0], y - q[i - 1][1]); const a = q[Math.max(0, i - 2)], b = q[Math.min(q.length - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; pts.push({ x, y, s, nx: -(b[1] - a[1]) / l, ny: (b[0] - a[0]) / l, start: i === 0, end: i === q.length - 1, path }); });
  }
  const R = 42;
  for (const p of pts) for (let y = Math.max(0, Math.floor(p.y - R)); y < Math.min(h, p.y + R); y++) for (let x = Math.max(0, Math.floor(p.x - R)); x < Math.min(w, p.x + R); x++) {
    const i = y * w + x; if (A[i * 4 + 3] < 4) continue; const dx = x - p.x, dy = y - p.y, d = dx * dx + dy * dy; if (d < best[i]) { best[i] = d; S[i] = p.s; V[i] = dx * p.nx + dy * p.ny; }
  }
  const D = new Float32Array(w * h); // two-pass distance to the edge
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : D[y * w + x]);
  for (let i = 0; i < w * h; i++) D[i] = A[i * 4 + 3] > 127 ? 1e3 : 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (D[y * w + x]) D[y * w + x] = Math.min(D[y * w + x], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.414, at(x + 1, y - 1) + 1.414);
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) if (D[y * w + x]) D[y * w + x] = Math.min(D[y * w + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.414, at(x - 1, y + 1) + 1.414);
  return (built[k] = { w, h, A, S, V, D, pts, len: s, cv, off: canvas(w, h) });
}
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export function ramp(stops, t) { if (t <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) return mix3(stops[i - 1][1], stops[i][1], (t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])); return stops[stops.length - 1][1]; }
// Writes the word up to arc length `tip`. `stops` colours it by distance behind the tip; the last colour is the settled one.
export function write(k, tip, stops, fade = 26) {
  const W = word(k), c = W.off.getContext('2d'), I = c.createImageData(W.w, W.h), D = I.data, reach = stops[stops.length - 1][0], lut = Array.from({ length: 257 }, (_, i) => ramp(stops, i / 256 * reach));
  for (let i = 0, p = 0; p < D.length; i++, p += 4) {
    const a = W.A[p + 3]; if (!a) continue; const d = tip - W.S[i]; if (d <= 0) continue;
    const q = lut[Math.min(256, d / reach * 256 | 0)]; D[p] = q[0]; D[p + 1] = q[1]; D[p + 2] = q[2]; D[p + 3] = a * cl(d / fade);
  }
  c.putImageData(I, 0, 0); return W.off;
}
// draws a word canvas so that the font has `size` px and the text starts at (x, baseline y)
export const put = (cv, x, y, size) => { const s = size / 400; g.imageSmoothingQuality = 'high'; g.drawImage(cv, x - 60 * s, y - 430 * s, cv.width * s, cv.height * s); };

// Embroidered version: raised satin stitch, lit from the upper left. ramp = [shadow, mid, light]
const embs = {};
export function embroidery(k, name, lo, md, hi, depth = 1) {
  if (embs[k + name]) return embs[k + name];
  const W = word(k), out = canvas(W.w, W.h), c = out.getContext('2d'), I = c.createImageData(W.w, W.h), P = I.data, Rr = 24, H = new Float32Array(W.w * W.h);
  for (let i = 0; i < H.length; i++) { const q = 1 - Math.min(1, W.D[i] / Rr); H[i] = W.D[i] ? Math.sqrt(Math.max(0, 1 - q * q)) * Rr : 0; }
  for (let y = 2; y < W.h - 2; y++) for (let x = 2; x < W.w - 2; x++) {
    const i = y * W.w + x, p = i * 4; if (!W.A[p + 3]) continue;
    const gx = (H[i + 2] - H[i - 2]) / 4, gy = (H[i + 2 * W.w] - H[i - 2 * W.w]) / 4, n = Math.hypot(gx, gy, 1), dif = (gx * .42 + gy * .62 + .66) / n;
    const st = W.S[i] + W.V[i] * .18, line = Math.sin(st * 1.55 + hash(Math.floor(st / 4)) * 2), t = cl(.5 + (dif - .62) * .95 * depth + line * .09 + (hash(Math.floor(st / 4.05) * 1.7) - .5) * .16);
    const q = t < .5 ? mix3(lo, md, t * 2) : mix3(md, hi, t * 2 - 1); P[p] = q[0]; P[p + 1] = q[1]; P[p + 2] = q[2]; P[p + 3] = W.A[p + 3];
  }
  c.putImageData(I, 0, 0);
  const small = canvas(W.w >> 1, W.h >> 1), sc = small.getContext('2d'); sc.imageSmoothingQuality = 'high'; sc.drawImage(out, 0, 0, small.width, small.height);
  return (embs[k + name] = [out, small]);
}
export const EMB = { white: [[212, 210, 204], [250, 249, 246], [255, 255, 255]], orange: [[176, 50, 14], [236, 86, 30], [250, 116, 54]] };
export function emb(k, color, x, y, size, { sh = .55, a = 1 } = {}) {
  const set = embroidery(k, color, ...EMB[color], .5), m = g.getTransform(), pick = Math.hypot(m.a, m.b) * size / 400 < .5 ? set[1] : set[0], s = size / 400, W = word(k);
  g.save(); g.globalAlpha *= a; g.imageSmoothingQuality = 'high';
  if (sh) { g.save(); g.shadowColor = `rgba(0,0,0,${sh})`; g.shadowBlur = size * .03 * Math.hypot(m.a, m.b); g.shadowOffsetX = size * .012 * m.a; g.shadowOffsetY = size * .026 * m.a; g.drawImage(pick, x - 60 * s, y - 430 * s, W.w * s, W.h * s); g.restore(); }
  else g.drawImage(pick, x - 60 * s, y - 430 * s, W.w * s, W.h * s);
  g.restore();
}
