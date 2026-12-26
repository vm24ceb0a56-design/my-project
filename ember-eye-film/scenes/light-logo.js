// Light-speed streaks, the dot that spins into a V, the logo "VYX." and its dot that becomes the text cursor (frames 51-105).
import { W, H, S, clamp, lerp, seg, hash, track, layer, rr } from '../kit.js';
import { STARS, TRAVEL, CORE_GLOW } from './light-data.js';
const CX = 638, CY = 359, TAU = Math.PI * 2, CREAM = [255, 243, 222], css = (c, a = 1) => `rgba(${c.map((v) => Math.round(v)).join(',')},${a})`;
const temp = layer(), clear = (g) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, 1920, 1080); g.scale(S, S); };
// average of n moments across the open shutter, painted on its own layer and then put on g
function blurred(g, f, span, n, paint, alpha = 1, tint = null) {
  clear(temp); temp.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { temp.save(); temp.globalAlpha = 1 / n; paint(temp, n > 1 ? f + ((i + .5) / n - .5) * span : f); temp.restore(); }
  if (tint) { temp.globalCompositeOperation = 'source-in'; temp.fillStyle = tint; temp.fillRect(0, 0, W, H); }
  g.save(); g.globalAlpha = alpha; g.drawImage(temp.c, 0, 0, W, H); g.restore();
}

// ---- streaks: every star runs outward at the same exponential speed; its near end is bright, the tail reaches out ahead of it
const EARLY = Array.from({ length: 46 }, (_, i) => [hash(i, 1) * 360, Math.log(385 + 380 * hash(i, 2)) + .524, .012 + .016 * hash(i, 3), 13, hash(i, 4) > .5 ? .85 : .3]);
export function streaks(g, f) {
  const a = track([[50.4, 0], [51, .06], [52, .36], [53, .72], [54, .9], [55, 1], [78, 1], [79, .32], [80, .1], [81, 0]], f); if (a <= 0) return;
  const go = f < 55 ? (f - 55) * .262 : track(TRAVEL, f); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(CX, CY);
  for (const [deg, phase, width, power, tint] of f < 55 ? [...STARS, ...EARLY] : STARS) {
    const blue = clamp(tint * 1.35 - .13, .2);
    const r = Math.exp(phase + go); if (r > 745 || r < 36) continue;
    const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), w = Math.max(.9, r * width * .62), o0 = clamp((r - 36) / 55), sum = Math.min(690, power * r ** .6 * 1.42), k = Math.min(244, sum / (1 + .62 + .38 * blue + blue)), col = [k * 1.04, k * (.64 + .36 * blue), k * blue * .97], end = r * 2.05;
    const p = g.createLinearGradient(c * r * .97, s * r * .97, c * end, s * end); p.addColorStop(0, css(col, 0)); p.addColorStop(.035, css(col, a)); p.addColorStop(.09, css(col, a * .92)); p.addColorStop(.35, css(col, a * .56)); p.addColorStop(.68, css(col, a * .24)); p.addColorStop(1, css(col, 0));
    g.strokeStyle = p; for (const [m, o] of [[1.75, .22], [1.25, .33], [.7, .45]]) { g.globalAlpha = o * o0; g.lineWidth = w * m; g.beginPath(); g.moveTo(c * r * .97, s * r * .97); g.lineTo(c * end, s * end); g.stroke(); }
  }
  g.restore();
}
const GLOW_KEYS = Object.entries(CORE_GLOW).map(([f, v]) => [+f, v.flat()]);
export function coreGlow(g, f) {
  const v = track(GLOW_KEYS, f), a = seg(f, 52, 53) * (1 - seg(f, 78, 79)); if (a <= 0) return; const p = g.createRadialGradient(CX, CY, 0, CX, CY, 420);
  for (let i = 0; i < v.length; i += 4) p.addColorStop(v[i] / 420, css([v[i + 1], v[i + 2], v[i + 3]])); p.addColorStop(1, 'rgb(0,0,0)');
  g.save(); g.globalAlpha = a; g.globalCompositeOperation = 'lighter'; g.fillStyle = p; g.fillRect(CX - 420, 0, 840, H); g.restore();
}

