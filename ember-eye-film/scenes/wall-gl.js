// The wall itself: 40 screens (4 rows of 10) that bend from a cylinder (m = 0) into a flat rosette (m = 1), plus the ring. Linear light, sub-frames averaged.
import * as THREE from '../vendor/three.module.js';
export const RHO = 1.5446, HALF = .1586, PITCH = .3872, ARC = .2834, STEP = Math.PI / 5, LENS = 1329.1;
const CAMERA = /* glsl */`uniform vec4 uCam; uniform float uOff;
vec4 view(vec3 p) { p.y -= uCam.z; p.z += uOff; float c = cos(uCam.x), s = sin(uCam.x); p.yz = vec2(p.y * c - p.z * s, p.y * s + p.z * c);
  c = cos(uCam.y); s = sin(uCam.y); p.xy = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
  return vec4(p.x * ${(LENS / 638).toFixed(5)}, -p.y * ${(LENS / 359).toFixed(5)}, p.z - .02, p.z); }`;
const PANEL_V = /* glsl */`precision highp float; in vec3 position; in vec4 iA, iB; uniform float uM; ${CAMERA}
out vec2 vUv, vP, vHalf; out float vRad; flat out vec4 vA, vB;
void main() { float u = position.x, t = position.y, row = iA.x, th = iA.y, m = uM, mw = smoothstep(.03, .3, m);
  float R = pow(${RHO}, -row), rho = pow(${RHO}, -row * m), lean = m * 1.570796, H = mix(${(2 * HALF).toFixed(4)}, .4 * R, m), w = mix(${ARC}, .343 * R, m);
  float c = 1. - mw, tx = mix(u * w, sin(u * ${ARC}) * w / ${ARC}, c), rad = rho - c * (1. - cos(u * ${ARC})) + t * H * sin(lean);
  vec3 p = vec3(rad * sin(th) + tx * cos(th), mix(row * ${PITCH} + ${HALF}, ${HALF}, m) - t * H * cos(lean), rad * cos(th) - tx * sin(th));
  vUv = vec2(u * .5 + .5, t); vP = vec2(u * w, (t - .5) * H); vHalf = vec2(w, H * .5); vRad = rho + t * H * sin(lean); vA = iA; vB = iB; gl_Position = view(p); }`;
const PANEL_F = /* glsl */`precision highp float; precision highp sampler2DArray; in vec2 vUv, vP, vHalf; in float vRad; flat in vec4 vA, vB; out vec4 o;
uniform sampler2DArray uSites; uniform sampler2D uEmber; uniform float uM; uniform vec3 uLine, uHot; uniform vec2 uGlow; // glow of the outlines, zoom of the perfume page
vec3 site(float k, vec2 uv) { vec2 c0 = vec2(.505, .30); vec3 c = k > 1.5 && k < 2.5 ? texture(uEmber, uv).rgb : k > .5 && k < 1.5 ? max(texture(uSites, vec3(clamp((uv - c0) / uGlow.y + c0, 0., 1.), k)).rgb, texture(uSites, vec3(uv, 2.)).rgb) : texture(uSites, vec3(uv, k)).rgb; return pow(c, vec3(2.2)); }
void main() { float r = mix(.0125, .002, smoothstep(0., .25, uM)); vec2 q = abs(vP) - vHalf + r; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
  float px = max(length(vec2(dFdx(d), dFdy(d))), 1e-6), wedge = uM > .03 ? smoothstep(.75, -.75, (abs(vP.x) - vRad * .32492) / max(fwidth(vP.x), 1e-6)) : 1.;
  vec2 uv = clamp(vUv, 0., 1.); vec3 pic = vec3(0); float a = smoothstep(.7, -.7, d / px) * wedge;
  if (d < px) { pic = site(vA.z, uv); float k2 = vB.z; if (vB.w > 8.5 && vB.w < 9.5) k2 = 1. - min(1., (1. - k2) * mix(1., 7., smoothstep(.50, .42, uv.y))); // the car's lights come on before the word
    if (k2 > 0.) pic = mix(pic, site(vB.w, uv), k2); pic *= vA.w; }
  float lw = max(mix(.0046, .0070 * vHalf.x / .343, uM) / px, 1.5 / ${(1920 / 1276).toFixed(4)}), e = abs(d) / px, line = clamp(lw * .5 + .5 - e, 0., 1.) * wedge, F = vB.x;
  vec3 col = pic * a; col = mix(col, mix(uLine * vB.y, uHot, F), line); a = max(a, line);
  float k = e * ${(1276 / 1920).toFixed(4)}; // distance to the edge in reference pixels
  col += F * (vec3(.27, .064, .002) * exp(-k / 2.8) + vec3(.045, .0078, .0001) * exp(-k / 21.));
  col += uGlow.x * wedge * (vec3(.055, .013, .0006) * exp(-k / 3.5) + vec3(.017, .0034, .0001) * exp(-k / 15.)) * min(1.25, vHalf.x / .5);
  o = vec4(col, a); }`;
