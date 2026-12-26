// The laptop in three.js: two rounded slabs with one hand-written material. The palm rest mirrors the screen by tracing the view ray onto the lid.
import * as THREE from '../vendor/three.module.js';
import { layer } from '../kit.js';
import { LID, DEPTH, THICK, LIDT, FOCAL } from './laptop-data.js';
import { PROFILES, RAYS } from './laptop-rays.js';
import { BODY_VERT, BODY_FRAG, FULL_VERT, COPY_FRAG, FINAL_FRAG } from './laptop-glsl.js';

const V3 = THREE.Vector3, M4 = THREE.Matrix4;
const slab = (h, depth, r) => { // rounded box: x -0.5..0.5, y 0..h, z 0..depth
  const s = new THREE.Shape(), x = .5; s.moveTo(-x + r, 0); s.lineTo(x - r, 0); s.absarc(x - r, r, r, -Math.PI / 2, 0); s.lineTo(x, h - r); s.absarc(x - r, h - r, r, 0, Math.PI / 2); s.lineTo(-x + r, h); s.absarc(-x + r, h - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, r); s.absarc(-x + r, r, r, Math.PI, Math.PI * 1.5);
  const b = .003, g = new THREE.ExtrudeGeometry(s, { depth: depth - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 12 }); g.translate(0, 0, b); return g; };
