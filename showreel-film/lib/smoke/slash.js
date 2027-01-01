// A sword slash in seven layers, all worked out from the numbers given, so any moment can be drawn on its own.
// 1 arc mesh, 2 sliding texture, 3 erosion, 4 bright edge, 5 wind trail, 6 sparks along the curve, 7 impact flash on the tangent.
import { program, use } from './gl.js';
import { ARC_V, ARC_F, SPARK_V, SPARK_F, FLASH_V, FLASH_F, stripGeometry, sparkGeometry } from './slash-glsl.js';
// Linear light, may go over 1: core = white-hot, hot = body, mid = streaks, deep = where it cools, wind = the air behind it.
export const PRESETS = {
  fire: { core: [1.9, 1.35, .6], hot: [1.7, .5, .03], mid: [1.25, .13, .008], deep: [.42, .012, .004], wind: [.34, .14, .09] },
  gold: { core: [1.9, 1.7, 1.05], hot: [1.6, 1.02, .16], mid: [1.15, .52, .03], deep: [.4, .13, .01], wind: [.3, .22, .16] },
  ice: { core: [1.5, 1.8, 2], hot: [.4, 1.1, 1.9], mid: [.07, .4, 1.5], deep: [.015, .06, .55], wind: [.13, .22, .36] },
};
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// colours from one brand colour (linear light)
export const presetFrom = ([r, g, b]) => { const c = [r, g, b], m = Math.max(r, g, b) || 1, n = c.map((v) => v / m); return { core: n.map((v) => .9 + v), hot: n.map((v) => .12 + 1.6 * v), mid: n.map((v) => 1.3 * v ** 1.4), deep: n.map((v) => .45 * v ** 2), wind: n.map((v) => .1 + .2 * v) }; };

// Rows of the turn from the world into the plane of the arc: tilt leans it back, turn swings it, roll spins it in the picture (radians).
export function plane({ tilt = 0, turn = 0, roll = 0 }) {
  const mul = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j])), c = Math.cos, s = Math.sin;
  const M = mul([[c(roll), -s(roll), 0], [s(roll), c(roll), 0], [0, 0, 1]], mul([[c(turn), 0, s(turn)], [0, 1, 0], [-s(turn), 0, c(turn)]], [[1, 0, 0], [0, c(tilt), -s(tilt)], [0, s(tilt), c(tilt)]]));
  return { x: M.map((r) => r[0]), y: M.map((r) => r[1]), z: M.map((r) => r[2]) }; // the arc's own axes, in the world
}
const DEFAULT = { at: [0, 0, 0], radius: .4, oval: 1, spiral: 0, tilt: -.9, turn: 0, roll: 0, start: -2.6, sweep: 4.4, width: .11, swing: .22, linger: .62, colors: 'fire', seed: 1, sparks: 1, gap: .05, impact: .55, wind: 1, slide: 2.2 };
export const slash = (o) => ({ ...DEFAULT, ...o });

// Where the blade is `age` seconds after the swing began. The head shoots out and glides, the tail chases it, then noise eats what is left.
export function swing(s, age) {
  const go = (x, p) => 1 - (1 - cl(x)) ** p, life = s.swing + s.linger, head = go(age / (s.swing * 1.5), 2.6), tail = .92 * cl((age - s.swing * .5) / life) ** 1.15;
  const erode = cl((age - s.swing * .8) / (s.linger * 1.05)); return { head, tail, erode, alive: age >= 0 && age < life, drift: .16 * age * Math.sign(s.sweep), life };
}
// The point of the arc at u (0..1 of the sweep), and the direction of travel there.
export function arcPoint(s, u, extra = 0) {
  const P = plane(s), at = (v) => { const a = s.start + s.sweep * v + extra, R = s.radius * (1 + s.spiral * v), x = Math.cos(a) * R, y = Math.sin(a) * R * s.oval; return [0, 1, 2].map((i) => s.at[i] + P.x[i] * x + P.y[i] * y); }, p = at(u), q = at(u + .002), d = q.map((v, i) => v - p[i]), l = Math.hypot(...d);
  return { p, dir: d.map((v) => v / l) };
}
// The same slash as a cut for the smoke kit: it opens behind the blade and slowly closes.
export function cutOf(s, age, { hold = .5, close = 1.5 } = {}) {
  if (age <= 0) return null; const P = plane(s), w = swing(s, age), gap = s.gap * (1 - Math.exp(-age * 8)) * Math.exp(-Math.max(0, age - hold) / close); if (gap < 4e-4) return null;
  return { at: s.at, radius: s.radius, oval: s.oval, spiral: s.spiral, start: s.start, sweep: s.sweep, tail: s.start + s.sweep * .02, head: s.start + s.sweep * Math.max(.03, w.head), gap, matrix: [P.x[0], P.y[0], P.z[0], P.x[1], P.y[1], P.z[1], P.x[2], P.y[2], P.z[2]] };
}
// Lights that ride on the blade, for the smoke kit.
export function glowsOf(s, age, power = 1, count = 2) {
  const w = swing(s, age), c = (typeof s.colors === 'string' ? PRESETS[s.colors] : s.colors).mid, k = power * cl(age / .05) * Math.exp(-Math.max(0, age - s.swing) * 5.5); if (age <= 0 || k < .01) return [];
  return Array.from({ length: count }, (_, i) => { const { p } = arcPoint(s, w.tail + (w.head - w.tail) * (count > 1 ? .45 + .5 * i / (count - 1) : .8)); return { at: [p[0], p[1], p[2] + .07], color: c.map((v) => v * k), reach: s.radius * .32 }; });
}

