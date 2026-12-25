// The creative layer's own kit: sparks, embers, light that runs along a path, long curves of light.
// Everything is worked out from the frame number alone, so any moment can be drawn by itself. Time is in reference frames (30 per second).
import { g, hash, cl, seg, smooth, lerp, plate, lin, group } from './kit.js';
const TAU = Math.PI * 2;
// colour of a cooling ember: 1 white-yellow, .6 orange, .3 red, 0 out
const HEAT = [[0, 90, 0, 0], [.25, 210, 12, 4], [.5, 255, 74, 10], [.75, 255, 158, 40], [1, 255, 236, 176]];
export function hot(h) { h = cl(h); let i = 0; while (i < 3 && h > HEAT[i + 1][0]) i++; const a = HEAT[i], b = HEAT[i + 1], k = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((j) => Math.round(lerp(a[j], b[j], k))).join(' '); }
// a soft dot, 64 units across, for 12 temperatures; `far` ones are sharp, near ones are out of focus
const dot = (level, soft) => plate(`ember-${level}-${soft}`, 64, 64, 2, () => { const c = hot(level / 11), q = g.createRadialGradient(32, 32, 0, 32, 32, 32), s = soft ? [[0, .5], [.45, .46], [.72, .3], [.9, .07], [1, 0]] : [[0, 1], [.12, .95], [.2, .42], [.45, .12], [1, 0]]; s.forEach(([o, a]) => q.addColorStop(o, `rgb(${soft || o > .13 ? c : '255 240 214'} / ${a})`)); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
export function ember(x, y, r, heat, a = 1, soft = false) { if (a < .01 || r < .05) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= cl(a); g.drawImage(dot(Math.round(cl(heat) * 11), soft), x - r * (soft ? 1.4 : 3), y - r * (soft ? 1.4 : 3), r * (soft ? 2.8 : 6), r * (soft ? 2.8 : 6)); g.restore(); }
// a spark drawn along its own path, with a thin tail
export function streak(x0, y0, x1, y1, w, heat, a) { if (a < .01) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; const c = hot(heat); for (const [k, b] of [[3.2, .22], [1, 1]]) { g.lineWidth = w * k; g.strokeStyle = lin(x0, y0, x1, y1, [0, `rgb(${c} / 0)`], [1, `rgb(${c} / ${cl(a) * b})`]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } g.restore(); }
// thrown out with drag, then carried up by the warm air and swayed; returns the place after `t` frames
function flight(p, v, drag, lift, t, n) { const k = (1 - Math.exp(-drag * t)) / drag; return [p[0] + v[0] * k + 5 * Math.sin(t * .11 + n) * cl(t / 14), p[1] + v[1] * k - lift * t * t / (t + 16) + 3 * Math.sin(t * .17 + n * 2) * cl(t / 14)]; }
// burst at frame f0 from points from(i); dir(i) gives an angle; reach in units; the last share of them lives on as drifting embers
export function burst(f, f0, count, from, dir, { reach = 26, life = 16, drift = .25, size = 1.7, seed = 0, lift = .5, long = 44 } = {}) {
  const t = f - f0; if (t <= 0) return;
  for (let i = 0; i < count; i++) {
    const n = seed + i * 3.17, slow = hash(n) < drift, L = slow ? long * (.55 + .6 * hash(n + 1)) : life * (.4 + .8 * hash(n + 1)), q = t / L; if (q >= 1) continue;
    const a = dir(i), v = reach * (.2 + .9 * hash(n + 2) ** 1.6) * (slow ? .55 : 1), drag = .2 + .12 * hash(n + 3), V = [Math.cos(a) * v, Math.sin(a) * v], up = slow ? lift * (.6 + hash(n + 4)) : -.12;
    const p = flight(from(i), V, drag, up, t, n), o = flight(from(i), V, drag, up, Math.max(0, t - 1.1), n), heat = 1 - .85 * q ** .8, fade = (1 - q) ** (slow ? .8 : .6) * cl(t * 1.5), r = size * (.5 + hash(n + 5)) * (1 - .4 * q), flick = slow ? .72 + .28 * Math.sin(t * (.5 + .5 * hash(n + 6)) + n) : 1;
    if (Math.hypot(p[0] - o[0], p[1] - o[1]) > r * 1.6) streak(o[0], o[1], p[0], p[1], r, heat, fade); else ember(p[0], p[1], r, heat, fade * flick);
  }
}
// slow embers floating in a box, rising for ever; k = overall strength
export function drift(f, count, [x, y, w, h], k, { seed = 0, size = 1.6, rise = 1.1 } = {}) {
  if (k <= .01) return;
  for (let i = 0; i < count; i++) { const n = seed + i * 5.3, sp = rise * (.5 + hash(n + 1)), q = ((hash(n + 2) * h + f * sp) / h) % 1, px = x + w * hash(n + 3) + 14 * Math.sin(f * .045 * (1 + hash(n + 4)) + n) + 4 * Math.sin(f * .11 + n * 2);
    ember(px, y + h - q * h, size * (.7 + 1.1 * hash(n + 6)), .92 - .45 * q, k * Math.sin(Math.PI * q) ** .7 * (.7 + .3 * Math.sin(f * (.35 + .4 * hash(n + 5)) + n))); }
}
// embers rushing past a camera that has travelled `z`; each sits at its own depth
export function rush(z, dz, count, cx, cy, k, seed = 0) {
  if (k <= .01) return;
  for (let i = 0; i < count; i++) { const n = seed + i * 4.1, d = .25 + 5.6 * hash(n) - z; if (d < .05 || d > 3.6) continue;
    const a = TAU * hash(n + 1), R = 70 + 330 * hash(n + 2), P = (e) => [cx + Math.cos(a) * R / e, cy + Math.sin(a) * R * .62 / e], [x, y] = P(d), [u, v] = P(d + dz), r = Math.min(46, (1.1 + 1.6 * hash(n + 3)) / d), near = d < .42, f = k * cl((3.6 - d) / 1.4) * cl((d - .05) * 9);
    if (x < -80 || x > 1360 || y < -80 || y > 800) continue; if (near) { for (let j = 0; j < 4; j++) ember(lerp(u, x, j / 3), lerp(v, y, j / 3), r * 1.5, .5, f * .16, true); } else { streak(u, v, x, y, r, .74, f * .8); ember(x, y, r * 1.1, .92, f); } }
}
// a ring that opens and thins out
export function ring(x, y, r, w, a, heat = .8) { if (a < .01) return; g.save(); g.globalCompositeOperation = 'lighter'; for (const [k, b] of [[4, .1], [1, 1]]) { g.beginPath(); g.ellipse(x, y, r, r, 0, 0, TAU); g.lineWidth = w * k; g.strokeStyle = `rgb(${hot(heat)} / ${a * b})`; g.stroke(); } g.restore(); }
// One tapered stroke of light with a soft halo. C: points [x, y, normal x, normal y, half width]
function strip(C, c, a) { for (const [wide, b] of [[5.4, .022], [4.4, .03], [3.5, .038], [2.7, .05], [1.9, .08], [1, 1]]) { g.beginPath(); C.forEach(([X, Y, u, v, h], i) => (i ? g.lineTo(X + u * h * wide, Y + v * h * wide) : g.moveTo(X, Y))); for (let i = C.length - 1; i >= 0; i--) { const [X, Y, u, v, h] = C[i]; g.lineTo(X - u * h * wide, Y - v * h * wide); } g.closePath(); g.fillStyle = `rgb(${c} / ${a * b})`; g.fill(); } }
// light running along points: head at `u` (0..1 of the length), tail `len` long; it swells at the start of the path and dies at its end
export function runner(p, u, len, w, a, heat = .8) {
  const s0 = cl(u - len), s1 = cl(u); if (a < .01 || s1 - s0 < .004) return; let sum = 0; const d = p.map((q, i) => (i ? sum += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)), fade = smooth(cl((s1 - s0) / len)), N = 72, L = [];
  for (let i = 0, j = 1; i <= N; i++) { const s = lerp(s0, s1, i / N) * sum; while (j < p.length - 1 && d[j] < s) j++; const k = (s - d[j - 1]) / (d[j] - d[j - 1] || 1); L.push([lerp(p[j - 1][0], p[j][0], k), lerp(p[j - 1][1], p[j][1], k)]); }
  const C = L.map(([x, y], i) => { const A = L[Math.max(0, i - 1)], B = L[Math.min(N, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, q = i / N; return [x, y, -dy / l, dx / l, w * .62 * Math.sin(Math.PI * cl(q ** 1.5, .001, .999)) ** .9]; });
  g.save(); g.globalCompositeOperation = 'lighter'; strip(C, hot(heat), a * fade); g.restore();
}
// the same path with its corners rounded: even steps, each point averaged with its neighbours
export function soften(p, step = 3, reach = 7) { let sum = 0; const d = p.map((q, i) => (i ? sum += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)), E = []; for (let s = 0, j = 1; s <= sum; s += step) { while (j < p.length - 1 && d[j] < s) j++; const k = (s - d[j - 1]) / (d[j] - d[j - 1] || 1); E.push([lerp(p[j - 1][0], p[j][0], k), lerp(p[j - 1][1], p[j][1], k)]); }
  return E.map((_, i) => { const r = Math.min(reach, i, E.length - 1 - i); let x = 0, y = 0, n = 0; for (let j = -r; j <= r; j++) { const m = Math.exp(-3 * (j / (r + 1)) ** 2); x += m * E[i + j][0]; y += m * E[i + j][1]; n += m; } return [x / n, y / n]; }); }
// soft light sliding across the current clip, along the 34 degree direction; at 0..1
export function sheen(x0, x1, y, u, w, a, c = '255 236 214') { if (u <= 0 || u >= 1) return; const x = lerp(x0, x1, u), k = a * Math.sin(Math.PI * u) ** .7; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lin(x - w, y + w * .67, x + w, y - w * .67, [0, `rgb(${c} / 0)`], [.38, `rgb(${c} / ${k * .28})`], [.5, `rgb(${c} / ${k})`], [.62, `rgb(${c} / ${k * .28})`], [1, `rgb(${c} / 0)`]); g.fillRect(-40, -40, 1360, 800); g.restore(); }
// Long curves of light. Direction is the running sum of a bend that itself changes slowly, so no line has a corner anywhere.
// Lines are drawn by lot, but only those that keep clear of the words are used, a set number for each side, so the burst is balanced.
const STEPS = 150, KEEP = [[36, -46, 462, 162]]; // words, measured from the mark
const QUOTA = [[1, -1, 8], [1, 1, 8], [-1, -1, 5], [-1, 1, 5]]; // side, up or down, how many
function lineOf(n, side) {
  const r = (k) => hash(n * 9.7 + k), long = side > 0 ? 640 + 560 * r(1) : 420 + 460 * r(1), turn = (r(2) - .5) * .015, b0 = turn, b1 = turn * (.9 * r(3) - .35), P = [[0, 0]], st = long / STEPS; let a = Math.PI * 2 * r(0), x = 0, y = 0;
  for (let j = 0; j < STEPS; j++) { a += (b0 + (b1 - b0) * smooth(j / STEPS)) * st; x += Math.cos(a) * st; y += Math.sin(a) * st * .86; P.push([x, y]); } return P;
}
const clear = (P) => KEEP.every(([x0, y0, x1, y1]) => P.every(([x, y]) => [1, 1.1].every((s) => x * s < x0 || x * s > x1 || y * s < y0 || y * s > y1)));
let LINES = null;
function lines() {
  const all = []; let n = 1; for (const [side, down, count] of QUOTA) { const got = []; for (let tries = 0; got.length < count && tries < 60000; tries++) { n++; const P = lineOf(n, side), m = P[Math.round(STEPS * .55)], e = P[STEPS]; if (Math.sign(m[0]) !== side || Math.sign(m[1]) !== down || (side > 0 ? e[0] < 330 : e[0] > -170) || Math.abs(m[1]) < 40 || !clear(P)) continue; if (got.some((q) => Math.hypot(q[STEPS][0] - e[0], q[STEPS][1] - e[1]) < 95)) continue; got.push(P); } all.push(...got); }
  return all.map((P, i) => { const r = (k) => hash(i * 5.3 + k), late = i % 3 === 2; return { P, born: 2.4 * r(4) + (late ? 4 + 8 * r(5) : 0), life: 26 + 20 * r(6), w: 1.1 + 3.2 * r(7) ** 2, warm: r(8) }; });
}
export function curves(f, f0, x, y, k = 1) {
  if (f <= f0 || f > f0 + 66) return; LINES ||= lines(); g.save(); g.globalCompositeOperation = 'lighter';
  for (const { P, born, life, w, warm } of LINES) { const t = f - f0 - born, q = t / life; if (q <= 0 || q >= 1) continue; const N = P.length - 1, to = 1 - Math.exp(-t * .2), from = smooth(seg(q, .1, 1)) * .97, n = 72, spread = 1 + .1 * q, C = [];
    for (let i = 0; i <= n; i++) { const s = lerp(from, to, i / n) * N, j = Math.min(N - 1, Math.floor(s)), m = s - j, a = P[j], b = P[j + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); C.push([x + lerp(a[0], b[0], m) * spread, y + lerp(a[1], b[1], m) * spread, -dy / l, dx / l, w * Math.sin(Math.PI * cl(i / n, .001, .999)) ** 1.1 * (1 - .75 * q)]); }
    strip(C, hot(1 - .5 * smooth(q) - .12 * warm), k * (1 - smooth(seg(q, .45, 1))) * cl(t * .8)); }
  g.restore();
}
// The last embers over the red card: few, bright, flickering, each dying at its own time before `end`
const PLACES = [[96, 520], [172, 250], [250, 610], [316, 160], [352, 470], [540, 610], [610, 215], [700, 575], [760, 130], [846, 620], [905, 235], [985, 480], [1040, 300], [1110, 580], [1178, 390]];
export function lastEmbers(f, start, end) {
  PLACES.forEach(([x, y], i) => { const n = i * 7.1, born = start + 9 * hash(n), die = end - 20 * hash(n + 1), t = f - born; if (t <= 0 || f >= die) return; const a = smooth(cl(t / 5)) * (1 - smooth(seg(f, die - 6, die))) * (.8 + .2 * Math.sin(f * (.7 + .5 * hash(n + 2)) + n));
    const X = x + 9 * Math.sin(f * .06 + n), Y = y + 26 - t * (.75 + .5 * hash(n + 3)), r = 4.2 + 1.3 * hash(n + 4); ember(X, Y, r * 1.8, .55, a * .5); ember(X, Y, r, 1, a); });
}
// The halves of the mark lock: their seam glows, one ring opens (one place per output frame, so it stays a fine line), sparks fly along the diagonal, a few embers cool on the air.
const D = 34 * Math.PI / 180, SEAM = [[66, -60], [66, -26], [-88, -26], [-88, 26], [66, 26], [66, 60]].map(([u, v]) => [(u + .404 * v) * Math.cos(D) + v * Math.sin(D), v * Math.cos(D) - (u + .404 * v) * Math.sin(D)]);
export function seamGlow(cx, cy, k, a, heat) { if (a < .01) return; group(() => { g.translate(cx, cy); g.scale(k, k); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round'; for (const [w, b] of [[22, .12], [10, .25], [3, .95]]) { g.beginPath(); SEAM.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.lineWidth = w; g.strokeStyle = `rgb(${hot(heat)} / ${a * b})`; g.stroke(); } }); }
export function lockHeat(f, f0, cx, cy, k, count = 74) {
  const t = f - f0; if (t < -1 || t > 60) return;
  seamGlow(cx, cy, k, smooth(seg(t, -1, .8)) * (1 - smooth(seg(t, 1, 9))), .95 - .4 * seg(t, 0, 8));
  const q = seg(Math.round(f * 2) / 2 - f0, 0, 11); if (q > 0 && q < 1) ring(cx, cy, k * (68 + 370 * (1 - (1 - q) ** 3)), 1.1 * (1 - q) + .5, (1 - q) ** 1.1, .95);
  burst(f, f0, count, (i) => [cx + k * SEAM[i % 6][0], cy + k * SEAM[i % 6][1]], (i) => (i % 2 ? 0 : Math.PI) - D + (hash(i + 9) - .5) * 1.5, { reach: 78 * k, life: 14, drift: .3, size: 2, seed: 11, lift: .55, long: 40 });
}
// many points along a smooth open path through a few
export function dense(p, n = 8) { const q = (i) => p[cl(i, 0, p.length - 1)], o = []; for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let j = 0; j < n; j++) { const t = j / n; o.push([0, 1].map((k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } } return [...o, p[p.length - 1]]; }
