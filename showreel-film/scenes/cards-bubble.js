// White glass bubble over "Create any" that shrinks to a plus button; icons pop and swap in the line (633-682)
import { layer, track, clamp, lerp, seg } from '../kit.js';
import { put, wide, fill, lin, rad } from './cards-util.js';
const T = { f: 'Inter Tight', w: 500, ls: -.2 }, INK = '#1b1b1c', SIZE = 40;
const BALL = [[633, [221, 553]], [634, [188, 504]], [635, [157, 452]], [636, [148, 436]], [637, [139, 422]], [638, [131.5, 411]], [639, [121, 396]], [640, [115, 386]], [641, [110, 380]], [642, [107, 372]], [643, [101, 361]], [645, [93, 353.5]], [648, [84, 339]], [650, [81, 334]], [652, [78, 326]], [652.95, [77, 324]]];
const BALL2 = [[653, [68, 311]], [654, [67.5, 311]], [656, [69.5, 310]], [658, [75, 306.5]], [660, [78.5, 303]], [664, [81, 301.5]], [670, [82.5, 301]], [676, [82.5, 301]], [682, [80, 302]]];
const words = layer(), glass = layer();

// inside the ball: a flat middle, then a rim that lifts the picture steeply upwards, so letters run down the sides and come back small at the foot
const lift = (q) => { const t = clamp((q - .725) / .175); return .87 * t * t * (3 - 2 * t); };
function lens(cx, cy, r) {
  const x0 = Math.max(0, Math.floor((cx - r) * 1.5)), y0 = Math.max(0, Math.floor((cy - r) * 1.5)), w = Math.min(1920 - x0, Math.ceil(r * 3) + 1), h = Math.min(1080 - y0, Math.ceil(r * 3) + 1); if (w < 1 || h < 1) return;
  const src = words.getImageData(0, 0, 1920, 1080).data, im = glass.createImageData(w, h), al = (x, y) => (x < 0 || y < 0 || x > 1919 || y > 1079 ? 0 : src[(y * 1920 + x) * 4 + 3]);
  const get = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j; return (al(i, j) * (1 - a) + al(i + 1, j) * a) * (1 - b) + (al(i, j + 1) * (1 - a) + al(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (const [ox, oy] of [[.17, .33], [.5, .83], [.83, .5], [.5, .17]]) { const u = ((x0 + x + ox) / 1.5 - cx) / r, v = ((y0 + y + oy) / 1.5 - cy) / r, q = Math.hypot(u, v); if (q >= .985) continue; const h = lift(q), ny = q < 1e-4 ? 0 : v / q; s += get((cx + u * r * (1 - .1 * h)) * 1.5, (cy + (v - h * (ny > 0 ? ny : ny * .16)) * r + 5) * 1.5); }
    const p = (y * w + x) * 4; im.data[p] = im.data[p + 1] = 26; im.data[p + 2] = 27; im.data[p + 3] = s / 4; }
  glass.setTransform(1, 0, 0, 1, 0, 0); glass.clearRect(0, 0, 1920, 1080); glass.putImageData(im, x0, y0); return true; }

function ball(g, r, cy, plus, text) {
  const cx = 640, flat = lerp(1.01, 1.025, seg(r, 90, 150)); const shape = (k = 1) => { g.beginPath(); g.ellipse(cx, cy, r * flat * k, r * k, 0, 0, 7); };
  g.save(); g.shadowColor = `rgba(70,70,70,${lerp(.17, .33, seg(r, 80, 160))})`; g.shadowBlur = lerp(20, 24, seg(r, 80, 160)) * 1.5; g.shadowOffsetX = r * .17 * 1.5; g.shadowOffsetY = r * .13 * 1.5; g.fillStyle = '#fcfcfc'; shape(.97); g.fill(); g.restore();
  g.save(); g.fillStyle = 'rgba(255,255,255,.55)'; shape(1.008); g.fill(); g.fillStyle = '#f3f3f3'; shape(); g.fill(); shape(); g.clip();
  g.fillStyle = rad(g, cx + r * .1, cy + r * .1, r * 1.14, [[0, '#fdfdfd'], [.66, '#fcfcfc'], [.84, '#f6f6f6'], [.96, '#e9e9e9'], [1, '#e4e4e4']]); g.fillRect(cx - 260, cy - 260, 520, 520); g.save(); g.filter = `blur(${r * .06}px)`; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = r * .08; g.beginPath(); g.ellipse(cx, cy, r * .8, r * .78, 0, -2.6, -.7); g.stroke(); g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(cx + r * .12, cy + r * .2, r * .8, r * .7, 0, 0, 7); g.fill(); g.restore();
  if (plus > 0) { g.strokeStyle = `rgba(28,28,28,${plus})`; const L = track([[70, 21.5], [82, 26], [101, 34]], r); g.lineWidth = 3.4; g.beginPath(); g.moveTo(cx - L, cy); g.lineTo(cx + L, cy); g.moveTo(cx, cy - L); g.lineTo(cx, cy + L); g.stroke(); }
  if (text && lens(cx, cy, r)) g.drawImage(glass.c, 0, 0, 1280, 720); g.restore(); }

const glyph = (s, c, w = 500, f = 'Inter') => (g, h) => { g.textBaseline = 'middle'; g.textAlign = 'center'; g.font = `${w} ${h}px ${f}`; g.fillStyle = c; g.fillText(s, 0, 0); };
function flower(g, d) { const r = d / 2; for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9; g.fillStyle = rad(g, r * .66 * Math.cos(a), r * .66 * Math.sin(a), r * .38, [[0, '#7db6fb'], [.65, '#8cc0fd'], [1, '#aed4ff']]); g.beginPath(); g.arc(r * .68 * Math.cos(a), r * .68 * Math.sin(a), r * .32, 0, 7); g.fill(); }
  g.fillStyle = rad(g, -r * .15, -r * .2, r * .72, [[0, '#a9d2ff'], [.7, '#79b1f8'], [1, '#86bbfb']]); g.beginPath(); g.arc(0, 0, r * .64, 0, 7); g.fill(); g.fillStyle = rad(g, -r * .1, -r * .16, r * .46, [[0, '#b9dbff'], [.75, '#8cbffb'], [1, '#6ea8f3']]); g.beginPath(); g.arc(0, 0, r * .42, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = r * .08; g.lineCap = 'round'; g.beginPath(); for (const x of [-.12, .14]) { g.moveTo(r * x, -r * .14); g.lineTo(r * x, r * .16); } g.stroke(); }
function zig(g, h) { const w = h * .72; g.fillStyle = '#16b3dc'; g.beginPath(); for (const [x, y] of [[-.5, -.5], [.5, -.46], [.5, -.12], [.02, .16], [.5, .14], [.48, .5], [-.5, .46], [-.5, .12], [-.04, -.15], [-.5, -.14]]) g.lineTo(x * w, y * h); g.fill(); }
function pad(g, w) { const k = w / 68; g.scale(k, k); g.strokeStyle = '#c03a55'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-24, -19); g.quadraticCurveTo(-18, -23, -9, -22); g.moveTo(9, -22); g.quadraticCurveTo(18, -23, 25, -18); g.stroke(); g.fillStyle = lin(g, 0, -20, 0, 22, [[0, '#eeeeea'], [.6, '#dcdcd6'], [1, '#bdbdb6']]); g.beginPath(); g.moveTo(-22, -18); g.quadraticCurveTo(0, -14, 22, -18); g.quadraticCurveTo(33, -14, 34, 14); g.quadraticCurveTo(33, 24, 25, 20); g.quadraticCurveTo(17, 8, 0, 9); g.quadraticCurveTo(-17, 8, -25, 20); g.quadraticCurveTo(-33, 24, -34, 14); g.quadraticCurveTo(-33, -14, -22, -18); g.fill();
  for (const [x, y, r, c] of [[-18, -7, 5.5, '#4b4c4c'], [10, 2, 5, '#4b4c4c'], [-9, 2, 4.4, '#4b4c4c'], [18, -12, 2.4, '#e8b92e'], [23, -7, 2.4, '#d2423c'], [13, -7, 2.4, '#3c7fd2'], [18, -2, 2.4, '#3fa35a'], [0, -8, 2.2, '#9a9a96'], [-5, -9, 1.2, '#8b8b88'], [5, -9, 1.2, '#8b8b88']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
// [x, y, size, turn] at frame; drawn back to front
const ITEMS = [
  [glyph('@', '#a7a7a7'), [[653.9, [610, 393, 26]], [654, [610, 395, 28]], [656, [608, 405, 36]], [657, [606, 415, 42]], [658, [602, 428, 46]], [660, [589, 463, 54]], [661, [587, 473, 56]], [662, [585, 480, 57]], [664, [579, 495, 59]], [667, [576, 503, 60]], [670, [575, 503, 58]], [672, [582, 480, 47]], [673, [587, 467, 41]], [674, [593, 453, 38]], [675, [599, 440, 32]], [676, [605, 428, 25]], [677, [608, 423, 18]], [678, [611, 419, 12]], [680, [613, 416, 0]]]],
  [glyph('a', '#c6f51d', 800), [[653.9, [603, 390, 38]], [656, [603, 390, 41]], [656.8, [603, 390, 40]]], 656.85],
  [glyph('/', '#161616'), [[653.9, [622, 392, 43]], [656, [622, 392, 48]], [658, [627, 395, 60]], [660, [629, 396, 69]], [660.8, [630, 397, 30]]], 660.85],
  [glyph('}', '#7241ec', 600), [[653.9, [647, 391, 32]], [656, [653, 391, 37]], [658, [663, 394, 48]], [660, [672, 390, 54]], [661, [672, 396, 57]], [662, [671, 400, 59]], [663, [672, 420, 60]], [664, [675, 446, 61]], [666, [677, 462, 63]], [667, [679, 468, 63]], [670, [678, 478, 64]], [674, [678, 480, 64]], [675, [679, 472, 57]], [676, [682, 443, 44]], [677, [682, 432, 35]], [678, [683, 425, 28]], [679, [683, 420, 22]], [680, [685, 412, 16]], [681, [685, 411, 11]], [682, [685, 411, 6]], [683, [685, 411, 0]]]],
  [flower, [[657.2, [595, 400, 0, 1.7]], [658, [595, 400, 22, 1.7]], [659, [593, 402, 38, 1.6]], [660, [590, 403.5, 52, 1.5]], [662, [585, 403.5, 63, 1.35]], [664, [578, 403.5, 73, .1]], [667, [570, 405, 80, 1.25]], [670, [570, 406, 84, 1.05]], [672, [570, 406, 84, .6]], [674, [570, 406, 83, .35]], [676, [571, 406, 82, .15]], [678, [573, 406, 80, .05]], [680, [573, 404.5, 74, 0]], [682, [574, 403.5, 66, 0]], [683, [574, 403, 62, 0]]]],
  [zig, [[660.5, [634, 405, 0]], [661, [634, 405, 18]], [662, [634, 403, 32]], [663, [635, 403, 44]], [664, [636, 403, 54]], [667, [636, 404, 52]], [670, [636, 406, 42]], [672, [636, 406, 44]], [674, [636, 406, 44]], [676, [636, 407, 38]], [678, [636, 407, 32]], [679, [635, 407, 27]], [680, [635, 406, 12]], [681, [635, 406, 4]], [682, [635, 406, 0]]]],
  [pad, [[659.2, [690, 418, 0]], [660, [688, 416, 32]], [661, [687, 412, 46]], [662, [688, 409, 53]], [664, [690, 405, 66]], [667, [690, 405, 68]], [674, [690, 406, 68]], [676, [695, 408, 62]], [677, [696, 409, 58]], [678, [698, 410, 54]], [679, [700, 412, 50]], [680, [707, 416, 42]], [681, [710, 421, 32]], [682, [716, 426, 18]], [683, [718, 429, 6]]]]];
const LEFT = [[654, 445], [656, 431], [657, 415], [658, 401], [660, 379], [661, 374], [662, 371], [664, 364], [667, 360], [670, 358], [674, 358], [676, 361], [678, 364], [679, 367], [680, 373], [681, 378], [682, 382], [683, 386]];
const RIGHT = [[654, 671], [656, 679], [657, 690], [658, 700], [660, 718], [661, 721], [662, 722], [664, 728], [667, 730], [670, 732], [674, 731], [676, 727], [678, 724], [680, 719], [681, 715], [682, 712], [683, 709]];
const GROW = [[654, 1], [656, 1.04], [658, 1.11], [660, 1.155], [662, 1.18], [664, 1.2], [670, 1.21], [676, 1.21], [678, 1.2], [680, 1.185], [682, 1.165], [683, 1.15]];

function draw(g, f) {
  fill(g, '#efefef'); const w = words; w.setTransform(1, 0, 0, 1, 0, 0); w.clearRect(0, 0, 1920, 1080); w.setTransform(1.5, 0, 0, 1.5, 0, 0);
  if (f < 653) { const show = f >= 634.6; if (show) put(w, 'Create any', 531, 404.5, SIZE, INK, { ...T, sx: 215 / wide(w, 'Create any', SIZE, T) });
    const [r, cy] = track(BALL, f); if (show) { g.save(); g.beginPath(); g.rect(0, 0, 1280, 720); g.ellipse(640, cy, r * .96, r * .96, 0, 0, 7); g.clip('evenodd'); if (f > 641.5) g.drawImage(w.c, 0, 0, 1280, 720); g.restore(); }
    return ball(g, r, cy, track([[640, 0], [641, .08], [643, .17], [648, .3], [652.9, .46]], f), show); }
  const [r, cy] = track(BALL2, f); ball(g, r, cy, .86, false); const k = 176 / wide(g, 'mini-app', SIZE, T), o = { ...T, sx: k };
  if (f < 654) { put(g, 'Create any mini-app', 445, 404.5, SIZE, INK, { ...T, sx: 401 / wide(g, 'Create any mini-app', SIZE, T) }); return; }
  const s = track(GROW, f); for (const [t, x] of [['Create', track(LEFT, f)], ['mini-app', track(RIGHT, f)]]) { g.save(); g.translate(x, 391 + 13.5 * s + (s - 1) * 12); g.scale(s, s); put(g, t, 0, 0, SIZE, INK, o); g.restore(); }
  for (const [paint, keys, until] of ITEMS) { if (f < keys[0][0] || until && f > until) continue; const v = track(keys.map(([a, b]) => [a, [...b, 0].slice(0, 4)]), f); if (v[2] < .4) continue; g.save(); g.translate(v[0], v[1]); g.rotate(v[3]); paint(g, v[2]); g.restore(); } }
export const scenes = [{ from: 633, to: 683, draw }];