// The layers of one moment, back to front: which mesh, which shader, which uniforms. Both the WebGL2 and the three.js version draw this list.
export function layersOf(s, age, { matrix, eye, aspect }, { layers = { body: 1, wind: 1, sparks: 1, flash: 1 }, power = 1 } = {}) {
  const w = swing(s, age), P = plane(s), c = typeof s.colors === 'string' ? PRESETS[s.colors] : s.colors, list = []; if (age < 0 || age > w.life + 1.6) return list;
  const base = { m: matrix, eye, at: s.at, ax: P.x, ay: P.y, az: P.z, radius: s.radius, oval: s.oval, spiral: s.spiral, start: s.start, sweep: s.sweep, width: s.width, seed: s.seed, age, core: c.core, hot: c.hot, mid: c.mid, deep: c.deep, windC: c.wind, power, aspect, slide: s.slide, ratio: Math.abs(s.sweep) * s.radius / s.width };
  const add = (mesh, u) => list.push({ mesh, uniforms: { ...base, ...u } });
  if (w.alive) { // the air first, a little bigger and a little later than the blade, then the blade
    const late = swing({ ...s, linger: s.linger * 1.3 }, Math.max(0, age - .02));
    if (layers.wind && s.wind) add('arc', { head: late.head * .985, tail: late.tail * .7, erode: cl(age / w.life), drift: w.drift * .6, grow: 1.17, wide: 2.1, wind: s.wind });
    if (layers.body) add('arc', { head: w.head, tail: w.tail, erode: w.erode, drift: w.drift, grow: 1, wide: 1, wind: 0 });
  }
  if (layers.sparks && s.sparks) add('spark', { swing: s.swing * 1.5, amount: s.sparks });
  const f = (age - s.swing * 1.5 * (1 - (1 - s.impact) ** (1 / 2.6))) / .22; // 0..1 from the moment the head passes the point of impact
  if (layers.flash && f >= 0 && f < 1) { const { p, dir } = arcPoint(s, s.impact); add('flash', { p, dir, f, size: s.radius * 1.35 }); }
  return list;
}
export const PARTS = { arc: [ARC_V, ARC_F, () => stripGeometry()], spark: [SPARK_V, SPARK_F, () => sparkGeometry(90)], flash: [FLASH_V, FLASH_F, () => sparkGeometry(1)] };

export class Slashes {
  constructor(gl) {
    this.gl = gl; this.home = gl.getParameter(gl.VERTEX_ARRAY_BINDING); this.part = {};
    for (const [name, [vert, frag, make]] of Object.entries(PARTS)) {
      const prog = program(gl, vert, frag), { data, size, index } = make(), v = gl.createVertexArray(), at = gl.getAttribLocation(prog.p, 'a'); gl.bindVertexArray(v);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW); this.part[name] = { prog, v, n: index.length };
    }
    gl.bindVertexArray(this.home);
    this.blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  }
  // Draws into the target that is bound now. smoke: what Smoke.render returned, so the blade can pass behind it. layers: which parts to show.
  draw(s, age, { camera, smoke, layers, power }) {
    const { gl } = this, v = gl.getParameter(gl.VIEWPORT), fog = { res: [v[2], v[3]], fog: smoke ? smoke.list[0] : this.blank, fogZ: smoke ? smoke.list[1] : this.blank };
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const { mesh, uniforms } of layersOf(s, age, camera, { layers, power })) { const p = this.part[mesh]; gl.bindVertexArray(p.v); use(gl, p.prog, { ...uniforms, ...fog }); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0); }
    gl.disable(gl.BLEND); gl.bindVertexArray(this.home);
  }
}
