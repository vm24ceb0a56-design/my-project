import * as THREE from './vendor/three.module.js';
import { Soup, FOCAL } from './soup.js';
import { drawPanel, lightsAt } from './panel.js';
import { drawShards, BREAK as BREAK_AT } from './shards.js';
import { curve } from './curve.js';
import { drawTitle } from './title.js';
import { GLASS_VERT, GLASS_FRAG, FULL_VERT, BRIGHT_FRAG, BLUR_FRAG, FINAL_FRAG } from './shaders.js';

const W = 1440, H = 1800, BREAK = BREAK_AT - 1e-3;
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), preserveDrawingBuffer: true, antialias: false });
renderer.setSize(W, H, false); renderer.autoClear = true; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const target = (w, h, samples = 0) => new THREE.WebGLRenderTarget(w, h, { samples, depthBuffer: false });
const camera = (x0, y0, w, h) => { const c = new THREE.PerspectiveCamera(); c.position.z = FOCAL; const n = .1, f = 1e4; // off-axis view of the pixel box (x0, y0, w, h)
  c.projectionMatrix.makePerspective((x0 - 360) / FOCAL * n, (x0 + w - 360) / FOCAL * n, (450 - y0) / FOCAL * n, (450 - y0 - h) / FOCAL * n, n, f); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); return c; };

const glass = new THREE.ShaderMaterial({ vertexShader: GLASS_VERT, fragmentShader: GLASS_FRAG, uniforms: { L: { value: new Array(19).fill(1) }, uMask: { value: 0 } },
  depthTest: false, depthWrite: false, side: THREE.DoubleSide, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
const soup = new Soup(glass), scene = new THREE.Scene(); scene.add(soup.mesh);
const view = camera(0, 0, 720, 900), wideView = camera(-240, -240, 1200, 1380);
const rt = { glass: target(W, H, 4), mask: target(200, 230), maskB: target(200, 230), bright: target(240, 300), glow: target(240, 300), wide: target(240, 300), tmp: target(240, 300) };

const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fullScene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; fullScene.add(quad);
const pass = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader, uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])), depthTest: false, depthWrite: false });
const bright = pass(BRIGHT_FRAG, { map: rt.glass.texture, uRight: 0 }), blur = pass(BLUR_FRAG, { map: null, step1: new THREE.Vector2(), sigma: 1 });
const run = (material, to) => { quad.material = material; renderer.setRenderTarget(to); renderer.render(fullScene, flat); };
function blurInto(from, tmp, to, sx, sy) { // sizes as a share of the picture
  blur.uniforms.sigma.value = 1; blur.uniforms.map.value = from.texture; blur.uniforms.step1.value.set(sx, 0); run(blur, tmp);
  blur.uniforms.map.value = tmp.texture; blur.uniforms.step1.value.set(0, sy); run(blur, to);
}
const title = new THREE.CanvasTexture(await drawTitle()); title.premultiplyAlpha = true; title.generateMipmaps = false; title.minFilter = THREE.LinearFilter;
const final = pass(FINAL_FRAG, { glass: rt.glass.texture, shadow: rt.mask.texture, glow: rt.glow.texture, wide: rt.wide.texture, title, uGlow: 1, uWide: .05, uHaze: 0 });
renderer.setClearColor(0x000000, 0);

// Glow strength over time, and the extra spill past the right edge while the round light burns there (both measured).
const glowAt = curve([0, .4, .8, 1.5, 1.8, 2.5, 2.62, 2.6333, 3, 4.3], [.33, .4, .4, .58, .66, .72, .72, .9, .9, .9]);
const rightAt = curve([1.7, 1.767, 1.833, 1.933, 2.167, 2.267, 2.333, 2.433, 2.5, 2.62, 2.6333, 2.9, 4.3], [0, .15, .7, 1.3, 1, .35, .2, 0, 0, 0, .7, 0, 0]);

window.DUR = 4.3;
window.render = (t) => {
  soup.begin(); if (t < BREAK) { drawPanel(soup, t); glass.uniforms.L.value = lightsAt(t); } else drawShards(soup, t); soup.end();
  glass.uniforms.uMask.value = 1; renderer.setRenderTarget(rt.mask); renderer.render(scene, wideView); blurInto(rt.mask, rt.maskB, rt.mask, 67 / 1200, 67 / 1380);
  glass.uniforms.uMask.value = 0; renderer.setRenderTarget(rt.glass); renderer.render(scene, view);
  final.uniforms.uGlow.value = glowAt(t); final.uniforms.uHaze.value = t < BREAK ? 0 : .085 + .04 * Math.exp((BREAK - t) * 8); bright.uniforms.uRight.value = rightAt(t);
  run(bright, rt.bright); blurInto(rt.bright, rt.tmp, rt.glow, 45 / 720, 45 / 900); blurInto(rt.bright, rt.tmp, rt.wide, 120 / 720, 120 / 900);
  run(final, null);
};
window.render(0); window.READY = true;
