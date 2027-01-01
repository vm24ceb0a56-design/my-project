// Overlays of the first half: dot grid, pixel ring, block reveal, light pieces, corner text, data pixels on the tool.
import { seg, clamp, track, hash, rect, poly, pixels, scramble, line, rgb } from './kit.js';
import { snap, columns, behind, marks, cells } from './glitch.js';
const DATA = [235, 235, 238];
function dots(g, src, f) {
  const cx = track([[124, 150], [128, 480], [132, 700], [136, 860], [144, 1130], [152, 1230], [157, 1330]], f), cy = track([[124, 120], [132, 150], [136, 220], [144, 440], [152, 620], [157, 760]], f), r = track([[124, 420], [128, 560], [136, 560], [144, 440], [152, 330], [157, 200]], f);
  behind(g, src, (v) => { for (let y = 45; y < 720; y += 57.4) for (let x = 38; x < 1280; x += 57.4) { const a = 1 - seg(Math.hypot((x - cx) * .85, y - cy), r * .45, r); if (a > .02) { v.fillStyle = rgb([255, 255, 255], a * .85); v.beginPath(); v.arc(x, y, 2, 0, 7); v.fill(); } } });
}
export function side(g, f) {
  const n = Math.floor(f); if (f < 157) dots(g, snap(g), f);
  if (n === 124) { [['#4d4144', '#40373c'], ['#eee6b4', '#e8dc8c'], ['#4f4f53', '#47474b'], ['#644062', '#6a2c5e']].forEach((c, i) => { const x = 483 + i * 77, q = g.createLinearGradient(x, 0, x + 77, 0); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.fillRect(x, 300, 77.4, 12); }); pixels(g, [[483, 382, 1], [509, 382, 1], [535, 382, .9], [526, 382, .35], [588, 382, .15], [623, 382, .2], [640, 382, .9], [648, 389, .5], [656, 382, .85, 2]], DATA); }
  if (n === 125) pixels(g, [[438, 382, 1], [483, 382, .5], [535, 382, .9, 2], [569, 382, 1], [587, 382, .95], [587, 389, .4], [623, 382, 1]], DATA);
  if (n < 126) { scramble(g, 674, 395, 12, 61, 'rgba(235,235,238,.85)', 13); scramble(g, 466, 342, 8, 62, 'rgba(235,235,238,.35)', 13); }
  if (n === 159) { g.save(); g.translate(620, 394); g.rotate(-.41); g.scale(.43, .43); ring(g, '#fff'); g.restore(); }
  if (n >= 160) invertRing(g, [[0, 720, 0]]);
}
const CW = 32.35, CH = 18.1;
function ring(g, fill) { // a coarse pixel ring with two bent bars, centred on 0,0
  g.beginPath(); const put = (i, j, w = 1, h = 1) => g.rect(i * CW - CW / 2, j * CH - CH / 2, CW * w + .3, CH * h + .3); // one path, so overlaps invert only once
  for (let j = -12; j <= 12; j++) for (let i = -7; i <= 7; i++) { const d = Math.hypot(i / 7.35, j / 12.55); if (d <= 1 && d > .855) put(i, j); }
  put(0, -8, 1, 8); put(0, -1, 5, 2); put(-5, 1, 5); put(-1, 2, 2); put(0, 2, 1, 7); g.fillStyle = fill; g.fill();
}
function invertRing(g, slices) { for (const [y0, y1, dx, fill = '#fff', op = 'difference'] of slices) { g.save(); g.beginPath(); g.rect(0, y0, 1280, y1 - y0); g.clip(); g.translate(640 + dx, 360); g.globalCompositeOperation = op; ring(g, fill); g.restore(); } }
export function mech(g, f) {
  const n = Math.floor(f); if (n === 162) invertRing(g, [[0, 720, 0]]);
  if (n === 163) invertRing(g, [[0, 302, 0], [302, 416, 0, '#fff', 'source-over'], [416, 720, 0]]);
  if (n === 164 || n === 165) { const q = g.createLinearGradient(0, 125, 0, 228); q.addColorStop(0, '#4f9ad8'); q.addColorStop(.55, '#8fe0fb'); q.addColorStop(1, '#f2ffff'); invertRing(g, [[0, 251, 0], [498, 600, 60, q, 'source-over']]); }
  if (n === 166) invertRing(g, [[0, 251, 0]]);
}
const REVEAL = [ // white blocks behind the glasses: [first frame, end, cells]
  [204, 206, [[330, 356, 411, 500], [374, 498, 544, 720], [764, 256, 893, 720], [484, 344, 632, 470], [540, 470, 590, 498]]],
  [206, 208, [[330, 356, 420, 500], [374, 498, 540, 720], [540, 416, 590, 500], [720, 256, 894, 720], [470, 256, 632, 336]]],
  [208, 210, [[462, 256, 892, 556], [540, 416, 590, 498], [374, 500, 440, 640]]]];