// ---- the V: one outline of 144 points, from a three-lobe drop (m = 0) to the letter (m = 1)
const EDGE = [[-111, -153], [-64, -153], [1, 70], [64, -153], [110, -153], [156, -153], [107, 0], [58, 153], [0, 153], [-57, 153], [-107, 0], [-158, -153], [-111, -153]].map((p) => p.map((v) => v / 306));
const along = (P, n) => { const d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return Array.from({ length: n }, (_, j) => { const s = d[d.length - 1] * j / n, i = Math.max(1, d.findIndex((v) => v > s)), k = (s - d[i - 1]) / (d[i] - d[i - 1]); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; }); };
const LETTER = [0, 2, 4, 6, 8, 10].flatMap((i) => along(EDGE.slice(i, i + 3), 24)), DROP = LETTER.map((_, i) => { const t = (-150 + i * 2.5) * Math.PI / 180, r = .42 * (1 + .16 * Math.cos(3 * (t - Math.PI / 2))); return [r * Math.cos(t), r * Math.sin(t)]; });
// x, y, height, angle, shape
const SPIN = [[56.5, [638, 359, 1, -480, 0]], [57, [638, 359, 4, -478, 0]], [58, [638, 359, 10, -472, 0]], [59, [638, 359, 19.4, -463, 0]], [60, [638.3, 359, 29.1, -454.3, 0]], [61, [638.2, 359, 40.9, -447.6, 0]], [62, [638.2, 359, 55.1, -440, 0]], [63, [638.3, 359, 71.6, -430, 0]], [64, [638.2, 359, 91.8, -421, .01]], [65, [638.4, 358.6, 117, -404.2, .03]], [66, [639, 358, 143.8, -375.2, .16]], [67, [640, 357.7, 169.3, -334.9, .34]], [68, [640, 357.7, 199.2, -292, .64]], [69, [638.5, 357, 225.1, -252.6, .9]], [70, [636.5, 355, 251, -211, 1]], [71, [638.4, 355.3, 289.6, -167.4, 1]], [72, [640.4, 356, 321.9, -126.5, 1]], [73, [641.3, 357.1, 355.2, -92.8, 1]], [74, [641.7, 359.4, 381.2, -62.5, 1]], [75, [641.1, 360.6, 392.4, -35.7, 1]], [76, [640.1, 359.9, 360.6, -18.4, 1]], [77, [638.6, 360.2, 293.8, -7.4, 1]], [78, [566, 358.5, 212, -2.5, 1]], [79, [426, 359, 192, 0, 1]]];
function vPath(g, f) { const [x, y, s, deg, m] = track(SPIN, f), t = deg * Math.PI / 180, c = Math.cos(t) * s, n = Math.sin(t) * s; g.beginPath(); for (let i = 0; i < 144; i++) { const a = lerp(DROP[i][0], LETTER[i][0], m), b = lerp(DROP[i][1], LETTER[i][1], m); g.lineTo(x + a * c - b * n, y + a * n + b * c); } g.closePath(); }
const OLD = [[251, 213, 131], [240, 158, 68], [214, 104, 31], [140, 54, 19], [84, 27, 8]];
export function spinV(g, f) {
  const gone = 1 - seg(f, 78, 79), show = seg(f, 56.4, 57); if (gone <= 0 || show <= 0) return;
  const gap = track([[69, 1.2], [70, 1.3], [72, 1.4], [73, 1.15], [74, 1.12], [75, 1], [76, .87], [77, .8]], f), open = f < 75 ? .26 : .34;
  for (let k = 5; k >= 1; k--) { const at = f - k * gap; if (at < 61) continue; const a = (k === 5 ? .35 : k === 4 ? .9 : .97) * gone * (f > 77.4 ? .93 : 1);
    if (k === 1) { g.save(); g.shadowColor = 'rgba(255,140,30,.55)'; g.shadowBlur = 34 * S; g.globalAlpha = a * .75; g.fillStyle = css(OLD[1]); vPath(g, at); g.fill(); g.restore(); }
    blurred(g, at, open, 15, (l, t) => { vPath(l, Math.min(t, 77.05)); l.fillStyle = '#fff'; l.fill(); }, a, css(OLD[k - 1])); }
  if (f < 77.45) blurred(g, f, open, f > 65 ? 15 : 5, (l, t) => { vPath(l, Math.min(t, 77.2)); l.fillStyle = '#fff'; l.fill(); }, show, 'rgb(255,254,241)');
  else { blurred(g, f, .55, 15, (l, t) => { vPath(l, clamp(t, 77, 79)); l.fillStyle = 'rgb(255,250,240)'; l.fill(); }, .95 * gone); if (f < 78.6) { g.save(); g.globalAlpha = .08 * gone; vPath(g, 79); g.fillStyle = '#fff'; g.fill(); g.restore(); } }
}

