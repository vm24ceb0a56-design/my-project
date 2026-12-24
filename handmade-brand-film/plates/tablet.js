// A tablet leaning on chalky rock. The headline is left out: it flies in from the slogan scene. 1280 px coordinates of reference frame 375.
import { poly, box, line, lin, rad, rng, text, rr, lerp } from '../kit.js';
import { plate, lay, inside, warp, fbm, homography, mapPt } from '../tex.js';
import { canvas } from '../kit.js';
import { lockup } from '../brand.js';

// Corners of the lit screen and of the body around it.
export const SCREEN = [[284, 0], [1160, 69], [1043, 702.7], [123, 611]], BODY = [[267, -18], [1193, 49], [1066, 733], [93, 636]], SW = 1000, SH = 700;
const M = homography(SW, SH, SCREEN);
export const onScreen = (x, y) => mapPt(M, x, y).map((v) => v * 1.5);
export const HEAD = { x: 88, y: 247, size: 54, lead: 1.1 }; // the headline on the screen sheet

// Rough rock, shaded per pixel from a height field with light from the left.
function rock(g, P, base, seed, amp = 1) {
  const T = g.getTransform(), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, k = T.a, c = canvas(w * k, h * k), q = c.getContext('2d'), im = q.createImageData(c.width, c.height), d = im.data;
  const H = (x, y) => 40 * fbm(x / 80 + seed, y / 130 + seed, 2) + 5 * fbm(x / 24 + seed, y / 34, 2) + .8 * fbm(x / 3.4 + seed, y / 4, 2);
  for (let j = 0, i = 0; j < c.height; j++) for (let u = 0; u < c.width; u++, i += 4) { const x = u / k, y = j / k, h0 = H(x, y), nx = H(x + 1.2, y) - h0, ny = H(x, y + 1.2) - h0, s = Math.max(0, .6 - amp * (nx * .85 + ny * .35)); d[i] = base[0] * s; d[i + 1] = base[1] * s; d[i + 2] = base[2] * s; d[i + 3] = 255; }
  q.putImageData(im, 0, 0); inside(g, P, () => g.drawImage(c, x0, y0, w, h));
}
function interior(g) { // warm ceiling and a window corner, seen on the page
  box(g, 0, 560, SW, 180, lin(g, 0, 560, 0, 740, [[0, '#5b4a2d'], [.5, '#73593a'], [1, '#5a4529']])); box(g, 0, 560, 26, 180, 'rgba(255,214,150,.18)'); g.fillStyle = rad(g, 420, 700, 420, [[0, 'rgba(255,214,150,.22)'], [1, 'rgba(255,214,150,0)']]); g.fillRect(0, 560, SW, 180);
  poly(g, [[806, 560], [1000, 560], [1000, 740], [800, 740]], lin(g, 806, 560, 1000, 720, [[0, '#75603b'], [1, '#4c3a24']]));
  poly(g, [[812, 640], [1000, 566], [1000, 632], [812, 688]], '#2a1e14'); [[822, 640, 56], [886, 616, 50], [944, 594, 56]].forEach(([x, y, w]) => { poly(g, [[x, y + 6], [x + w, y - 16], [x + w, y + 28], [x, y + 44]], '#8f9484'); poly(g, [[x, y + 26], [x + w, y + 8], [x + w, y + 28], [x, y + 44]], '#48503e'); }); poly(g, [[812, 700], [1000, 640], [1000, 654], [812, 712]], '#8a5a2c');
}
// Smooth outline through a few points, so that no rock shows a kink.
const smoothed = (P, n = 8) => P.flatMap((b, i) => { const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], d = P[Math.min(P.length - 1, i + 2)]; return Array.from({ length: n }, (_, j) => { const t = j / n; return [0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)); }); });
const rounded = (g, P, r) => { const n = P.length; g.beginPath(); P.forEach((p, i) => { const q = P[(i + 1) % n], s = P[(i + 2) % n]; if (!i) g.moveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); g.arcTo(q[0], q[1], s[0], s[1], r); }); g.closePath(); };
function page(g) {
  g.beginPath(); g.roundRect(0, 0, SW, SH, 16); g.clip();
  box(g, 0, 0, SW, SH, lin(g, 0, 0, SW, SH, [[0, '#0b0b0c'], [1, '#121214']]));
  lockup(g, 80, 67, 28.5, '#e7e9e4'); [['Homes', 613.2], ['Studio', 737], ['Visit', 861.7]].forEach(([s, x]) => { g.strokeStyle = 'rgba(178,180,178,.72)'; g.lineWidth = 1.7; g.beginPath(); g.arc(x, 82.4, 47.5, 0, 6.3); g.stroke(); text(g, s, x, 88.4, 18, 430, '#c9cbc6', { align: 'center', ls: -.01 }); });
  text(g, ['We draw houses the way people live in them: room by room and hour by hour.', 'Every plan starts with the light, the weather and the walk home. We build', 'slowly, repair what we can and choose materials that age well. The result is', 'a calm place to come back to, with thick walls, deep windows and one door', 'that is always worth opening. Talk to us about the house you keep imagining,', 'and we will sketch the first morning in it.'], 362, 420, 16.2, 440, '#c4c6c1', { ls: -.026, lh: .96 });
  g.translate(0, 7); interior(g);
}
export const tablet = plate('tablet', [-60, -380, 1980, 1300], 1.25, (g) => {
  g.save(); g.scale(1.5, 1.5); box(g, -40, -260, 1400, 1140, '#0a0a0c');
  rock(g, [[-40, -260], ...smoothed([[470, -260], [488, -200], [476, -150], [462, -112], [482, -62], [512, 0], [500, 40]]), [270, 40], [190, 420], [90, 740], [-40, 880]], [92, 92, 97], 3, .9); rock(g, smoothed([[455, -128], [470, -100], [490, -46], [512, 4], [438, 4], [446, -50], [455, -128]]), [190, 192, 200], 23, .7);
  rock(g, [[-40, -40], [-6, 22], [28, 30], [56, 66], [66, 150], [92, 190], [110, 262], [106, 330], [98, 420], [106, 500], [100, 560], [120, 640], [134, 730], [130, 880], [-40, 880]], [252, 255, 255], 8, 1);
  rock(g, [[120, 640], [190, 654], [186, 740], [170, 880], [120, 880]], [120, 121, 126], 5, 1);
  inside(g, [[-40, -260], [300, -260], [270, 40], [190, 420], [90, 740], [-40, 880]], () => { g.filter = 'blur(16px)'; poly(g, [[60, 60], [120, 160], [130, 330], [118, 560], [190, 560], [270, 40], [200, -60]], 'rgba(8,8,12,.5)'); g.filter = 'none'; });
  // Cloth and rock in shadow on the right.
  rock(g, smoothed([[1330, 280], [1282, 328], [1222, 384], [1196, 470], [1158, 552], [1104, 622], [1076, 690], [1060, 780], [1050, 880]]).concat([[1330, 880]]), [84, 84, 98], 17, .55);
  g.filter = 'blur(14px)'; poly(g, [[1180, 60], [1262, 210], [1262, 330], [1110, 640], [1050, 640]], 'rgba(4,4,6,.75)'); g.filter = 'none';
  // Tablet body: border around the four screen corners.
  g.save(); g.lineJoin = 'round'; g.translate(1.5, 5); rounded(g, BODY, 24); g.fillStyle = '#3c3c44'; g.fill(); g.strokeStyle = lin(g, 700, 0, 1100, 0, [[0, 'rgba(178,180,192,.5)'], [1, 'rgba(150,152,166,.2)']]); g.lineWidth = 1.6; g.stroke(); g.translate(-1.5, -5); rounded(g, BODY, 24); g.fillStyle = '#050506'; g.fill(); g.restore();
  warp(g, SW, SH, SCREEN, page);
  // This rock leans in front of the upper right corner.
  const front = smoothed([[1150, -260], [1162, -160], [1166, -70], [1167.5, 0], [1168, 40], [1177, 76], [1199, 112], [1221, 138], [1245, 165], [1279, 214], [1330, 300]]).concat([[1330, -260]]); g.filter = 'blur(9px)'; poly(g, front.map(([x, y]) => [x - 7, y + 9]), 'rgba(0,0,0,.6)'); g.filter = 'none'; rock(g, front, [92, 92, 102], 13, .8);
  g.restore();
});
