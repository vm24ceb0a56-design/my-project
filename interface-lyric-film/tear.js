// 321-373: block noise, colours split, the picture tears into slices over black; a faint waiting wheel fades away.
import { W, H, S, key, seg, layer, hash, disc, alpha, line, fill } from './kit.js';
const TINT = ['#ffffff', '#c9cbd0', '#9a9ca4', '#dfe8ef', '#cfe6d2', '#e6cfd6', '#b9c0d8', '#efe9c9', '#7f828a', '#f4c9c4'];
// small mosaic patches in rows, like a broken video stream
function noise(g, seed, rows, dens, a = 1) {
  rows.forEach(([y, h, x0 = 0, x1 = W], r) => { for (let i = 0; i < dens; i++) { const n = seed * 91 + r * 37 + i, x = x0 + Math.floor(hash(n) * (x1 - x0) / 12) * 12, yy = y + Math.floor(hash(n + .3) * h / 12) * 12, w = 12 * (1 + Math.floor(hash(n + .6) * 4)), k = Math.floor(hash(n + .9) * 5); g.globalAlpha = a * (.35 + hash(n + .2) * .6);
    for (let u = 0; u < w; u += 4) for (let v = 0; v < 12; v += 4) { if (k === 0 && (u + v) % 8) continue; if (k === 1 && v % 8) continue; if (k === 2 && u % 8) continue; g.fillStyle = TINT[Math.floor(hash(n * 3 + (k > 2 ? 0 : u * 7 + v)) * TINT.length)]; g.fillRect(x + u, yy + v, 4, 4); } } }); g.globalAlpha = 1;
}
const ROWS = [[60, 24, 0, 110], [0, 18, 300, 420], [150, 24, 630, 810], [276, 24, 30, 640], [294, 30, 0, 90], [290, 30, 760, 960], [510, 24, 700, 900], [534, 24, 40, 480]];
const S1 = [[355, 0, 260, 18], [0, 63, 680, 20], [697, 148, 194, 11], [641, 159, 195, 11], [235, 234, 23, 8], [276, 243, 21, 12], [19, 277, 643, 11], [0, 288, 592, 10], [607, 298, 353, 21], [0, 319, 960, 65], [0, 384, 533, 21], [607, 513, 353, 20], [0, 534, 590, 7], [0, 541, 684, 14]];
const S2 = [[363, 0, 515, 18], [0, 18, 363, 21], [0, 63, 684, 20], [704, 148, 256, 11], [641, 159, 319, 11], [0, 169, 468, 20], [230, 234, 345, 8], [276, 243, 343, 12], [19, 277, 643, 11], [0, 288, 592, 10], [600, 298, 360, 21], [0, 319, 960, 65], [0, 384, 640, 21], [600, 513, 360, 20], [0, 534, 625, 7], [0, 541, 726, 14]];
const mix = (a, b, k) => a + (b - a) * k;
const TURN = [[325, 0], [330, 150], [334, 225], [338, 290], [342, 345], [346, 400], [350, 455], [354, 505], [358, 555], [362, 605], [366, 655], [374, 755]]; // degrees, read off the reference
const TAIL = [122, 104, 88, 76, 64, 53, 42, 33, 24, 15, 8, 3];
export function drawTear(g, f, chat) {
  if (f < 321.99) { chat(g, 320.9); noise(g, 3, ROWS, 13); return; }
  const src = layer('tearSrc'); chat(src, 320.9);
  if (f < 322.99) { // the three inks slip apart: yellow up, cyan, magenta down
    src.globalCompositeOperation = 'color-dodge'; src.fillStyle = '#292929'; src.fillRect(0, 0, W, H); src.globalCompositeOperation = 'source-over';
    fill(g, '#fff'); for (const [c, d] of [['#ffee10', -12], ['#22dccb', -2], ['#8a68ff', 10]]) { const q = layer('tearInk'); q.drawImage(src.canvas, 0, 0, W, H); q.globalCompositeOperation = 'lighten'; q.fillStyle = c; q.fillRect(0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.drawImage(q.canvas, 0, d, W, H); }
    g.globalCompositeOperation = 'multiply'; g.fillStyle = '#f2f2f3'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; noise(g, 8, [[40, 130], [40, 130], [200, 110], [270, 40], [500, 70], [480, 60, 560, 960]], 46, .34); return;
  }
  fill(g, '#050505');
  if (f < 324.99) { const q = src; q.globalCompositeOperation = 'color-dodge'; q.fillStyle = '#181818'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; noise(q, 12, [[0, 90], [140, 40], [230, 170], [230, 170], [300, 60], [500, 60]], 60, .7); noise(q, 14, [[318, 60]], 90, .8); // slices
    const late = f >= 323.99, off = (i) => (hash(i + (late ? 40 : 0)) - .5) * 22;
    (late ? S2 : S1).forEach(([x, y, w, h], i) => { g.drawImage(q.canvas, Math.max(0, x + off(i)) * S, y * S, Math.min(w, W - Math.max(0, x + off(i))) * S, h * S, x, y, Math.min(w, W - Math.max(0, x + off(i))), h); g.fillStyle = 'rgba(60,40,190,.55)'; g.fillRect(x, y - 1, w, 1.2); g.fillStyle = 'rgba(200,190,60,.4)'; g.fillRect(x, y + h - .8, w, 1); }); return; }
  // twelve spokes that turn as one, quick at first and then steady: a bright head and a tail that falls to almost nothing
  let turned = 0; TURN.forEach(([at, deg], i) => { if (i && f >= TURN[i - 1][0]) turned = mix(TURN[i - 1][1], deg, (f - TURN[i - 1][0]) / (at - TURN[i - 1][0])); });
  const head = (turned + 42) * Math.PI / 180, out = key(f, [[360, 1], [362, .73], [364, .58], [366, .31], [367, .25], [368, .12], [369, 0]]);
  if (out > 0) for (let i = 0; i < 12; i++) { const a = head - i * Math.PI / 6, v = TAIL[i] * out; line(g, [[480 + Math.cos(a) * 6.5, 360 + Math.sin(a) * 6.5], [480 + Math.cos(a) * 13, 360 + Math.sin(a) * 13]], `rgba(214,216,218,${v / 236})`, 2.2); }
}
