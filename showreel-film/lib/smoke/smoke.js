// Lit, billowing smoke. Every picture is worked out from the numbers it is given, so any moment can be drawn on its own.
import { program, target, volume, slices, into, picture, VERT } from './gl.js';
import { FLOW, CURLS, GRID, LAMP, MARCH, LIMITS } from './smoke-glsl.js';
export const SHAPES = ['column', 'wave', 'rings', 'burst', 'fountain', 'layers', 'ring', 'cloud', 'mask'];
// key: the main light, rim: the coloured light from the other side, shade: what is left in the folds. Linear light, 1 = white.
export const PALETTES = {
  ash: { key: [.4, .385, .36], rim: [.06, .09, .19], shade: [.004, .005, .009] },
  ember: { key: [.62, .2, .045], rim: [.62, .018, .008], shade: [.016, .003, .0015] },
  storm: { key: [.3, .5, .66], rim: [.95, .2, .22], shade: [.008, .014, .022] },
  dusk: { key: [.85, .62, .36], rim: [.2, .1, .95], shade: [.016, .01, .03] },
  jade: { key: [.16, .62, .44], rim: [.03, .16, .95], shade: [.004, .016, .02] },
  neon: { key: [.85, .04, .48], rim: [.08, .14, 1], shade: [.02, .003, .03] },
};
export const blend = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, a[n].map((v, i) => v + (b[n][i] - v) * k)]));
export const hex = (s) => [1, 3, 5].map((i) => (parseInt(s.slice(i, i + 2), 16) / 255) ** 2.2);

// Camera shared with the slash kit. yaw and pitch in radians, zoom 1 = the frame is 1 high at z = 0.
export function camera({ aspect = 16 / 9, yaw = 0, pitch = 0, zoom = 1, far = 2.1, at = [0, 0, 0], roll = 0 } = {}) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const R = [cy, 0, -sy], U = [sy * sp, cp, cy * sp], F = [sy * cp, -sp, cy * cp], X = R.map((v, i) => v * cr + U[i] * sr), Y = U.map((v, i) => v * cr - R[i] * sr), eye = F.map((v, i) => v * far + at[i]), lens = far * zoom;
  const dot = (a) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]), k = 2 * lens, n = .05, f = 20, A = (f + n) / (n - f), B = 2 * f * n / (n - f);
  const V = [[...X, dot(X)], [...Y, dot(Y)], [...F, dot(F)]], P = [V[0].map((v) => v * k / aspect), V[1].map((v) => v * k), V[2].map((v, i) => v * A + (i === 3 ? B : 0)), V[2].map((v) => -v)];
  const matrix = new Float32Array(16); P.forEach((row, r) => row.forEach((v, c) => { matrix[c * 4 + r] = v; }));
  return { aspect, eye, lens, view: new Float32Array([...X, ...Y, ...F]), matrix, project: (p) => { const q = P.map((r) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2] + r[3]); return [(q[0] / q[3] + 1) / 2, (1 - q[1] / q[3]) / 2, q[3]]; } };
}