const spaced = (g, text, width, font) => { g.font = font; g.letterSpacing = '0px'; g.letterSpacing = `${(width - g.measureText(text).width) / text.length}px`; };
function label(w, h, paint) { const g = layer(w, h); paint(g); const t = new THREE.CanvasTexture(g.c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.NoColorSpace; return t; }
const nav = () => label(2048, Math.round(2048 * LID), (g) => { const k = 2048; g.fillStyle = '#fff'; spaced(g, 'aura', .053 * k, `800 ${.025 * k}px "Inter Tight"`); g.fillText('aura', .054 * k, .0495 * k); for (const [s, x, w] of [['light', .779, .031], ['studio', .834, .044], ['shop', .904, .036]]) { spaced(g, s, w * k, `600 ${.0178 * k}px "Inter Tight"`); g.fillText(s, x * k, .053 * k); } });
const disc = () => label(1024, 1024, (g) => { g.fillStyle = '#fff'; const k = 1024 / .36; spaced(g, 'aura', .247 * k, `650 ${.122 * k}px "Inter Tight"`); g.fillText('aura', 512 - .1225 * k, 512 + .032 * k); });
const logo = () => label(1024, 512, (g) => { const k = 1024 / .4; g.fillStyle = 'rgb(236,230,222)'; spaced(g, 'VYX', .262 * k, `800 ${.137 * k}px "Inter Tight"`); g.fillText('VYX', 512 - .162 * k, 256 + .05 * k); g.fillStyle = 'rgb(222,150,60)'; g.beginPath(); g.arc(512 + .129 * k, 256 + .041 * k, .011 * k, 0, 7); g.fill(); });
const table = (w, h, at) => { const d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.set([...at(x, y), 255], (y * w + x) * 4); const t = new THREE.DataTexture(d, w, h); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const CODE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const corona = () => table(100, 6, (x, y) => [0, 2, 4].map((c) => parseInt(PROFILES[y].substr(x * 6 + c, 2), 16)));
const rays = () => { const t = table(240, 6, (x, y) => RAYS[y].map((s) => Math.round(CODE.indexOf(s[x]) / 61 * 255))); t.wrapS = THREE.RepeatWrapping; return t; };

const FLIP = new M4().makeScale(1, -1, -1); // measured space (y down, z away) to three's camera space
const basis = (y, z, at = [0, 0, 0]) => new M4().makeBasis(new V3(1, 0, 0), new V3(...y), new V3(...z)).setPosition(...at);
const BASE = basis([0, 0, -1], [0, 1, 0]), lidAt = (a) => basis([0, -Math.sin(a), -Math.cos(a)], [0, Math.cos(a), -Math.sin(a)]);
const poseAt = ([x, y, z, px, py, pz]) => { const v = new V3(x, y, z), a = v.length(); return new M4().makeRotationAxis(v.normalize(), a).setPosition(px, py, pz); };

export function studio() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.autoClear = false; renderer.setClearColor(0, 0);
  const camera = new THREE.PerspectiveCamera(2 * Math.atan(359 / FOCAL) * 180 / Math.PI, 1276 / 718, .05, 60), scene = new THREE.Scene();
  const shared = { uNav: { value: nav() }, uText: { value: disc() }, uLogo: { value: logo() }, uCorona: { value: corona() }, uRays: { value: rays() }, uDisc: { value: new THREE.Vector2() }, uSun: { value: 0 }, uStage: { value: 0 }, uPush: { value: 0 }, uMirror: { value: 0 }, uReach: { value: new THREE.Vector2() }, uDiscCol: { value: new V3() }, uBleach: { value: 0 }, uLidCol: { value: new V3() }, uTop: { value: new V3() }, uOpen: { value: 0 }, uEye: { value: new V3() }, uLit: { value: 0 }, uLogoOn: { value: 0 }, uF: { value: 0 }, uWord: { value: 0 }, uRim: { value: 0 }, uSlit: { value: 0 }, uNavOn: { value: 0 }, uSize: { value: new V3(LID, DEPTH, THICK) } };
  const mesh = (geometry, part) => { const m = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ vertexShader: BODY_VERT, fragmentShader: BODY_FRAG, uniforms: { ...shared, uPart: { value: part }, uCam: { value: new THREE.Matrix3() } }, side: THREE.DoubleSide })); m.matrixAutoUpdate = false; m.frustumCulled = false; scene.add(m); return m; };
  const base = mesh(slab(DEPTH, THICK, .03), 0), lid = mesh(slab(LID, LIDT, .03), 1); lid.geometry.translate(0, 0, -LIDT);
  const shot = new THREE.WebGLRenderTarget(1920, 1080, { samples: 4, colorSpace: THREE.NoColorSpace }), sum = new THREE.WebGLRenderTarget(1920, 1080, { type: THREE.HalfFloatType, depthBuffer: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), flat = new THREE.Scene(); flat.add(quad); quad.frustumCulled = false; const eye = new THREE.Camera();
  const copy = new THREE.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader: COPY_FRAG, uniforms: { uMap: { value: shot.texture }, uK: { value: 1 } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true });
  const final = new THREE.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader: FINAL_FRAG, uniforms: { uMap: { value: sum.texture }, uHaze: { value: 0 }, uWhite: { value: 0 }, uSeed: { value: 0 } }, depthTest: false, depthWrite: false });
  const place = (m, pose, local) => { m.matrix.copy(FLIP).multiply(pose).multiply(local); m.matrixWorldNeedsUpdate = true; m.material.uniforms.uCam.value.setFromMatrix4(new M4().copy(pose).multiply(local)); };
  return { canvas: renderer.domElement,
    corners(p, open, zoom) { const m = poseAt(p), l = new M4().copy(m).multiply(lidAt(open)); return [[-.5, 0, 0, l], [.5, 0, 0, l], [-.5, LID, 0, l], [.5, LID, 0, l], [-.5, 0, -DEPTH, m], [.5, 0, -DEPTH, m]].map(([x, y, z, k]) => { const v = new V3(x, y, z).applyMatrix4(k); return [v.x / v.z * FOCAL * zoom, v.y / v.z * FOCAL * zoom]; }); },
    draw(v) {
      const u = shared, col = (t, c) => t.value.set(...c).divideScalar(255); col(u.uLidCol, v.lid); col(u.uTop, v.top); u.uSun.value = v.sun; u.uStage.value = v.stage; u.uPush.value = v.push; u.uMirror.value = v.mirror; u.uReach.value.set(...v.reach); u.uSize.value.y = DEPTH + (v.reach[0] + v.reach[1]) / 2; col(u.uDiscCol, v.discCol); u.uBleach.value = v.bleach; u.uLit.value = v.lit; u.uLogoOn.value = v.logo; u.uF.value = v.f; u.uWord.value = v.word; u.uRim.value = v.rim; u.uSlit.value = v.slit; u.uNavOn.value = v.nav;
      renderer.setRenderTarget(sum); renderer.clear();
      for (const s of v.shots) { camera.zoom = s.zoom; camera.updateProjectionMatrix(); const p = poseAt(s.pose); place(base, p, BASE); place(lid, p, lidAt(s.open)); u.uOpen.value = s.open; u.uDisc.value.set(...s.disc); u.uEye.value.set(0, 0, 0).applyMatrix4(new M4().copy(p).invert());
        renderer.setRenderTarget(shot); renderer.clear(); renderer.render(scene, camera); quad.material = copy; copy.uniforms.uK.value = 1 / v.shots.length; renderer.setRenderTarget(sum); renderer.render(flat, eye); }
      quad.material = final; final.uniforms.uHaze.value = v.haze; final.uniforms.uWhite.value = v.white; final.uniforms.uSeed.value = v.f * .37 % 7; renderer.setRenderTarget(null); renderer.clear(); renderer.render(flat, eye); } };
}
