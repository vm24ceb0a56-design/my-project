// The pale rippled floor and the soft, mirror-reversed rainbow the colour bar throws on it.
import { layer, lerp, seg, clamp, smooth, track } from './kit.js';
import { YS, XS, UA, KA, UB, KB, QA, QB } from './reflect-data.js';
import { PALETTE, PERIOD, phase, barLeft, barRight } from './bar.js';
const LW = 320, LH = 180, low = layer(LW, LH), CREASE = 574, FLAT = [235, 235, 237], TINT = [-1.6, -.8, 2.4];
// soft folds: amplitude, centre x, centre y, half-length, half-width, angle (in picture heights)
const FOLDS = [[-10.335, .951, .706, .43, .098, -.054], [8.928, .657, -.015, 1.151, .218, .526], [27.607, .314, .265, .846, .245, -.003],
  [-27.039, 1.933, .915, .729, .114, .28], [-28.262, -.082, .263, 1.679, .422, -.251], [8.081, 1.47, .055, .637, .1, .248]];
const floor = new Float32Array(LW * LH);
for (let j = 0; j < LH; j++) for (let i = 0; i < LW; i++) {
  const x = (i + .5) / LH, y = (j + .5) / LH; let v = 225.29 + .05 * x + .18 * y;
  for (const [a, cx, cy, sx, sy, t] of FOLDS) { const c = Math.cos(t), s = Math.sin(t), dx = x - cx, dy = y - cy; v += a * Math.exp(-(((dx * c + dy * s) / sx) ** 2) - ((dy * c - dx * s) / sy) ** 2); }
  floor[j * LW + i] = v;
}
const RICH = 1.25; // the fit averages colour out a little; measured gain
const GREY = [224, 225, 228];
const spread = (q) => { const out = new Float32Array(PERIOD * 3), n = q.length; for (let s = 0; s < PERIOD; s++) { const x = s / PERIOD * n, i = Math.floor(x); for (let c = 0; c < 3; c++) out[s * 3 + c] = lerp(q[i][c], q[(i + 1) % n][c], x - i); } return out; };
const TA = spread(QA), TB = spread(QB), N = XS.length, M = YS.length, grid = new Float32Array(N * M * 3);
const colAt = [...Array(LW)].map((_, i) => { const x = (i + .5) * 4; let a = XS.findIndex((v) => v > x) - 1; if (a < 0) a = x < XS[0] ? 0 : N - 2; return [a, clamp((x - XS[a]) / (XS[a + 1] - XS[a]))]; });
const above = YS.filter((y) => y < CREASE).length;
const rowAt = [...Array(LH)].map((_, j) => { const y = (j + .5) * 4, lo = y < CREASE ? 0 : above, hi = y < CREASE ? above - 1 : M - 1; let a = lo; while (a < hi - 1 && YS[a + 1] <= y) a++; return [a, clamp((y - YS[a]) / (YS[a + 1] - YS[a]))]; });
function fillGrid(f) {
  const v0 = f < 94 ? phase(f) : phase(94) - 120 * (f - 94), late = smooth(seg(f, 77, 85)), gone = 1 - seg(f, 109, 121), early = smooth(seg(f, 14.5, 19)) * lerp(.7, 1, seg(f, 20, 34)), wrap = (u, v) => Math.floor((((u - v) % PERIOD) + PERIOD) % PERIOD) * 3;
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = wrap(UA[j][i], v0), b = wrap(UB[j][i], v0), ka = KA[j][i] * (1 - late) * early, kb = KB[j][i] * 1.38 * late * gone, o = (j * N + i) * 3; const v = [0, 1, 2].map((c) => TA[a + c] * ka + TB[b + c] * kb), m = (v[0] + v[1] + v[2]) / 3; for (let c = 0; c < 3; c++) grid[o + c] = m + (v[c] - m) * RICH; }
}
// first patches, while the bar is still short: [right edge, y, half height, strength]
const PATCHES = [[302, 484, 34, .13], [590, 524, 40, .13], [652, 612, 46, .05]];
function patches(px, f) {
  const k0 = seg(f, 1, 6) * (1 - smooth(seg(f, 14, 19))); if (k0 <= 0) return;
  const L = barLeft(f), R = barRight(f), v = phase(f), span = Math.max(76, (R - L) * .82), slide = track([[6, 0], [12, 0], [18, -60]], f);
  for (const [x1, yc, hh, s] of PATCHES) for (let j = Math.floor((yc - hh * 2) / 4); j < Math.min(LH, (yc + hh * 2) / 4); j++) for (let i = 0; i < LW; i++) {
    const x = i * 4 + 2 - slide * .4, dx = (x1 - x) / span; if (dx < -.4 || dx > 1.5) continue;
    const e = smooth(seg(dx, -.18, .12)) * (1 - smooth(seg(dx, .85, 1.25))) * Math.exp(-(Math.abs((j * 4 - yc) / hh) ** 3)); if (e < .01) continue;
    const u = Math.floor((((R - dx * (R - L) - v) % PERIOD) + PERIOD) % PERIOD), o = (j * LW + i) * 3, k = e * s * k0; for (let c = 0; c < 3; c++) px[o + c] += (PALETTE[u][c] - GREY[c] - 30) * k * (c === 1 ? .8 : .6);
  }
}
const buf = new Float32Array(LW * LH * 3);
export function drawFloor(g, f) {
  const img = low.createImageData(LW, LH), d = img.data, white = seg(f, 91, 101); fillGrid(f); buf.fill(0);
  for (let j = 98; j < LH; j++) { const [r, ky] = rowAt[j]; for (let i = 0; i < LW; i++) { const [q, kx] = colAt[i], a = (r * N + q) * 3, b = a + N * 3, o = (j * LW + i) * 3; for (let c = 0; c < 3; c++) buf[o + c] = lerp(lerp(grid[a + c], grid[a + 3 + c], kx), lerp(grid[b + c], grid[b + 3 + c], kx), ky); } }
  if (f < 19) patches(buf, f);
  for (let n = 0; n < LW * LH; n++) { for (let c = 0; c < 3; c++) d[n * 4 + c] = lerp(floor[n] + TINT[c], FLAT[c], white) + buf[n * 3 + c]; d[n * 4 + 3] = 255; }
  low.putImageData(img, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.filter = `blur(${lerp(5, 13, seg(f, 78, 90)) * 1.5}px)`; g.drawImage(low.c, -24, -13.5, 1328, 747); g.filter = 'none';
}
