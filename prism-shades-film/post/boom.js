// The exploded view that flashes up in the last glitch (640-646): flat graphics around the taken-apart glasses.
import { S, layer, hash, rect, poly, line, arrow, cross, rgb, mix } from './kit.js';
import { drawDisc } from './disc.js';
import { plate, ground, drawPlate } from './plates.js';
const K = '#0b0b0c';
function cube(g, x, y, s, c, turn) { // small glass block: three faces, one bright edge
  const a = turn, p = (k, r = s) => [x + Math.cos(a + k * Math.PI / 3) * r, y + Math.sin(a + k * Math.PI / 3) * r], o = [x, y];
  [[0, 1, 2, -.15], [2, 3, 4, .3], [4, 5, 0, .62]].forEach(([i, j, k, l]) => { const q = g.createLinearGradient(...p(i), ...p(k)), t = mix(c, l < 0 ? [20, 20, 50] : [255, 255, 255], Math.abs(l)).map(Math.round); q.addColorStop(0, rgb(t, .95)); q.addColorStop(1, rgb(mix(t, [255, 255, 255], .35).map(Math.round), .82)); poly(g, [...o, ...p(i), ...p(j), ...p(k)], q); });
  poly(g, [...o, ...p(0, s * .5), ...p(1, s * .5), ...p(2, s * .5)], rgb(mix(c, [30, 20, 60], .45).map(Math.round), .6)); for (const i of [0, 2, 4]) line(g, ...o, ...p(i), 'rgba(255,255,255,.75)', .8);
}
function parts(g) { // stand-in for the loose parts until plates/burst exists
  const blue = [44, 128, 190], pink = [214, 120, 170], path = [[392, 318], [420, 296], [446, 312], [462, 270], [492, 262], [512, 292], [532, 236], [560, 262], [585, 210], [604, 236], [630, 180], [655, 206], [676, 160], [704, 176], [742, 122], [574, 180], [478, 318]];
  path.forEach(([x, y], i) => cube(g, x, y, 17 + 7 * hash(i, 3), i % 5 < 2 || i === 14 ? blue : pink, .3 + hash(i, 5) * .7));
  drawDisc(g, 318, 160, 24, .8, .5, 14, 'violet'); drawDisc(g, 344, 250, 27, .84, .4, 15, 'violet'); drawDisc(g, 376, 330, 27, .92, .3, 8, 'violet'); drawDisc(g, 873, 343, 28, .93, Math.PI, 12); drawDisc(g, 415, 468, 26, .9, Math.PI, 12);
}
const ROW1 = [[551, 566, K], [618, 633, K], [700, 716, '#b8ece4'], [801, 816, '#e8dc3a'], [966, 1000, '#1eb6d6'], [1046, 1060, '#1c50d0'], [1094, 1108, '#c01088'], [1108, 1141, K]], ROW2 = [[595, 611, K], [672, 687, K], [694, 720, '#9ce8ee'], [720, 752, '#dc8a2c'], [752, 768, '#28c4d8'], [796, 808, '#7a4aa0'], [808, 822, '#2858d8'], [940, 985, '#24a8c4'], [985, 1013, '#ecc048'], [1036, 1062, '#a83018'], [1062, 1077, '#d01860'], [1081, 1096, K], [1096, 1108, '#1a1e90'], [1108, 1124, '#1e7ae0'], [1124, 1158, '#26d6e8']];
function pixelRow(g, list, y) { for (let x = 590; x < 1000; x += 17) rect(g, x, y, x + 17, y + 16, rgb([228 + 20 * hash(x, 2), 226 + 12 * hash(x, 4), 236], .55)); for (const [a, b, c] of list) rect(g, a, y, b, y + 16, c); }
function lineColours(g, x0, x1, y, stops) { const q = g.createLinearGradient(x0, 0, x1, 0); stops.forEach(([p, c]) => q.addColorStop(p, c)); g.fillStyle = q; g.fillRect(x0, y - 2.4, x1 - x0, 4.8); }
function gridBar(g) { // lies behind the loose lens and the small dial
  rect(g, 181, 482, 674, 530, K); g.strokeStyle = 'rgba(228,228,232,.85)'; g.lineWidth = .9; g.beginPath(); for (let x = 188; x < 674; x += 13.9) { g.moveTo(x, 482); g.lineTo(x, 530); } for (const y of [493, 507, 520]) { g.moveTo(181, y); g.lineTo(674, y); } g.stroke();
}
const tiny = layer(16, 72);
/** Frame 640: the left lens and rim are dragged sideways until they are almost white. */
function smear(g) {
  const X = 292, Y = 322, W = 208, H = 196, ROWS = 98; tiny.clearRect(0, 0, 16, 72); tiny.drawImage(g.canvas, X * S, Y * S, W * S, H * S, 0, 0, 16, 72);
  for (let i = 0; i < ROWS; i++) {
    const y = Y + i * H / ROWS, right = (y < 358 ? 312 + (y - 325) * 3.4 : y < 392 ? 458 : y < 408 ? 474 : 494) - 9 * hash(i >> 1, 71), left = X + 14 * hash(i >> 2, 72), pale = y < 372 ? .8 : .8 + .14 * hash(i >> 1, 73);
    g.save(); g.beginPath(); g.rect(left, y, right - left, H / ROWS + .3); g.clip(); rect(g, X, y, X + W, y + 3, '#f3f3f5'); g.globalAlpha = 1 - pale; g.drawImage(tiny.canvas, X, Y, W, H); g.restore();
  }
}
/** Draw the whole view; full = frames 642 and later, with every part flown out. */
export async function boom(g, full) {
  const p = await plate('burst', full ? 642 : 640); ground(g, 'front'); if (full) gridBar(g);
  if (p) g.drawImage(p, 0, 0, 1280, 720); else { await drawPlate(g, 'turn', 616); }
  if (!full) smear(g);
  if (full) {
    if (!p) parts(g);
    for (let i = 7; i >= 0; i--) { const x = 703 - i * 8.6, b = 290 + i * 6; rect(g, x, 222 + i * 8, x + 4.4, b + 4, K); rect(g, x, b, 792 - i * 3, b + 3.8, K); } rect(g, 710, 202, 793, 285, K);
    lineColours(g, 133, 643, 310, [[0, '#f0ec70'], [.24, '#f0dc20'], [.36, '#e87818'], [.44, '#dc1020'], [.52, '#b00090'], [1, '#a800b0']]); pixelRow(g, ROW1, 212); pixelRow(g, ROW2, 228.5);
  }
  for (let i = 0; i < 16; i++) { const y = 340 + 74 * hash(i, 61), x = 60 + 220 * hash(i, 62), w = 120 + 260 * hash(i, 63), q = g.createLinearGradient(x, 0, x + w, 0), v = Math.round(150 + 90 * hash(i, 64)); q.addColorStop(0, rgb([v, v, v + 4], 0)); q.addColorStop(.6, rgb([v, v, v + 4], .8)); q.addColorStop(1, rgb([v, v, v + 4], 0)); g.fillStyle = q; g.fillRect(x, y, w, 1.5 + 4 * hash(i, 65)); }
  if (!full) { rect(g, 149, 362, 280, 367, K); rect(g, 217, 367, 280, 373, K); rect(g, 283, 365, 443, 371, K); rect(g, 320, 371, 380, 382, K); arrow(g, 78, 420, 186, 420, '#141414', 1.6, 10); g.strokeStyle = '#9a9a9e'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(420, 304); g.quadraticCurveTo(560, 205, 706, 157); g.stroke(); }
  const [ox, oy, bx, by, gx, gy, rx, ry] = full ? [518, 214, 445, 112, 406, 238, 477, 291] : [520, 224, 437, 121, 427, 281, 476, 286];
  arrow(g, ox, oy, gx, gy, '#12a838', 2, 13); arrow(g, ox, oy, rx, ry, '#c01020', 2, 13); arrow(g, ox, oy, bx, by, '#1468c8', 2, 13); g.fillStyle = '#1a70c8'; g.beginPath(); g.arc(ox, oy, 5, 0, 7); g.fill();
  lineColours(g, 493, 975, 448, [[0, '#d4e4ea'], [.4, '#c4ecec'], [.5, '#30d2d6'], [.56, '#28b0d8'], [.59, '#1018a8'], [1, '#1018a8']]); cross(g, 996, 412, 22, '#26262a', 1.3);
}
