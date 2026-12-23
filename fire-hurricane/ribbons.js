// Ribbons, shock rings, embers: rebuilt from closed-form curves on every frame, so any moment can be drawn on its own.
import { BOOM, COLLAPSE, DUR, cl, seg, ss, out, key, axis, radius, ball } from './timeline.js';
const YEL = [1, .93, .05], PALE = [1, .95, .45], AMB = [1, .66, .04], ORA = [1, .42, .05], CORAL = [.95, .36, .22], RED = [.93, .2, .14], WHITE = [1, .93, .9], ROSE = [.86, .55, .52];
const TAU = Math.PI * 2, rnd = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const SEG = 56, MAXV = 40000;

export function makeStrips(T, material) {
  const pos = new Float32Array(MAXV * 3), col = new Float32Array(MAXV * 3), st = new Float32Array(MAXV * 4), idx = new Uint32Array(MAXV * 3), g = new T.BufferGeometry();
  const A = [['position', pos, 3], ['col', col, 3], ['st', st, 4]].map(([n, a, k]) => { const b = new T.BufferAttribute(a, k).setUsage(T.DynamicDrawUsage); g.setAttribute(n, b); return b; }); g.setIndex(new T.BufferAttribute(idx, 1).setUsage(T.DynamicDrawUsage));
  const mesh = new T.Mesh(g, material); mesh.frustumCulled = false; let v = 0, n = 0;
  const vert = (p, c, a, b, e, s) => { pos.set(p, v * 3); col.set(c, v * 3); st[v * 4] = a; st[v * 4 + 1] = b; st[v * 4 + 2] = e; st[v * 4 + 3] = s; return v++; };
  return { mesh, begin() { v = n = 0; }, end() { g.setDrawRange(0, n); A.forEach((a) => { a.needsUpdate = true; }); g.index.needsUpdate = true; },
    // curve(s) -> [x, y, z]; faces the camera; width tapers at both ends
    strip(curve, w, c, cam, { erode = 0, seed = 1, taper = .55, flat = 0 } = {}) { let last; for (let i = 0; i <= SEG; i++) { const s = i / SEG, p = curve(s), q = curve(s + .004), d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], e = flat ? [0, 1, 0] : [cam[0] - p[0], cam[1] - p[1], cam[2] - p[2]];
      let x = d[1] * e[2] - d[2] * e[1], y = d[2] * e[0] - d[0] * e[2], z = d[0] * e[1] - d[1] * e[0]; const l = Math.hypot(x, y, z) || 1, h = w * Math.sin(Math.PI * cl(s, .004, .996)) ** taper / l; x *= h; y *= h; z *= h; const a = vert([p[0] + x, p[1] + y, p[2] + z], c, s, 1, erode, seed); vert([p[0] - x, p[1] - y, p[2] - z], c, s, -1, erode, seed); if (i) { idx.set([last, last + 1, a, last + 1, a + 1, a], n); n += 6; } last = a; } },
    quad(p, r, a, c, e, s, k = 1) { const u = [Math.cos(a) * r, Math.sin(a) * r], w = [-u[1] * k, u[0] * k], i = vert([p[0] - u[0] - w[0], p[1] - u[1] - w[1], p[2]], c, -1, -1, e, s); vert([p[0] + u[0] - w[0], p[1] + u[1] - w[1], p[2]], c, 1, -1, e, s); vert([p[0] + u[0] + w[0], p[1] + u[1] + w[1], p[2]], c, 1, 1, e, s); vert([p[0] - u[0] + w[0], p[1] - u[1] + w[1], p[2]], c, -1, 1, e, s); idx.set([i, i + 1, i + 2, i, i + 2, i + 3], n); n += 6; } };
}
// A piece of an orbit round the column: angle a0..a0+span, rising from y by rise, tilted.
const orbit = (t, y, R, a0, span, rise, tiltX = 0, tiltZ = 0, R1 = R) => (s) => { const a = a0 + span * s, r = R + (R1 - R) * s, x = Math.cos(a) * r, z = Math.sin(a) * r, h = y + rise * s + x * tiltX + z * tiltZ, c = axis(cl(h, 0, 1.4), t); return [c[0] + x, Math.max(.004, h), c[1] + z]; };

