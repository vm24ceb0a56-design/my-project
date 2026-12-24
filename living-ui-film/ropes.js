// Sticky strands: Verlet ropes between the pill's rim and the hand. Seeded, fixed step, so a run can be repeated exactly.
import { cl, lerp, hash } from './kit.js';

export const P = { x: 184, y: 587, w: 358, h: 109, r: 54.5 };
const TOP = P.w - 2 * P.r, ARC = Math.PI * P.r;
export const ROUND = 2 * (TOP + ARC);
// The rim as a line of length ROUND, clockwise from the left end of the top edge: point and outward normal.
export function rim(s) {
  s = ((s % ROUND) + ROUND) % ROUND; const cy = P.y + P.r, L = P.x + P.r, R = L + TOP;
  if (s < TOP) return [L + s, P.y, 0, -1];
  s -= TOP; if (s < ARC) { const a = -Math.PI / 2 + s / P.r; return [R + Math.cos(a) * P.r, cy + Math.sin(a) * P.r, Math.cos(a), Math.sin(a)]; }
  s -= ARC; if (s < TOP) return [R - s, P.y + P.h, 0, 1];
  s -= TOP; const a = Math.PI / 2 + s / P.r; return [L + Math.cos(a) * P.r, cy + Math.sin(a) * P.r, Math.cos(a), Math.sin(a)];
}
export function rimAt(x, y) {
  const cy = P.y + P.r, L = P.x + P.r, R = L + TOP;
  if (x >= L && x <= R) return y < cy ? x - L : TOP + ARC + (R - x);
  if (x > R) return TOP + (Math.atan2(y - cy, x - R) + Math.PI / 2) * P.r;
  let a = Math.atan2(y - cy, x - L); if (a < 0) a += Math.PI * 2; return TOP * 2 + ARC + (a - Math.PI / 2) * P.r;
}
export const rimGap = (a, b) => { const d = Math.abs(a - b) % ROUND; return Math.min(d, ROUND - d); };

const N = 18, DRAG = .978, GRAV = 150;
// Where strands stick to the hand, in the hand's own units.
export const HOLD = [[-.5, 5], [1, 8.5], [.4, 12], [2.4, 3], [-9.6, 17], [-7.6, 20], [-10, 19], [7, 14], [12, 14.4], [17, 16], [3.4, 10], [-3.4, 26], [20, 20]];

export function rope(o) {
  return { s: o.s, hold: o.hold, w: o.w, grow: o.grow ?? 0, L: o.L / (o.slack ?? 1), L0: o.L, slack: o.slack ?? 1.004, draw: o.draw ?? 7, modes: (o.slack ?? 1) > 1.06 ? 1 : 2, maxL: o.maxL, curl: o.curl, root: o.root, state: 'held', age: 0, seed: o.seed, p: null, q: null, cut: 1, on: o.on, onK: o.onK };
}
function lay(r, a, b, bow) {
  r.p = new Float64Array(N * 2); r.q = new Float64Array(N * 2); const dx = b[0] - a[0], dy = b[1] - a[1];
  for (let i = 0; i < N; i++) { const k = i / (N - 1), h = Math.sin(k * Math.PI) * bow; r.p[i * 2] = a[0] + dx * k - dy * h; r.p[i * 2 + 1] = a[1] + dy * k + dx * h; } r.q.set(r.p);
}
// `bow` is how far the slack part is thrown out sideways, as a share of the span: it leaves straight and swings out.
export function start(r, a, b, bow = 0) {
  lay(r, a, b, 0); const dx = b[0] - a[0], dy = b[1] - a[1];
  for (let i = 0; i < N; i++) { const v = Math.sin((i / (N - 1)) ** .85 * Math.PI) * bow * .05; r.q[i * 2] += dy * v; r.q[i * 2 + 1] -= dx * v; } return r;
}

