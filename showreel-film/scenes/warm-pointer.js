// The paper-plane pointer: a thick glossy slab that tumbles; its corners follow the original frame by frame.
import { track, layer } from '../kit.js';
import { hex, css, mix } from './warm-ui.js';
// frame: tip, tail, notch, other tail (x, y each), then how far the slab's thickness shows (dx, dy)
const SHAPE = [[277, [168, 330, 180, 230, 140, 256, 56, 262, 1, 6]], [278, [224, 333, 203, 240, 163, 274, 98, 290, .5, 6]], [279, [270, 336, 226, 252, 200, 291, 137, 313, .5, 5.5]], [280, [308, 337, 243, 266, 230, 306, 177, 339, 0, 6.5]], [281, [343, 338, 263, 281, 257, 320, 212, 353, .5, 6.5]], [282, [372, 340, 281, 294, 280, 333, 242, 370, .8, 6.8]], [283, [395, 341, 295, 308, 302, 345, 272, 381, 1, 6.8]], [284, [417, 344, 310, 319, 322, 354, 299, 392, 1.6, 6.5]], [285, [436, 346, 324, 327, 340, 362, 322, 401, 2.2, 6.3]], [286, [451, 346, 337, 338, 360, 371, 339, 409, 2.6, 6.2]], [287, [466, 349, 349, 345, 373, 379, 362, 416, 3, 6]], [288, [479, 350, 361, 354, 389, 383, 383, 422, 3.4, 5.8]], [289, [490, 351, 372, 361, 402, 388, 399, 428, 3.8, 5.6]], [290, [501, 353, 382, 370, 415, 396, 416, 433, 4, 5.4]], [291, [511, 354, 391, 376, 427, 400, 430, 437, 4.2, 5.2]], [292, [519, 356, 401, 381, 437, 406, 443, 440, 4.4, 5]], [293, [584, 361, 521, 416, 553, 414, 581, 432, 2.6, 1.6]], [294, [579, 361, 527, 424, 560, 417, 598, 429, 2.6, 1.2]], [295, [579, 361, 525, 455, 573, 438, 621, 446, 1.6, 1.6]], [296, [580, 363, 525, 485, 586, 455, 648, 462, 1.8, 2.6]], [297, [586, 366, 531, 487, 592, 459, 653, 467, 1.8, 2.6]], [298, [593, 370, 536, 491, 596, 464, 658, 473, 1.8, 2.6]], [299, [606, 377, 544, 496, 607, 471, 669, 482, 1.8, 2.6]], [300, [625, 385, 556, 503, 622, 481, 684, 496, 1.8, 2.4]], [301, [651, 399, 575, 513, 641, 497, 705, 515, 1.8, 2]], [302, [690, 415, 602, 528, 668, 517, 735, 543, 1.8, 1.8]], [303, [726, 432, 632, 543, 698, 538, 768, 570, 1.8, 1.6]]];
// frame: colour at the first tail, in the middle, at the bottom edge
const TONE = [[277, '#f4a8b0', '#f1b3b2', '#f0b8b4'], [278, '#f7b9c6', '#f5b8c4', '#f4b0bc'], [279, '#ffffff', '#fdf8fa', '#fdf4f8'], [280, '#f27c88', '#f48a90', '#f9b8ae'], [281, '#ee5a64', '#e63e48', '#f4a49c'], [282, '#ec5a66', '#e84452', '#e63a4a'], [283, '#f4a4ae', '#ee6474', '#ea5264'], [284, '#f8d2d2', '#f7cfcd', '#f5bcc0'], [285, '#f9dcd8', '#f8d8d4', '#f7cfd0'], [286, '#f6b8bc', '#f8c8c8', '#f8d0ce'], [287, '#f28e9a', '#f5a6ac', '#f6b4b6'], [288, '#f07886', '#f28c96', '#f5a0a6'], [289, '#ee6c7c', '#f07e8a', '#f28e98'], [290, '#ec6678', '#ef7482', '#f0808c'], [292, '#ea6074', '#ee7080', '#f07c8a'], [293, '#f07e8c', '#ec5c70', '#e94e64'], [294, '#e84c56', '#f08a86', '#f4aaa4'], [295, '#f0788c', '#f28c9a', '#f090a0'], [296, '#fbdcd2', '#fffdfb', '#ffffff'], [298, '#fdf0e6', '#ffffff', '#ffffff'], [303, '#fffdfc', '#ffffff', '#ffffff']].map(([f, ...c]) => [f, c.flatMap(hex)]);
const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
function outline(g, P, dx = 0, dy = 0) { // closed, with rounded corners
  const L = P.map(([x, y]) => [x + dx, y + dy]), n = L.length; g.beginPath();
  for (let i = 0; i < n; i++) { const a = L[(i + n - 1) % n], p = L[i], b = L[(i + 1) % n], r = i === 2 ? 11 : 6, s = mid(p, a, Math.min(.4, r / Math.hypot(a[0] - p[0], a[1] - p[1]))), e = mid(p, b, Math.min(.4, r / Math.hypot(b[0] - p[0], b[1] - p[1]))); g[i ? 'lineTo' : 'moveTo'](...s); g.quadraticCurveTo(p[0], p[1], e[0], e[1]); }
  g.closePath();
}
const line = (g, a, b, w, c) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
let sheet = null;
export function drawPointer(g, f) {
  const s = track(SHAPE, f), P = [[s[0], s[1]], [s[2], s[3]], [s[4], s[5]], [s[6], s[7]]], c = track(TONE, f), C = [c.slice(0, 3), c.slice(3, 6), c.slice(6, 9)], pale = f >= 295.5, turn = Math.max(0, Math.min(1, (f - 284) / 6));
  const t = sheet ||= layer(1920, 1080); t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, 1920, 1080); t.setTransform(1.5, 0, 0, 1.5, 0, 0);
  const side = t.createLinearGradient(...P[3], ...P[0]);
  for (const [q, v] of pale ? [[0, '#a03a4c'], [.3, '#e58a98'], [1, '#e9a0a8']] : [[0, '#f8d6d2'], [.07, '#fbeeea'], [.12, '#e88a94'], [.4, '#e07a88'], [.55, '#f3b4b2'], [.7, css(mix(hex('#e87f8c'), hex('#8e2236'), turn))], [.92, css(mix(hex('#d86a7a'), hex('#8a1c30'), turn))], [1, '#f0b0b0']]) side.addColorStop(q, v);
  t.fillStyle = side; for (let i = 8; i > 0; i--) { outline(t, P, s[8] * i / 8, s[9] * i / 8); t.fill(); } // the slab's side
  outline(t, P); const face = t.createLinearGradient(...P[1], ...mid(P[0], P[3], .5)); C.forEach((v, i) => face.addColorStop(i / 2, css(v))); t.fillStyle = face; t.fill();
  if (pale) { t.lineWidth = 1; t.strokeStyle = 'rgba(214,150,160,.75)'; t.stroke(); line(t, mid(P[1], P[2], .1), mid(P[1], P[2], .9), 1.6, '#d98a96'); }
  else { line(t, mid(P[3], P[0], .04), mid(P[3], P[0], .97), 1.5, 'rgba(255,226,214,.95)'); line(t, mid(P[1], P[0], .05), mid(P[1], P[0], .95), .9, 'rgba(180,60,80,.28)'); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t.c, 0, 0); g.restore();
}
