// Light in the frosted housing: dark window panels, a coil behind the left one, broad milky streaks, broken shine on the foot, crumbs below.
import { canvas, hash } from './kit.js';
import { toCanvas } from './filters.js';
import { camera } from './glints.js';
export function lit(img) {
  const c = toCanvas(img), w = c.width, h = c.height, k = w / 1000, P = camera(w, h, 9.4, 3.4, 41, 31, 0), half = (z) => 6.9 - (z - 1.5) * .235;
  const L = (v, z) => P(half(z), v, z), R = (v, z) => P(v, half(z), z), q = c.getContext('2d'), lay = canvas(w, h), s = lay.getContext('2d'); s.lineCap = 'round'; s.lineJoin = 'round';
  const poly = (t, pts, col, blur) => { t.filter = `blur(${blur * k}px)`; t.fillStyle = col; t.beginPath(); pts.forEach((p) => t.lineTo(...p)); t.closePath(); t.fill(); t.filter = 'none'; };
  const stroke = (pts, wd, a, blur) => { s.filter = `blur(${blur * k}px)`; s.strokeStyle = `rgba(236,232,230,${a})`; s.lineWidth = wd * k; s.beginPath(); pts.forEach((p) => s.lineTo(...p)); s.stroke(); s.filter = 'none'; };
  q.globalCompositeOperation = 'source-atop';
  poly(q, [L(-3.6, 6.0), L(3.9, 6.0), L(4.4, 2.5), L(-4.2, 2.5)], 'rgba(0,0,0,.6)', 9); poly(q, [L(.1, 5.9), L(3.7, 5.9), L(4.0, 2.6), L(.0, 2.6)], 'rgba(0,0,0,.55)', 6); poly(q, [R(3.6, 5.8), R(-3.8, 5.8), R(-4.1, 2.6), R(3.9, 2.6)], 'rgba(0,0,0,.62)', 9);
  // coil: thin rings catching the light
  for (let i = 0; i < 7; i++) { const z = 5.7 - i * .47, a = L(.35, z), b = L(3.5, z), m = L(1.9, z - .62); s.filter = `blur(${1.3 * k}px)`; s.strokeStyle = `rgba(225,220,216,${.30 + .45 * hash(i, 2)})`; s.lineWidth = 3.4 * k; s.beginPath(); s.moveTo(...a); s.quadraticCurveTo(...m, ...b); s.stroke(); s.filter = 'none'; }
  stroke([L(1.6, 6), L(1.65, 2.5)], 3, .55, 1); stroke([L(2.1, 6), L(2.2, 2.5)], 2, .35, .8); stroke([L(-.2, 6), L(-.3, 2.4)], 5, .5, 2.4);
  // milky uprights
  stroke([L(-3.5, 5.6), L(-4.1, 2.9)], 17, .62, 7); stroke([L(-2.7, 5.9), L(-3.0, 3.3)], 7, .55, 3); stroke([L(-1.6, 4.4), L(-1.7, 2.9)], 20, .42, 9); stroke([L(-5.1, 6.2), L(-6.1, 2.4)], 9, .6, 4);
  stroke([R(-3.6, 5.6), R(-4.2, 4.6)], 24, .65, 10); stroke([R(-4.4, 4.0), R(-4.8, 2.8)], 20, .7, 8); stroke([R(2.9, 5.7), R(1.2, 5.75)], 10, .45, 5); for (const [z, a] of [[3.1, .5], [3.9, .32], [4.9, .22]]) stroke([R(3.2, z), R(-3.2, z)], 9, a, 5);
  // front post: an A of light standing on the foot
  stroke([P(half(6.9), half(6.9) - .5, 6.9), P(half(2), half(2) - 2.2, 2)], 8, .75, 2.6); stroke([P(half(6.9) - .5, half(6.9), 6.9), P(half(2) - 2.0, half(2), 2)], 7, .55, 2.4);
  stroke([P(half(4.4), half(4.4), 4.4), P(half(2.2), half(2.2), 2.2)], 22, .30, 9); stroke([L(-5.0, 6.9), L(4.6, 6.9)], 5, .32, 2.4); stroke([R(5.0, 6.9), R(-5.0, 6.9)], 5, .45, 2.4);
  // foot: short bright runs, brightest at the corners
  for (let i = 0; i < 11; i++) { const a = -7 + i * 1.35, l = .5 + 1.1 * hash(i, 5), z = .8 + 1.1 * hash(i, 6), v = .25 + .6 * hash(i, 7); if (hash(i, 8) < .82) stroke([P(8, a, z), P(8, a + l, z)], 6 + 11 * hash(i, 9), v, 3.4); if (hash(i, 10) < .9) stroke([P(a, 8, z), P(a + l * 1.2, 8, z)], 7 + 12 * hash(i, 11), v + .12, 3.4); }
  stroke([P(7.6, 6.2, 1.3), P(7.4, 7.4, 1.2), P(6.2, 7.6, 1.3)], 30, .85, 9); stroke([P(7.2, -7.3, 1.3), P(6.2, -7.6, 1.6)], 24, .6, 8); stroke([P(-6.6, 7.3, 1.4), P(-7.4, 6.6, 1.4)], 28, .75, 9);
  q.globalCompositeOperation = 'source-over'; crumbs(q, P, k); q.globalCompositeOperation = 'lighter'; q.drawImage(lay, 0, 0); q.globalCompositeOperation = 'source-over'; return c;
}
function crumbs(q, P, k) { // splinters of plastic floating under the housing
  const B = [[-6.6, 7.6, -.8, 26, 42, .55], [-6.4, 7.6, -3.4, 34, 44, .75], [-.4, 7.4, -4.7, 38, 78, .5], [-3.6, 7.4, -5.6, 10, 46, .2], [8, -3.6, -.9, 42, 22, .18], [7.6, -1.2, -2.6, 26, 26, .2], [8, .6, -.3, 60, 16, .2], [7.8, 4.6, -.4, 70, 20, .2]];
  B.forEach(([x, y, z, a, b, v], i) => { const [X, Y] = P(x, y, z), w = a * k, h = b * k, g = q.createLinearGradient(X, Y - h / 2, X + w * .3, Y + h / 2); g.addColorStop(0, `rgba(150,146,146,${v * .25})`); g.addColorStop(.55, `rgba(190,186,186,${v * .55})`); g.addColorStop(1, `rgba(236,232,230,${v})`); q.filter = `blur(${1.2 * k}px)`; q.fillStyle = g; q.beginPath(); q.moveTo(X - w * .35, Y - h * .35); q.lineTo(X + w * .5, Y - h * .5); q.lineTo(X + w * .32, Y + h * .34); q.lineTo(X - w * .5, Y + h * .5); q.closePath(); q.fill(); if (i < 3) { q.strokeStyle = `rgba(240,238,236,${v})`; q.lineWidth = 2.4 * k; q.beginPath(); q.moveTo(X - w * .35, Y - h * .35); q.lineTo(X - w * .5, Y + h * .5); q.moveTo(X + w * .5, Y - h * .5); q.lineTo(X + w * .32, Y + h * .34); q.stroke(); } q.filter = 'none'; });
}
