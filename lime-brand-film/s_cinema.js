// Frames 784-847: a dark hall lights up, slow push, then a dive into one of the lime teeth (the crown of the mark) on the screen.
import { g, W, H, WARM, key, keys, seg, cl, smooth, lerp, full, box, group, clip, rr, lin, rad, line, fit, txt, font, plate, wipe, fillPoly, poly, alpha, canvas, hash, on } from './kit.js';
import { lockup } from './brand.js';
import { PICS } from './still.js';
import { quad, camera } from './warp.js';
import * as T from './times.js';
const X0 = -260, Y0 = -90, PW = 1620, PH = 910; // the picture reaches past the frame on every side
const SCREEN = [[309, 189], [1290, 20], [1290, 602], [309, 596]];
const TEETH = [[763, 783, 836, 536], [838, 863, 916, 534], [929, 957, 1007, 531], [1017, 1040, 1102, 529], [1114, 1132, 1194, 527]].map(([, l, r, y]) => [[l, y], [r - 3, y - 1], [r - 3, 597.5], [l, 597.5]]);
const TILES = [['slate', [896, 131], [1036, 108], [1036, 263], [896, 276], 13], ['teal', [1126, 102], [1243, 88], [1243, 212], [1126, 226], 13], ['butter', [795, 325], [928, 316], [928, 466], [795, 471], 13], ['fern', [985, 300], [1241, 276], [1241, 570], [985, 571], 18]];