// One step for one rope. `a` is its root on the pill (or null), `b` its place on the hand (or null).
export function move(r, h, a, b) {
  const { p, q } = r, free = r.state !== 'held', g = (free ? .5 : 1) * GRAV * h * h, drag = free ? .982 : DRAG;
  r.age += h;
  for (let i = 0; i < N; i++) { const j = i * 2, x = p[j], y = p[j + 1]; p[j] += (x - q[j]) * drag; p[j + 1] += (y - q[j + 1]) * drag + g; q[j] = x; q[j + 1] = y; }
  if (!free) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); const want = d * r.slack; r.L += d > r.L ? (d * 1.004 - r.L) * Math.min(1, h * 26) : (want - r.L) * Math.min(1, h * (want < r.L ? r.draw : 20)); } else { const rest = r.age < r.hang ? r.stub : 0; r.L += (rest - r.L) * (1 - Math.exp(-h * (rest ? 40 : r.hangFor ? 34 : 62))); }
  const seg = r.L / (N - 1);
  // Bending: each piece leans towards the direction of the one before it, turned by the rope's own curl.
  const kb = free ? .16 : .045, c = Math.cos(free ? r.curl : r.curl * .06), s = Math.sin(free ? r.curl : r.curl * .06);
  const bend = (i, d) => { const m = i * 2, n = (i + d) * 2, o = (i + 2 * d) * 2, ux = p[n] - p[m], uy = p[n + 1] - p[m + 1], sd = s * d, x = p[n] + ux * c - uy * sd, y = p[n + 1] + ux * sd + uy * c; p[o] += (x - p[o]) * kb; p[o + 1] += (y - p[o + 1]) * kb; };
  if (a) for (let i = 0; i < N - 2; i++) bend(i, 1); else for (let i = N - 1; i > 1; i--) bend(i, -1);
  // Only the long swings of a strand live on; short ripples die at once. A slack strand keeps one swing only: a single arc.
  const m = free ? 1 : r.modes; calm(p, .5, m); calm(q, .5, m);
  if (a) keepOut(p);
  for (let it = 0; it < 9; it++) {
    if (a) { p[0] = a[0]; p[1] = a[1]; if (free) { const k = .35 * (1 - it / 9); p[2] += (a[0] + a[2] * seg - p[2]) * k; p[3] += (a[1] + a[3] * seg - p[3]) * k; } } if (b) { p[N * 2 - 2] = b[0]; p[N * 2 - 1] = b[1]; }
    for (let k = 0; k < N - 1; k++) {
      const i = (it & 1 ? N - 2 - k : k) * 2, dx = p[i + 2] - p[i], dy = p[i + 3] - p[i + 1], d = Math.hypot(dx, dy) || 1e-6, e = ((d - seg) / d) * (d < seg && !free ? .2 : .5);
      const wa = a && i === 0 ? 0 : b && i === N * 2 - 4 ? 2 : 1, wb = 2 - wa; p[i] += dx * e * wa; p[i + 1] += dy * e * wa; p[i + 2] -= dx * e * wb; p[i + 3] -= dy * e * wb;
    }
  }
  drawn(r, h, a);
}
// What is drawn: the rope's straight line plus its longest waves. The solver may buckle a slack rope; the picture never does.
export function drawn(r, h = 0, a = null) {
  r.d ??= new Float64Array(N * 2); if (r.state === 'held') { r.d.set(r.p); calm(r.d, 1, 3); return; }
  // A broken piece is one shallow arc from where it still sticks. Its direction turns smoothly and, on the pill, never folds back into it.
  const { p, d } = r, root = r.state === 'root', at = (i) => (root ? i : N - 1 - i) * 2, o = at(0), e = at(N - 1), X = p[e] - p[o], Y = p[e + 1] - p[o + 1], len = Math.hypot(X, Y);
  const out = a ? Math.atan2(a[3], a[2]) : r.turn ?? 0, wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v)), aim = len > 1 ? Math.atan2(Y, X) : r.turn ?? out;
  r.turn = r.turn == null ? aim : r.turn + cl(wrap(aim - r.turn), -h * 9, h * 9); if (a) r.turn = out + cl(wrap(r.turn - out), -1.15, 1.15);
  const span = Math.max(len, r.L * .92), ux = Math.cos(r.turn), uy = Math.sin(r.turn); let sum = 0;
  for (let i = 1; i < N - 1; i++) { const k = at(i); sum += ((p[k + 1] - p[o + 1]) * ux - (p[k] - p[o]) * uy) * SINE[0][i]; }
  const amp = cl((sum * 2) / (N - 1) + (r.hangFor ? span * .1 : 0), -span * .16, span * .16);
  for (let i = 0; i < N; i++) { const k = at(i), t = (i / (N - 1)) * span, v = amp * SINE[0][i]; d[k] = p[o] + ux * t - uy * v; d[k + 1] = p[o + 1] + uy * t + ux * v; }
}
const SINE = Array.from({ length: 3 }, (_, m) => Float64Array.from({ length: N }, (_, i) => Math.sin(((m + 1) * Math.PI * i) / (N - 1))));
function calm(p, k, modes) {
  const e = (N - 1) * 2;
  for (const c of [0, 1]) {
    const a = p[c], b = p[e + c], w = SINE.map((S) => { let t = 0; for (let i = 1; i < N - 1; i++) t += (p[i * 2 + c] - lerp(a, b, i / (N - 1))) * S[i]; return (t * 2) / (N - 1); });
    for (let i = 1; i < N - 1; i++) { let v = lerp(a, b, i / (N - 1)); for (let m = 0; m < modes; m++) v += w[m] * SINE[m][i]; p[i * 2 + c] += (v - p[i * 2 + c]) * k; }
  }
}
// Strands lie around the pill, never across it.
function keepOut(p) {
  const cy = P.y + P.r, x0 = P.x + P.r, x1 = P.x + P.w - P.r;
  for (let i = 2; i < N; i++) { const j = i * 2, x = p[j], dx = x - cl(x, x0, x1), dy = p[j + 1] - cy, d = Math.hypot(dx, dy) || 1e-4, e = P.r + 1.5 - d; if (e > 0 && d > 1) { p[j] += (dx / d) * e * .3; p[j + 1] += (dy / d) * e * .3; } }
}
// Splits a held rope at share `k`: the first part stays on the pill, the second on the hand. Both keep their speed and whip back.
export function snap(r, k) {
  const part = (from, to, state) => {
    const n = { ...r, state, age: 0, p: new Float64Array(N * 2), q: new Float64Array(N * 2), L: r.L * (to - from), stub: r.left != null ? (state === 'root' ? r.left : r.hangFor ? r.left * .7 : 0) : r.w < 2.4 || hash(r.seed + 31) < (state === 'root' ? .5 : .9) ? 0 : Math.min(r.L * (to - from), (state === 'root' ? 13 : 6) + (state === 'root' ? 30 : 13) * hash(r.seed + 21) ** 1.4 * (r.w > 1.8 ? 1.5 : 1)), hang: r.hangFor ?? (r.left ? .16 : .05) + .2 * hash(r.seed + 22) };
    for (let i = 0; i < N; i++) { const t = lerp(from, to, i / (N - 1)) * (N - 1), j = Math.min(N - 2, Math.floor(t)), f = t - j; for (const [A, B] of [[r.p, n.p], [r.q, n.q]]) { B[i * 2] = lerp(A[j * 2], A[j * 2 + 2], f); B[i * 2 + 1] = lerp(A[j * 2 + 1], A[j * 2 + 3], f); } }
    n.d = null; n.turn = null; // the recoil: the broken end is flung back along the rope
    const sgn = state === 'root' ? 1 : -1, ex = n.p[N * 2 - 2] - n.p[0], ey = n.p[N * 2 - 1] - n.p[1], d = Math.hypot(ex, ey) || 1;
    for (let i = 0; i < N; i++) { const f = (state === 'root' ? i / (N - 1) : 1 - i / (N - 1)) ** 1.5 * (.35 + .5 * hash(r.seed + 5)), side = (hash(r.seed + 9) - .5) * (r.hangFor ? .5 : 1.5) * f; n.q[i * 2] += sgn * (ex / d) * f - (ey / d) * side; n.q[i * 2 + 1] += sgn * (ey / d) * f + (ex / d) * side; }
    drawn(n); return n;
  };
  return [part(0, k, 'root'), part(k, 1, 'hand')];
}