function charge(S, t, cam) { // ribbons drawn into the spark
  const k = ss(seg(t, .88, 1.05)) * (1 - ss(seg(t, 2.44, 2.58)));
  if (k > 0) for (let i = 0; i < 9; i++) { const on = seg(t, .88 + i * .13, 1.0 + i * .13); if (!on) continue; const big = rnd(i + 40), R = (.05 + .11 * big) * (1 - .55 * seg(t, 2.25, 2.55)); S.strip(orbit(t, .03 + .03 * rnd(i), R, i * 2.1 - t * (3.2 + 2 * rnd(i + 5)), 2.4 + 1.8 * rnd(i + 9), .02, .16 * (rnd(i + 2) - .5), .5 * (rnd(i + 3) - .3), R * .55), .0036 * on * k, mix(ORA, AMB, .3), cam, { erode: .1 + .7 * (1 - k), seed: i }); }
  // the long ones that sweep in from outside: [born, gone, angle, turn speed, start radius, height, width]
  for (const [i, [b, e, a, w, R0, y, wd]] of [[1.28, 1.95, .1, -1.2, .56, .17, .0066], [1.31, 1.9, 3.45, -1.2, .5, .36, .0072], [1.34, 1.75, 2.6, -2.4, .24, .24, .0066], [1.5, 2.1, 2.9, -2.4, .4, .06, .005], [1.86, 2.35, .3, -2.8, .3, .1, .005], [1.93, 2.5, 3.1, -5.2, .3, .43, .0085], [2.1, 2.56, .2, -.7, .66, .05, .0068], [2.2, 2.56, 3.5, -2.2, .3, .12, .005]].entries()) { const q = seg(t, b, e); if (!q || q >= 1) continue; const R = R0 * (1 - q ** 2.4 * .86), h = y + (.045 - y) * q ** 2; S.strip(orbit(t, h, R, a + w * (t - b) * (1 + q), (i === 5 ? 1.9 : i < 2 ? .5 : .75) + .7 * q, (i === 0 ? -.14 : i === 1 ? -.24 : i === 5 ? -.3 : -.05) * (1 - q), 0, .12, R * (i < 2 ? .25 : .75)), wd * Math.min(1, q * 7, (1 - q) * 5), mix(ORA, AMB, .35), cam, { erode: .35 * (1 - Math.min(1, q * 6)), seed: 30 + i }); }
}
function squash(S, t, cam) { // thin flat rings whip round the compressed core
  const k = seg(t, 2.64, 2.72) * (1 - seg(t, 3.03, 3.09)); if (k > 0) for (let i = 0; i < 9; i++) { const f = Math.floor(t * 30), R = (.115 + .06 * rnd(i + f * .37)) * k * key(t, [[2.72, .7], [2.9, 1], [2.98, 1], [3.02, .75]]), y = .012 + i * .0088 * key(t, [[2.7, .8], [2.98, 1], [3.02, 1.7]]); S.strip(orbit(t, y, R * (1 - .055 * i), rnd(i * 3 + f) * TAU, 3.2 + 2 * rnd(i), .004), .003 + .002 * rnd(i + f), t > 2.98 ? YEL : i % 3 ? ORA : HOTTER, cam, { erode: .25, seed: i + f }); }
}
const HOTTER = [1, .85, .5];
function shock(S, t, cam) { // white rings first, then everything lets go and flies past the lens: [born, height, start radius, reach, speed, width, colour, tilt]
  const L = [[3.32, .82, .06, .05, 9, .003, WHITE, .5], [3.33, .71, .05, .04, 9, .003, WHITE, .4], [3.33, .285, .06, .1, 8, .0035, WHITE, .02], [3.34, .37, .05, .06, 9, .002, ROSE, .05], [3.33, .14, .1, .35, 5, .005, WHITE, 0], [3.35, .125, .05, .14, 8, .0045, WHITE, 0], [3.4, .3, .1, .22, 6, .004, WHITE, .04], [3.4, .115, .2, 1.05, 12, .012, [1, .84, .42], .075], [3.405, .135, .3, 1.5, 14, .008, YEL, -.03], [3.45, .26, .16, .5, 8, .004, ROSE, .12], [3.47, .125, .2, .42, 7, .0085, WHITE, .06]];
  L.forEach(([b, y, R0, d, v, w, c, tilt], i) => { const a = t - b, life = i < 7 ? .22 : i < 9 ? .13 : .32; if (a <= 0 || a > life) return; const R = R0 + d * (1 - Math.exp(-a * v)), q = a / life; const a0 = i * 2.3 - t * 9, span = TAU * (i < 7 ? 1.02 : .95 - .3 * q); S.strip(i < 7 ? orbit(t, y, R, a0, span, 0, tilt, tilt * .4) : (s) => { const v = a0 + span * s; return [Math.cos(v) * R, y - Math.sin(v) * R * tilt, Math.sin(v) * .2]; }, w * (1 - q ** 3), c, cam, { erode: cl(q * 1.25 - .35), seed: 60 + i, taper: .25 }); });
}
// Rings already past the column: only the near arc shows. Placed by the height they cross the frame at: [born, gone, frame height from, to, width, colour, bow]
const FLYBY = [[3.42, 3.465, .8, .86, .05, AMB, -.02], [3.425, 3.5, .15, .13, .012, YEL, -.03], [3.485, 3.56, .33, .36, .013, ROSE, 0], [3.49, 3.58, .2, .27, .02, [.8, .7, .68], .01], [3.53, 3.63, .5, .55, .024, CORAL, .01], [3.55, 3.68, .8, .97, .07, ORA, 0], [3.5, 3.66, .1, .085, .02, [1, .38, .1], 0], [3.6, 3.95, .07, .055, .006, RED, 0]];
function flyby(S, t, cam) { FLYBY.forEach(([b, e, y0, y1, w, c, bow], i) => { const q = seg(t, b, e); if (!q || q >= 1) return; const z = .45 + .3 * q, k = (cam[2] - z) / cam[2], h = y0 + (y1 - y0) * q; S.strip((s) => { const x = (s - .5) * 2.4; return [x * k, cam[1] + (h - cam[1] + bow * x * x + .012 * Math.sin(x * 2.3 + i * 2 + t * 20)) * k, z]; }, w * k * .5 * Math.min(1, (1 - q) * 3), c, cam, { erode: cl(q - .6), seed: 160 + i, taper: .12 }); }); }
function afterglow(S, t, cam) { // the released ribbons keep opening, tear and go out
  for (let i = 0; i < 19; i++) { const b = 3.47 + .1 * rnd(i + 70), e = 3.95 + .55 * rnd(i + 80), q = seg(t, b, e); if (!q || q >= 1) continue; const y = i < 5 ? [.07, .2, .3, .2, .42][i] : .4 + .55 * rnd(i + 90), R = (.17 + .3 * out(q, 2)) * (i < 5 ? [1.6, 1.15, 1.15, .9, 1][i] : .55 + .45 * rnd(i + 91)), red = i < 3 || i % 4 === 3;
    S.strip(orbit(t, y, R, i * 2.399 - 2.8 * (t - b) - 3 * out(q, 3), i < 3 ? 5.4 : 1.7 + 2 * rnd(i + 92), (i < 5 ? .03 : .3 * (rnd(i + 93) - .35)), .1 * (rnd(i + 94) - .5), i < 5 ? 0 : .5 * (rnd(i + 95) - .4), R * (1.1 + .5 * q)), (i < 5 ? .0095 : .0045 + .0105 * rnd(i + 96)) * (1 - .3 * q), red ? mix(CORAL, RED, q) : mix(YEL, AMB, ss(seg(q, .5, 1))), cam, { erode: cl(q * 1.6 - .75), seed: 100 + i }); }
}
// The big loops round the column, traced from the reference in frame coordinates (x from the centre, y up from the floor).
// [born, gone, seconds to draw on, half width, tone, in front of the column?, points]
const LOOPS = [
  [3.72, 4.75, .3, .0125, YEL, 1, [[.06, .8], [.154, .685], [.287, .446], [.29, .233], [.247, .14]]],
  [3.7, 4.75, .3, .0065, YEL, 1, [[-.07, .366], [-.218, .287], [-.218, .207], [-.15, .06]]],
  [3.85, 4.6, .25, .0095, PALE, 1, [[-.1, .8], [-.298, .775], [-.3, .686], [-.165, .625], [.02, .66]]],
  [3.7, 4.42, .2, .015, AMB, 1, [[-.63, .53], [-.537, .686], [-.378, .82], [-.2, .9]]], [3.75, 4.3, .2, .012, AMB, 1, [[-.9, .32], [-.85, .43], [-.78, .5]]], [3.75, 4.4, .2, .009, AMB, 1, [[.36, .71], [.63, .66], [.92, .63]]],
  [4.35, 5.25, .3, .013, YEL, 1, [[.27, .97], [.36, .8], [.37, .66], [.33, .48], [.23, .3]]], [4.45, 5.6, .3, .0055, YEL, 0, [[.4, .97], [.3, .78], [.16, .62], [.02, .55]]],
  [4.3, 5.5, .3, .0075, YEL, 0, [[-.35, .98], [-.31, .79], [-.2, .69], [-.06, .64]]], [4.4, 5.35, .2, .0065, PALE, 1, [[-.33, .42], [-.26, .475], [-.14, .485], [.02, .45]]], [4.5, 5.3, .2, .005, PALE, 1, [[-.2, .33], [-.12, .39], [.02, .4]]],
  [5.05, 5.85, .3, .0085, PALE, 1, [[.1, .4], [.23, .45], [.32, .37], [.31, .27], [.24, .18]]], [5.05, 6.05, .3, .0068, YEL, 0, [[.47, .97], [.38, .76], [.25, .6], [.1, .42]]], [5.05, 5.8, .3, .006, YEL, 0, [[-.44, .97], [-.37, .84], [-.25, .72]]],
  [5.2, 6.0, .2, .006, PALE, 1, [[-.34, .29], [-.2, .32], [0, .3], [.16, .24], [.28, .12]]],
  [5.6, 6.62, .45, .0085, PALE, 1, [[.16, .93], [.33, .76], [.445, .6], [.37, .475], [.18, .355], [.0, .3]]], [5.65, 6.6, .4, .0065, PALE, 0, [[-.02, .66], [-.28, .62], [-.37, .77], [-.36, .9], [-.18, .95]]],
  [5.95, 6.85, .4, .0085, mix(YEL, AMB, .5), 1, [[-.3, .475], [-.24, .515], [-.01, .475], [.23, .38], [.31, .27], [.25, .12]]],
  [6.3, 6.95, .25, .011, PALE, 1, [[.45, .98], [.465, .85], [.43, .69], [.32, .53], [.12, .42]]], [6.32, 6.95, .25, .0095, PALE, 1, [[-.28, .87], [-.34, .78], [-.34, .67], [-.25, .56], [-.04, .53]]],
  [6.42, 6.98, .18, .0165, YEL, 1, [[.06, .4], [-.16, .385], [-.3, .42], [-.22, .478], [-.03, .45]]], [6.45, 6.88, .18, .0165, AMB, 1, [[-.05, .45], [.1, .4], [.2, .28], [.29, .13], [.27, .03]]], [6.45, 6.9, .15, .008, AMB, 1, [[-.02, .16], [-.12, .1], [-.16, .02]]]];