const RING_V = /* glsl */`precision highp float; in vec3 position; out vec2 vR; ${CAMERA} void main() { vR = position.xy; gl_Position = view(vec3(position.x, ${HALF}, position.y)); }`;
const RING_F = /* glsl */`precision highp float; in vec2 vR; out vec4 o; uniform vec3 uRing; uniform float uHole, uPass, uHaze; // radius, size, light
void main() { float r = length(vR), px = max(length(vec2(dFdx(r), dFdy(r))), 1e-7) * ${(1920 / 1276).toFixed(4)}, d = (r - uRing.x) / px;
  if (uPass < .5) { o = vec4(0, 0, 0, smoothstep(-1., 1., d)); return; }
  float s = uRing.y, x = abs(d) / (d < 0. ? sqrt(s) : s); vec3 c = vec3(1., .475, .15) * .78 * exp(-pow(d / s / 2.9, 2.));
  c += d < 0. ? vec3(.36, .084, .0040) * exp(-x / 6.) + vec3(.075, .0080, .0001) * exp(-x / 21.) : uHaze * (vec3(.52, .150, .0050) * exp(-x / 7.5) + vec3(.120, .0275, .0003) * exp(-x / 27.));
  c *= uRing.z; o = vec4(c, uHole > .5 ? min(1., max(c.r, 0.) * 1.6) : 0.); }`;
const FULL_V = 'precision highp float; in vec3 position; out vec2 v; void main() { v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const ADD_F = 'precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT; uniform float uK; void main() { o = texture(uT, v) * uK; }';
const OUT_F = /* glsl */`precision highp float; in vec2 v; out vec4 o; uniform sampler2D uT; uniform float uSeed; uniform vec2 uStep; // travel between two sub-frames
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
void main() { vec4 c = vec4(0); if (dot(uStep, uStep) < 1e-9) c = texture(uT, v); else for (int i = -7; i <= 7; i++) c += texture(uT, v + uStep * float(i) / 8.) * (8. - abs(float(i))) / 64.;
  vec3 s = pow(max(c.rgb, 0.), vec3(1. / 2.2)); s += (h(gl_FragCoord.xy) - .5) / 200. * step(.001, c.a); s.r += .010 * c.a; s.b += .004 * c.a;
  float a = clamp(max(c.a, max(s.r, max(s.g, s.b))), 0., 1.); o = vec4(min(max(s, 0.), vec3(max(a, .0))), a); }`;