// ---- the logo at rest: letters as measured polygons, height 173, baseline y 446
const HV = 173, POLY = { V: LETTER.length && EDGE.map(([x, y]) => [x * HV, y * HV]), Y: [[-85.6, -86.5], [-32, -86.5], [0, -24], [32, -86.5], [85.6, -86.5], [23.7, 24], [23.7, 86.5], [-23.7, 86.5], [-23.7, 24]], X: [[-76, -86.5], [-19, -86.5], [1, -42], [21, -86.5], [76, -86.5], [31, -2], [79, 86.5], [21, 86.5], [0, 41], [-22, 86.5], [-79, 86.5], [-30, -2]] };
export const poly = (g, name, x, y, s) => { g.beginPath(); for (const [a, b] of POLY[name]) g.lineTo(x + a * s, y + b * s); g.closePath(); g.fill(); };
const SIZE = [[78, 1.2], [79, 1.11], [80, 1.083], [81, 1.066], [82, 1.055], [83, 1.045], [84, 1.036], [85, 1.03], [86, 1.022], [87, 1.013], [88, 1.009], [90, 1], [96, 1.004], [97, 1.012], [98, 1.034], [99, 1.074], [100, 1.162], [101, 1.36], [102, 1.82], [103, 3.4], [104, 9.6], [105, 26]];
const PLACE = { V: [[79, 426], [80, 430.5], [81, 434], [82, 437], [83, 439.5], [84, 441.5], [85, 443.5], [86, 445], [87, 446], [88, 447], [90, 448], [96, 447.5]], Y: [[78, 470], [79, 527], [80, 565], [81, 590], [82, 604.5], [83, 614], [84, 618], [85, 619.5], [96, 619]], X: [[79, 545], [80, 596], [81, 664], [82, 713], [83, 745], [84, 768], [85, 779], [86, 784], [88, 785.5], [96, 785]] };
const PAN = [[96, 785], [97, 783.5], [98, 781], [99, 775], [100, 763.5], [101, 736], [102, 651], [103, 375], [104, -455], [105, -2300]], AMBER = [247, 174, 63];
const COLORS = { X: [79, [150, 70, 20, 0], [178, 104, 40, .82], [236, 180, 106, 1], [248, 208, 156, 1], [252, 224, 186, 1], [254, 236, 208, 1], [...CREAM, 1]], Y: [78, [220, 170, 100, 0], [226, 180, 112, .97], [250, 218, 166, 1], [254, 230, 198, 1], [254, 237, 213, 1], [...CREAM, 1]] };
// one letter in white (the colour goes on after the motion blur); its colour at frame f
function letter(g, f, name) { const s = track(SIZE, f), y = f < 90 ? lerp(446.5, 454.5, clamp((s - 1) / .11)) - HV * s / 2 : 446.5 - HV * s / 2; g.fillStyle = '#fff'; poly(g, name, f > 96 ? track(PAN, f) + (track(PLACE[name], 96) - 785) * s : track(PLACE[name], f), y, s); }
const tone = (name, f) => (name === 'V' ? [...CREAM, 1] : track(COLORS[name].slice(1).map((c, i) => [COLORS[name][0] + i, c]), f)), letters = (g, f) => { for (const n of 'XYV') letter(g, f, n); };
const dotAt = (f) => ({ x: track([[96, 898.5], [98, 898], [99, 897.5], [100, 896], [101, 890], [102, 861.5], [103, 762], [104, 648], [105, 640]], f), y: track([[96, 430.5], [100, 430.5], [101, 428.5], [102, 421.5], [103, 392], [104, 362], [105, 361]], f), w: track([[89.4, 0], [90, 3], [91, 11], [92, 23], [93, 32], [94, 38], [95, 40.5], [97, 39], [100, 39], [101, 38.5], [102, 27], [103, 20], [104, 15], [105, 15]], f), h: track([[89.4, 0], [90, 3], [91, 11], [92, 23], [93, 32], [94, 38], [95, 40.5], [97, 39], [100, 39], [101, 75], [102, 152], [103, 196], [104, 210], [105, 211]], f) });
const DOT_GLOW = [[0, 175, 105, 32], [18, 160, 94, 28], [24, 143, 82, 23], [34, 111, 61, 20], [46, 87, 44, 12], [60, 76, 36, 11], [80, 62, 28, 9], [100, 49, 19, 6], [120, 35, 12, 4], [140, 22, 6, 1], [170, 5, 0, 1], [190, 0, 0, 0]];
function radial(g, x, y, rx, ry, stops, a) { if (a <= 0) return; const R = stops[stops.length - 1][0], p = g.createRadialGradient(0, 0, 0, 0, 0, R); for (const [r, ...c] of stops) p.addColorStop(r / R, css(c)); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.translate(x, y); g.scale(rx, ry); g.fillStyle = p; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); }
const ROOM = [[0, 74, 22, 6], [60, 72, 22, 6], [100, 68, 22, 7], [139, 58, 17, 5], [179, 46, 12, 4], [219, 37, 8, 4], [259, 26, 6, 2], [299, 16, 3, 1], [339, 9, 1, 0], [375, 0, 0, 0]], HOT = [[0, 104, 54, 10], [22, 78, 38, 7], [55, 42, 17, 3], [105, 14, 5, 1], [170, 0, 0, 0]], HALO = [[0, 40, 15, 3], [90, 36, 13, 3], [130, 14, 4, 1], [180, 0, 0, 0]];
// the light behind the resting logo is redder than at the flash: share of red and of green that stays
const REST = [[83, [1, 1]], [84, [.93, .72]], [86, [.86, .62]], [88, [.83, .59]], [90, [.78, .54]], [94, [.75, .5]], [97, [.76, .5]], [99, [.83, .58]], [101, [.95, .85]], [102, [1, 1]]];
function room(g, f) {
  const [red, green] = track(REST, f), rest = (stops) => stops.map(([d, r, v, b]) => [d, r * red, v * green, b * red]);
  const a = track([[78, 0], [79, .9], [80, .74], [81, .66], [83, .5], [86, .38], [90, .33], [96, .28], [100, .22], [102, .2], [103, .12], [104, 0]], f), hot = track([[78, 0], [79, 1], [80, .8], [81, .45], [82, .28], [83, .16], [85, .05], [87, 0]], f);
  radial(g, CX, CY, 1.68, 1, rest(ROOM), a); radial(g, CX, CY, 1.45, .95, HOT, hot);
  radial(g, f > 96 ? track([[96, 620], [100, 590], [101, 560], [102, 470], [103, 300]], f) : lerp(480, 620, seg(f, 79, 84)), CY, 2.1, 1.05, rest(HALO), track([[78, 0], [79, .8], [82, 1], [86, .8], [90, .5], [96, .4], [102, .35], [103, .15], [103.8, 0]], f));
  const l = track([[78, 0], [79, 1], [80, 1], [81, .96], [83, .72], [86, .34], [88, .24], [90, .14], [93, .05], [96, 0]], f); if (l <= 0) return;
  const half = track([[78, 300], [79, 520], [80, 610], [81, 690], [83, 760], [86, 760]], f), p = g.createLinearGradient(CX - half, 0, CX + half, 0); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = l;
  for (const [t, o] of [[0, 0], [.18, .2], [.42, .5], [.62 / 1.24, 1], [.58, .5], [.82, .2], [1, 0]]) p.addColorStop(t, `rgba(172,116,66,${o})`); g.fillStyle = p; g.fillRect(CX - half, CY - 1.6, half * 2, 1.2); g.fillRect(CX - half, CY - .9, half * 2, 1.8); g.globalAlpha = l * .3; g.fillRect(CX - half, CY - 3.6, half * 2, 6.6); g.restore();
}
export function logo(g, f) {
  if (f < 78) return; const only = f >= 103.999, d = dotAt(f), fast = f > 97;
  if (!only) { room(g, f); const s = Math.min(1, d.w / 40); radial(g, d.x, d.y, track([[89, .1], [90, .12], [91, .42], [92, .66], [93, .84], [94, .97], [95, 1], [100, 1], [102, 1], [103, .84], [104, .74], [105, .8]], f), track([[89, .1], [90, .12], [91, .42], [92, .66], [93, .84], [94, .97], [95, 1], [100, 1], [101, 1.05], [102, 1.1], [103, 1.16], [104, 1.15], [105, 1.2]], f), DOT_GLOW, f < 91 ? s * 2 : track([[102, 1], [103, .84], [104, .72]], f)); }
  if (f > 78.4) { const a = seg(f, 78.4, 79) * track([[103, 1], [103.5, .62], [104, .27], [104.6, .08], [105, 0]], f), n = fast ? (f > 100.5 ? 51 : 15) : f < 88 ? 15 : 1;
    if (f > 86) blurred(g, f, .42, n, letters, a, css(CREAM)); else for (const l of 'XYV') { const c = tone(l, f); if (c[3] > 0) blurred(g, f, .5, l === 'V' ? 1 : 15, (t, at) => letter(t, at, l), a * c[3], css(c.slice(0, 3))); }
    // the dot lights the nearest letter
    if (f > 90 && !only) { clear(temp); letters(temp, f); temp.globalCompositeOperation = 'source-in'; const R = 150, p = temp.createRadialGradient(d.x, d.y, 0, d.x, d.y, R), k = Math.min(1, d.w / 40) * track([[101, 1], [102, .8], [103, 0]], f); p.addColorStop(0, `rgba(240,178,120,${.7 * k})`); p.addColorStop(.4, `rgba(243,196,150,${.55 * k})`); p.addColorStop(1, 'rgba(255,243,222,0)'); temp.fillStyle = p; temp.fillRect(0, 0, W, H); g.save(); g.globalAlpha = a; if (f < 102.6) g.drawImage(temp.c, 0, 0, W, H); g.restore(); } }
  if (!only && d.w > 0) blurred(g, f, .42, f > 100 ? 51 : 1, (l, t) => { const q = dotAt(t); l.fillStyle = '#fff'; rr(l, q.x - q.w / 2, q.y - q.h / 2, q.w, q.h, Math.min(q.w, q.h) / 2 * (t > 100 ? track([[100, 1], [101, .8], [102, .45], [104, .35], [105, 1]], t) : 1)); l.fill(); }, 1, css(track([[100, AMBER], [102, [249, 183, 83]], [103, [250, 187, 90]]], f)));
}
