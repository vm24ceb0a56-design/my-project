// C. The ink button: a glossy pill, and strands that stick to the hand, stretch, snap, whip back and are taken in again. Measured from frames 173-212.
import { Spring, canvas, cl, lerp, hash, group, fixed, rr, txt, font, scaleOf, key, hand, smooth } from './kit.js';
import { P, ROUND, HOLD, NODES, rim, rimAt, rimGap, rope, start, move, snap, ribbon } from './ropes.js';

export const VIEW = { x: 40, y: 420, w: 660, h: 480 };
export const HAND = 2.02, LABEL = "let’s make a mess";
const REACH = 150;

export function make(seed = 7) {
  return { px: 900, py: 900, vx: 0, vy: 0, on: false, seed, count: 0, ropes: [], tilt: new Spring(0, 12), press: new Spring(0, 34, .7), show: new Spring(0, 24), look: new Spring(331, 14), pull: new Spring(0, 14), trip: 0, still: false, fixedTilt: null, t: 0 };
}
const holdAt = (s, i) => { const [x, y] = HOLD[i % HOLD.length], a = s.tilt.x, c = Math.cos(a) * HAND, n = Math.sin(a) * HAND; return [s.px + x * c - y * n, s.py + x * n + y * c]; };
export function nearest(s) { const cx = cl(s.px, P.x + P.r, P.x + P.w - P.r), cy = P.y + P.r; return { s: rimAt(s.px, s.py), d: Math.hypot(s.px - cx, s.py - cy) - P.r }; }

// A new strand catches between the rim and the hand.
export function stick(s, o = {}) {
  const k = s.count++ + s.seed * 31, h = (i) => hash(k * 1.913 + i * 17.17), n = nearest(s), thick = o.thick ?? h(1) < .2, at = o.s ?? n.s + (h(2) + h(3) - 1) * lerp(34, 78, cl(n.d / 160)), hold = o.hold ?? Math.floor(h(4) * HOLD.length), a = rootOf({ s: at, on: o.on, onK: o.onK }), b = holdAt(s, hold), d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const slack = o.slack ?? (thick ? 1.05 + .45 * h(5) : h(6) < .22 ? 1.1 + .3 * h(5) : 1.004), L = d * slack;
  const r = rope({ s: at, hold, slack, draw: o.draw, w: o.w ?? (thick ? 2.9 + 1.3 * h(7) : 1.15 + 1.3 * h(7) ** 1.5), L, maxL: o.maxL ?? Math.max(d * 1.25 + 34 + 120 * h(8), 90), curl: (h(9) - .5) * .14, root: thick ? 5.4 + 3 * h(10) : 2 + 3.4 * h(10), seed: k, grow: o.grow ?? 0, on: o.on, onK: o.onK });
  s.ropes.push(start(r, a, b, (o.bow ?? (h(12) < .75 ? 1 : -1)) * .64 * Math.sqrt(Math.max(0, slack - 1.004)))); return r;
}
// A root sits on the rim, or on another strand: that is what webs two strands together.
const rootOf = (r) => { if (!r.on) { const e = rim(r.s); return [e[0] - e[2] * 3, e[1] - e[3] * 3, e[2], e[3]]; } const k = r.onK * 2, q = r.on.d ?? r.on.p; return [q[k], q[k + 1], 0, 1]; };
// Breaks a strand in two. The old one is marked as gone, so strands webbed onto it let go as well; a web strand has no root on the pill and goes to the hand whole.
const STUBS = 2;
function split(s, r, at) {
  r.state = 'gone'; if (r.on) return [snap(r, .02)[1]]; const [root, end] = snap(r, at);
  if (!r.hangFor && root.stub && s.ropes.filter((o) => o.state === 'root' && o.stub).length >= STUBS) root.stub = 0; return [root, end];
}
export function letGo(s) { s.ropes = s.ropes.flatMap((r) => (r.state === 'held' ? split(s, r, .35 + .6 * hash(r.seed + 3)) : [r])); }