const curve = (P, s) => { const x = s * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), k = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return [0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k ** 3)); };
// Averaging a few neighbours rounds the corners the traced points leave.
const bend = (P, s) => { const h = .13 * Math.min(1, s * 5, (1 - s) * 5), p = [-1, -.5, 0, .5, 1].map((k) => curve(P, Math.min(1, Math.max(0, s + k * h)))); return [0, 1].map((q) => p.reduce((v, x) => v + x[q], 0) / p.length); };
function loops(S, t, cam) {
  LOOPS.forEach(([b, e, on, w, c, front, P], i) => { const q = seg(t, b, e); if (!q || q >= 1) return; const from = 1 - out(seg(t, b, b + on), 2), age = (t - b) / (e - b) - .5, z = front ? .17 : -.17, k = (cam[2] - z) / cam[2], drop = seg(t, COLLAPSE, 6.95);
    for (let j = 0; j < 2; j++) S.strip((s) => { const u = from + (1 - from) * s, [x, y] = bend(P, u), g = 1 + .16 * age + j * .05 * Math.sin(u * 5 + i); return [(x * g + .012 * Math.sin(u * 6 + t * 2.4 + i)) * k, cam[1] + (y + .05 * age + j * .013 * Math.cos(u * 4 + i) + .02 * drop - cam[1]) * k, z]; }, w * k * (j ? .28 : 1) * (1 + .25 * Math.sin(i * 3 + t * 3)), c, cam, { erode: cl(seg(t, e - .4 * (e - b), e) * 1.05 + .14 * j), seed: 200 + i * 2 + j, taper: .75 }); });
}
function embersEnd(S, t, cam) { // a few thin lines still circling the dying glow
  const k = seg(t, 6.68, 6.9); if (k > 0) for (const [i, [y, R, span]] of [[.035, .19, 2.8], [.07, .16, 2.6], [.05, .13, 3], [.23, .17, 2.4], [.3, .13, 2.2], [.46, .07, 3], [.5, .11, 2], [.57, .1, 4.4], [.84, .14, 2.7]].entries()) S.strip(orbit(t, y, R * (.85 + .25 * k), i * 1.9 - 1.3 * (t - COLLAPSE), span, .01, .05, i > 6 ? .6 : .06), .0026, mix(AMB, YEL, i % 2), cam, { erode: .22 + .5 * (1 - k), seed: 300 + i });
}
export function draw(S, t, cam) { S.begin(); charge(S, t, cam); squash(S, t, cam); shock(S, t, cam); flyby(S, t, cam); afterglow(S, t, cam); loops(S, t, cam); embersEnd(S, t, cam); S.end(); }

