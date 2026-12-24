// Frames 368-462: the needle lays satin stitches. Real 3D: every stitch is a two-ply twisted thread, the band turns on a circle.
// World: the seam ends at the origin and runs along +X, "far" side of the band is -Z. The cloth turns under the needle.
import * as T from './vendor/three.module.js';
import { canvas, hash, key, key2, cl, seg, lerp, smooth } from './kit.js';
import { BW, PITCH, rope, fibre, stitch, meltable, needleSkin, CORD, foot as chromeFoot, tex } from './sewkit.js';
const R = 6.2, N = 70, KINDS = 5;
function studio(renderer) { // dark room with a few light panels, seen in the chrome
  const s = new T.Scene(), add = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new T.Color('#050507'); for (const [a, w, k, c] of [[10, .8, 9, '#ffffff'], [55, 1.6, 3.4, '#ffe9cf'], [98, .5, 8, '#ffffff'], [150, 1.4, 2.4, '#ffd8b0'], [200, .8, 7, '#e8f0ff'], [250, 1.7, 2.6, '#ffe2c4'], [300, .6, 8, '#ffffff'], [335, 1.2, 1.6, '#c8d8ff']]) add(c, k, w, 9, Math.sin(a * Math.PI / 180) * 7, 2.2, Math.cos(a * Math.PI / 180) * 7); add('#ffe7c4', 6, 6, 2, 1, 9, -6); add('#ffffff', 6, .7, 5, -5, 8, -2); add('#ffe0b8', 1.1, 5, 3, 4, 8, 3); add('#ffffff', 7, 1.4, 9, 8, 3, 3); add('#cfe0ff', 5, 1.2, 9, -8, 3, 4); add('#ffd9b8', 3, 9, 1.2, 0, 5, 9); add('#a01808', .35, 12, 12, -2, -6, 2); add('#ffffff', 3, 1, 6, -5, 4, -8);
  const p = new T.PMREMGenerator(renderer), e = p.fromScene(s, .012).texture; p.dispose(); return e;
}
const BLACK = new T.Color('#020305');
export let W; // built once, on first use
function build() {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, canvas: canvas(1920, 1080) }); renderer.setSize(1920, 1080, false); renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 16 / 9, .1, 60); s.background = BLACK; s.fog = new T.Fog('#03060c', 7.4, 12.5); s.environment = studio(renderer); s.environmentIntensity = .55;
  const [rc, rh, rs] = rope(), map = tex(rc), hm = tex(rh), sharp = tex(rs); map.colorSpace = sharp.colorSpace = T.SRGBColorSpace; for (const t of [map, hm, sharp]) { t.repeat.set(5.7, 5.7); }
  const pl = new T.PlaneGeometry(17, 17, 420, 420); pl.rotateX(-Math.PI / 2); const cloth = new T.Mesh(pl, new T.MeshStandardMaterial({ color: new T.Color(.88, .96, 1.36), map, bumpMap: hm, bumpScale: 9, displacementMap: hm, displacementScale: .42, displacementBias: -.36, roughness: .95, envMapIntensity: .25 })); cloth.receiveShadow = true;
  cloth.rotation.y = -50 * Math.PI / 180; cloth.position.set(0, 0, -R); const turn = new T.Group(); turn.position.z = R; turn.add(cloth); s.add(turn);
  const fb = tex(fibre()); fb.repeat.set(16, 1); const red = new T.MeshPhysicalMaterial({ color: '#ee2c06', roughness: .46, map: fb, bumpMap: fb, bumpScale: 3, sheen: 1, sheenColor: new T.Color('#ff9a55'), sheenRoughness: .35, envMapIntensity: .6 });
  const thread = meltable(red.clone()); thread.vertexColors = true; const st = Array.from({ length: KINDS }, (_, i) => { const geo = stitch(i); geo.setAttribute('melt', new T.InstancedBufferAttribute(new Float32Array(N), 1)); const m = new T.InstancedMesh(geo, thread, N); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; s.add(m); return m; });
  const needle = new T.Group(), steel = needleSkin();
  const lathe = new T.Mesh(new T.LatheGeometry([[0, 0], [.01, .03], [.03, .2], [.066, .5], [.112, .95], [.128, 1.5], [.13, 9]].map((p) => new T.Vector2(...p)), 48), steel); needle.add(lathe); s.add(needle);
  const cord = needleSkin(CORD); cord.map = fb; const free = new T.Mesh(new T.BufferGeometry(), cord); free.frustumCulled = false; s.add(free); // the thread above the eye
  const foot = chromeFoot(); s.add(foot);
  const loose = new T.Mesh(new T.BufferGeometry(), red); loose.frustumCulled = false; s.add(loose);
  const keyL = new T.DirectionalLight('#fff0e0', 3), blue = new T.DirectionalLight('#5f8fd8', .7), fill = new T.HemisphereLight('#ffd8cc', '#200806', .4); keyL.castShadow = true; keyL.shadow.mapSize.set(2048, 2048); const k = keyL.shadow.camera; k.left = k.bottom = -6; k.right = k.top = 6; k.near = .5; k.far = 24; keyL.shadow.bias = -.0015; keyL.shadow.normalBias = .02; keyL.shadow.radius = 4; s.add(keyL, blue, fill);
  return (W = { map, sharp, renderer, s, cam, turn, cloth, st, thread, needle, steel, cord, free, foot, loose, red, keyL, blue, fill });
}
// phase of the six-frame stitch cycle -> needle point: height and place across the band (-1 far edge, 1 near edge)
const LIFT = [[0, .98], [1, .34], [1.7, .06], [2, -.03], [2.4, .12], [3, .7], [3.4, .6], [3.8, -.25], [4.2, -.42], [5, -.3], [5.4, .4], [6, .98]], SIDE = [[0, -.32], [1, -.86], [1.7, -1], [2.3, -1], [3, -.45], [3.6, .85], [4, 1], [5, 1], [5.5, .5], [6, -.32]];
// camera: frame, azimuth and elevation in degrees, distance, where the end of the band sits on screen, needle lean
const CAM = {
a: [[368, -9, 36, 11, 1500, 20, 0], [369, -9, 35, 10.2, 1330, 110, 0], [370, -9, 33.5, 9.6, 1150, 205, 0], [371, -9, 31.5, 8.9, 1029, 304, 0], [372, -9.5, 29.5, 8, 868, 386, 0], [373, -11.5, 27.6, 6.95, 790, 402, 0], [374, -12, 27, 6.72, 775, 396, 0], [377, -11.5, 27, 6.72, 755, 386, 0], [388, -10, 27, 6.75, 758, 380, 0], [400, -8, 27, 6.75, 768, 374, 0]],
  b: [[400, 52, 70, 6.1, 751, 349, 40], [402, 48, 70, 6.1, 754, 362, 36], [405, 38, 71, 6.1, 762, 377, 30], [407, 24, 71, 6.1, 761, 372, 22.5], [409, 9, 71, 6.1, 760, 366, 14], [412, -7, 70, 6.2, 771, 405, 5], [415, -23, 68, 6.3, 762, 418, -1], [418, -35, 66, 6.4, 757, 419, -6], [422, -44, 64, 6.6, 760, 423, -24], [426, -48, 63, 6.7, 768, 424, -22], [430, -50, 62, 6.8, 762, 428, -14], [436, -51, 62, 6.8, 758, 430, -18]],
c: [[436, -36, 36, 8.1, 700, 415, 0], [445, -38, 36, 8.2, 692, 423, 0], [455, -41, 36, 8.3, 672, 425, 0], [463, -43, 36, 8.35, 655, 425, 0]],
};
const SWING = [[371, .15], [385, .05], [400, .1], [403, .15], [406, 1.15], [409, 1.3], [412, 1.7], [416, .9], [420, .2], [425, .6], [430, .75], [436, .6], [448, .7], [462, .6]]; // how far the thread above the eye hangs away from the needle
const D = Math.PI / 180, M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S3 = new T.Vector3(), C = new T.Color();
const MELTED = [[368, 0, 1], [369.4, -13, 4], [370, -13, 5], [371, -11, 6], [371.5, -7, 12], [372, -3, 24], [372.5, 3, 27], [373, 9, 34], [374, 26, 60], [374.5, 60, 99]]; // frame, stitches from the end that are fully twisted / still smooth ribbon
export function edge() { // screen place of both ends of the stitch j places back from the needle (camera as last set by sew)
  return (j) => { const a = j * PITCH / R, o = []; for (const e of [-1, 1]) { P.set(-(R - e * BW / 2) * Math.sin(a), e < 0 ? .06 : -.2, R - (R - e * BW / 2) * Math.cos(a)).project(W.cam); o.push((P.x + 1) / 2 * 1292 - 6, (1 - P.y) / 2 * 728 - 4); } return o; };
}
export function sew(f, part = '') { // renders frame f, returns the canvas; part 'back': no thread, 'band': only the thread, on glass
  const w = W || build(), band = part === 'band', shot = f < 400 ? 'a' : f < 436 ? 'b' : 'c', [az, el, d, px, py, lean] = key2(f, CAM[shot]), p = ((f % 6) + 6) % 6, laid = p >= 1.9, q = (f - 1.9) / 6, cyc = Math.floor(q) + 1; // a new stitch counts once the needle is back at the far edge
  const off = PITCH * (q - Math.floor(q)), total = cyc * PITCH + off;
  const pull = shot === 'a' ? .065 * (f - 384) * PITCH : 0, hit = p > 1.9 ? Math.exp(-(p - 1.9) / .7) * Math.min(1, (p - 1.9) / .25) : 0, calm = seg(f, 373, 376); // the cloth is tugged along; every stitch jolts the picture a little
  w.turn.rotation.y = (total + pull - 70 * PITCH) / R; // the cloth turns about the centre of the curve
  const n = Array(KINDS).fill(0), [m0, m1] = f < 374.5 ? key2(f, MELTED) : [99, 100];
  for (let j = 0; j < N; j++) { const a = (j * PITCH + off) / R, id = cyc - j; P.set(-R * Math.sin(a), 0, R - R * Math.cos(a)); E.set(0, a + (hash(id * 1.9) - .5) * .03 + (hash(id * 4.1) > .5 ? Math.PI : 0), 0); M.compose(P, Q.setFromEuler(E), S3.set(1, .9 + hash(id * 6.3) * .16, .985 + hash(id * 8.9) * .045)); const kind = Math.floor(hash(id * 5.17) * KINDS); const tone = lerp(.9 + hash(id * 2.7) * .16, 1, cl(m1 > 98 ? 0 : 1.2 * smooth(cl((j - m0) / (m1 - m0))))), wet = smooth(cl((j - m0) / (m1 - m0))); w.st[kind].geometry.attributes.melt.array[n[kind]] = wet; w.st[kind].setMatrixAt(n[kind], M); w.st[kind].setColorAt(n[kind]++, C.setRGB(tone * (1 - .1 * wet), tone * (1 - Math.min(.3, j * .012) * wet), tone * (1 + .85 * Math.exp(-((j / 11) ** 2)) * wet))); }
  w.st.forEach((m, i) => { m.count = n[i]; m.geometry.attributes.melt.needsUpdate = m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; });
  const cam = w.cam, A = az * D, B = el * D; cam.position.set(Math.sin(A) * Math.cos(B) * d, Math.sin(B) * d, Math.cos(A) * Math.cos(B) * d); cam.lookAt(0, .15, 0); cam.setViewOffset(1280, 720, 640 - px - calm * (4.4 * Math.sin(f * 2.5) + 1.6 * Math.sin(f * .83)), 360 - py - calm * (9 * hit + 3.4 * Math.sin(f * 2.2)), 1280, 720);
  const y = key(p, LIFT) + (shot === 'a' ? 3.4 * (1 - smooth(cl((f - 371) / 1))) : 0), z = key(p, SIDE) * BW / 2; w.needle.position.set(.17, y, z); w.needle.quaternion.setFromAxisAngle(cam.getWorldDirection(P).clone(), lean * D); const wide = shot === 'a' ? 1.95 : shot === 'b' ? key(f, [[400, .7], [405, .72], [409, .9], [412, 1.5], [418, 1.6], [436, 1.8]]) : 1.95; w.needle.scale.set(wide, .95, wide); w.needle.updateMatrixWorld();
  const lr = lean * D; for (const m of [w.steel, w.cord]) m.userData.across.value.set(Math.cos(lr), -Math.sin(lr)); w.steel.userData.paint(.07 * Math.sin(f * .9) + .05 * Math.sin(f * 2.3), shot === 'a' ? 1 : .95); w.cord.userData.paint(0, shot === 'a' ? 1 : .92);
  const X = new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).applyQuaternion(w.needle.quaternion), Y = new T.Vector3(0, 1, 0).applyQuaternion(w.needle.quaternion), Z = cam.getWorldDirection(new T.Vector3()).negate(), rad = .13 * wide, swing = key(f, SWING), flap = .05 * Math.sin(f * 1.1) + .03 * Math.sin(f * 2.7);
  const along = (h, out, front) => w.needle.position.clone().addScaledVector(Y, h * .95).addScaledVector(X, out).addScaledVector(Z, front);
  w.free.geometry.dispose(); w.free.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([along(.74, 0, 0), along(.69, rad * .3 + swing * .02, rad * .4), along(.82, rad * .55 + swing * .05, rad * .6), ...[1.15, 1.6, 2.2, 3, 4.2, 6, 9].map((h) => along(h, rad * lerp(.62, .88, cl(h - 1)) + (swing + flap) * (shot === 'b' ? .085 : .15) * smooth(cl((h - .75) / 2)), rad * .7))]), 90, shot === 'b' ? .03 : .068, 16);
  const eye = w.needle.localToWorld(new T.Vector3(-.02, .74, .03)), near = !laid || p > 4.6 || f < 371.9, from = near ? new T.Vector3(.1, .1, BW / 2 - .02) : new T.Vector3(-.02 - off, .16, -BW / 2 + .03), mid = from.clone().lerp(eye, .5); mid.y += near ? .1 : .16; mid.x += .06;
  w.loose.geometry.dispose(); w.loose.geometry = new T.TubeGeometry(new T.CatmullRomCurve3([from.clone().add(new T.Vector3(0, -.25, 0)), from, mid, eye]), 40, .072, 9);
  const [tint, gloss, glow, rough] = { a: ['#f63a0c', .85, '#ffb48c', .3], b: ['#f0330c', .8, '#ff8a70', .5], c: ['#ff4a34', 1.5, '#ff9a90', .48] }[shot]; for (const m of [w.red, w.thread]) { m.color.set(tint); m.sheen = gloss; m.sheenColor.set(glow); m.roughness = rough; }
  w.foot.userData.arms.forEach((arm, i) => { arm.visible = (shot === 'a') === (i === 0); });
  w.foot.visible = f > 369.5; w.foot.userData.expose(shot === 'a' ? 1.9 : shot === 'b' ? .95 : .72);
  const aside = shot === 'c' ? 18 * D : 0, ox = shot === 'c' ? .42 : 0; w.foot.rotation.y = aside; w.cloth.rotation.y = -50 * D + aside; w.foot.position.x = Math.cos(A) * ox; w.foot.position.z = -Math.sin(A) * ox; // the last shot sees the seam from another side than foot and cloth
  w.keyL.shadow.intensity = seg(f, 371.2, 373); w.st.forEach((m) => { m.visible = part !== 'back'; }); w.needle.visible = w.free.visible = part !== 'back'; w.loose.visible = part !== 'back';
  w.cloth.material.map = shot === 'b' ? w.sharp : w.map; w.cloth.material.colorWrite = !band; w.cloth.material.color.setRGB(...(shot === 'a' ? [.88, .96, 1.36] : shot === 'b' ? [1.12, 1.22, 1.72] : [1, 1.1, 1.6])); w.s.fog.near = band ? 90 : 7.4; w.s.fog.far = band ? 99 : 12.5; if (band) w.foot.visible = false; w.s.background = band ? null : BLACK;
  // light travels with the camera: low and warm for the first shot, broad and pink for the last
  const L = { a: [70, 34, 5.5, .7, .12], b: [40, 50, 4, .8, .3], c: [30, 46, 4.8, 1.5, .5] }[shot], la = (az + L[0]) * D, lb = L[1] * D; w.keyL.position.set(Math.sin(la + 1.2) * Math.cos(lb) * 10, Math.sin(lb) * 10, Math.cos(la + 1.2) * Math.cos(lb) * 10); w.keyL.intensity = L[2]; w.blue.intensity = L[3]; w.fill.intensity = L[4]; w.blue.position.set(-6, 3, -7);
  w.renderer.render(w.s, cam); return w.renderer.domElement;
}
