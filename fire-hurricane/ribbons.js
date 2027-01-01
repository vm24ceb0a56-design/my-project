// Ribbons, shock rings, embers: rebuilt from closed-form curves on every frame, so any moment can be drawn on its own.
import { lerp, BOOM, COLLAPSE, PINCH, DUR, cl, seg, ss, out, key, axis, radius, ball } from './timeline.js';
const YEL = [1, .93, .05], PALE = [1, .95, .45], AMB = [1, .66, .04], ORA = [1, .42, .05], CORAL = [.95, .36, .22], RED = [.93, .2, .14], WHITE = [1, .93, .9], ROSE = [.86, .55, .52];
const TAU = Math.PI * 2, rnd = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); }, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const SEG = 56, MAXV = 40000;

// Every line is laid out here, so none can turn sharply. The curve is seen through the lens, re-spaced evenly along its length, then each point becomes the
// weighted average of its neighbours within SOFT: the direction (dy/dx) can only change gradually. Past the tips it carries straight on, so they stay sharp.
const SOFT = .034, FINE = 320;
export function flow(curve, cam, n = SEG) {
  const P = []; let len = 0; for (let i = 0; i <= FINE; i++) { const [x, y, z] = curve(i / FINE), k = cam[2] / (cam[2] - z), p = [x * k, cam[1] + (y - cam[1]) * k, z, 0]; if (i) len += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); p[3] = len; P.push(p); }
  n = Math.max(n, Math.min(300, Math.ceil(len * 100))); // long lines get more points, so they never look like polygons
  let j = 0; const Q = []; for (let i = 0; i <= n; i++) { const d = len * i / n; while (j < FINE - 1 && P[j + 1][3] < d) j++; const a = P[j], b = P[j + 1], k = cl((d - a[3]) / (b[3] - a[3] || 1)); Q.push([0, 1, 2].map((q) => lerp(a[q], b[q], k))); }
  const step = len / n || 1, sig = Math.min(SOFT, len * .11) / step, r = Math.min(n, Math.ceil(sig * 2.6)), W = []; let sum = 0; for (let k = -r; k <= r; k++) { W.push(Math.exp(-.5 * (k / sig) ** 2)); sum += W[k + r]; }
  const at = (i, q) => i < 0 ? 2 * Q[0][q] - Q[-i][q] : i > n ? 2 * Q[n][q] - Q[2 * n - i][q] : Q[i][q];
  return { len, pts: Q.map((_, i) => [0, 1, 2].map((q) => { let v = 0; for (let k = -r; k <= r; k++) v += W[k + r] * at(i + k, q); return v / sum; })) };
}
export function makeStrips(T, material) {
  const pos = new Float32Array(MAXV * 3), col = new Float32Array(MAXV * 3), st = new Float32Array(MAXV * 4), idx = new Uint32Array(MAXV * 3), g = new T.BufferGeometry();
  const A = [['position', pos, 3], ['col', col, 3], ['st', st, 4]].map(([n, a, k]) => { const b = new T.BufferAttribute(a, k).setUsage(T.DynamicDrawUsage); g.setAttribute(n, b); return b; }); g.setIndex(new T.BufferAttribute(idx, 1).setUsage(T.DynamicDrawUsage));
  const mesh = new T.Mesh(g, material); mesh.frustumCulled = false; let v = 0, n = 0;
  const vert = (p, c, a, b, e, s) => { pos.set(p, v * 3); col.set(c, v * 3); st[v * 4] = a; st[v * 4 + 1] = b; st[v * 4 + 2] = e; st[v * 4 + 3] = s; return v++; };
  return { mesh, begin() { v = n = 0; }, end() { g.setDrawRange(0, n); A.forEach((a) => { a.needsUpdate = true; }); g.index.needsUpdate = true; },
    // curve(s) -> [x, y, z]; faces the camera; the width swells in the middle, comes to a point at both ends and never exceeds the bend it follows
    strip(curve, w, c, cam, { erode = 0, seed = 1, taper = .9, seg: SG = SEG } = {}) { const { pts, len } = flow(curve, cam, SG); if (len < .004) return; SG = pts.length - 1; let last; const dir = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(SG, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
      for (let i = 0; i <= SG; i++) { const s = i / SG, [X, Y, z] = pts[i], k = (cam[2] - z) / cam[2], [dx, dy] = dir(i), h = w / k * Math.sin(Math.PI * cl(s, .002, .998)) ** taper, x = -dy * h, y = dx * h, put = (g) => [(X + x * g) * k, cam[1] + (Y + y * g - cam[1]) * k, z];
        const a = vert(put(1), c, s, 1, erode, seed); vert(put(-1), c, s, -1, erode, seed); if (i) { idx.set([last, last + 1, a, last + 1, a + 1, a], n); n += 6; } last = a; } },
    quad(p, r, a, c, e, s, k = 1) { const u = [Math.cos(a) * r, Math.sin(a) * r], w = [-u[1] * k, u[0] * k], i = vert([p[0] - u[0] - w[0], p[1] - u[1] - w[1], p[2]], c, -1, -1, e, s); vert([p[0] + u[0] - w[0], p[1] + u[1] - w[1], p[2]], c, 1, -1, e, s); vert([p[0] + u[0] + w[0], p[1] + u[1] + w[1], p[2]], c, 1, 1, e, s); vert([p[0] - u[0] + w[0], p[1] - u[1] + w[1], p[2]], c, -1, 1, e, s); idx.set([i, i + 1, i + 2, i, i + 2, i + 3], n); n += 6; } };
}
// A ring seen almost edge-on folds back on itself at its sides. OPEN is the least tilt that keeps those ends round for a ring of radius R, and
// CLIMB the most a ring may rise per radian before a side pinches into a cusp.
const OPEN = (R) => Math.min(.75, Math.sqrt(.0135 / Math.max(.02, R))), CLIMB = (R, lean, span, rise) => { const m = .31 * R * lean * Math.abs(span); return cl(rise, -m, m); };
// A piece of an orbit round the column: angle a0..a0+span, rising from y by rise, tilted.
const orbit = (t, y, R, a0, span, rise, tiltX = 0, tiltZ = 0, R1 = R) => { const Rm = Math.max(R, R1), lean = Math.max(tiltZ, OPEN(Math.min(R, R1))), up = CLIMB(Math.min(R, R1), lean, span, rise), y0 = Math.max(y, Rm * lean + .012 - Math.min(0, up)); return (s) => { const a = a0 + span * s, r = R + (R1 - R) * s, x = Math.cos(a) * r, z = Math.sin(a) * r, h = y0 + up * s + z * lean + x * tiltX * .5, c = axis(cl(y, 0, 1.4), t); return [c[0] + x, h, c[1] + z * .6]; }; };
// Only the near side of a flat ring: a low bow that needs no turn at all.
const bow = (y, R, a, span) => (s) => { const v = Math.PI / 2 + a + span * (s - .5); return [Math.cos(v) * R, y + Math.sin(v) * R * .06, Math.sin(v) * R * .5]; };

function charge(S, t, cam) { // ribbons drawn into the spark
  const k = ss(seg(t, .88, 1.05)) * (1 - ss(seg(t, 2.44, 2.58)));
  if (k > 0) for (let i = 0; i < 9; i++) { const on = seg(t, .88 + i * .13, 1.0 + i * .13); if (!on) continue; const big = rnd(i + 40), R = (.05 + .11 * big) * (1 - .3 * seg(t, 2.25, 2.55)); S.strip(orbit(t, .03 + .03 * rnd(i), R, i * 2.1 - t * (3.2 + 2 * rnd(i + 5)), 2.4 + 1.8 * rnd(i + 9), .02, .16 * (rnd(i + 2) - .5), .5 * (rnd(i + 3) - .3), R * .8), .0036 * on * k, mix(ORA, AMB, .3), cam, { erode: .1 + .7 * (1 - k), seed: i }); }
  // the long ones that sweep in from outside: [born, gone, angle, turn speed, start radius, height, width]
  for (const [i, [b, e, a, w, R0, y, wd]] of [[1.28, 1.95, .1, -1.2, .56, .17, .0066], [1.31, 1.9, 3.45, -1.2, .5, .36, .0072], [1.34, 1.75, 2.6, -2.4, .24, .24, .0066], [1.5, 2.1, 2.9, -2.4, .4, .06, .005], [1.86, 2.35, .3, -2.8, .3, .1, .005], [1.93, 2.5, 3.1, -5.2, .3, .43, .0085], [2.1, 2.56, .2, -.7, .66, .05, .0068], [2.2, 2.56, 3.5, -2.2, .3, .12, .005]].entries()) { const q = seg(t, b, e); if (!q || q >= 1) continue; const R = R0 * (1 - q ** 2.4 * .86), h = y + (.045 - y) * q ** 2; S.strip(orbit(t, h, R, a + w * (t - b) * (1 + q), (i === 5 ? 1.9 : i < 2 ? .5 : .75) + .7 * q, (i === 0 ? -.14 : i === 1 ? -.24 : i === 5 ? -.3 : -.05) * (1 - q), 0, .12, R * (i < 2 ? .25 : .75)), wd * Math.min(1, q * 7, (1 - q) * 5), mix(ORA, AMB, .35), cam, { erode: .35 * (1 - Math.min(1, q * 6)), seed: 30 + i }); }
}
function squash(S, t, cam) { // thin flat rings whip round the compressed core
  const k = seg(t, 2.64, 2.72) * (1 - seg(t, 3.03, 3.09)); if (k > 0) for (let i = 0; i < 9; i++) { const f = Math.floor(t * 30), R = (.115 + .06 * rnd(i + f * .37)) * k * key(t, [[2.72, .7], [2.9, 1], [2.98, 1], [3.02, .75]]), y = .012 + i * .0088 * key(t, [[2.7, .8], [2.98, 1], [3.02, 1.7]]); S.strip(bow(y, R * (1 - .055 * i), .7 * (rnd(i * 3 + f) - .5), 2 + .6 * rnd(i)), .003 + .002 * rnd(i + f), t > 2.98 ? YEL : i % 3 ? ORA : HOTTER, cam, { erode: .25, seed: i + f }); }
}
const HOTTER = [1, .85, .5];
function shock(S, t, cam) { // white rings first, then everything lets go and flies past the lens: [born, height, start radius, reach, speed, width, colour, tilt]
  const L = [[3.32, .82, .06, .05, 9, .003, WHITE, .5], [3.33, .71, .05, .04, 9, .003, WHITE, .4], [3.33, .285, .06, .1, 8, .0035, WHITE, .02], [3.34, .37, .05, .06, 9, .002, ROSE, .05], [3.33, .14, .1, .35, 5, .005, WHITE, 0], [3.35, .125, .05, .14, 8, .0045, WHITE, 0], [3.4, .3, .1, .22, 6, .004, WHITE, .04], [3.4, .115, .2, 1.05, 12, .012, [1, .84, .42], .075], [3.405, .135, .3, 1.5, 14, .008, YEL, -.03], [3.45, .26, .16, .5, 8, .004, ROSE, .12], [3.47, .125, .2, .42, 7, .0085, WHITE, .06]];
  L.forEach(([b, y, R0, d, v, w, c, tilt], i) => { const a = t - b, life = i < 7 ? .22 : i < 9 ? .13 : .32; if (a <= 0 || a > life) return; const R = R0 + d * (1 - Math.exp(-a * v)), q = a / life; const a0 = i * 2.3 - t * 9, span = TAU * (i < 7 ? 1.16 : .95 - .3 * q); S.strip(i < 7 ? orbit(t, y, R, a0, span, 0, tilt, tilt * .4) : bow(y, R, .3 * Math.sin(i), 2.2), w * (1 - q ** 3), c, cam, { erode: -.002 - ss(seg(q, .35, 1)), seed: 60 + i, taper: .8, seg: 96 }); });
}
// Rings already past the column: only the near arc shows. Placed by the height they cross the frame at: [born, gone, frame height from, to, width, colour, bow]
const FLYBY = [[3.42, 3.465, .8, .86, .05, AMB, -.02], [3.425, 3.5, .15, .13, .012, YEL, -.03], [3.485, 3.56, .33, .36, .013, ROSE, 0], [3.49, 3.58, .2, .27, .02, [.8, .7, .68], .01], [3.53, 3.63, .5, .55, .024, CORAL, .01], [3.55, 3.68, .8, .97, .07, ORA, 0], [3.5, 3.66, .1, .085, .02, [1, .38, .1], 0], [3.6, 3.95, .07, .055, .006, RED, 0]];
function flyby(S, t, cam) { FLYBY.forEach(([b, e, y0, y1, w, c, bow], i) => { const q = seg(t, b, e); if (!q || q >= 1) return; const z = .45 + .3 * q, k = (cam[2] - z) / cam[2], h = y0 + (y1 - y0) * q; S.strip((s) => { const x = (s - .5) * 2.4; return [x * k, cam[1] + (h - cam[1] + bow * x * x + .012 * Math.sin(x * 2.3 + i * 2 + t * 20)) * k, z]; }, w * k * .5 * Math.min(1, (1 - q) * 3), c, cam, { erode: -.002 - ss(seg(q, .5, 1)) * .9, seed: 160 + i, taper: .3 }); }); }
// One hoop round the column: an unbroken curve whose near side rides high, because the camera sits on the floor. It rises along its length, so its two ends never meet.
const hoop = (t, y, R, a, span, from, to, { rise = 0, lean = .2, roll = 0, open = .12, deep = .3, follow = 1 } = {}) => { lean = Math.max(lean, OPEN(R * (1 - open))); rise = CLIMB(R * (1 - open), lean, span, rise); y = Math.max(y, R * (1 + open) * (lean + Math.abs(roll) * .5 + .05) + .008 + Math.abs(rise) / 2); return (s) => { const u = from + (to - from) * s, r = R * (1 - open + 2 * open * u), an = a + span * u, x = Math.cos(an) * r, z = Math.sin(an) * r, h = y + rise * (u - .5) + z * lean + x * roll + .05 * R * Math.sin(1.6 * u * Math.PI + a - t * 2.2), c = axis(cl(y, 0, 1.4), t); return [c[0] * follow + x, Math.max(.005, h), c[1] * follow + z * deep]; }; };
// The burst, frame by frame from the reference: every hoop snaps open with the blast, then keeps opening, turning and cooling until it thins away.
// [born, gone, height, radius at birth, reach, start angle, turns (radians), width, hot colour, cold colour, lean, roll, rise]
const HOOPS = [
  [3.44, 4.5, .125, .16, .74, .5, 5.7, .0125, WHITE, [.96, .24, .2], .15, .01, .02], [3.45, 4.25, .1, .2, 1.25, 2.9, 4.9, .0105, [1, .62, .3], RED, .07, -.01, .0],
  [3.47, 4.55, .33, .14, .52, 2.2, 6.1, .0085, [1, .6, .35], CORAL, .2, .02, .03], [3.49, 4.45, .31, .12, .48, 5.1, 5.6, .005, [1, .7, .4], CORAL, .23, -.03, .02],
  [3.46, 4.6, .3, .13, .6, 3.5, 2.75, .0125, YEL, AMB, .24, .03, .06], [3.48, 4.7, .53, .12, .5, 3.35, 3.5, .0135, YEL, AMB, .23, -.05, .05], [3.5, 4.75, .7, .12, .45, 2.95, 3.3, .011, YEL, AMB, .2, -.08, .06],
  [3.5, 4.35, .43, .12, .36, .4, 5.2, .0045, PALE, ORA, .22, .06, .05], [3.52, 4.5, .62, .11, .4, 5.6, 4.6, .005, PALE, CORAL, .2, .05, -.04], [3.47, 4.15, .2, .13, .42, 4, 5.4, .004, WHITE, ROSE, .14, 0, .03]];
function burst(S, t, cam) {
  HOOPS.forEach(([b, e, y, R0, reach, a, span, w, hot, cold, lean, roll, rise], i) => { const q = seg(t, b, e); if (!q || q >= 1) return; const age = t - b, R = R0 + reach * (.72 * (1 - Math.exp(-age * 9)) + .28 * q), to = out(seg(age, 0, .13), 2), from = .8 * ss(seg(q, .5, 1)), c = mix(hot, cold, ss(seg(q, .08, .5)));
    for (let j = 0; j < 2; j++) S.strip(hoop(t, y + .02 * q + j * .008, R * (1 + .035 * j), a + 1.5 * (1 - Math.exp(-age * 5)) + .7 * age - .1 * j, span, from, Math.max(from + .03, to), { rise, lean, roll, follow: 1 - .7 * q }), w * (j ? .28 : 1) * (1 - .45 * q), c, cam, { erode: -.002 - ss(seg(q, .55, 1)), seed: 100 + i, taper: 1.1, seg: 110 }); });
  // the fan: thin curves flare up and out of the column's neck like the ribs of an open bowl
  for (let i = 0; i < 26; i++) { const b = 3.5 + .07 * rnd(i + 70), e = 4.15 + .65 * rnd(i + 71), q = seg(t, b, e); if (!q || q >= 1) continue; const a = i * 2.399 + .9 * (t - b), go = 1 - Math.exp(-(t - b) * 8), y0 = .4 + .2 * rnd(i + 72), wide = (.17 + .3 * rnd(i + 73)) * go + .06 * q, twist = .5 + .8 * rnd(i + 74), from = .7 * ss(seg(q, .55, 1)), c = i % 3 === 0 ? YEL : i % 3 === 1 ? CORAL : ORA;
    S.strip((s) => { const u = from + (1 - from) * s, r = .09 + wide * Math.sin(u * 1.5), an = a + twist * 1.7 * u, h = y0 + (1.08 - y0) * (.5 * u + .5 * u * u), o = axis(h, t); return [o[0] + Math.cos(an) * r, h, o[1] + Math.sin(an) * r * .6]; }, (.0018 + .005 * rnd(i + 75) ** 2) * (1 - .4 * q), mix(c, CORAL, q * .4), cam, { erode: -.002 - ss(seg(q, .5, 1)), seed: 130 + i, taper: .7, seg: 60 }); }
}
// The big loops round the column, traced from the reference in frame coordinates (x from the centre, y up from the floor).
// [born, gone, seconds to draw on, half width, tone, in front of the column?, points]
const LOOPS = [
  [3.72, 4.75, .3, .0125, YEL, 1, [[.06, .8], [.154, .685], [.287, .446], [.29, .233], [.247, .14]]],
  [3.7, 4.75, .3, .0065, YEL, 1, [[-.07, .366], [-.218, .287], [-.218, .207], [-.15, .06]]],
  [3.85, 4.6, .25, .0095, PALE, 1, [[-.1, .8], [-.298, .775], [-.3, .686], [-.165, .625], [.02, .66]]],
  [4.35, 5.25, .3, .013, YEL, 1, [[.27, .97], [.36, .8], [.37, .66], [.33, .48], [.23, .3]]], [4.45, 5.6, .3, .0055, YEL, 0, [[.4, .97], [.3, .78], [.16, .62], [.02, .55]]],
  [4.3, 5.5, .3, .0075, YEL, 0, [[-.35, .98], [-.31, .79], [-.2, .69], [-.06, .64]]], [4.4, 5.35, .2, .0065, PALE, 1, [[-.33, .42], [-.26, .475], [-.14, .485], [.02, .45]]], [4.5, 5.3, .2, .005, PALE, 1, [[-.2, .33], [-.12, .39], [.02, .4]]],
  [5.05, 5.85, .3, .0085, PALE, 1, [[.1, .4], [.23, .45], [.32, .37], [.31, .27], [.24, .18]]], [5.05, 6.05, .3, .0068, YEL, 0, [[.47, .97], [.38, .76], [.25, .6], [.1, .42]]], [5.05, 5.8, .3, .006, YEL, 0, [[-.44, .97], [-.37, .84], [-.25, .72]]],
  [5.2, 6.0, .2, .006, PALE, 1, [[-.34, .29], [-.2, .32], [0, .3], [.16, .24], [.28, .12]]],
  [5.6, 7.05, .45, .0085, PALE, 1, [[.16, .93], [.33, .76], [.445, .6], [.37, .475], [.18, .355], [.0, .3]]], [5.65, 7.1, .4, .0065, PALE, 0, [[-.02, .66], [-.28, .62], [-.37, .77], [-.36, .9], [-.18, .95]]],
  [5.95, 7.25, .4, .0085, mix(YEL, AMB, .5), 1, [[-.3, .475], [-.24, .515], [-.01, .475], [.23, .38], [.31, .27], [.25, .12]]],
  [6.3, 7.5, .25, .011, PALE, 1, [[.45, .98], [.465, .85], [.43, .69], [.32, .53], [.12, .42]]], [6.32, 7.6, .25, .0095, PALE, 1, [[-.28, .87], [-.34, .78], [-.34, .67], [-.25, .56], [-.04, .53]]],
  [6.42, 7.55, .18, .0165, YEL, 1, [[.06, .4], [-.16, .385], [-.3, .42], [-.22, .478], [-.03, .45]]], [6.45, 7.4, .18, .0165, AMB, 1, [[-.05, .45], [.1, .4], [.2, .28], [.29, .13], [.27, .03]]], [6.45, 7.3, .15, .008, AMB, 1, [[-.02, .16], [-.12, .1], [-.16, .02]]]];
const curve = (P, s) => { const x = s * (P.length - 1), i = Math.min(P.length - 2, Math.floor(x)), k = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return [0, 1].map((q) => .5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k ** 3)); };
// Averaging a few neighbours rounds the corners the traced points leave.
const bend = (P, s) => { const h = .13 * Math.min(1, s * 5, (1 - s) * 5), p = [-1, -.5, 0, .5, 1].map((k) => curve(P, Math.min(1, Math.max(0, s + k * h)))); return [0, 1].map((q) => p.reduce((v, x) => v + x[q], 0) / p.length); };
function loops(S, t, cam) {
  LOOPS.forEach(([b, e, on, w, c, front, P], i) => { const q = seg(t, b, e); if (!q || q >= 1) return; const from = 1 - out(seg(t, b, b + on), 2), age = (t - b) / (e - b) - .5, z = front ? .17 : -.17, k = (cam[2] - z) / cam[2], drop = seg(t, COLLAPSE, 6.95);
    for (let j = 0; j < 2; j++) S.strip((s) => { const u = from + (1 - from) * s, [x, y] = bend(P, u), g = 1 + .16 * age + j * .05 * Math.sin(u * 5 + i); return [(x * g + .012 * Math.sin(u * 6 + t * 2.4 + i)) * k, cam[1] + (y + .05 * age + j * .013 * Math.cos(u * 4 + i) + .02 * drop - cam[1]) * k, z]; }, w * k * (j ? .28 : 1) * (1 + .25 * Math.sin(i * 3 + t * 3)), c, cam, { erode: -.002 - ss(seg(t, e - .5 * (e - b), e + .08 * j)), seed: 200 + i * 2 + j, taper: .75 }); });
}
// Long unbroken spirals round the burning column: the head runs in, the tail follows it out. Depth hides the part behind the fire.
const run = (t, y0, rise, R0, R1, a, span, from, to, wave, ph) => { const lean = OPEN(.5 * (R0 + R1)), up = CLIMB(.5 * (R0 + R1), lean, span, rise), y1 = Math.max(y0, R1 * lean + .02 - Math.min(0, up)); return (s) => { const u = from + (to - from) * s, r = R0 + (R1 - R0) * u ** 1.3, an = a + span * u, h = y1 + up * u + wave * R0 * Math.sin(u * 5 + ph) + Math.sin(an) * r * lean, c = axis(cl(y0 + .5 * rise, 0, 1.4), t); return [c[0] + Math.cos(an) * r, h, c[1] + Math.sin(an) * r * .6]; }; };
function spirals(S, t, cam) {
  for (let i = 0; i < 17; i++) { const b = 3.62 + i * .172, L = .95 + .5 * rnd(i + 400), q = seg(t, b, b + L); if (!q || q >= 1) continue;
    const R = radius(Math.min(t, COLLAPSE - .05)) * (1.3 + .5 * rnd(i + 401)), y = .06 + .6 * rnd(i + 402), rise = Math.max(.07 - y, (.12 + .3 * rnd(i + 403)) * (i % 3 ? 1 : -.6)), to = out(seg(q, 0, .5), 2), from = ss(seg(q, .4, 1)) * .96, a = i * 2.4 + 2.2 * (t - b);
    for (let j = 0; j < 2; j++) S.strip(run(t, y + j * .014, rise, R * (1 + .05 * j), R * (1.7 + 1.1 * rnd(i + 404)), a - j * .06, 4 + 3 * rnd(i + 405), from, Math.max(from + .02, to), .02, i), (.0045 + .006 * rnd(i + 406)) * (j ? .3 : 1), i % 4 ? YEL : PALE, cam, { erode: -.002 - ss(seg(q, .6, 1)), seed: 400 + i, taper: .8, seg: 96 }); }
}
// When the fire lets go, its swirl is flung outward the same way: long curves shoot open, keep turning, cool from yellow to red, thin out and fade.
function release(S, t, cam) {
  for (let i = 0; i < 20; i++) { const b = PINCH - .06 + .42 * (i / 20) ** 1.3, L = 1.45 + .95 * rnd(i + 500), q = seg(t, b, b + L); if (!q || q >= 1) continue; const big = rnd(i + 503), age = t - b, y = .08 + .78 * ((i * .618) % 1);
    const R = .055 + (.12 + .5 * big ** 1.2) * (.75 * (1 - Math.exp(-age * 6)) + .25 * q), span = 3.6 + 3.6 * rnd(i + 504), from = .85 * ss(seg(q, .35, 1)), to = out(seg(age, 0, .3), 2), c = mix(mix(PALE, YEL, seg(q, 0, .2)), mix(ORA, RED, .35), ss(seg(q, .15, .62))), w = (.0035 + .0105 * rnd(i + 505) ** 1.7) * (1 - .5 * q);
    for (let j = 0; j < 2; j++) S.strip(hoop(t, y + .05 * q + j * .01, R * (1 + .05 * j), i * 2.399 + 2.6 * (1 - Math.exp(-age * 3)) + .6 * age - .12 * j, span, from, Math.max(from + .03, to), { rise: (.08 + .3 * rnd(i + 502)) * (i % 3 === 1 ? -1 : 1), lean: .24 + .16 * rnd(i + 506), roll: .5 * (rnd(i + 507) - .5), open: .16 + .22 * rnd(i + 508), deep: .5 }), w * (j ? .28 : 1), c, cam, { erode: -.002 - ss(seg(q, .38, 1)), seed: 500 + i, taper: 1.1, seg: 120 }); }
}
function embersEnd(S, t, cam) { // a few thin lines still circling the dying glow
  const k = seg(t, 6.9, 7.3); if (k > 0) for (const [i, [y, R, span]] of [[.035, .19, 2.8], [.07, .16, 2.6], [.05, .13, 3], [.23, .17, 2.4], [.3, .13, 2.2], [.46, .07, 3], [.5, .11, 2], [.57, .1, 4.4], [.84, .14, 2.7]].entries()) S.strip(orbit(t, y, R * (.85 + .25 * k), i * 1.9 - 1.3 * (t - COLLAPSE), span, .01, .05, i > 6 ? .6 : .06), .0026, mix(mix(AMB, YEL, i % 2), ORA, ss(seg(t, 7.2, 7.8))), cam, { erode: -.002 - Math.max(1 - k, ss(seg(t, 7.3 + .05 * i, 7.9 + .06 * i))) * .999, seed: 300 + i });
}
export function draw(S, t, cam) { S.begin(); charge(S, t, cam); squash(S, t, cam); shock(S, t, cam); flyby(S, t, cam); burst(S, t, cam); loops(S, t, cam); spirals(S, t, cam); release(S, t, cam); embersEnd(S, t, cam); S.end(); }