export function makeWall(sites) {
  const canvas = document.createElement('canvas'), gl = new THREE.WebGLRenderer({ canvas, alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  gl.setPixelRatio(1); gl.setSize(1920, 1080, false); gl.autoClear = false; gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const target = () => new THREE.WebGLRenderTarget(1920, 1080, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter });
  const A = target(), B = target(), W = 1600, H = 900, data = new Uint8Array(W * H * 4 * sites.length), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cg = cv.getContext('2d', { willReadFrequently: true }); cg.translate(0, H); cg.scale(1, -1);
  sites.forEach((im, i) => { if (im) { cg.drawImage(im, 0, 0, W, H); data.set(cg.getImageData(0, 0, W, H).data, i * W * H * 4); } });
  const arr = new THREE.DataArrayTexture(data, W, H, sites.length); arr.format = THREE.RGBAFormat; arr.minFilter = THREE.LinearMipmapLinearFilter; arr.magFilter = THREE.LinearFilter; arr.generateMipmaps = true; arr.anisotropy = 4; arr.needsUpdate = true;
  const cam = { uCam: { value: new THREE.Vector4() }, uOff: { value: 0 } }, base = { glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide };
  const over = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor }, plus = { ...over, blendDst: THREE.OneFactor, blendDstAlpha: THREE.OneFactor };
  const U = { ...cam, uSites: { value: arr }, uEmber: { value: null }, uM: { value: 0 }, uLine: { value: new THREE.Vector3(.62, .20, .022) }, uHot: { value: new THREE.Vector3(.93, .40, .19) }, uGlow: { value: new THREE.Vector2() } };
  const geo = new THREE.InstancedBufferGeometry(), nx = 28, ny = 6, pos = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pos.push(-1.34 + 2.68 * i / nx, -.6 + 2.2 * j / ny, 0);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  const iA = new THREE.InstancedBufferAttribute(new Float32Array(160), 4), iB = new THREE.InstancedBufferAttribute(new Float32Array(160), 4); geo.setAttribute('iA', iA); geo.setAttribute('iB', iB);
  const mesh = (g, vertexShader, fragmentShader, uniforms, blend) => { const s = new THREE.Scene(), m = new THREE.Mesh(g, new THREE.RawShaderMaterial({ ...base, ...blend, vertexShader, fragmentShader, uniforms })); m.frustumCulled = false; s.add(m); return s; };
  const RU = { ...cam, uRing: { value: new THREE.Vector3(.534, 1, 0) }, uHole: { value: 0 }, uPass: { value: 1 }, uHaze: { value: 1 } }, ringG = new THREE.PlaneGeometry(6, 6, 8, 8), full = new THREE.PlaneGeometry(2, 2);
  const panels = mesh(geo, PANEL_V, PANEL_F, U, over), ring = mesh(ringG, RING_V, RING_F, RU, plus), hole = mesh(new THREE.PlaneGeometry(60, 60, 60, 60), RING_V, RING_F, { ...RU, uPass: { value: 0 } }, over);
  const add = mesh(full, FULL_V, ADD_F, { uT: { value: A.texture }, uK: { value: 1 } }, plus), out = mesh(full, FULL_V, OUT_F, { uT: { value: B.texture }, uSeed: { value: 0 }, uStep: { value: new THREE.Vector2() } }, { blending: THREE.NoBlending }), dummy = new THREE.Camera();
  const draw = (s, rt) => { gl.setRenderTarget(rt); gl.render(s, dummy); };
  // states: one per sub-frame { cam: [pitch, roll, cy, off], m, panels: [[row, angle, layer, light, focus, _, mix, layer2]], ring: [radius, size, light], glow }
  return { gl, canvas, render(states, { step = [0, 0], hole: open = false, ember = null, seed = 0 } = {}) {
    U.uEmber.value = ember; RU.uHole.value = open ? 1 : 0; gl.setRenderTarget(B); gl.setClearColor(0, 0); gl.clear();
    for (const s of states) {
      cam.uCam.value.set(s.cam[0], s.cam[1], s.cam[2], 0); cam.uOff.value = s.cam[3]; U.uM.value = s.m; U.uGlow.value.set(s.glow, s.zoom); RU.uRing.value.set(...s.ring); RU.uHaze.value = s.haze;
      s.panels.forEach((p, i) => { iA.array.set(p.slice(0, 4), i * 4); iB.array.set(p.slice(4, 8), i * 4); }); iA.needsUpdate = iB.needsUpdate = true; geo.instanceCount = s.panels.length;
      gl.setRenderTarget(A); gl.setClearColor(0, open ? 0 : 1); gl.clear(); if (open) draw(hole, A); draw(panels, A); if (s.ring[2] > 0) draw(ring, A);
      add.children[0].material.uniforms.uK.value = s.weight ?? 1 / states.length; draw(add, B);
    }
    out.children[0].material.uniforms.uSeed.value = seed; out.children[0].material.uniforms.uStep.value.set(step[0] / 1276, -step[1] / 718); draw(out, null); return canvas; } };
}