export function step(s, h) {
  s.t += h; const n = nearest(s), speed = Math.hypot(s.vx, s.vy);
  s.look.to = s.on ? s.px : 331; s.tilt.to = s.fixedTilt ?? cl(s.vx * .00022, -.25, .25); s.show.to = s.on ? 1 : 0;
  for (const k of ['tilt', 'press', 'show', 'look', 'pull']) s[k].step(h);
  // Strands catch while the hand moves close to the rim.
  s.trip += speed * h; const held = s.ropes.reduce((c, r) => c + (r.state === 'held'), 0);
  if (s.on && !s.still && n.d < REACH && s.trip > (s.every ?? 11) && held < 34) { s.trip = 0; stick(s); }
  if (s.on && !s.still && n.d < 26 && held < 16 && !s.film) stick(s);
  const next = [];
  for (const r of s.ropes) {
    r.grow = Math.min(1, r.grow + h * 34); const a = r.state === 'hand' ? null : rootOf(r), b = r.state === 'root' ? null : holdAt(s, r.hold);
    move(r, h, a, b);
    if (r.state === 'held') { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > r.maxL || r.give || !s.on || (r.on && r.on.state !== 'held')) { next.push(...split(s, r, r.at ?? .12 + .5 * hash(r.seed + 4))); continue; } }
    else if (r.L < 3) continue;
    next.push(r);
  }
  s.ropes = next; s.pull.to = s.on ? cl(held / 12) * cl(1.35 - n.d / 260) : 0;
}

export function ground(g, x0, y0, x1, y1) {
  g.fillStyle = '#f5f3f6'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
}

