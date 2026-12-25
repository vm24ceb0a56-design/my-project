// Backgrounds and glare: measured colour meshes, silk folds, ripple rings, light arcs, and the giant record surface of the opening.
import { g, W, H, canvas, cl, key, keys, lerp, spline, alpha, mode, hash, seg } from './kit.js';
import { MESH } from './meshes.js';
const GW = 16, GH = 9, LW = 240, LH = 135, RAD = Math.PI / 180;
const M = Object.fromEntries(Object.entries(MESH).map(([k, v]) => [k, v.map(([f, h]) => [f, new Float32Array(h.match(/../g).map((x) => parseInt(x, 16)))])]));
const L = canvas(LW, LH), LC = L.getContext('2d'), D = LC.createImageData(LW, LH);
const cubic = (n, N) => Array.from({ length: N }, (_, i) => { const u = i / (N - 1) * (n - 1), j = Math.min(n - 2, Math.floor(u)), t = u - j; return [j, [-.5 * t + t * t - .5 * t ** 3, 1 - 2.5 * t * t + 1.5 * t ** 3, .5 * t + 2 * t * t - 1.5 * t ** 3, -.5 * t * t + .5 * t ** 3]]; });
const WX = cubic(GW, LW), WY = cubic(GH, LH);
export function mesh(name, f) { // paint colour mesh `name` at frame f over the whole frame
  const K = M[name]; let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++;
  const a = K[i], b = K[Math.min(i + 1, K.length - 1)], t = cl((f - a[0]) / Math.max(1, b[0] - a[0])), A = a[1], B = b[1], row = new Float32Array(GW * 3), d = D.data;
  for (let y = 0; y < LH; y++) {
    const [j, wy] = WY[y]; row.fill(0);
    for (let k = 0; k < 4; k++) { const r = cl(j - 1 + k, 0, GH - 1) * GW * 3; for (let q = 0; q < GW * 3; q++) row[q] += wy[k] * (A[r + q] + (B[r + q] - A[r + q]) * t); }
    for (let x = 0; x < LW; x++) {
      const [jx, wx] = WX[x], o = (y * LW + x) * 4, n = hash(x * 1.7 + y * 311.3) - .5; // half a level of dither against banding
      for (let c = 0; c < 3; c++) { let v = n; for (let k = 0; k < 4; k++) v += wx[k] * row[cl(jx - 1 + k, 0, GW - 1) * 3 + c]; d[o + c] = v; } d[o + 3] = 255;
    }
  }
  LC.putImageData(D, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(L, 0, 0, W, H);
}
// One silk fold: a crisp lit crease along `pts`, its light falling off softly to one side (side = 1 below, -1 above).
const FC = canvas(W, H), FG = FC.getContext('2d');
export function fold(pts, { c = '40,190,255', a = .6, w = 90, side = 1, line = 1 } = {}) {
  if (a <= .01) return; const P = spline(pts, 12), n = P.length, x0 = P[0][0], x1 = P[n - 1][0];
  FG.setTransform(1, 0, 0, 1, 0, 0); FG.globalCompositeOperation = 'source-over'; FG.clearRect(0, 0, W, H); FG.lineJoin = 'round';
  const trace = (dy) => { FG.beginPath(); P.forEach(([x, y], i) => (i ? FG.lineTo(x, y + dy) : FG.moveTo(x, y + dy))); }, N = 18;
  for (let k = N; k > 0; k--) { trace(0); for (let i = n - 1; i >= 0; i--) FG.lineTo(P[i][0], P[i][1] + side * (k / N) ** 1.8 * w); FG.closePath(); FG.fillStyle = `rgba(${c},.045)`; FG.fill(); }
  for (const [lw, la] of [[16, .05], [9, .09], [5, .16], [2.4, .32], [1.2, .5]]) { trace(0); FG.strokeStyle = `rgba(${c},${la * line})`; FG.lineWidth = lw; FG.stroke(); }
  FG.globalCompositeOperation = 'destination-in'; const q = FG.createLinearGradient(x0, 0, x1, 0); for (const [o, v] of [[0, 0], [.22, .55], [.5, 1], [.66, .8], [.86, .22], [1, 0]]) q.addColorStop(o, `rgba(0,0,0,${v})`); FG.fillStyle = q; FG.fillRect(0, 0, W, H);
  mode('screen', () => alpha(a, () => { g.drawImage(FC, 0, 0, W, H); }));
}
// A ripple ring: bright thin crest with a dark trough inside it, like a wave seen through water.
export function ring(x, y, r, { c = '80,190,255', a = .6, lw = 2, trough = .3, tw = 34, soft = 7, dark = '0,30,120', m = 'screen' } = {}) {
  if (a <= .004 || r <= 1) return; const R = r + soft * 2, s = (v) => cl(v / R);
  if (trough) { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(s(r - tw * 1.8), `rgba(${dark},0)`); q.addColorStop(s(r - tw * .5), `rgba(${dark},${trough * a})`); q.addColorStop(s(r - 1), `rgba(${dark},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  mode(m, () => {
    const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(s(r - soft * 2), `rgba(${c},0)`); q.addColorStop(s(r - lw), `rgba(${c},${a * .3})`); q.addColorStop(s(r), `rgba(${c},${a})`); q.addColorStop(s(r + lw), `rgba(${c},${a * .3})`); q.addColorStop(1, `rgba(${c},0)`);
    g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
  });
}
// A streak of light that follows a circle. One smooth profile across the streak (no stacked strokes, so no bands), masked by a cone-shaped fade along it.
// prof: [[distance from the ring, strength]...] as measured; cone: [[turn 0..1, strength]...] starting at angle `from`; tone: strength -> [r, g, b].
const AC = canvas(W * 2, H * 2), AG = AC.getContext('2d');
const cyan = (p) => [100 * p ** 1.6, 255 * p, 255 * (1 - (1 - p) ** 3.2)], blue = (p) => [66 * p, 158 * p, 255 * (1 - (1 - p) ** 2)];
export function arcLight(x, y, r, prof, from, cone, a, tone = cyan) {
  if (a <= .01) return; const lo = prof[0][0], hi = prof[prof.length - 1][0], n = 48, q = AG.createRadialGradient(x, y, Math.max(0, r + lo), x, y, r + hi), k = AG.createConicGradient(from, x, y);
  for (let i = 0; i <= n; i++) q.addColorStop(i / n, `rgb(${tone(cl(key(lerp(lo, hi, i / n), prof))).join()})`); for (const [o, v] of cone) k.addColorStop(o, `rgba(0,0,0,${v})`);
  AG.setTransform(2, 0, 0, 2, 0, 0); AG.globalCompositeOperation = 'copy'; AG.fillStyle = q; AG.fillRect(0, 0, W, H); AG.globalCompositeOperation = 'destination-in'; AG.fillStyle = k; AG.fillRect(0, 0, W, H);
  mode('screen', () => alpha(a, () => g.drawImage(AC, 0, 0, W, H)));
}
// The glare that runs round a ring, brightest at `deg`, fading over +-span degrees. thin: 0 = the broad flare, 1 = a fine line with a soft inner tail.
const BROAD = [[-48, 0], [-40, .05], [-32, .14], [-24, .26], [-17, .4], [-11, .58], [-5, .88], [0, 1], [5, .9], [10, .7], [15, .48], [20, .29], [26, .12], [33, .03], [40, 0]];
const FINE = [[-48, 0], [-40, .05], [-32, .11], [-24, .18], [-17, .25], [-11, .33], [-5, .58], [0, 1], [5, .56], [10, .2], [15, .1], [20, .05], [26, .02], [33, 0], [40, 0]];
export function arcGlare(x, y, r, deg, span, a, { thin = 0, soft = false } = {}) {
  const u = span / 360, cone = Array.from({ length: 25 }, (_, i) => [.5 + u * (i / 12 - 1), (1 - (i / 12 - 1) ** 2) ** 2]);
  arcLight(x, y, r, BROAD.map(([o, v], i) => [o, lerp(v, FINE[i][1], thin)]), (deg - 180) * RAD, cone, a, soft ? blue : cyan);
}
// The opening's surface: a giant record. Centre and light-beam angle follow the measured pan.
const DISC = [[0, -70, 868], [5, 30, 880], [10, 170, 885], [14, 330, 885], [18, 430, 880], [23, 520, 872], [33, 520, 860], [44, 512, 845], [57, 498, 833], [60, 496, 830]];
const BEAM = [[0, -22], [5, -38], [10, -50], [14, -59], [18, -69], [23, -76.5], [33, -83], [44, -87.7], [52, -92], [57, -97]];
const GROOVES = Array.from({ length: 19 }, (_, i) => 446 + i * 52 + hash(i) * 34);
function beam(cx, cy, deg, w, c, a, r0 = 390, r1 = 1300) {
  g.save(); g.translate(cx, cy); g.rotate(deg * RAD);
  for (let k = 7; k > 0; k--) { const h = w * (k / 7) ** 1.4; g.fillStyle = `rgba(${c},${a * .2})`; g.beginPath(); g.moveTo(r0, -h * .62); g.lineTo(r1, -h); g.lineTo(r1, h); g.lineTo(r0, h * .62); g.fill(); }
  g.restore();
}
export function surface(f) {
  mesh('s1', f); const [cx, cy] = keys(f, DISC), b = key(f, BEAM), arc = (r) => { g.beginPath(); g.arc(cx, cy, r, Math.PI, 2 * Math.PI); };
  mode('screen', () => { beam(cx, cy, b, 46, '34,84,200', .36); beam(cx, cy, b, 24, '60,118,236', .2); beam(cx, cy, b + 24, 60, '16,50,150', .2); alpha(seg(f, 8, 16), () => beam(cx, cy, key(f, [[8, -100], [20, -121], [44, -124], [57, -128]]), 90, '110,46,92', .3)); });
  for (let i = 0; i < 150; i++) { g.lineWidth = .8; g.strokeStyle = i % 2 ? `rgba(90,140,255,${.02 + .035 * hash(i)})` : `rgba(0,4,40,${.04 + .06 * hash(i + 9)})`; arc(425 + i * 6.4 + hash(i + 40) * 3); g.stroke(); }
  GROOVES.forEach((r, i) => { g.lineWidth = 1.2 + hash(i + 3); g.strokeStyle = 'rgba(2,6,44,.5)'; arc(r); g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(80,120,240,.14)'; arc(r + 2); g.stroke(); });
  const R = 385, q = g.createRadialGradient(cx, cy, 0, cx, cy, R); q.addColorStop(.7, '#0a16c0'); q.addColorStop(.94, '#08149c'); q.addColorStop(1, '#081270');
  g.fillStyle = 'rgba(6,12,70,.5)'; g.beginPath(); g.arc(cx, cy, R + 24, 0, 7); g.arc(cx, cy, R, 0, 7, true); g.fill(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = q; g.fill();
  for (const [r, a, w] of [[R, .5, 1.4], [R + 26, .4, 1.6], [R + 32, .16, 5]]) { g.strokeStyle = `rgba(74,92,232,${a})`; g.lineWidth = w; arc(r); g.stroke(); }
  mode('screen', () => beam(cx, cy, b, 20, '50,90,240', .3, 300, 460));
}