// A uniform cubic B-spline through the nodes: position and tangent are continuous everywhere, so a strand never shows a corner.
const SUB = 6;
export function curve(r) {
  const p = r.d ?? r.p, out = [], at = (i, c) => (i < 0 ? 2 * p[c] - p[-i * 2 + c] : i > N - 1 ? 2 * p[(N - 1) * 2 + c] - p[(2 * (N - 1) - i) * 2 + c] : p[i * 2 + c]);
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < (i === N - 2 ? SUB + 1 : SUB); j++) {
    const t = j / SUB, t2 = t * t, t3 = t2 * t, w = [(1 - 3 * t + 3 * t2 - t3) / 6, (4 - 6 * t2 + 3 * t3) / 6, (1 + 3 * t + 3 * t2 - 3 * t3) / 6, t3 / 6], v = [(-1 + 2 * t - t2) / 2, (-4 * t + 3 * t2) / 2, (1 + 2 * t - 3 * t2) / 2, t2 / 2];
    let x = 0, y = 0, dx = 0, dy = 0; for (let k = 0; k < 4; k++) { const X = at(i - 1 + k, 0), Y = at(i - 1 + k, 1); x += w[k] * X; y += w[k] * Y; dx += v[k] * X; dy += v[k] * Y; }
    out.push([x, y, dx, dy]);
  }
  return out;
}
// The strand as a filled shape: thick where it leaves the pill, thinner the more it is stretched, pointed where it broke.
export function ribbon(path, r, caps, c = curve(r)) {
  const n = c.length, thin = cl(r.L0 / Math.max(r.L, 1), .16, 1.3) ** .32, g = cl(r.grow), base = r.w * thin * (r.state === 'held' ? 1 : lerp(1, .8, cl(r.age * 4))) * g;
  let len = 0; const A = [], B = [], W = [];
  const total = Math.max(r.L, 1), tip = r.hangFor ? 4 : 14;
  for (let i = 0; i < n; i++) {
    if (i) len += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
    const fromHand = Math.max(0, total - len); let w = base * (1 + .16 * Math.sin(len * .11 + r.seed));
    if (r.state !== 'hand' && r.on == null) w += r.root * g * Math.exp(-len / (5 + r.root * 2)) * cl(total / 14);
    if (r.state === 'held') w += .55 * r.w * Math.exp(-fromHand / 6);
    if (r.state === 'root') w *= Math.sqrt(cl((n - 1 - i) / tip, .02, 1)) * .75 + .25 * cl((n - 1 - i) / 3); if (r.state === 'hand') w *= Math.sqrt(cl(i / tip, .02, 1)) * .75 + .25 * cl(i / 3);
    const [x, y, dx, dy] = c[i], d = Math.hypot(dx, dy) || 1; W.push(w); A.push([x - (dy / d) * w * .5, y + (dx / d) * w * .5]); B.push([x + (dy / d) * w * .5, y - (dx / d) * w * .5]);
  }
  path.moveTo(A[0][0], A[0][1]); for (let i = 1; i < n; i++) path.lineTo(A[i][0], A[i][1]); for (let i = n - 1; i >= 0; i--) path.lineTo(B[i][0], B[i][1]); path.closePath();
  if (caps) for (const i of [0, n - 1]) { const q = W[i] * .5; if (q > .2) { caps.moveTo(c[i][0] + q, c[i][1]); caps.arc(c[i][0], c[i][1], q, 0, Math.PI * 2); } }
  return { c, W };
}
export { N as NODES };
