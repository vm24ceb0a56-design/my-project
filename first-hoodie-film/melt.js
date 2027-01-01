// Frames 366.8-373: one continuous band. The embroidered letter stroke bends into the satin seam under the needle:
// its stitches melt to a wet, smooth ribbon and come back from the right-hand end. No cross-fade between two pictures.
import { g, canvas, on, key, key2, cl, seg, lerp, rad, alpha, hash } from './kit.js';
import { css } from './grade.js';
// places along the band (0 = big glint, 1 = end under the needle) and, per frame, upper and lower edge point of the stitch lying there
const U = [-2.2, -1.4, -.8, -.35, 0, .33, .66, 1];
const EDGE = [
  [367, -40, 940, 330, 1180, 170, 700, 470, 860, 390, 420, 620, 620, 640, 242, 800, 400, 800, 164, 900, 338, 960, 116, 1030, 284, 1130, 80, 1170, 262, 1300, 66, 1310, 250],
  [368, 0, 770, 330, 960, 200, 550, 470, 740, 420, 352, 620, 585, 680, 202, 830, 408, 865, 152, 960, 351, 1030, 92, 1105, 283, 1200, 47, 1250, 245, 1370, 10, 1410, 215],
  [369, -330, 870, 50, 1010, 20, 640, 310, 880, 270, 428, 500, 682, 560, 272, 725, 486, 760, 208, 880, 410, 940, 141, 1030, 338, 1120, 75, 1205, 285, 1290, 40, 1375, 262],
  [370, -560, 900, -150, 1150, -210, 680, 90, 940, 50, 512, 290, 755, 330, 366, 510, 584, 550, 298, 680, 510, 735, 225, 840, 425, 915, 161, 1025, 362, 1102, 116, 1215, 342],
  [371, -900, 900, -560, 1160, -480, 740, -200, 1000, -210, 625, 20, 880, 80, 510, 260, 740, 318, 427, 455, 647, 540, 346, 665, 546, 755, 265, 880, 478, 978, 212, 1102, 447],
  [372, -1300, 1000, -1060, 1260, -900, 880, -680, 1130, -530, 740, -300, 1000, -210, 640, -30, 850, 45, 540, 185, 722, 300, 443, 430, 650, 560, 347, 690, 566, 812, 287, 940, 540],
  [373, -1700, 1100, -1500, 1360, -1200, 980, -1000, 1230, -800, 870, -620, 1090, -480, 750, -310, 960, -220, 650, -60, 860, 90, 512, 240, 735, 410, 388, 550, 612, 720, 326, 858, 592],
];
// base colour along the band: frame -> [place, r, g, b]...
const TONE = [
  [367, [246, 92, 22], [246, 92, 22], [240, 86, 18], [226, 74, 16], [214, 66, 11], [222, 78, 14], [240, 96, 26], [243, 98, 30]],
  [368, [226, 70, 26], [232, 74, 28], [226, 70, 24], [196, 58, 7], [198, 54, 14], [198, 62, 16], [192, 62, 14], [190, 60, 12]],
  [369, [222, 66, 18], [224, 70, 26], [217, 66, 14], [194, 53, 4], [218, 66, 12], [220, 72, 16], [217, 92, 52], [220, 96, 58]],
  [370, [172, 47, 3], [172, 47, 3], [174, 48, 5], [172, 47, 5], [226, 74, 32], [212, 74, 26], [226, 116, 78], [240, 134, 106]],
  [371, [120, 30, 0], [120, 30, 0], [126, 33, 0], [128, 34, 0], [212, 70, 28], [206, 78, 34], [232, 122, 86], [248, 142, 112]],
  [372, [104, 26, 0], [104, 26, 0], [108, 28, 0], [118, 32, 0], [196, 66, 30], [198, 82, 44], [224, 112, 76], [236, 128, 96]],
  [373, [104, 26, 0], [104, 26, 0], [108, 28, 0], [118, 32, 0], [190, 60, 24], [196, 80, 44], [222, 110, 76], [232, 124, 92]],
].map(([f, ...c]) => [f, ...c.flat()]);
const RIBS = 19, STEP = .0036;
const at = (row, u, n) => { // row: n numbers per place in U -> values at u (Catmull-Rom, so the edges stay curved)
  let i = 0; while (i < U.length - 2 && u > U[i + 1]) i++; const t = (u - U[i]) / (U[i + 1] - U[i]), o = [];
  for (let k = 0; k < n; k++) { const v = (j) => row[cl(j, 0, U.length - 1) * n + k], w = (j) => U[cl(j, 0, U.length - 1)], d = U[i + 1] - U[i], m0 = (v(i + 1) - v(i - 1)) / (w(i + 1) - w(i - 1)) * d, m1 = (v(i + 2) - v(i)) / (w(i + 2) - w(i)) * d, t2 = t * t, t3 = t2 * t; o.push((2 * t3 - 3 * t2 + 1) * v(i) + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * v(i + 1) + (t3 - t2) * m1); }
  return o;
};
let layer;
function band(f, E, C) { // slice by slice: base colour, stitch relief that is deep at the edges, light from above
  const deep = key(f, [[366.8, .4], [368, .6], [369, .16], [370, .06], [371, .04], [372, .04]]), right = key(f, [[367, .5], [368, .7], [369, .26], [370, .12], [371, .12], [372, .4]]);
  g.lineCap = 'butt';
  for (let u = -2.2; u <= 1; u += STEP) {
    const [x0, y0, x1, y1] = at(E, u, 4); if ((x0 > 1300 && x1 > 1300) || (x1 < -30 && x0 < -30) || (y0 > 750 && y1 > 750)) continue;
    const c = at(C, u, 3), rib = .5 + .5 * Math.cos(u * RIBS * Math.PI * 2), a = lerp(deep, right, seg(u, .1, .7)), cut = (1 - rib) ** 2.4 * a, n = hash(Math.round(u / STEP) * 1.7) - .5, nick = (1 - rib) * 7 * Math.min(1, a * 1.5), d = Math.hypot(x1 - x0, y1 - y0), ex = (x1 - x0) / d, ey = (y1 - y0) / d;
    const X0 = x0 + ex * nick, Y0 = y0 + ey * nick, X1 = x1 - ex * nick, Y1 = y1 - ey * nick, L = g.createLinearGradient(X0, Y0, X1, Y1);
    const stop = (p, depth, k) => { const m = k * (1 - cut * depth) * (1 + n * .05); L.addColorStop(p, css(c[0] * m, c[1] * m * (1 - cut * depth * .4), c[2] * m)); };
    stop(0, 1, .8); stop(.06, 1, .97); stop(.2, .75, 1.02); stop(.4, .22, 1.02); stop(.6, .12, 1); stop(.8, .6, .96); stop(.94, 1, .84); stop(1, 1, .62);
    g.strokeStyle = L; g.lineWidth = Math.max(1.6, 1100 * STEP * 1.05); g.beginPath(); g.moveTo(X0, Y0); g.quadraticCurveTo((X0 + X1) / 2 + ey * 6, (Y0 + Y1) / 2 - ex * 6, X1, Y1); g.stroke();
  }
}
function wet(f, E) { // two soft round glows with a shade beside each
  const a = key(f, [[367.4, 0], [368, .95], [371, 1], [372, .9], [373, .75]]); if (!a) return;
  const at2 = (u, v) => { const [x0, y0, x1, y1] = at(E, u, 4); return [lerp(x0, x1, v), lerp(y0, y1, v)]; }, shape = (p) => { g.beginPath(); p.forEach(([u, v], i) => g[i ? 'lineTo' : 'moveTo'](...at2(u, v))); g.closePath(); };
  const glow = (u, v, r, c, k) => { const [x, y] = at2(u, v); g.fillStyle = rad(x, y, r, [0, css(...c, k)], [.4, css(...c, k * .45)], [1, css(...c, 0)]); g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  glow(-.16, .45, 130, [120, 30, 0], .55 * a); glow(-.52, .5, 90, [150, 40, 2], .3 * a);
  glow(.1, .4, 150, [240, 84, 44], .5 * a);
  const spot = (u, v, r, sx, sy, turn, c, k) => { const [x, y] = at2(u, v); g.save(); g.translate(x, y); g.rotate(turn); g.scale(sx, sy); g.fillStyle = rad(0, 0, r, [0, css(...c, k)], [.35, css(...c, k * .8)], [.7, css(...c, k * .22)], [1, css(...c, 0)]); g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); };
  spot(.03, .4, 62, 1.5, .8, -.35, [248, 92, 60], .75 * a); spot(.0, .4, 34, 1.15, .85, -.3, [255, 142, 128], a);
  spot(-.33, .5, 48, 1.25, .8, -.3, [244, 84, 54], .7 * a); spot(-.355, .48, 26, 1, .95, 0, [255, 128, 110], a);
  spot(-.46, .2, 22, 1.3, .5, -.35, [255, 92, 74], .8 * a);
}
let disc;
function bowl(f) { // the round part of the next letter sinks away, out of focus
  if (f > 371) return; const [x, y, rx, ry, b, k] = key2(f, [[367, 1090, 700, 165, 238, 1, .98], [368, 1140, 700, 180, 218, 2, .9], [369, 1165, 760, 260, 232, 9, .62], [370, 1050, 860, 260, 250, 14, .4], [371, 900, 1010, 260, 250, 16, .2]]);
  disc ||= (() => { const c = canvas(600, 600); on(c.getContext('2d'), () => { g.beginPath(); g.arc(300, 300, 298, 0, 7); g.clip(); g.fillStyle = css(238, 88, 16); g.fillRect(0, 0, 600, 600); for (let i = -10; i < 80; i++) { const v = hash(i * 3.3); g.beginPath(); g.moveTo(0, i * 10 + 60); g.quadraticCurveTo(300, i * 10 - 20 * v, 600, i * 10 - 50); g.strokeStyle = v > .5 ? css(252, 112, 30, .35) : css(190, 58, 6, .4); g.lineWidth = 3 + v * 4; g.stroke(); } }); return c; })();
  g.save(); g.filter = `blur(${b}px) brightness(${k})`; g.drawImage(disc, x - rx, y - ry, 2 * rx, 2 * ry); g.restore();
}
const FRONT = [[368, 2.05], [369, 1.05], [369.5, .74], [370, .52], [371, .36], [372, .1], [372.5, -.3], [373, -1.1]]; // where the band hands over to the sewn thread
let over;
function join(E, u0, sewn) { // near the hand-over the band's edges run into the edges of the sewn thread
  return U.flatMap((u, i) => { const e = E.slice(i * 4, i * 4 + 4), w = seg(u, u0 - 1, u0 - .1); if (!w) return e; const x = (e[0] + e[2]) / 2; let j = 0, q = sewn(0); while (j < 60 && (q[0] + q[2]) / 2 > x) q = sewn(j += .25); return e.map((v, k) => lerp(v, q[k], w)); });
}
export function melt(f, thread, sewn) {
  if (f > 373) return; const u0 = key(f, FRONT), edges = key2(f, EDGE), E = sewn ? join(edges, u0, sewn) : edges, C = key2(f, TONE), p = at(E, u0, 4), x = (p[0] + p[2]) / 2; layer ||= canvas(1920, 1080); over ||= canvas(1920, 1080);
  const fade = (c, x0, x1) => { c.globalCompositeOperation = 'destination-out'; const L = c.createLinearGradient(x0, 0, x1, 0); L.addColorStop(0, 'rgba(0,0,0,0)'); L.addColorStop(1, '#000'); c.fillStyle = L; c.fillRect(0, 0, 1280, 720); };
  on(layer.getContext('2d'), () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1920, 1080); g.setTransform(1.5, 0, 0, 1.5, 0, 0); band(f, E, C);
    g.save(); g.globalCompositeOperation = 'source-atop'; wet(f, E); g.restore(); g.save(); fade(g, x + 60, x + 130); g.restore();
  });
  const joined = thread && x < 1290; if (joined) on(over.getContext('2d'), () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1920, 1080); g.setTransform(1.5, 0, 0, 1.5, 0, 0); g.save(); g.filter = `contrast(1.12) blur(${2.2 * (1 - seg(f, 370.5, 372.6))}px)`; g.drawImage(thread(), -6, -4, 1292, 728); g.restore(); g.save(); fade(g, x + 50, x - 70); g.restore();
  });
  bowl(f); alpha(seg(f, 366.8, 367.05), () => g.drawImage(layer, 0, 0, 1280, 720)); if (joined) g.drawImage(over, 0, 0, 1280, 720);
}
