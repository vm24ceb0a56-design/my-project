// 0-98 opening (circuit streaks, mark draws itself, wordmark) and 812-851 end card.
import { g, at, seg, lerp, key, keys, alpha, lin, rad, WM, txt, width } from './kit.js';
import { cam, onPath, RUN1, RUN2, PATH, gradient } from './camera.js';
import { mark, trace, pointAt, nodes, LOW, UP, NAME } from './logo.js';
const K = 1.5, LINE = 'rgba(242,244,244,.84)';
// world -> screen with camera c
const scr = (c) => ([x, y]) => [(c[1] + x * c[0]) * K, (c[2] + y * c[0]) * K];
function circuit(c, k, a = 1) { // k = 1 top path, -1 its half-turn copy
  const q = c[0] * K, P = PATH; g.save(); g.translate(c[1] * K, c[2] * K); g.scale(k, k); g.beginPath();
  const X = (v) => v * q; g.moveTo(X(-1500), X(P.y0)); g.arcTo(X(P.x0), X(P.y0), X(P.x1), X(P.y1), 18 * q); g.arcTo(X(P.x1), X(P.y1), X(P.xr), X(P.y1), 44 * q); g.arcTo(X(P.xr), X(P.y1), X(P.xr), X(P.yr), P.r * q); g.arcTo(X(P.xr), X(P.yr), X(1500), X(P.yr), 3 * q); g.lineTo(X(1500), X(P.yr));
  g.strokeStyle = LINE; g.lineWidth = 3.3 * c[0]; g.globalAlpha *= a; g.stroke(); g.restore();
}
function extra(c, k) { const q = c[0] * K; g.save(); g.translate(c[1] * K, c[2] * K); g.scale(k, k); g.beginPath(); g.moveTo(-1500 * q, -237 * q); g.arcTo(-487 * q, -237 * q, -367 * q, -377 * q, 34 * q); g.lineTo(-247 * q, -517 * q); g.strokeStyle = LINE; g.lineWidth = 3.3 * c[0]; g.stroke(); g.restore(); }
function streak(c, pt, s, back, glowA) { // line drawn so far, bright tail, burning head
  const T = scr(c), q = (a, b, w, col, n = 60) => { g.beginPath(); for (let i = 0; i <= n; i++) { const p = T(pt(lerp(a, b, i / n))); i ? g.lineTo(...p) : g.moveTo(...p); } g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  g.lineCap = 'round'; g.lineJoin = 'round'; const z = c[0]; q(s - back, s, 3.3 * z, LINE, 200); q(s - 122, s, 5.6 * z, 'rgba(255,250,240,.35)'); q(s - 118, s, 4.2 * z, 'rgba(255,253,246,.95)');
  if (glowA > .01) { const [x, y] = T(pt(s)), r = 150; g.save(); g.globalAlpha *= glowA;
    g.fillStyle = rad(x, y, r, [0, 'rgba(255,146,100,.72)'], [.25, 'rgba(255,142,104,.5)'], [.42, 'rgba(255,138,110,.27)'], [.65, 'rgba(250,130,115,.07)'], [1, 'rgba(240,120,110,0)']); g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.fillStyle = rad(x, y, 11, [0, 'rgba(255,236,214,1)'], [1, 'rgba(255,190,140,0)']); g.fillRect(x - 11, y - 11, 22, 22); g.restore(); }
}
const path2 = (s) => { const b = -s, p = b < 0 ? [PATH.x0 + b, PATH.y0] : b < 184.4 ? [PATH.x0 + b * .651, PATH.y0 - b * .759] : onPath(b - 184.4); return [-p[0], -p[1]]; };
const DRAW = [[22.6, 0], [24, .02], [25, .05], [26, .085], [27, .125], [28, .175], [29, .27], [30, .43], [31, .53], [32, .65], [33, .73], [34, .79], [35, .85], [36, .9], [37, .925], [38, .95], [39, .98], [40, 1]];
const MARKK = [[61, 962, 541, 223], [62, 961, 541, 222], [63, 958, 541, 216], [64, 950, 541, 202], [65, 936, 541.5, 186], [66, 912, 542, 161], [67, 872, 543, 124], [68, 812, 545, 88], [69, 772, 546.5, 66], [70, 744, 547.5, 52], [71, 728, 548, 47.5], [72, 716, 548.5, 45], [74, 710, 549, 43.5], [77, 709, 549, 43]];
const FILL = '#fde4bf';
function outline(f, x, y, r) {
  const p = key(f, DRAW), out = 1 - seg(f, 63, 65.5); if (p <= 0 || out <= 0) return;
  g.save(); g.globalAlpha *= out; g.lineJoin = 'round';
  for (const k of [1, -1]) {
    if (f < 58) { g.strokeStyle = lin(x - r, y + r, x + r, y - r, [0, '#a9c0ea'], [.5, '#9591e2'], [1, '#c2b6e6']); g.lineWidth = 4.4; trace(k, p, x, y, r); }
    for (const n of nodes(k)) if (n[3] < p - .02) { const X = x + k * n[0] * r, Y = y + k * n[1] * r; g.fillStyle = f > 48 ? '#cfd0da' : '#1a2434'; g.strokeStyle = '#dfe2ee'; g.lineWidth = 2.4; g.beginPath(); g.arc(X, Y, 5, 0, 7); g.fill(); g.stroke(); }
    if (p < 1) { const h = pointAt(p, k), X = x + k * h[0] * r, Y = y + k * h[1] * r; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 6; trace(k, p, x, y, r, Math.max(0, p - .035)); g.fillStyle = rad(X, Y, 20, [0, 'rgba(255,255,255,1)'], [.3, 'rgba(240,242,255,.75)'], [1, 'rgba(220,225,255,0)']); g.fillRect(X - 20, Y - 20, 40, 40); }
  }
  g.restore();
}
function fillHalf(f, path, k, f0, x, y, r) { // light wipe, bottom-left to right (mirrored for the upper half)
  const s = -.55 + 1.35 * (f - f0); if (s < -1.2) return; const q = (v) => [k * v * .8, -k * v * .6];
  at(x, y, r, () => { g.fillStyle = s > 1.35 ? FILL : lin(...q(s - .75), ...q(s), [0, FILL], [.35, '#fbeee0'], [.55, 'rgba(218,218,238,.95)'], [.78, 'rgba(150,156,190,.55)'], [1, 'rgba(120,128,160,0)']); g.fill(path); });
}
function word(f, x, y, s, col, c = 1) { // letters rise out of a mask, one after another
  const font = WM(700, s), ls = 0; let px = x; g.save(); g.beginPath(); g.rect(x - s, y - s * 1.2, s * 6, s * 1.24); g.clip();
  for (let i = 0; i < NAME.length; i++) { const k = seg(f, 68.6 + i * .56, 73.4 + i * .56), up = k >= 1 ? 0 : (1 - k) ** 2.6; if (k > 0) txt(NAME[i], px, y + up * s * .95, font, col); px += width(NAME.slice(0, i + 1), font, ls) - width(NAME.slice(0, i), font, ls); }
  g.restore();
}
// lockup placement 77-98 : [frame, mark centre x, mark r, word x, word font size]
const LOCK = [[77, 709, 43, 772, 135], [80, 708, 43.6, 772, 137], [88, 712, 44.6, 778, 140], [92, 736, 45.5, 804, 142], [95, 768, 47.5, 838, 144], [96, 786, 50, 846, 145], [97, 824, 62, 862, 145], [98, 878, 82, 890, 145], [99, 924, 98, 930, 145], [100, 948, 104, 960, 145]];
export function lights(f) { const c = cam(f), a = 1 - seg(f, 96, 99.2);
  g.save(); g.globalAlpha *= a;
  if (f < 24) streak(c, onPath, key(f, RUN1), 1500, 1 - seg(f, 17, 21.6)); else { circuit(c, 1); alpha(1 - seg(f, 24, 33), () => { const T = scr(c), p = T([PATH.xr + 160, PATH.yr]); g.fillStyle = lin(p[0], 0, p[0] + 220, 0, [0, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.9)']); g.fillRect(p[0], p[1] - 2, 1600, 4); }); }
  if (f < 30) { if (f > 13.6) streak(c, path2, key(f, RUN2), 1500, seg(f, 13.8, 15) * (1 - seg(f, 24, 28))); } else circuit(c, -1);
  if (f > 27) { alpha(seg(f, 27, 31), () => extra(c, -1)); alpha(seg(f, 36, 41), () => extra(c, 1)); } g.restore();
}
export function opening(f) {
  gradient(f); lights(f);
  if (f < 77) { const [x, y, r] = keys(f, MARKK);
    fillHalf(f, LOW, 1, 48, x, y, r); fillHalf(f, UP, -1, 56, x, y, r); outline(f, x, y, r); if (f > 68) word(f, 772, 582, 135, '#fff');
  } else lockTo(f);
}
const tint = (k) => `rgb(${[118, 156, 200].map((c) => Math.round(lerp(255, c, k))).join()})`;
export function lockTo(f) { // the word turns blue-grey and fades while the mark slides over it
  const [mx, r, wx, s] = keys(f, LOCK);
  alpha(1 - seg(f, 96.6, 98.6), () => txt(NAME, wx, 582 + (s - 135) * .3, WM(700, s), tint(seg(f, 95, 97.4))));
  mark(mx, 549, r, f < 88 ? '#f6ead9' : '#fff8f0');
}
export function endcard(f) {
  gradient(f); const c = cam(f); circuit(c, 1); circuit(c, -1); extra(c, 1); extra(c, -1);
  const z = c[0], X = (x) => (c[1] * K) + (x - 963) * z, Y = (y) => (c[2] * K) + (y - 524) * z;
  g.save(); g.shadowColor = 'rgba(255,255,255,.35)'; g.shadowBlur = 10 * z; txt(NAME, X(772), Y(582), WM(700, 135 * z), '#fff'); mark(X(709), Y(549), 43 * z, '#fbedcb'); g.restore();
  const s = seg(f, 838, 851); for (const k of [-1, 1]) if (s > 0) { const x = X(709 + k * 2), y = Y(549 + k * 31); g.fillStyle = rad(x, y, 20 * z, [0, `rgba(255,196,120,${.75 * s})`], [.4, `rgba(150,90,50,${.4 * s})`], [1, 'rgba(120,80,50,0)']); g.fillRect(x - 40 * z, y - 40 * z, 80 * z, 80 * z); }
}