// ---- the pill: every pixel is shaded from its distance to the (pushed out) rim and the direction of the hand ----
const BINS = 512, bump = new Float32Array(BINS);
function bulges(s) {
  bump.fill(0); const per = ROUND / BINS;
  for (const r of s.ropes) {
    if (r.state === 'hand' || r.on) continue; const pull = r.state === 'held' ? cl(.35 + r.L / Math.max(r.L0, 1) * .4, 0, 1.3) : cl(r.L / 60), a = (.35 + r.root * .22) * pull * cl(r.grow), sig = 5 + r.root * 1.4, m = Math.round(r.s / per), w = Math.ceil((sig * 3) / per);
    for (let i = -w; i <= w; i++) { const j = (((m + i) % BINS) + BINS) % BINS; bump[j] += a * Math.exp(-((i * per) ** 2) / (2 * sig * sig)); }
  }
  for (let i = 0; i < BINS; i++) bump[i] = 6.2 * (1 - Math.exp(-bump[i] / 6.2));
}
let face = null;
const WIN = (X, Y) => 31 + 5 * Math.sin(Y * .07 + 1) + 3 * Math.sin(Y * .19 + 2) - Math.abs(X - 6 - Y * .16 - 5 * Math.sin(Y * .055));
const st = (a, b, x) => smooth(cl((x - a) / (b - a)));
// What never changes about a pixel: its distance from the pill's spine, the outward normal, and its place along the rim.
const shapes = new Map();
function shapeOf(q, M, w, h) {
  if (shapes.has(q)) return shapes.get(q); const cy = P.y + P.r, L = P.x + P.r, R = P.x + P.w - P.r, a = new Float32Array(w * h * 4);
  for (let j = 0, n = 0; j < h; j++) for (let i = 0; i < w; i++, n += 4) { const x = P.x - M + (i + .5) / q, y = P.y - M + (j + .5) / q, dx = x - (x < L ? L : x > R ? R : x), dy = y - cy, rho = Math.hypot(dx, dy) || 1e-4; a[n] = rho; a[n + 1] = dx / rho; a[n + 2] = dy / rho; a[n + 3] = ((((rimAt(x, y) / ROUND) * BINS) % BINS) + BINS) % BINS; }
  shapes.set(q, a); return a;
}
export function shadePill(s, q) {
  bulges(s); const M = 9, w = Math.ceil((P.w + M * 2) * q), h = Math.ceil((P.h + M * 2) * q);
  if (!face || face.canvas.width !== w) { face = canvas(w, h).getContext('2d', { willReadFrequently: true }); face.img = face.createImageData(w, h); }
  const D = face.img.data, A = shapeOf(q, M, w, h), cy = P.y + P.r, hx = s.look.x, hy = s.on ? s.py : 760, pull = cl(s.pull.x), ex = 316 + (hx - 331) * .36, t = s.t, right = s.on ? st(610, 676, hx) * pull * (1 - st(690, 760, hy)) : 0;
  for (let j = 0, k = 0; j < h; j++) {
    const y = P.y - M + (j + .5) / q;
    for (let i = 0; i < w; i++, k += 4) {
      const x = P.x - M + (i + .5) / q, rho = A[k]; if (rho > P.r + 8) { D[k + 3] = 0; continue; }
      const f = A[k + 3], i0 = Math.min(BINS - 1, f | 0), fr = f - i0, b0 = bump[i0], b1 = bump[(i0 + 1) % BINS], up = b0 + (b1 - b0) * fr, d = P.r + up - rho;
      const al = cl(d * q + .5); if (al <= 0) { D[k + 3] = 0; continue; }
      const nx = A[k + 1], ny = A[k + 2];
      // flat face: black glass, a little lighter at the top left
      const v = (y - P.y) / P.h, u = (x - P.x) / P.w, lift = 25 * Math.max(0, 1 - v * 1.15) * (1 - .4 * u); let r = 1 + lift, g = lift, b = 1.5 + lift * 1.02;
      // the room in the glass: a tall window and an oval lamp that slide with the hand
      const inner = st(9, 17, d), X = x - ex + ny * up * 5 + Math.sin(y * .05 + t * .9) * 3, Y = y - cy + nx * up * 4;
      if (inner > 0 && X > -75 && X < 90) {
      const win = st(-7, 9, WIN(X, Y)) * st(-36, -18, Y) * (1 - st(20, 36, Y)) * (.62 + .38 * Math.sin(Y * .13 + X * .09 + 1.2)) * (1 - .7 * Math.exp(-(((Y - 9 + X * .22) / 3.2) ** 2))), ox = (X - 12) / 56, oy = (Y + 38 - X * .04) / 9, oval = 1 - st(.7, 1.25, ox * ox + oy * oy), hole = 1 - st(.8, 1.15, ((X - 44) / 34) ** 2 + ((Y + 36) / 5) ** 2), bar = st(1.5, .5, Math.abs(X - 16 + Y * .4 - 7 * Math.sin(Y * .08))) * .9;
      let e = Math.max(win * (.62 - bar * .35 + .16 * v), oval * .72) * (1 - .82 * hole) * inner; r += e * 72; g += e * 73; b += e * 77;
      const edge = Math.max(0, win * (1 - st(0, 7, WIN(X, Y)))) * inner; b += edge * 9; r += edge * 5 * Math.sin(Y * .2);
      }
      // two soft bars at the left end
      if (x < 300) { const bars = (Math.exp(-(((x - 217 - (hx - 331) * .02 + (y - cy) * .1) / 11) ** 2)) * .5 + Math.exp(-(((x - 236 + (y - cy) * .1) / 4) ** 2)) * .16) * st(4, 18, d) * (.72 + .28 * Math.cos((y - cy) * .11)); r += bars * 88; g += bars * (92 + 10 * v); b += bars * (108 - 44 * v); }
      // the rounded lip throws back the white hand on the side it is on
      if (d < 48) { const lx = hx - x, ly = hy + 40 - y, ld = Math.hypot(lx, ly) || 1, face2 = cl((nx * lx + ny * ly) / ld * .86 + .12), lip = st(1.5, 7, d) * (1 - st(11, 23, d)), near = cl(1.22 - (ld - 60) / 330);
      const c = lip * face2 ** .9 * near * (.45 + .55 * pull) * (62 + 185 * st(0, .85, Math.abs(nx))); r += c; g += c * .985; b += c * .97;
      const glow = Math.exp(-(((d - 21) / 8) ** 2)) * face2 ** 3 * near * pull * 34 * (d > 13 ? 1 : 0); r += glow; g += glow; b += glow * 1.05; }
      if (right > .01 && inner > 0) { const e = Math.exp(-(((x - 466 + (y - 612) * .5) / 25) ** 2) - (((y - hy * .1 - 554) / 11) ** 2)) * right * inner * 165; r += e; g += e * .99; b += e; }
      // dim second line low on the face, and a hairline of light along the top
      if (v > .6) { const low = Math.exp(-(((y - (P.y + P.h - 12)) / 5) ** 2)) * st(0, 60, x - P.x) * (1 - st(-110, -20, x - P.x - P.w)) * 14; r += low; g += low; b += low * 1.06; } if (d < 7 && ny < 0) { const top = Math.exp(-(((d - 3.4) / .9) ** 2)) * (-ny) ** 3 * 34; r += top; g += top; b += top * 1.1; }
      const dark = st(.4, 2.6, d); D[k] = r * dark + 3; D[k + 1] = g * dark + 2; D[k + 2] = b * dark + 4; D[k + 3] = 255 * al;
    }
  }
  face.putImageData(face.img, 0, 0); return { img: face.canvas, x: P.x - M, y: P.y - M, w: w / q, h: h / q };
}

