// Frames 610-668: light opens on a phone page, the page scrolls, lime sweeps over it.
import { g, W, H, WARM, key, keys, seg, cl, smooth, full, box, group, clip, rr, lin, rad, txt, fit, font, plate, affine, alpha, wipe, line, fillPoly, rgba } from './kit.js';
import { lockup } from './brand.js';
import { PICS } from './still.js';
import { quad } from './warp.js';
import * as T from './times.js';
const HEAD = T.HEAD_TURN[T.HEAD_TURN.length - 1].slice(1);
const outline = () => { g.beginPath(); g.moveTo(231, 1400); g.lineTo(233, 230); g.bezierCurveTo(234, 120, 262, 66, 345, 55); g.lineTo(940, -6); g.bezierCurveTo(1002, -10, 1030, 40, 1033, 130); g.lineTo(1040, 1400); g.closePath(); };
// a line of text set along a slope between two baseline points
const slope = (x0, y0, x1, y1, lean, fn) => group(() => { g.translate(x0, y0); g.transform(1, (y1 - y0) / (x1 - x0), lean, 1, 0, 0); fn(x1 - x0); });
const poly4 = (q, r) => { g.beginPath(); const [a, b, c, d] = q, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.moveTo(...m); g.arcTo(...b, ...c, r); g.arcTo(...c, ...d, r); g.arcTo(...d, ...a, r); g.arcTo(...a, ...b, r); g.closePath(); };

function handset() {
  // metal band on the right with its keys
  fillPoly([[1040, 128], [1066, 150], [1070, 1400], [1040, 1400]], lin(1040, 0, 1070, 0, [0, '#3a1f18'], [.22, '#7d4a3a'], [.5, '#d08a70'], [.8, '#b06f5a'], [1, '#5c3128']));
  g.beginPath(); g.moveTo(1036, 128); g.lineTo(1066, 150); g.lineTo(1066, 166); g.lineTo(1040, 146); g.closePath(); g.fillStyle = '#f0c4a8'; g.fill();
  for (const [a, b] of [[410, 600], [740, 905], [1190, 1300]]) { line(1052, a, 1052, b, '#3c1c14', 3); line(1057, a + 4, 1057, b, '#eebba0', 4); g.beginPath(); g.ellipse(1054, b - 6, 4, 9, 0, 0, 7); g.fillStyle = '#4a2218'; g.fill(); }
  outline(); g.fillStyle = '#040002'; g.fill();
  outline(); g.lineWidth = 9; g.strokeStyle = lin(230, 0, 1040, 0, [0, 'rgb(60 34 28 / .25)'], [.12, 'rgb(150 92 74 / .8)'], [.5, '#8c5644'], [.86, '#e9b493'], [1, '#ffd9b8']); g.stroke();
  outline(); g.lineWidth = 3; g.strokeStyle = lin(230, 0, 1040, 0, [0, 'rgb(90 56 46 / .3)'], [.3, '#c99a82'], [.86, '#fff0dc'], [1, '#fff3da']); g.stroke();
  box('#e8b898', 233, 210, 5, 10);
}
function page(a) {
  slope(481, 185.7, 784, 159.3, -.02, (w) => lockup(0, w, 0, 47, '#f7f93f'));
  txt('8:24', 324, 131, font(640, 20), '#fff5f0', 'left', .2);
  group(() => { g.translate(851, 77); g.transform(1, -.1, 0, 1, 0, 0); for (let i = 0; i < 4; i++) box('#fff3ee', i * 6.4, -4 - i * 4, 4.4, 4 + i * 4); g.strokeStyle = '#fff3ee'; g.lineWidth = 3.4; for (const r of [4, 9, 14]) { g.beginPath(); g.arc(43, 0, r, -2.35, -.79); g.stroke(); } rr(62, -15, 32, 15, 5); g.fillStyle = '#fff3ee'; g.fill(); });
  g.beginPath(); g.ellipse(703, 84, 4, 7, 0, 0, 7); g.fillStyle = '#22337a'; g.fill();
  group(() => { g.translate(0, -7); affine(HEAD); fit('Tuned For', 302, 995, 308, 117, 760, '#fff'); fit('Crowds', 383, 908, 447, 117, 760, '#fff'); });
  slope(482, 518, 780, 494, -.02, (w) => fit('Many Rooms.', 0, w, 0, 36, 360, '#f6e9e4'));
  slope(434, 573, 827, 541, -.02, (w) => fit('One Open Signal.', 0, w, 0, 36, 360, '#f6e9e4'));
  poly4([[392, 634], [875, 591], [874, 698], [392, 742]], 15); g.fillStyle = WARM; g.fill();
  slope(566, 680, 700, 668, -.02, (w) => fit('Tune In', 0, w, 0, 21, 540, '#33360c'));
  // cards further down the page
  fillPoly([[240, 990], [500, 966], [500, 1300], [240, 1320]], WARM);
  group(() => { poly4([[275, 845], [529, 823], [529, 1230], [275, 1252]], 22); g.clip(); quad(plate('page-sky', 254, 407, 2, () => PICS.sky(254, 330)), [[275, 845], [529, 823], [529, 1230], [275, 1252]], a); });
  group(() => { poly4([[592, 958], [1003, 925], [1003, 1240], [592, 1275]], 22); g.clip(); quad(plate('page-amber', 411, 316, 2, () => PICS.amber(411, 316)), [[592, 958], [1003, 925], [1003, 1240], [592, 1275]], a); });
}
export function phonePage(f) {
  // room behind the phone stays still
  full('#060206'); box(lin(0, 0, 420, 0, [0, '#1a1b2a'], [.5, '#141521'], [1, '#08060c']), -20, 200, 460, 560); box(lin(0, 440, 0, 740, [0, 'rgb(34 36 54 / 0)'], [1, 'rgb(34 36 54 / .8)']), -20, 440, 300, 300);
  box(lin(0, 0, 0, 280, [0, '#060310'], [.82, '#080512'], [1, 'rgb(8 5 18 / 0)']), -20, -20, 460, 300); box(rad(1180, 160, 420, [0, '#10040a'], [1, 'rgb(16 4 10 / 0)']), 760, -20, 560, 700);
  const [sx, sy, tx, ty] = keys(f, T.CAM_PAGE);
  group(() => { g.translate(tx, ty); g.scale(sx, sy); handset(); page(1); });
  if (f < 618) {
    const [r, s] = keys(f, T.PAGE_LIGHT), q = g.createRadialGradient(640, 355, Math.max(0, r - s), 640, 355, r + s);
    for (let i = 0; i <= 10; i++) q.addColorStop(i / 10, `rgb(3 0 3 / ${smooth(i / 10)})`);
    full(q); group(() => { g.translate(tx, ty - 7); g.scale(sx, sy); affine(HEAD); fit('Tuned For', 302, 995, 308, 117, 760, '#fff'); fit('Crowds', 383, 908, 447, 117, 760, '#fff'); });
  }
  if (f > 655) wipe(key(f, T.WIPE_SUN), .59, 95, WARM);
}