const LIGHT = '#ffffff', DARK = '#17181b', STEP = 18.6;
function revealBlocks(g, src, n, k) {
  if (n < 206) {
    columns(g, src, 620, 308, 735, 411, { w: 11.5, from: 372, dx: 60 }); columns(g, src, 735, n < 203 ? 373 : 376, 830, n < 203 ? 411 : 413, { w: 9.2, from: 350 });
    columns(g, src, 701, 411, 830, 463, { from: 400, alpha: .55 }); rect(g, 701, 411, 830, 463, 'rgba(96,92,106,.45)');
    columns(g, src, 392, 411, 411, 463, { w: 9.5 }); rect(g, 411, 308, 480, 340, 'rgba(240,240,243,.6)'); rect(g, 555, 471, 600, 590, 'rgba(240,240,243,.4)'); rect(g, 610, 370, 690, 470, 'rgba(240,240,243,.35)');
    if (n >= 203) columns(g, src, 555, 284, 736, 310, { w: 9.2, alpha: .9 });
  }
  if (n < 208) columns(g, src, 467, 471, 554, 514, { w: 14.5, from: 500, alpha: .7 * Math.min(1, k + .3) });
  if (n < 205) for (const [y0, y1] of [[514, 566], [566, 638], [638, 720]]) columns(g, src, 424, y0, 536, y1, { w: 11.2, alpha: .5 * k });
  if (n < 204) columns(g, src, 704, 560, 830, 632, { alpha: .5 });
}
function revealMarks(g, n) {
  if (n < 210) marks(g, 411, 226, 868, 292, STEP, 3, (x, y, h) => (h < .62 ? [LIGHT, .5 + .4 * h] : null));
  if (n < 206) { marks(g, 845, 300, 868, 560, STEP, 4, (x, y, h) => (h < .7 ? [LIGHT, .7] : null)); marks(g, 376, 320, 412, 560, STEP, 5, (x, y, h) => (h < .5 ? [LIGHT, .5] : null)); }
  marks(g, 437, 484, 536, n < 206 ? 716 : 560, STEP, 6, (x, y, h) => (h < (n < 209 ? .85 : .34) ? [LIGHT, .9] : null));
  if (n >= 203 && n < 209) { marks(g, 417, 322, 600, 458, STEP, 7, (x, y, h) => (h < .8 && x + (y - 322) * .3 < 610 ? [DARK, .95] : null), 12); marks(g, 846, 484, 848, 560, STEP, 9, () => [DARK, .95]); }
  if (n >= 209) marks(g, 417, 360, 540, 440, STEP, 8, (x, y, h) => (h < .5 ? [LIGHT, .7] : null), 9);
}
export function top(g, f) {
  const n = Math.floor(f); if (n > 212) return; const src = snap(g);
  for (const [a, b, list] of REVEAL) if (n >= a && n < b) behind(g, src, (v) => cells(v, list, LIGHT), 10);
  revealBlocks(g, src, n, 1 - seg(f, 204, 209)); revealMarks(g, n);
}
const DISC = [507, 18, 520, 22, 580, 84, 643, 165, 712, 268, 753, 350, 755, 368, 748, 384, 716, 402, 690, 408, 640, 434, 600, 408, 552, 362, 500, 292, 456, 222, 424, 150, 413, 107, 455, 74, 458, 58];
const FACE = [638, 189, 211, 44, .955]; // front of the dial: centre, half length, half width, turn
/** Level streaks of colour inside the disc's outline. */
function streaks(g, stops, seed, alpha = 1, op = 'source-over', part = 'all') {
  g.save(); g.beginPath(); if (part !== 'face') { for (let i = 0; i < DISC.length; i += 2) g.lineTo(DISC[i], DISC[i + 1]); g.closePath(); } if (part !== 'all') { g.moveTo(FACE[0] + FACE[2] * Math.cos(FACE[4]), FACE[1] + FACE[2] * Math.sin(FACE[4])); g.ellipse(FACE[0], FACE[1], FACE[2], FACE[3], FACE[4], 0, 7); } g.clip(part === 'body' ? 'evenodd' : 'nonzero'); g.globalAlpha = alpha; g.globalCompositeOperation = op;
  const q = g.createLinearGradient(0, 18, 0, 432); stops.forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q; g.fillRect(400, 10, 370, 430);
  for (let i = 0; i < 46; i++) { const y = 18 + 412 * hash(i, seed), p = clamp((y - 18) / 414 + .3 * (hash(i, seed + 1) - .5)), s = stops.reduce((a, b) => (Math.abs(b[0] - p) < Math.abs(a[0] - p) ? b : a)), x = 400 + 260 * hash(i, seed + 2), w = 120 + 260 * hash(i, seed + 3), l = g.createLinearGradient(x, 0, x + w, 0); l.addColorStop(0, s[1] + '00'); l.addColorStop(.5, hash(i, seed + 4) < .18 ? '#ffffff' : s[1]); l.addColorStop(1, s[1] + '00'); g.fillStyle = l; g.fillRect(x, y, w, 2 + 9 * hash(i, seed + 5) ** 2); }
  g.restore();
}
const sliver = (g, x0, x1, y0, y1, lean, colours) => { const q = g.createLinearGradient(x0, 0, x1, 0); colours.forEach((c, i) => q.addColorStop(i / (colours.length - 1), c)); poly(g, [x0 + lean, y0, x1 + lean, y0, x1, y1, x0, y1], q); };
export function dial(g, f) {
  const n = Math.floor(f);
  const tint = (stops) => { g.save(); g.beginPath(); for (let i = 0; i < DISC.length; i += 2) g.lineTo(DISC[i], DISC[i + 1]); g.clip(); const q = g.createLinearGradient(520, 0, 760, 0); stops.forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q; for (const [y, h, a] of [[268, 5, .5], [277, 6, .8], [286, 4, .4], [290, 26, 1], [316, 3, .35], [319, 34, 1], [353, 3, .3], [356, 16, .9], [376, 5, .5]]) { g.globalAlpha = a; g.fillRect(400, y, 370, h); } g.restore(); };
  if (n === 240) { streaks(g, [[0, '#2414c0'], [.1, '#3a2ce0'], [.18, '#a08af0'], [.24, '#2010c4'], [.38, '#4a3ce0'], [.48, '#8c7cf0'], [.56, '#c0d4f8'], [.63, '#f090c0'], [.7, '#e83a50'], [.84, '#e01060'], [1, '#d010a8']], 11); tint([[0, 'rgba(255,170,40,.95)'], [.3, 'rgba(250,90,40,.8)'], [.55, 'rgba(224,8,70,.7)'], [1, 'rgba(110,8,150,.9)']]); }
  if (n === 241) { streaks(g, [[0, '#3018cc'], [.12, '#2a30e4'], [.2, '#d080e8'], [.25, '#2414d0'], [.36, '#4aa0f0'], [.48, '#7ce0f6'], [.55, '#b8a0f4'], [.61, '#5a2090'], [.7, '#d01070'], [.86, '#7a0a90'], [1, '#e010b0']], 12); tint([[0, 'rgba(226,20,90,.8)'], [.45, 'rgba(200,8,110,.6)'], [.75, 'rgba(50,4,80,.85)'], [1, 'rgba(8,4,16,.95)']]); }
  if (n >= 243 && n <= 245) { // hard colours: grey-green to magenta on the rim, red and neon green on the white face, its dark mark still visible
    streaks(g, [[0, '#2a2c2a'], [.1, '#4c504a'], [.17, '#7a7e78'], [.22, '#1c2420'], [.27, '#6a3c4c'], [.3, '#2a5c48'], [.36, '#5c645c'], [.42, '#1e2a26'], [.47, '#8e928a'], [.52, '#4a7a62'], [.58, '#b0aca4'], [.64, '#8c6a80'], [.69, '#f020a8'], [.86, '#ff18cc'], [.95, '#a414ec'], [1, '#6a10d8']], 13, .9, 'source-over', 'body');
    g.save(); g.globalAlpha = .4; g.fillStyle = '#f4f2f3'; g.beginPath(); g.ellipse(FACE[0], FACE[1], FACE[2], FACE[3], FACE[4], 0, 7); g.fill(); g.restore();
    streaks(g, [[0, '#f6f0f2'], [.16, '#f2ccd8'], [.27, n === 245 ? '#e8a0b4' : '#c890a8'], [.36, '#d8243c'], [.48, '#c00c24'], [.6, '#a80a20'], [.66, '#c03028'], [.7, '#58c010'], [.78, '#40e808'], [.84, '#b8e010'], [.9, '#7a30e0'], [1, '#3a10d0']], 14, .96, 'multiply', 'face');
    sliver(g, 552, 672, 118, 145, 14, ['rgba(60,120,96,.5)', '#5a3aa8', '#5a18e0']); sliver(g, 585, 846, 348, 364, 6, ['#0c7a86', '#5a7a30', '#8a9440']); if (n < 245) sliver(g, 497, 1000, 263, 277, 8, ['rgba(120,120,116,.9)', '#4a9a68', '#d060a0', '#7a8a50', n === 243 ? '#8a8272' : 'rgba(150,140,130,.3)', n === 243 ? '#7a6a62' : 'rgba(150,140,130,0)']);
  }
  if (n === 246) { sliver(g, 812, 938, 76, 124, 22, ['#c8eef6', '#1a9ad0', '#d8f4fa', '#e07030']); line(g, 830, 98, 940, 98, '#f4fbff', 6); sliver(g, 640, 896, 212, 231, 9, ['#4a4a38', '#8a8450', '#a89a50', '#6a6a48']); }
  if (n === 247) { sliver(g, 582, 700, 167, 192, 14, ['rgba(255,190,120,.8)', '#e85a20', '#f0a878']); sliver(g, 580, 690, 192, 215, 8, ['#4a0c08', '#a01c10', '#301010']); }
}
/** Small set text in the lower corners. */
export function tool(g) {
  g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; const put = (s, x, y, right) => { g.save(); g.translate(x, y); g.scale(.82, 1); g.font = '600 11px "JetBrains Mono"'; g.textAlign = right ? 'right' : 'left'; g.fillText(s, 0, 0); g.restore(); };
  put('LAUNCH 2026 - 20XX', 25, 667); put('--', 25, 683); put('LOTE__ 5816V47', 1255, 681, true); put('4071N26', 1242, 692, true); g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.arc(1250, 688, 3.6, 0, 7); g.moveTo(1250, 686); g.lineTo(1250, 690); g.stroke(); g.textAlign = 'left';
}
const TOOL_PIXELS = { // [x, y, opacity, rows]
  342: [[640, 389, .6], [657, 389, 1], [684, 397, 1], [622, 389, .3]], 343: [[632, 391, 1], [641, 391, 1, 2], [657, 399, .6], [684, 391, 1]],
  344: [[518, 360, 1, 2], [588, 360, .8, 2], [606, 367, 1], [615, 367, 1], [657, 360, .6], [657, 367, 1], [676, 360, 1], [684, 367, .8], [711, 367, 1], [737, 360, 1, 2], [623, 390, 1], [640, 390, 1, 2], [649, 397, 1], [657, 390, .6], [702, 397, 1]],
  345: [[483, 368, 1], [500, 361, 1, 2], [561, 361, 1], [588, 361, 1], [597, 361, 1], [605, 361, 1], [632, 361, .6, 2], [676, 361, .6, 2], [702, 361, 1], [737, 361, 1]],
  346: [[483, 367, 1], [500, 360, 1], [509, 367, .7], [553, 360, 1], [588, 360, 1], [597, 367, 1], [606, 360, 1], [632, 360, 1, 2], [649, 367, 1], [676, 360, .6, 2]] };
export function dock(g, f) { const n = Math.floor(f); if (TOOL_PIXELS[n]) pixels(g, TOOL_PIXELS[n], [250, 250, 252]); if (n >= 342 && n <= 344) scramble(g, 472, 354, 13, n === 344 ? 72 : 71, 'rgba(250,250,252,.85)', 18, .2, .62); }