const wraps = [[[-4.6, 5.6], [.6, 3.4], [4.8, 5.2], 2.1], [[-4.4, 9.2], [.8, 7], [5.2, 8.6], 2.2], [[-3.4, 12.8], [1.4, 10.8], [5.8, 12], 2.1], [[-12.6, 18], [-9.6, 19.6], [-6.4, 16.4], 2], [[-11, 21], [-8, 22], [-4.8, 19.4], 1.8], [[5, 16.6], [12, 14.4], [21, 17.6], 1.9], [[5.4, 19.6], [13, 17.2], [21.6, 20.6], 1.7], [[-1.4, 31], [8, 33.6], [19.4, 31.4], 1.7]];
function coils(g, s) {
  const k = cl(s.ropes.filter((r) => r.state === 'held').length / 8); if (k < .02) return;
  g.save(); g.translate(s.px, s.py); g.rotate(s.tilt.x); g.scale(HAND, HAND); g.lineCap = 'round';
  wraps.forEach(([a, b, c, w], i) => { const v = cl(k * wraps.length - i * .8); if (v <= 0) return; for (const [col, lw, dy] of [['#0a090b', w * v, 0], ['rgba(236,234,240,.75)', w * .2 * v, -w * .16]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(a[0], a[1] + dy); g.quadraticCurveTo(b[0], b[1] + dy + (a[1] > 25 ? .6 : 2.6), c[0], c[1] + dy); g.stroke(); } }); g.restore();
}

// Strands lie under the pill, so each one grows out of its rim without a seam.
function strands(g, lines, back, caps, u) {
  group(g, () => { g.shadowColor = 'rgba(70,84,106,.24)'; g.shadowBlur = 9 * u; g.shadowOffsetX = 7 * u; g.shadowOffsetY = 11 * u; g.fillStyle = '#09080a'; g.fill(back); g.shadowColor = 'transparent'; g.fill(caps); });
  // a thin wet light along the thicker strands
  g.lineCap = 'round';
  for (const [r, { c, W }] of lines) { if (r.w < .8 || r.grow < .6) continue; g.beginPath(); let pen = false; for (let i = 3; i < c.length - 3; i++) { const w = W[i], on = w > 1 && Math.sin(i * .21 + r.seed * 1.7) > -.35, [x, y, dx, dy] = c[i], d = Math.hypot(dx, dy) || 1, sd = dx > 0 ? 1 : -1; if (!on) { pen = false; continue; } const X = x + (dy / d) * w * .17 * sd, Y = y - (dx / d) * w * .17 * sd; if (pen) g.lineTo(X, Y); else { g.moveTo(X, Y); pen = true; } } g.strokeStyle = 'rgba(214,214,224,.5)'; g.lineWidth = Math.min(.62, r.w * .2); g.stroke(); }
}

export function draw(g, s) {
  const u = scaleOf(g), q = Math.min(u, s.quality ?? 2), z = 1 - .03 * s.press.x;
  g.save(); if (z !== 1) { g.translate(363, 641.5); g.scale(z, z); g.translate(-363, -641.5); }
  const pill = (c, a, b, ox, oy, i) => group(c, () => { const g = c; g.shadowColor = `rgba(84,96,118,${a})`; g.shadowBlur = b * u; g.shadowOffsetX = ox * u; g.shadowOffsetY = oy * u; rr(g, P.x + i, P.y + i, P.w - i * 2, P.h - i * 2, P.r - i); g.fillStyle = '#0a090b'; g.fill(); });
  fixed(g, 'pill', (c) => { pill(c, .13, 60, 12, 26, 8); pill(c, .4, 20, 7, 10, 5); pill(c, .35, 9, 0, 2, 2); });
  const back = new Path2D(), caps = new Path2D(), lines = []; for (const r of s.ropes) lines.push([r, ribbon(back, r, caps)]);
  strands(g, lines, back, caps, u);
  const hl = g.createLinearGradient(P.x + 20, 0, P.x + P.w - 20, 0); [[0, 0], [.16, .95], [.84, .95], [1, 0]].forEach(([o, v]) => hl.addColorStop(o, `rgba(255,255,255,${v})`)); g.save(); g.beginPath(); g.rect(P.x, P.y - 6, P.w, 24); g.clip(); rr(g, P.x, P.y - .7, P.w, P.h, P.r); g.strokeStyle = hl; g.lineWidth = 1.5; g.stroke(); g.restore();
  const im = shadePill(s, q); g.imageSmoothingQuality = 'high'; g.drawImage(im.img, im.x, im.y, im.w, im.h);
  txt(g, LABEL, 363, 655.4, font(800, 34.4), '#e2e1e5', 'center', -1.55); g.restore();
  const vis = cl(s.show.x), a = vis > .02;
  if (a) group(g, () => { // the long soft shadow of the hand, thrown to the lower right
    g.globalAlpha = vis; g.translate(s.px + 16, s.py + 48); g.rotate(-.78); const q2 = g.createLinearGradient(0, 0, 0, 120); q2.addColorStop(0, 'rgba(118,136,156,.2)'); q2.addColorStop(.5, 'rgba(118,136,156,.09)'); q2.addColorStop(1, 'rgba(118,136,156,0)'); g.fillStyle = q2; g.filter = `blur(${6 * u}px)`; g.beginPath(); g.moveTo(-26, 0); g.lineTo(26, 0); g.lineTo(36, 120); g.lineTo(-36, 120); g.closePath(); g.fill();
  });
  if (a) { g.globalAlpha = vis; hand(g, s.px, s.py, HAND, s.tilt.x); coils(g, s); g.globalAlpha = 1; }
}

// The film: the fingertip in every reference frame.
const TRACK = [[165, 318, 704], [168, 322, 716], [170, 326, 728], [172, 328, 741], [173, 331.5, 748], [174, 351, 759], [175, 364, 766], [176, 377, 772.5], [177, 396, 785], [178, 411, 793], [179, 427, 800], [180, 446, 808], [181, 462, 814.5], [182, 477, 820.5], [183, 487, 823.5], [184, 496.5, 825.5], [185, 506, 827.5], [186, 514.5, 828.5], [187, 526.5, 829.5], [188, 541, 830], [189, 555, 830], [190, 566, 830], [191, 578, 827.5], [192, 590, 824.5], [193, 599, 821], [194, 606, 816], [195, 614, 808], [196, 624, 796], [197, 636, 778], [198, 648, 758], [199, 656, 742.5], [200, 660.5, 732], [201, 664, 717], [202, 668.5, 692], [203, 671.5, 680], [204, 675.5, 661], [205, 681, 634], [206, 683.5, 613], [207, 684, 602], [208, 683.5, 594], [209, 681, 586], [210, 676, 574], [211, 669.5, 560], [212, 663.5, 547], [213, 659, 536]];
export const T0 = 165;
export function filmMake() {
  const s = make(11); s.film = true; s.every = 1e9; s.on = true; s.show.set(1); s.px = 318; s.py = 704; s.look.set(325); s.fixedTilt = .14; s.tilt.set(.14); s.pull.set(.6); s.done = 0; s.kept = []; s.webs = 0; s.cuts = 0;
  // the web that is already there: roots along the lower edge from x = 238 to 374
  for (let i = 0; i < 27; i++) { const k = i / 26, x = 238 + 136 * (k + (hash(i * 3.3) - .5) * .05); stick(s, { s: rimAt(x, 700), slack: 1.01 + .1 * hash(i + 40), maxL: x < 256 ? 252 + 18 * hash(i) : x < 332 ? 142 + 44 * hash(i * 7) : 140 + 62 * hash(i * 5), grow: 1, thick: i % 5 === 2 }); }
  // the two thick ones on the left whose snap is seen from close by
  s.lead = [[287, 5.6, 0], [268, 5.6, 4]].map(([x, w, hold]) => stick(s, { s: rimAt(x, 700), slack: 1.004, w, hold, maxL: 900, grow: 1, thick: true }));
  return s;
}
// New strands in the film: [frame, rim x, rim y, slack, width, hold, break length]. The big loops of the reference are among them.
const CATCH = [[174, 384, 700, 1.02, 1.52, 8, 184], [175.2, 392, 700, 1.01, 2.62, 9, 194], [176.4, 400, 700, 1.05, 3.31, 7, 206], [177.5, 407, 700, 1.01, 1.38, 1, 192], [178.6, 415, 700, 1.02, 1.93, 0, 196], [179.4, 422, 700, 1.08, 1.52, 2, 190], [180.2, 429, 700, 1.01, 3.17, 1, 197], [181, 437, 700, 1.02, 1.38, 4, 202], [181.8, 443, 700, 1.01, 2.07, 5, 197], [182.6, 450, 700, 1.02, 1.66, 10, 200], [183.4, 456, 700, 1.01, 2.76, 2, 192], [184.4, 463, 700, 1.03, 1.38, 0, 194], [185.5, 470, 700, 1.02, 2.35, 4, 202], [186.5, 477, 700, 1.01, 1.38, 3, 194], [187.2, 537, 670, 1.02, 1.66, 9, 40], [187.8, 484, 700, 1.01, 1.93, 10, 206], [188.6, 541, 656, 1.02, 1.93, 8, 40], [189.4, 492, 700, 1.02, 1.52, 1, 158], [190.2, 452, 700, 1.36, 4, 1, 330, 1], [191.4, 500, 699, 1.01, 2.62, 4, 163], [193, 507, 698, 1.02, 1.52, 0, 166], [195.4, 540, 640, 1.13, 4.0, 0, 224, -1], [196.2, 517, 694, 1.02, 2.62, 4, 190], [198, 528, 686, 1.1, 4.14, 5, 190, 1], [200.2, 468, 700, 1.2, 3.86, 11, 300, 1], [201, 537, 672, 1.03, 3.31, 1, 200], [202.4, 540, 662, 1.02, 2.07, 5, 200], [203.3, 540, 622, 1.09, 4.28, 0, 260, -1], [205, 542, 642, 1.03, 3.59, 10, 220], [206.4, 540, 660, 1.07, 4.42, 5, 220, 1], [207.6, 538, 616, 1.03, 3.73, 6, 230], [210.4, 540, 628, 1.03, 3.04, 2, 220]];
// Strands that give way at a set frame: [frame, which catch (-1, -2: the thick ones on the left), length of the end left on the rim, how long it hangs].
const CUTS = [[180.35, -1, 82, .035], [183.35, -2, 66, .035], [198.7, 21, 30], [199, 18, 0], [200.6, 14, 0], [201.2, 16, 12], [202, 17, 0], [203.4, 19, 16], [204.3, 20, 0], [204.8, 22, 0], [205.4, 12, 0], [205.8, 15, 0]];
// The two low loops are taken in: the root runs along the rim to the right while the slack goes.
const REELS = [{ i: 18, a: 193.5, b: 198, from: rimAt(452, 700), to: rimAt(496, 700), slack: [1.36, 1.02] }, { i: 24, a: 203.8, b: 207.2, from: rimAt(468, 700), to: rimAt(541, 664), slack: [1.2, 1.02] }];
// Webs: [frame, which catch it grows from, node on that strand, width, hold, slack].
const WEBS = [[198.8, 22, 5, 2, 5, 1.05], [202, 25, 7, 2.2, 6, 1.04], [205.6, 28, 6, 2.2, 6, 1.06], [207.2, 29, 7, 1.9, 1, 1.05], [208.4, 30, 6, 1.7, 4, 1.05]];
export function filmStep(s, h, f) {
  s.px = key(f, TRACK, 1); s.py = key(f, TRACK, 2); s.fixedTilt = f < 191 ? .14 : f < 196 ? .06 : 0;
  while (s.done < CATCH.length && f >= CATCH[s.done][0]) { const [, x, y, slack, w, hold, maxL, bow] = CATCH[s.done++]; s.kept.push(stick(s, { s: rimAt(x, y), slack, w, hold, maxL, bow, thick: w > 2 })); }
  while (s.cuts < CUTS.length && f >= CUTS[s.cuts][0]) { const [, i, left, hang] = CUTS[s.cuts++], on = i < 0 ? s.lead[-1 - i] : s.kept[i]; if (on) { on.give = true; on.left = left; on.hangFor = hang; on.at = hang ? .46 : i === 21 ? .9 : undefined; } }
  while (s.webs < WEBS.length && f >= WEBS[s.webs][0]) { const [, i, k, w, hold, slack] = WEBS[s.webs++], on = s.kept[i]; if (on && on.state === 'held' && s.ropes.includes(on)) stick(s, { on, onK: k, w, hold, slack, maxL: 260 }); }
  for (const o of REELS) { const low = s.kept[o.i]; if (low && f > o.a) { const k = smooth(cl((f - o.a) / (o.b - o.a))); low.s = lerp(o.from, o.to, k); low.slack = lerp(...o.slack, k); low.draw = 26; low.root = lerp(8, 5, k); } }
  step(s, h);
}