// A distance picture of anything that can be drawn (word, logo): grey 50% on the edge, darker inside. `soft` is the reach in shares of the height.
export function maskFrom(draw, w = 960, h = 270) {
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d', { willReadFrequently: true }); draw(x, w, h);
  const im = x.getImageData(0, 0, w, h), n = w * h, far = 1e9, field = (inside) => { const f = new Float64Array(n); for (let i = 0; i < n; i++) f[i] = (im.data[i * 4 + 3] > 127) === inside ? 0 : far; edt(f, w, h); return f; }, a = field(true), b = field(false);
  for (let i = 0; i < n; i++) { const d = (Math.sqrt(a[i]) - Math.sqrt(b[i])) / h * 2, v = Math.min(255, Math.max(0, (d * .5 + .5) * 255)); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  x.putImageData(im, 0, 0); return c;
}
function edt(f, w, h) { // exact squared distance, columns then rows (Felzenszwalb)
  const N = Math.max(w, h), v = new Int32Array(N), z = new Float64Array(N + 1), g = new Float64Array(N);
  const line = (at, step, n) => { for (let i = 0; i < n; i++) g[i] = f[at + i * step]; let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (g[q] + q * q - g[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
    for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; f[at + q * step] = (q - v[j]) ** 2 + g[v[j]]; } };
  for (let i = 0; i < w; i++) line(i, w, h); for (let j = 0; j < h; j++) line(j * w, 1, w);
}

const dirOf = (deg, front) => { const a = deg * Math.PI / 180, v = [Math.sin(a), Math.cos(a), front], l = Math.hypot(...v); return v.map((x) => x / l); };
const QUALITY = { fast: [96, 54, 28, .016], normal: [144, 84, 44, .012], fine: [176, 104, 52, .0085] }; // size of the box, length of a step;

export class Smoke {
  // width, height: size of the smoke picture (half the screen is plenty). quality: fast | normal | fine
  constructor(gl, { width = 960, height = 540, quality = 'normal', seed = 1 } = {}) {
    const [w, h, d, q] = QUALITY[quality]; Object.assign(this, { gl, q, half: [1.02, .6, .34] });
    this.flow = volume(gl, 40, 40, 40); slices(gl, this.flow, program(gl, VERT, FLOW), { seed: seed * 101 });
    this.curls = volume(gl, 128, 128, 128); slices(gl, this.curls, program(gl, VERT, CURLS), { seed: seed * 101, flow: this.flow });
    this.box = volume(gl, w, h, d, gl.CLAMP_TO_EDGE); this.lamp = volume(gl, w / 2, h / 2, d / 2, gl.CLAMP_TO_EDGE); this.pLamp = program(gl, VERT, LAMP); this.pGrid = program(gl, VERT, GRID); this.pMarch = program(gl, VERT, MARCH); this.out = target(gl, width, height, 2); this.blank = target(gl, 1, 1).tex;
  }
  free() { const { gl } = this; this.out.free(); for (const v of [this.flow, this.curls, this.box, this.lamp]) { gl.deleteTexture(v.tex); gl.deleteFramebuffer(v.fb); } }
  resize(width, height) { this.out.free(); this.out = target(this.gl, width, height, 2); }
  mask(source, box = [0, 0, 1.4, 1.4 * source.height / source.width]) { this.maskTex = picture(this.gl, source, this.maskTex); this.maskBox = box; } // box: centre x, y, width, height in the world

  // Draws one moment. Returns { list: [colour with alpha, distance from the eye] }.
  render(t, o = {}) {
    const { gl } = this, { shape = 'cloud', palette = 'ash', light = -50, front = .35, size = 1, density = 95, swirl = .3, rough = .45, detail = .3, rise = .06, wind = 0, speed = 1, fade = 0, scale = .72, plump, ragged, push = [], cuts = [], glows = [], reveal = 0, revealWidth = .1, camera: cam = camera({ aspect: this.out.w / this.out.h }) } = o;
    const pal = typeof palette === 'string' ? PALETTES[palette] : palette, flat = (list, n, w, get) => { const a = new Float32Array(n * w); list.slice(0, n).forEach((v, i) => a.set(get(v), i * w)); return a; };
    const kind = SHAPES.indexOf(shape); if (kind < 0) throw new Error(`unknown smoke shape "${shape}"`); if ((shape === 'mask' || reveal) && !this.maskTex) throw new Error('call smoke.mask(...) first');
    slices(gl, this.box, this.pGrid, { half_: this.half, flow: this.flow, t, speed, swirl, shape: kind, size, plump: plump ?? { rings: .035, ring: .075, burst: .07, fountain: .05, wave: .085, mask: .022 }[shape] ?? 0, mask: this.maskTex || this.blank, maskBox: this.maskBox || [0, 0, 1, 1], reveal, revealWidth,
      pushes: Math.min(LIMITS.push, push.length), push: flat(push, LIMITS.push, 4, (p) => [p.x, p.y, p.radius ?? .16, p.force ?? 1]), pushDir: flat(push, LIMITS.push, 4, (p) => [p.dx ?? 0, p.dy ?? 0, 0, p.clear ?? 0]),
      cuts: Math.min(LIMITS.cut, cuts.length), cutA: flat(cuts, LIMITS.cut, 4, (c) => [...c.at, c.radius]), cutB: flat(cuts, LIMITS.cut, 4, (c) => [c.head, c.tail, c.gap, c.roll ?? .5]), eye: cam.eye, ragged: ragged ?? ({ rings: .3, ring: .4, burst: .5, fountain: .6, mask: .25, wave: .4 }[shape] ?? .8), cutC: flat(cuts, LIMITS.cut, 4, (c) => [c.oval ?? 1, c.spiral ?? 0, c.sweep ?? 1, c.start ?? 0]), cutM: flat(cuts, LIMITS.cut, 9, (c) => c.matrix) });
    const look = { grid: this.box, curls: this.curls, lamp: this.lamp, half_: this.half, drift: [(-wind * t) % 10, (-rise * t * speed) % 10, (.01 * t * speed) % 10], density, rough, detail, scale, keyDir: dirOf(light, front), rimDir: dirOf(light + 180, -.12) };
    slices(gl, this.lamp, this.pLamp, look);
    into(gl, this.out, this.pMarch, { ...look, eye: cam.eye, view: cam.view, lens: cam.lens, aspect: cam.aspect, key: pal.key, rim: pal.rim, shade: pal.shade, fade, stepSize: this.q,
      glows: Math.min(6, glows.length), glowP: flat(glows, 6, 4, (g) => [...g.at, g.reach ?? .2]), glowC: flat(glows, 6, 3, (g) => g.color) });
    return this.out;
  }
}
