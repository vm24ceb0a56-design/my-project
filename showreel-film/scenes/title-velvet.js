// Frames 123-164: olive velvet with waves running through it, a glass prompt pill, typing, then close on the arrow button and the hand cursor.
import { W, H, S, track, lerp, seg, smooth, clamp } from '../kit.js';
import { fur } from './title-fur.js';
import { glassPill } from '../lib/glow/pill.js';
import { lay } from '../lib/glow/gl.js';
const TEXT = 'Create a website for climate data platform';
const TYPED = [[133, 0], [134, .55], [135, 1], [136, 2], [137, 3], [138, 5], [139, 6.3], [140, 10], [141, 12], [142, 16], [143, 20], [144, 23], [145, 26], [146, 28.4], [147, 31], [148, 33.4], [149, 36], [150, 37], [151, 39], [152, 40], [153, 41.6], [154, 42.8], [155, 44]];
const LEFT = [[123, 452], [124, 441], [126, 420], [128, 409], [130, 400], [132, 392.5], [134, 387.5], [137, 382], [140, 379], [146, 377], [154, 377]];
const HAND = [[155, [770, 401]], [156, [757, 390]], [157, [746, 383]], [158, [737, 377]], [159, [731, 372]], [160, [727, 369]], [162, [723.5, 365.5]], [164, [722, 364]], [165, [721.6, 363.6]]];
export function arrow(g, x, y, k, color, width = 2.2) { g.strokeStyle = color; g.lineWidth = width * k; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x, y + 7 * k); g.lineTo(x, y - 7 * k); g.moveTo(x - 6 * k, y - 1 * k); g.lineTo(x, y - 7 * k); g.lineTo(x + 6 * k, y - 1 * k); g.stroke(); }
const HANDSHAPE = new Path2D('M0 0 C4 -2 8 0 9.5 4 L15.5 22 C18 19 23 20 24.5 23.5 C28 21.5 32.5 23 33.5 26.5 C38 25.5 42 28 43 32 L46 45 C47.5 52 46 57 44 61 L44.5 68 L19 69 C17.5 63 13 59 9 54.5 L-4.5 41 C-8 36.5 -4 31.5 1 33 L8.5 38.5 L-3.5 5 C-4 2.5 -2.5 .5 0 0 Z');
function hand(g, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); g.shadowColor = 'rgb(0 0 0 / .5)'; g.shadowBlur = 6; g.shadowOffsetY = 4; g.lineJoin = 'round'; g.strokeStyle = '#0a0d08'; g.lineWidth = 5; g.stroke(HANDSHAPE); g.shadowColor = 'transparent'; g.fillStyle = '#fff'; g.fill(HANDSHAPE); g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); for (const u of [20, 28, 36]) { g.moveTo(u, 40); g.lineTo(u + 2.5, 56); } g.stroke(); g.restore(); }
export function drawVelvet(g, f) {
  const close = f >= 155, z = close ? 2.1 : 1, cx = close ? -1097 : 0, X = (x) => x * z + cx, Y = (y) => 360 + (y - 360) * z;
  const soft = 1 - smooth(seg(f, 123, 134));
  if (soft > .01) g.filter = `blur(${(5 * soft).toFixed(2)}px)`; lay(g, fur(f, [cx, 360 - 360 * z, z], close, Math.round(f * 2.5) % 64), { w: W, h: H }); g.filter = 'none';
  // the pill
  const show = lerp(.55, 1, smooth(seg(f, 123, 130))), x0 = track(LEFT, f), x1 = 1281 - x0, h = track([[123, 40], [126, 46], [134, 53], [165, 53]], f), r = h / 2;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); glassPill(g, { x: (X(x0) + X(x1)) / 2 * S, y: 360 * S, w: (x1 - x0) * z * S, h: h * z * S, blur: 13 * z, tint: '#06140a', dim: .4, rim: '#e8f4dc', line: .01, amount: show }); g.restore();
  const rim = (from, to, y, side) => { // two lit stretches of the rim: upper left and lower right
    g.save(); if (soft > .01) g.filter = `blur(${2.4 * soft}px)`; const q = g.createLinearGradient(X(from), 0, X(to), 0); q.addColorStop(0, `rgb(232 244 224 / ${.55 * show})`); q.addColorStop(.35, `rgb(232 244 224 / ${.8 * show})`); q.addColorStop(1, 'rgb(232 244 224 / 0)'); g.strokeStyle = q; g.lineWidth = (close ? 1.7 : 1.25); g.beginPath();
    const cxr = X(from + side * r), R = r * z, a = side > 0 ? Math.PI : 0; g.arc(cxr, 360, R, a - side * (side > 0 ? .75 : .75), a + side * Math.PI / 2, side < 0 ? false : false); g.lineTo(X(to), Y(y)); g.stroke(); g.restore(); };
  rim(x0, x0 + 125, 360 - r, 1); 
  g.save(); if (soft > .01) g.filter = `blur(${2.4 * soft}px)`; { const q = g.createLinearGradient(X(x1), 0, X(x1 - 120), 0); [[0, .35], [.3, .95], [.6, .75], [1, 0]].forEach(([p, a]) => q.addColorStop(p, `rgb(240 248 232 / ${a * show})`)); g.strokeStyle = q; g.lineWidth = close ? 2 : 1.35; g.beginPath(); g.arc(X(x1 - r), 360, r * z, -.75, Math.PI / 2); g.lineTo(X(x1 - 120), Y(360 + r)); g.stroke(); } g.restore();
  // button
  const press = smooth(seg(f, 159.5, 163)), bx = X(x1 - 36), k = z * lerp(1, .74, press); g.save(); if (soft > .01) { g.filter = `blur(${4 * soft}px)`; const q = g.createRadialGradient(bx, 360, 0, bx, 360, 24); q.addColorStop(0, `rgb(190 220 180 / ${.8 * soft})`); q.addColorStop(1, 'rgb(150 180 140 / 0)'); g.fillStyle = q; g.fillRect(bx - 30, 330, 60, 60); }
  g.fillStyle = `rgb(98 132 84 / ${lerp(close ? .52 : .3, .2, press)})`; g.beginPath(); g.arc(bx, 360, 15.4 * k, 0, 7); g.fill(); arrow(g, bx, 360, .93 * k, `rgb(246 250 240 / ${lerp(close ? .96 : .8, .5, press)})`, close ? 1.15 : 1.6); g.restore();
  // typing: the newest letter is still coming into focus
  const n = track(TYPED, f), tz = close ? 1.99 : 1; g.save(); g.font = `400 ${18.2 * tz}px Inter`; g.letterSpacing = `${-.97 * tz}px`; g.textBaseline = 'middle'; const x = close ? 373 - g.measureText(TEXT).width : x0 + 18.5;
  for (let i = 0; i < Math.min(TEXT.length, Math.ceil(n)); i++) { const a = smooth(clamp((n - i) / 1.5)); g.globalAlpha = a * .95; g.fillStyle = '#f2f5ea'; g.fillText(TEXT[i], x + g.measureText(TEXT.slice(0, i)).width, 360.5); } g.restore();
  if (close) { const p = track(HAND, f); hand(g, p[0], p[1], lerp(.98, .8, smooth(seg(f, 159, 162.5)))); }
}