export function drawBits(B, t) {
  B.begin();
  const dust = ss(seg(t, .85, 1)) * (1 - seg(t, 2.35, 2.6)); // specks sucked toward the core
  if (dust) for (let i = 0; i < 80; i++) { const L = .5 + .5 * rnd(i), q = ((t + rnd(i + 1) * 9) / L) % 1, a = rnd(i + 2) * TAU + t * 2, R = (.06 + .22 * rnd(i + 3)) * (1 - q * .8), y = .04 + (.05 + .34 * rnd(i + 4)) * (1 - q); B.quad([Math.cos(a) * R, y, Math.sin(a) * R * .5], (.0012 + .0016 * rnd(i + 5)) * dust * Math.min(1, q * 5), a, i % 3 ? RED : [.95, .62, .62], 0, i); }
  const pre = seg(t, 3.24, 3.32) * (1 - seg(t, 3.42, 3.47)); if (pre) for (let i = 0; i < 40; i++) { const q = (t * 3 + rnd(i)) % 1, a = rnd(i + 2) * TAU; B.quad([Math.cos(a) * (.03 + .16 * q), .01 + .1 * q * rnd(i + 7), Math.sin(a) * .1], .008 * (1 - q) * pre, i, RED, 0, i); }
  if (t > BOOM) for (let i = 0; i < 150; i++) { const b = BOOM + .02 * rnd(i), L = .35 + .8 * rnd(i + 1), q = (t - b) / L; if (q <= 0 || q >= 1) continue; const a = rnd(i + 2) * TAU, R = .1 + (.25 + .5 * rnd(i + 3)) * out(q, 3); B.quad([Math.cos(a) * R, .03 + .32 * rnd(i + 4) * out(q, 2) - .12 * q * q, Math.sin(a) * R * .5], (.0016 + .003 * rnd(i + 5)) * (1 - q), a, i % 3 ? [1, .8, .5] : [.9, .75, .72], 0, i, .45); }
  const k = ss(seg(t, 3.6, 4.4)) * (1 - ss(seg(t, 6.0, COLLAPSE + .15))), many = key(t, [[3.6, .45], [4.4, .8], [4.9, 1], [5.5, .85], [6.2, .3]]); // torn chunks climbing round the foot
  if (k) for (let i = 0; i < 420 * many; i++) { const L = .7 + .8 * rnd(i + 11), q = ((t + 9 * rnd(i + 12)) / L) % 1, a = rnd(i + 13) * TAU - 3.2 * t - 2 * q, near = rnd(i + 14), R = .125 + .12 * near + .16 * q * rnd(i + 15), y = .012 + (.06 + .42 * rnd(i + 16) ** 1.5) * q ** .8, c = axis(y, t), r = (.006 + .025 * rnd(i + 17) ** 2) * Math.sin(Math.PI * q) ** .6 * k * (1 - .5 * cl(y * 2)); B.quad([c[0] + Math.cos(a) * R, y, Math.sin(a) * R], r, a * 2 + i, y < .07 ? (i % 4 ? ORA : AMB) : i % 3 ? [.9, .2, .1] : [1, .4, .08], ss(seg(q, .55, 1)) * .8, i, .6 + .5 * rnd(i + 18)); }
  if (k) for (let i = 0; i < 90; i++) { const L = .5 + .7 * rnd(i + 31), q = ((t + 9 * rnd(i + 32)) / L) % 1, a = rnd(i + 33) * TAU - 4 * t, R = .16 + .3 * rnd(i + 34); B.quad([Math.cos(a) * R, .02 + .5 * rnd(i + 35) * q, Math.sin(a) * R], .0022 * (1 - q) * k, a, i % 2 ? [1, .7, .4] : [.85, .7, .68], 0, i, .5); }
  const end = seg(t, 6.62, 6.75); if (end) for (let i = 0; i < 70; i++) { const x = (rnd(i + 51) - .5) * .7; B.quad([x, .004 + .006 * rnd(i + 52), .02], (.004 + .008 * rnd(i + 53)) * end * (1 - (Math.abs(x) / .36) ** 3), 0, i % 3 ? AMB : i % 2 ? YEL : RED, .1 + .3 * Math.abs(Math.sin(t * 5 + i)), i, .35); }
  B.end();
}
