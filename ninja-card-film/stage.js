// Scene 6 (243-297): keynote stage. Slow pull-back; the figure and audience are plain cut-out silhouettes.
import { g, W, H, canvas, key, at, rect, img, sprite, blur, lin, rad, poly, blob, txt, F, para, rr, box, clip, disc, hash } from './kit.js';
import { lockL, phoneUI } from './mock.js';
import { PAL } from './brand.js';
import { T } from './timing.js';
const M = 90; let pic;
const seat = (x, y, s, lit = 0) => { rr(x - 34 * s, y, 68 * s, 60 * s, [13 * s, 13 * s, 4, 4]); g.fillStyle = lin(0, y, 0, y + 46 * s, [0, '#0a1421'], [1, '#01040a']); g.fill(); g.strokeStyle = lin(0, y, 0, y + 20 * s, [0, lit ? `rgba(228,242,255,${lit})` : 'rgba(150,188,230,.55)'], [1, `rgba(110,160,215,${lit ? Math.min(.18, lit * .25) : .18})`]); g.lineWidth = lit ? 2.1 : 1.1; g.beginPath(); g.moveTo(x - 33 * s, y + 20 * s); g.quadraticCurveTo(x - 32 * s, y + .5, x - 18 * s, y + .5); g.lineTo(x + 18 * s, y + .5); g.quadraticCurveTo(x + 32 * s, y + .5, x + 33 * s, y + 20 * s); g.stroke(); };
// seat rims fade towards the right, so they never cut through the corner clock as the picture pulls back
const rim = (x) => (x < 800 ? 0 : x < 1070 ? .98 : x < 1100 ? .74 : x < 1140 ? .5 : .13);
const guest = (x, y, s, hair) => { g.fillStyle = '#02060d'; g.beginPath(); g.ellipse(x, y, 12 * s, 14.5 * s, 0, 0, 7); g.fill(); if (hair) blob([[x - 13 * s, y - 8 * s], [x, y - 19 * s], [x + 14 * s, y - 8 * s], [x + 17 * s, y + 22 * s], [x - 17 * s, y + 22 * s]], '#02060d'); blob([[x - 8 * s, y + 8 * s], [x + 8 * s, y + 8 * s], [x + 12 * s, y + 20 * s], [x + 30 * s, y + 28 * s], [x + 40 * s, y + 90 * s], [x - 40 * s, y + 90 * s], [x - 30 * s, y + 28 * s], [x - 12 * s, y + 20 * s]], '#02060d'); };
export function speaker(x, y, s) { at(x, y, s, () => { // feet at 0,0 ; about 200 high
  const leg = (m) => blob([[1 * m, -96], [19 * m, -96], [20 * m, -60], [24 * m, -8], [24 * m, -5], [7 * m, -5], [6 * m, -8], [5 * m, -50], [1 * m, -74]], lin(0, -96, 0, 0, [0, '#1f282f'], [1, '#434c53']));
  leg(-1); leg(1); [[-19, -7], [9, -7]].forEach(([a, b]) => poly([[a, b], [a + 10, b], [a + 12, 0], [a - 1, 0]], '#05090e'));
  const coat = lin(-26, 0, 26, 0, [0, '#09121a'], [.45, '#26323d'], [1, '#09121a']);
  blob([[-6, -172], [6, -172], [10, -167], [22, -162], [24, -150], [19, -122], [18, -104], [21, -88], [21, -86], [-21, -86], [-21, -88], [-18, -104], [-19, -122], [-24, -150], [-22, -162], [-10, -167]], coat);
  g.strokeStyle = lin(0, -160, 0, -118, [0, '#1b2732'], [1, '#0d161e']); g.lineWidth = 7.4; g.lineCap = 'round'; g.lineJoin = 'round'; for (const m of [-1, 1]) { g.beginPath(); g.moveTo(20.5 * m, -156); g.quadraticCurveTo(26 * m, -138, 22.5 * m, -126); g.lineTo(3 * m, -130 + m); g.stroke(); }
  poly([[-4.4, -170], [4.4, -170], [0, -142]], '#657480'); rect(-3.8, -181, 7.6, 13, '#0d161d'); g.beginPath(); g.ellipse(0, -189, 8, 11, 0, 0, 7); g.fillStyle = '#091016'; g.fill();
}); }
function screen() { // 137..1108 x 64..633
  // the brand's own shapes, very large: discs in two corners, a disc and a quarter-round sail across the field
  const bg = () => { rect(137, 64, 971, 569, lin(0, 64, 0, 633, [0, '#00a0e0'], [.42, '#00cbe2'], [.75, '#00e2e7'], [1, '#00e8ea']));
    disc(330, 700, 330, lin(0, 370, 0, 640, [0, 'rgba(0,214,228,.75)'], [1, 'rgba(0,238,238,.9)'])); disc(137, 64, 128, lin(137, 64, 200, 190, [0, '#0139a0'], [1, '#0472cc']));
    g.beginPath(); g.moveTo(478, 633); g.lineTo(478, 128); g.ellipse(478, 633, 420, 505, 0, -Math.PI / 2, 0); g.closePath(); g.fillStyle = lin(0, 64, 0, 633, [0, '#0093df'], [.5, '#00bbdf'], [1, '#00d8e5']); g.fill();
    disc(1108, 64, 350, lin(0, 64, 0, 414, [0, '#0085e0'], [1, '#0068da'])); disc(1130, 650, 236, lin(0, 414, 0, 633, [0, '#22e8ea'], [1, '#62f2ec'])); };
  bg();
  lockL(190, 168, 27, '#f5fefe'); para(['Every coin,', 'one calm view.'], 188, 296, 54, F(600, 51), '#f5fefe', -1.4);
  para(['Ferrowick keeps daily spending, saving pots and', 'shared bills side by side, so each choice feels', 'lighter and every plan is easy to follow.'], 188, 397, 22.3, F(500, 20.2), 'rgba(245,254,254,.93)', -.35); txt('ferrowick.example', 185, 554, F(500, 16), 'rgba(239,253,253,.85)', -.2);
  blur(10, () => { rr(716, 102, 326, 560, 30); g.fillStyle = 'rgba(0,75,133,.25)'; g.fill(); });
  clip(() => { g.beginPath(); g.roundRect(713, 99, 328, 560, [30, 30, 0, 0]); }, () => { rect(713, 99, 328, 534, '#f6f7f6'); at(713, 99, 328 / 230, () => phoneUI(PAL.teal, true)); });
  rect(713, 633, 330, 40, '#000a19');
}
// light spilling off the screen: brightness falls with the distance from its outline, reaching the walls
const FALL = [[0, 1, 74, 160], [8, 1, 52, 134], [18, 0, 42, 113], [34, 0, 30, 84], [50, 0, 23, 66], [66, 0, 16, 52], [90, 0, 12, 43], [130, 0, 9, 34], [180, 0, 6, 24], [260, 0, 3, 16]];
function hall() {
  const q = 4, w = (W + 2 * M) / q, h = (H + 2 * M) / q, c = canvas(w, h), x = c.getContext('2d'), d = x.createImageData(w, h), K = [1, 2, 3].map((n) => FALL.map((r) => [r[0], r[n]]));
  for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) {
    const X = (u + .5) * q - M, Y = (v + .5) * q - M, o = (v * w + u) * 4, side = X > 1108 ? .62 : X < 137 ? 1.05 : 1.25;
    const e = Math.hypot(Math.max(137 - X, X - 1108, 0) * side, Math.max(64 - Y, Y - 633, 0) * 1.25), dim = .6 + .4 * Math.exp(-(((Y - 340) / 200) ** 4));
    for (let k = 0; k < 3; k++) d.data[o + k] = key(e, K[k]) * dim + hash(v * w + u + k * .31) - .5; d.data[o + 3] = 255;
  }
  x.putImageData(d, 0, 0); return c;
}
// a flat pool of light with a smooth edge
const glowBar = (x, y, rx, ry, c) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const m = c.match(/[\d.]+/g).map(Number), st = []; for (let i = 0; i <= 10; i++) { const u = i / 10; st.push([u, `rgba(${m[0]},${m[1]},${m[2]},${m[3] * (1 - u * u) ** 2})`]); } g.fillStyle = rad(0, 0, rx, ...st); g.fillRect(-rx, -rx, 2 * rx, 2 * rx); g.restore(); };
function build() {
  img(hall(), -M, -M, W + 2 * M, H + 2 * M);
  g.save(); g.beginPath(); g.rect(137, 64, 971, 569); g.clip(); screen(); g.restore();
  // stage floor: dark riser under the screen, then the lit band, brightest where the speaker stands
  const fade = lin(-M, 0, W + M, 0, [0, 'rgba(0,2,13,1)'], [.10, 'rgba(0,2,13,.97)'], [.155, 'rgba(0,2,13,.75)'], [.215, 'rgba(0,2,13,.12)'], [.3, 'rgba(0,2,13,0)'], [.78, 'rgba(0,2,13,0)'], [.84, 'rgba(0,2,13,.55)'], [.89, 'rgba(0,2,13,.96)'], [1, 'rgba(0,2,13,1)']);
  const floor = sprite(W + 2 * M, 176, 1.6, () => { g.translate(M, -634); rect(-M, 634, W + 2 * M, 176, lin(0, 634, 0, 720, [0, '#01265c'], [.14, '#011246'], [.22, '#01205f'], [.34, '#0138a4'], [.42, '#0146e2'], [.51, '#0a6fe7'], [.60, '#0854c4'], [.70, '#000e2a'], [.80, '#00000e'], [1, '#00000c']));
    glowBar(850, 676, 250, 17, 'rgba(150,214,232,.85)'); glowBar(850, 643, 230, 14, 'rgba(90,140,150,.55)'); });
  img(floor, -M, 634, W + 2 * M, 176); rect(-M, 634, W + 2 * M, 176, fade);
  blur(5, () => { g.beginPath(); g.ellipse(975, 686, 60, 5, 0, 0, 7); g.fillStyle = 'rgba(0,4,17,.7)'; g.fill(); }); speaker(968, 684, 1);
  guest(177, 632, 1); guest(343, 632, .95, true); guest(443, 632, .95);
  [[-60, 678, 1], [15, 680, 1], [92, 682, .98], [168, 684, 1], [240, 676, 1.02], [340, 675, 1.05], [414, 673, 1], [856, 676, 1.0], [935, 675, 1.02], [1030, 677, 1.02], [1110, 677, 1], [1206, 678, 1.02], [1290, 680, 1]].forEach(([x, y, k]) => seat(x, y, k, rim(x)));
  [[-20, 702, 1.1], [60, 704, 1.1], [140, 706, 1.1], [290, 698, 1.12], [380, 702, 1.1], [460, 702, 1.1], [830, 703, 1.1], [905, 700, 1.1], [985, 701, 1.12], [1070, 700, 1.1], [1160, 702, 1.1], [1250, 700, 1.12], [1330, 700, 1.1]].forEach(([x, y, k]) => seat(x, y, k, rim(x)));
}
export const buildStage = () => { pic = sprite(W + 2 * M, H + 2 * M, 1.6, () => { g.translate(M, M); build(); }); };
export const stagePic = () => pic, STAGE_M = M;
export function stage(f, dx = 0) { at(622 - dx, 348, key(f, T.stageS), () => img(pic, -622 - M, -348 - M, W + 2 * M, H + 2 * M)); }