function hall() {
  box('#0c0103', X0, Y0, PW, PH);
  // slatted wall on the left, brighter toward the floor
  box(lin(0, 20, 0, 640, [0, '#1a0204'], [.3, '#4a1614'], [.6, '#7c3630'], [.9, '#a8544a'], [1, '#6e2c28']), X0, Y0, 246, 760);
  for (const [x, w, a] of [[-262, 10, .7], [-206, 7, .85], [-150, 5, .5], [-112, 12, .85], [-60, 6, .6], [-34, 22, .9]]) box(lin(x, 0, x + w, 0, [0, `rgb(16 0 2 / ${a})`], [1, 'rgb(16 0 2 / 0)']), x, Y0, w, 760);
  box(lin(-16, 0, 46, 0, [0, '#2a0808'], [.4, '#481a18'], [1, '#160204']), -16, 60, 62, 580); box(lin(0, 60, 0, 300, [0, '#0c0103'], [1, 'rgb(12 1 3 / 0)']), -16, 56, 62, 250);
  box(rad(70, 420, 190, [0, 'rgb(44 12 18 / .8)'], [1, 'rgb(44 12 18 / 0)']), 40, 180, 260, 460);
  box(lin(158, 0, 206, 0, [0, 'rgb(98 40 66 / 0)'], [.2, '#5e2440'], [.5, '#6e3050'], [1, 'rgb(60 20 38 / 0)']), 156, 300, 54, 306); box(lin(0, 286, 0, 420, [0, '#0e0104'], [1, 'rgb(14 1 4 / 0)']), 150, 280, 66, 140);
  for (const [x, y] of [[318, 152], [507, 121], [618, 102], [785, 71], [1010, 34]]) { g.beginPath(); g.ellipse(x, y, 17, 6, -.1, 0, 7); g.fillStyle = '#1f0b0e'; g.fill(); g.beginPath(); g.ellipse(x + 3, y + 2, 9, 2.6, -.1, 0, 7); g.fillStyle = '#7c5456'; g.fill(); }
  // floor and stage
  box(lin(0, 600, 0, 720, [0, '#0a0002'], [.5, '#120206'], [1, '#0b0002']), X0, 600, PW, 230); box(lin(60, 0, 980, 0, [0, 'rgb(190 96 110 / 0)'], [.3, 'rgb(190 96 110 / .75)'], [.75, 'rgb(150 70 84 / .6)'], [1, 'rgb(120 50 60 / 0)']), 60, 663, 920, 7); box(lin(0, 669, 0, 684, [0, 'rgb(96 36 46 / .6)'], [1, 'rgb(96 36 46 / 0)']), 60, 669, 920, 16);
}
function armchair(x, y, w, side) {
  const h = w * .72, f = side; g.save(); g.translate(x, y); if (f < 0) { g.translate(w, 0); g.scale(-1, 1); }
  // back, far arm, seat, near arm, legs
  fillPoly([[w * .34, 0], [w * .95, -1], [w * .99, h * .72], [w * .4, h * .74]], lin(w * .34, 0, w, 0, [0, '#bdb6b8'], [.6, '#dcd7d8'], [1, '#8d8587'])); fillPoly([[w * .06, h * .4], [w * .36, h * .4], [w * .36, h * .56], [w * .06, h * .56]], '#8f8789');
  fillPoly([[w * .06, h * .55], [w * .78, h * .52], [w * .8, h * .84], [w * .05, h * .84]], lin(0, h * .5, 0, h * .84, [0, '#e2dddd'], [.35, '#b3abad'], [1, '#867d80'])); fillPoly([[w * .7, h * .36], [w, h * .32], [w * .99, h * .88], [w * .72, h * .88]], lin(w * .7, 0, w, 0, [0, '#a49c9e'], [1, '#e9e5e5']));
  for (const q of [.1, .74, .95]) line(w * q, h * .84, w * (q - .015), h * 1.12, '#2a1c1f', 1.8); g.restore();
}
function seats() { // rows of seat backs seen from behind; only some catch the light of the screen
  for (let r = 0; r < 10; r++) for (let i = 0; i < 26; i++) {
    const n = r * 57 + i * 3.7, y = 672 + r * 11 + r * r * .8 + hash(n) * 7, w = 26 + r * 6 + hash(n + 1) * (30 + r * 5), x = X0 - 20 + i * 66 + (r % 3) * 21 + hash(n + 2) * 34, lit = hash(n + 4), left = x < -10;
    if (x > 1360 || (r < 2 && x > 930)) continue;
    group(() => {
      g.translate(x, y); g.transform(1, x > 420 ? .09 : left ? -.03 : .05, 0, 1, 0, 0); rr(-4, 0, w + 8, 12 + r * 1.2, 4); g.fillStyle = '#0e0204'; g.fill();
      if (lit < .3) return; const t = 1.6 + r * .42; g.beginPath(); g.moveTo(0, t); g.quadraticCurveTo(w * .5, -t * .7, w, 0); g.quadraticCurveTo(w * .5, t * .6, 0, t * 1.7); g.closePath(); g.fillStyle = left ? `rgb(190 112 98 / ${.25 + .5 * lit})` : `rgb(244 222 220 / ${lit * (r < 3 ? .8 : .95)})`; g.fill();
    });
  }
}
function show() { // what is on the screen
  poly(SCREEN); g.fillStyle = lin(309, 0, 1290, 0, [0, '#fbfaff'], [.5, '#ffffff'], [.8, '#fff6f3'], [1, '#f6dcd6']); g.fill();
  TILES.forEach(([n, a, b, c, d, r]) => { const w = b[0] - a[0], h = d[1] - a[1], q = [a, b, c, d]; group(() => { corners(q, r); g.clip(); quad(plate(`pic-${n}`, w, h, 4, () => PICS[n](w, h)), q); }); });
  const word = (s, x0, y0, x1, y1, cap, c) => group(() => { g.translate(x0, y0); g.transform(1, (y1 - y0) / (x1 - x0), 0, 1, 0, 0); fit(s, 0, x1 - x0, 0, cap, 560, c); });
  word('Many Rooms.', 334, 260, 712, 215, 49, lin(0, 0, 380, 0, [0, '#1c2524'], [1, '#141416'])); word('Dozens Of', 334, 329, 617, 302, 48, lin(0, 0, 290, 0, [0, '#767470'], [1, '#383838'])); word('Open Signals.', 334, 399, 752, 369, 48, lin(0, 0, 420, 0, [0, '#6e6c66'], [.6, '#45494c'], [1, '#1d2023']));
  lockup(333, 500, 571, 25, '#16181a'); fit('voldra.example', 582, 663, 561, 11.5, 480, '#5a5a5c');
  TEETH.forEach((t) => fillPoly(t, '#e9f216'));
}
const corners = ([a, b, c, d], r) => { g.beginPath(); g.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.arcTo(...b, ...c, r); g.arcTo(...c, ...d, r); g.arcTo(...d, ...a, r); g.arcTo(...a, ...b, r); g.closePath(); };
export function cinemaPlate() {
  return plate('cinema', PW, PH, 3, () => {
    g.translate(-X0, -Y0); hall();
    g.filter = 'blur(40px)'; poly(SCREEN); g.fillStyle = 'rgb(150 90 104 / .42)'; g.fill(); g.filter = 'none';
    show(); [[445, 618, 61, 1], [545, 618, 72, -1], [651, 619, 72, -1], [761, 621, 84, -1], [861, 623, 84, -1]].forEach((c, i) => armchair(c[0], c[1], c[2], i ? 1 : -1)); seats();
    for (const x of [525, 618, 780]) { line(x, 642, x + 34, 642, '#241a1c', 3); line(x + 8, 642, x + 6, 664, '#241a1c', 2); line(x + 26, 642, x + 28, 664, '#241a1c', 2); }
  });
}
export function cinema(f) {
  full('#050002');
  const q = keys(f, T.CAM_CINEMA), cam = camera([[q[0], q[1]], [q[2], q[3]], [q[4], q[5]], [q[6], q[7]]]);
  if (f > 786.5) {
    quad(cinemaPlate(), [cam(X0, Y0), cam(X0 + PW, Y0), cam(X0 + PW, Y0 + PH), cam(X0, Y0 + PH)]);
    if (f > 836) TEETH.forEach((t) => fillPoly(t.map((p) => cam(...p)), WARM));
  }
  if (f < 797) wipe(key(f, T.CINEMA_OPEN), .5, 110, '#050002', 1);
  alpha(key(f, T.DIVE_LIME), () => full(WARM));
}
