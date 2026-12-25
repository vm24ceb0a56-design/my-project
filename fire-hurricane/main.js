import * as T from 'three';
import * as X from './timeline.js';
import * as G from './shaders.js';
import { drawAsh } from './ash.js';
import { makeStrips, draw, drawBits } from './ribbons.js';
const W = 1920, H = 1080, CAM = [0, .034, 1.02], NEAR = .02;

export function init(canvas) {
  const R = new T.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.autoClear = false;
  const rt = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, ...o }), scene = rt(W, H, { samples: 4 }), small = [rt(W / 4, H / 4), rt(W / 4, H / 4), rt(W / 16, H / 16), rt(W / 16, H / 16)];
  const world = new T.Scene(), quad = new T.Scene(), flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), cam = new T.PerspectiveCamera(); cam.position.set(...CAM);
  const axisData = new Float32Array(128 * 4), axisT = new T.DataTexture(axisData, 128, 1, T.RGBAFormat, T.FloatType); axisT.minFilter = axisT.magFilter = T.LinearFilter;
  const mat = (vertexShader, fragmentShader, u, o = {}) => new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms: Object.fromEntries(Object.entries(u).map(([k, value]) => [k, { value }])), side: T.DoubleSide, ...o });
  const pass = (f, u) => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), mat(G.QUAD, f, u, { depthTest: false, depthWrite: false })); m.frustumCulled = false; return m; };
  const room = pass(G.ROOM, { t: 0, halo: 0, column: 0, warm: 0, smoke: 0, orange: 0, ballR: 0, depth: 0, ax: new T.Vector2(), sh: new T.Vector4(0, 0, 1, 0) }), bright = pass(G.BRIGHT, { s: null }), blur = pass(G.BLUR, { s: null, d: new T.Vector2() }), final = pass(G.FINAL, { s: scene.texture, b1: null, b2: null, glow: 1, flash: 0, seed: 0, imp: 0, t: 0, depth: 0, hit: new T.Vector2(.5, .4) });
  const tubeGeo = new T.PlaneGeometry(1, 1, 180, 320), tp = tubeGeo.attributes.position; for (let i = 0; i < tp.count; i++) tp.setXYZ(i, (tp.getX(i) + .5) * Math.PI * 2, (tp.getY(i) + .5) * 1.5, 0);
  const tubeU = () => ({ t: 0, R: 0, flare: 0, rag: 0, amp: 1, cone: 0, axisT, hot: 0, top: 2, shell: 0, thin: 0 }), tube = new T.Mesh(tubeGeo, mat(G.TUBE_V, G.TUBE_F, tubeU())), shell = new T.Mesh(tubeGeo, mat(G.TUBE_V, G.TUBE_F, tubeU()));
  const blob = new T.Mesh(new T.IcosahedronGeometry(1, 24), mat(G.BALL_V, G.BALL_F, { t: 0, hot: 0, rough: .5, size: new T.Vector3(), at: new T.Vector3() })), disc = new T.Mesh(new T.PlaneGeometry(1, 1), mat(G.DISC_V, G.DISC_F, { t: 0, r: 0, lava: 0, at: new T.Vector2() }));
  const strips = makeStrips(T, mat(G.STRIP_V, G.STRIP_F, { t: 0 }, { transparent: true, depthWrite: false })), bits = makeStrips(T, mat(G.STRIP_V, G.BIT_F, {})), ash = makeStrips(T, mat(G.STRIP_V, G.ASH_F, { t: 0 }, { transparent: true, depthWrite: false }));
  for (const m of [disc, tube, shell, blob, strips.mesh, bits.mesh, ash.mesh]) { m.frustumCulled = false; world.add(m); }
  const set = (m, o) => { for (const k in o) m.material.uniforms[k].value = o[k]; };
  const go = (m, target) => { quad.clear(); quad.add(m); R.setRenderTarget(target); R.render(quad, flat); };

  function world3d(t) {
    const [sx, sy, sz] = X.shake(t), d = CAM[2], n = NEAR / d / sz, half = 8 / 9; // off-axis lens: the frame at z = 0 runs from y = -0.075 to 0.925
    cam.projectionMatrix.makePerspective((-half - sx * 1) * n, (half - sx) * n, (.925 - sy - CAM[1]) * n, (-.075 - sy - CAM[1]) * n, NEAR, 20, R.coordinateSystem); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    for (let i = 0; i < 128; i++) { const a = X.axis(i / 127 * 1.6, t); axisData[i * 4] = a[0]; axisData[i * 4 + 1] = a[1]; } axisT.needsUpdate = true;
    const r = X.radius(t), a = X.axis(.3, t), b = X.ball(t), p = X.plasma(t), hot = X.hot(t);
    set(room, { t, halo: X.halo(t), column: X.column(t), warm: X.warm(t), smoke: X.smoke(t), orange: X.ss(X.seg(t, 4.5, 5)) * (1 - X.ss(X.seg(t, 6.45, 6.74))), ballR: b, depth: X.depth(t) }); room.material.uniforms.ax.value.set(a[0], a[1]); room.material.uniforms.sh.value.set(sx, sy, sz, 0);
    const tu = { t, R: r, flare: X.topFlare(t), hot, top: X.height(t), thin: t < 4 ? (r < .03 && t > 3.07 ? 1 : 0) : X.ss(X.seg(t, 6.62, 6.7)), amp: t < 3.07 ? 1.9 : t < 4 ? (r < .03 ? .55 : 1) : 1 - .45 * X.seg(t, 6.6, 6.7), cone: 1 - X.seg(t, 3.05, 3.085) }; if (t > 4) tu.cone = 0; set(tube, tu); set(shell, { ...tu, shell: 1, rag: .07 }); tube.visible = r > .0005 && t > 3; shell.visible = r > .03 && t > 3;
    blob.visible = b > .001 || p > .001; if (b > .001) { set(blob, { t, hot: X.seg(t, 2.6, 2.7), rough: .38 }); blob.material.uniforms.size.value.set(b, b, b); blob.material.uniforms.at.value.set(0, Math.max(.028, b * (.85 - .43 * X.seg(t, 2.3, 2.5))), 0); } else if (p > .001) { set(blob, { t, hot: 3, rough: .5 }); blob.material.uniforms.size.value.set(p, p * .55, p); blob.material.uniforms.at.value.set(0, .045, 0); }
    set(disc, { t, r: X.scorch(t), lava: X.seg(t, 6.6, 6.7) }); disc.visible = X.scorch(t) > 0; strips.mesh.material.uniforms.t.value = t; draw(strips, t, CAM); drawBits(bits, t); drawAsh(ash, t); ash.mesh.material.uniforms.t.value = t; ash.mesh.renderOrder = 2;
    go(room, scene); R.render(world, cam);
  }
  window.DUR = X.DUR;
  window.render = (t) => {
    t = Math.min(X.DUR - 1e-4, Math.max(0, t)); R.setRenderTarget(scene); R.clear(); world3d(t);
    set(bright, { s: scene.texture }); go(bright, small[0]); const bl = (from, to, x, y) => { blur.material.uniforms.s.value = from.texture; blur.material.uniforms.d.value.set(x, y); go(blur, to); };
    bl(small[0], small[1], 4 / W, 0); bl(small[1], small[0], 0, 4 / H); bl(small[0], small[2], 14 / W, 0); bl(small[2], small[3], 0, 14 / H); bl(small[3], small[2], 26 / W, 0); bl(small[2], small[3], 0, 26 / H);
    const hit = X.impact(t); final.material.uniforms.hit.value.set(.5, .075 + (hit ? hit[3] : 0));
    set(final, { t, depth: X.depth(t), imp: hit ? hit[2] : 0, b1: small[0].texture, b2: small[3].texture, glow: 1 + 1.3 * (1 - X.seg(t, 2.4, 2.6)) - .5 * X.ss(X.seg(t, 3.6, 3.95)), flash: .1 * Math.exp(-(((t - 3.475) / .03) ** 2)), seed: Math.floor(t * 30) % 97 }); go(final, null);
  };
}