export function drawBits(B, t) {
  B.begin();
  const dust = ss(seg(t, .85, 1)) * (1 - seg(t, 2.35, 2.6)); // specks sucked toward the core
  if (dust) for (let i = 0; i < 80; i++) { const L = .5 + .5 * rnd(i), q = ((t + rnd(i + 1) * 9) / L) % 1, a = rnd(i + 2) * TAU + t * 2, R = (.06 + .22 * rnd(i + 3)) * (1 - q * .8), y = .04 + (.05 + .34 * rnd(i + 4)) * (1 - q); B.quad([Math.cos(a) * R, y, Math.sin(a) * R * .5], (.0012 + .0016 * rnd(i + 5)) * dust * Math.min(1, q * 5), a, i % 3 ? RED : [.95, .62, .62], 0, i); }
  const pre = seg(t, 3.24, 3.32) * (1 - seg(t, 3.42, 3.47)); if (pre) for (let i = 0; i < 40; i++) { const q = (t * 3 + rnd(i)) % 1, a = rnd(i + 2) * TAU; B.quad([Math.cos(a) * (.03 + .16 * q), .01 + .1 * q * rnd(i + 7), Math.sin(a) * .1], .008 * (1 - q) * pre, i, RED, 0, i); }
  if (t > BOOM) for (let i = 0; i < 150; i++) { const b = BOOM + .02 * rnd(i), L = .35 + .8 * rnd(i + 1), q = (t - b) / L; if (q <= 0 || q >= 1) continue; const a = rnd(i + 2) * TAU, R = .1 + (.25 + .5 * rnd(i + 3)) * out(q, 3); B.quad([Math.cos(a) * R, .03 + .32 * rnd(i + 4) * out(q, 2) - .12 * q * q, Math.sin(a) * R * .5], (.0016 + .003 * rnd(i + 5)) * (1 - q), a, i % 3 ? [1, .8, .5] : [.9, .75, .72], 0, i, .45); }
  const k = ss(seg(t, 3.6, 4.4)) * (1 - ss(seg(t, 6.0, COLLAPSE + .15))), many = key(t, [[3.6, .45], [4.4, .8], [4.9, 1], [5.5, .85], [6.2, .3]]); // torn chunks climbing round the foot
  if (k) for (let i = 0; i < 420 * many; i++) { const L = .7 + .8 * rnd(i + 11), q = ((t + 9 * rnd(i + 12)) / L) % 1, a = rnd(i + 13) * TAU - 3.2 * t - 2 * q, near = rnd(i + 14), R = .125 + .12 * near + .16 * q * rnd(i + 15), y = .012 + (.06 + .42 * rnd(i + 16) ** 1.5) * q ** .8, c = axis(y, t), r = (.006 + .025 * rnd(i + 17) ** 2) * Math.sin(Math.PI * q) ** .6 * k * (1 - .5 * cl(y * 2)); B.quad([c[0] + Math.cos(a) * R, y, Math.sin(a) * R], r, a * 2 + i, y < .07 ? (i % 4 ? ORA : AMB) : i % 3 ? [.9, .2, .1] : [1, .4, .08], ss(seg(q, .55, 1)) * .8, i, .6 + .5 * rnd(i + 18)); }
  if (k) for (let i = 0; i < 90; i++) { const L = .5 + .7 * rnd(i + 31), q = ((t + 9 * rnd(i + 32)) / L) % 1, a = rnd(i + 33) * TAU - 4 * t, R = .16 + .3 * rnd(i + 34); B.quad([Math.cos(a) * R, .02 + .5 * rnd(i + 35) * q, Math.sin(a) * R], .0022 * (1 - q) * k, a, i % 2 ? [1, .7, .4] : [.85, .7, .68], 0, i, .5); }
  // long sparks thrown out of each hit, drawn along their own path
  for (const [T0, N, reach, h0, life, sd] of [[BOOM + .02, 90, .95, .3, .55, 600], [PINCH, 60, .5, .42, .8, 800]]) if (t > T0 && t < T0 + life * 1.6) for (let i = 0; i < N; i++) { const L = life * (.5 + rnd(i + sd)), q = (t - T0) / L; if (q <= 0 || q >= 1) continue; const a = rnd(i + sd + 1) * TAU, d = .05 + reach * (.35 + .65 * rnd(i + sd + 2)) * out(q, 2.5), g = -.22 * q * q, x = Math.cos(a) * d, y = h0 + Math.sin(a) * d * .62 + g; if (y < .004) continue; const sl = Math.atan2(Math.sin(a) * .62 * (1 - q) - .3 * q, Math.cos(a) * (1 - q) + .02); B.quad([x, y, .04 + .12 * rnd(i + sd + 3)], (.004 + .016 * rnd(i + sd + 4) ** 2) * (1 - q) ** .7, sl, i % 4 ? (i % 2 ? YEL : AMB) : [1, .55, .3], 0, i, .13); }
  // embers that float up through the last glow
  const up = ss(seg(t, 6.7, 7)) * (1 - ss(seg(t, 8, 8.9))); if (up) for (let i = 0; i < 90; i++) { const L = 1.1 + 1.2 * rnd(i + 901), q = ((t + 9 * rnd(i + 902)) / L) % 1, a = rnd(i + 903) * TAU + 1.4 * t, R = .03 + .2 * rnd(i + 904) * (1 + q); B.quad([Math.cos(a) * R, .01 + .75 * rnd(i + 905) * q, Math.sin(a) * R], (.0014 + .003 * rnd(i + 906) ** 2) * Math.sin(Math.PI * q) * up, a, i % 3 ? AMB : [1, .5, .25], 0, i, .7); }
  const end = seg(t, 6.62, 6.75) * (1 - .75 * ss(seg(t, 7.6, 8.9))); if (end) for (let i = 0; i < 70; i++) { const x = (rnd(i + 51) - .5) * .7; B.quad([x, .004 + .006 * rnd(i + 52), .02], (.004 + .008 * rnd(i + 53)) * end * (1 - (Math.abs(x) / .36) ** 3), 0, i % 3 ? AMB : i % 2 ? YEL : RED, .1 + .3 * Math.abs(Math.sin(t * 5 + i)), i, .35); }
  B.end();
}
