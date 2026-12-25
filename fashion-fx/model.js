// The subject: a clay mannequin in two outfits (long coat + visor, puffer + beanie), a watch, and the studio lights.
import * as T from './vendor/three.module.js';
export { T };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const noise = (x, y) => Math.sin(x * 3.1 + Math.sin(y * 2.3) * 1.7) * .5 + Math.sin(y * 4.7 + Math.sin(x * 1.9) * 2.1) * .5;

function smoothScalp(pos, I, n) { // the generated mesh has pinholes in the scalp; relax everything above the brow
  const sum = new Float32Array(n * 3), cnt = new Uint16Array(n);
  for (let it = 0; it < 24; it++) {
    sum.fill(0); cnt.fill(0);
    for (let i = 0; i < I.length; i += 3) for (let e = 0; e < 3; e++) { const a = I[i + e], b = I[i + (e + 1) % 3]; for (let c = 0; c < 3; c++) { sum[a * 3 + c] += pos[b * 3 + c]; sum[b * 3 + c] += pos[a * 3 + c]; } cnt[a]++; cnt[b]++; }
    for (let i = 0; i < n; i++) { const k = .6 * sm(.79, .85, pos[i * 3 + 1]); if (k && cnt[i]) for (let c = 0; c < 3; c++) pos[i * 3 + c] += k * (sum[i * 3 + c] / cnt[i] - pos[i * 3 + c]); }
  }
}
export async function loadHead() { // assets/head.bin: [vertices, indices] then int16 positions, int8 normals, uint16 indices
  const b = await (await fetch('assets/head.bin')).arrayBuffer(), [n, m] = new Uint32Array(b, 0, 2), pad = (k) => Math.ceil(k / 4) * 4, geo = new T.BufferGeometry();
  const P = new Int16Array(b, 8, n * 3), I = new Uint16Array(b, 8 + pad(n * 6) + pad(n * 3), m), S = .5281147658824921 / 32767;
  const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = P[i * 3] * S; pos[i * 3 + 1] = P[i * 3 + 1] * S + .5281; pos[i * 3 + 2] = P[i * 3 + 2] * S - .0131; }
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); smoothScalp(pos, I, n); const keep = []; for (let i = 0; i < m; i += 3) if (pos[I[i] * 3 + 1] > .285 && pos[I[i + 1] * 3 + 1] > .285) keep.push(I[i], I[i + 1], I[i + 2]); geo.setIndex(keep); geo.deleteAttribute('normal'); /* the stored int8 normals would round the sums to zero */ geo.computeVertexNormals(); return geo; // the collarbones stay under the clothes
}
// surface(u around 0..1 starting at the back, v 0..1) => [x, y, z]
function surface(fn, nu, nv, closed = true) {
  const p = [], uv = [], id = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...fn(i / nu, j / nv)); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; id.push(a, b, c, b, d, c); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(id); geo.computeVertexNormals();
  if (closed) { const n = geo.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z); n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  return geo;
}
// body profile: [y, half width, half depth, z centre]
const PROF = [[.342, .2, .212, -.072], [.27, .212, .222, -.075], [.195, .25, .235, -.082], [.13, .37, .25, -.1], [.06, .55, .268, -.11], [-.02, .67, .287, -.11], [-.14, .745, .31, -.1], [-.4, .775, .335, -.08], [-.8, .75, .35, -.06], [-1.5, .74, .36, -.05]];
const prof = (v) => { const x = v * (PROF.length - 1), i = Math.min(PROF.length - 2, Math.floor(x)), k = x - i, a = PROF[Math.max(0, i - 1)], b = PROF[i], c = PROF[i + 1], d = PROF[Math.min(PROF.length - 1, i + 2)];
  return b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k ** 3)); };
const ring = (v, u, add = 0) => { const [y, w, d, z] = prof(v), a = u * Math.PI * 2, s = Math.sin(a), c = -Math.cos(a), e = .86; return [Math.sign(s) * Math.abs(s) ** e * (w + add), y, z + Math.sign(c) * Math.abs(c) ** e * (d + add)]; };

export function makeFigure(headGeo) {
  const M = {
    skin: new T.MeshStandardMaterial({ color: '#8a847e', roughness: .5 }),
    coat: new T.MeshStandardMaterial({ color: '#35353a', roughness: .5 }),
    puff: new T.MeshPhysicalMaterial({ color: '#26262a', roughness: .38, clearcoat: .3, clearcoatRoughness: .4 }),
    knit: new T.MeshStandardMaterial({ color: '#3c3c40', roughness: .95 }),
    lens: new T.MeshPhysicalMaterial({ color: '#060607', roughness: .09, clearcoat: 1, clearcoatRoughness: .04, side: T.DoubleSide }),
    steel: new T.MeshStandardMaterial({ color: '#d6d8dc', metalness: .8, roughness: .3 }),
  };
  const fig = new T.Group(), head = new T.Group(), A = new T.Group(), B = new T.Group(), HA = new T.Group(), HB = new T.Group();
  const mesh = (g, m, p) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  mesh(headGeo, M.skin, head); head.add(HA, HB); const neck = new T.Group(); neck.add(head); fig.add(neck, A, B);
  // outfit A: smooth coat, standing collar with a rolled lip, long soft folds
  const coat = (u, v) => { const f = noise(u * 11, v * 7) * .014 * sm(.12, .5, v) * (1 - Math.exp(-(((u - .5) / .05) ** 2))) + Math.sin(u * 40 + v * 5) * .004 * sm(.3, .8, v); return ring(v, u, .012 + f + .012 * Math.exp(-(((v - .02) / .03) ** 2))); };
  mesh(surface(coat, 220, 160), M.coat, A); mesh(surface((u, v) => { const p = ring(.0 + v * .12, u, -.006); return [p[0] * .97, p[1] - .004, p[2] * .97]; }, 120, 12), M.coat, A).material = new T.MeshStandardMaterial({ color: '#0d0d0e', roughness: .9, side: T.BackSide });
  // front zip on the coat: two rows of teeth, tape and a puller
  const tooth = new T.BoxGeometry(.0135, .0055, .009), teeth = new T.InstancedMesh(tooth, M.steel, 180), m4 = new T.Matrix4(); let k = 0;
  const front = (v, add) => { const p = coat(.5, v); return [p[1], p[2] + add]; };
  let v = .015; for (let i = 0; i < 90; i++) { const [y, z] = front(v, .004); while (v < .69 && y - front(v, 0)[0] < .0092) v += .0004; for (const s of [-1, 1]) { m4.makeTranslation(s * .0058, y + (s > 0 ? .0046 : 0), z); teeth.setMatrixAt(k++, m4); } } teeth.castShadow = true; A.add(teeth);
  mesh(surface((u, v) => { const [y, z] = front(.012 + v * .67, .0005); return [(u - .5) * .05, y, z]; }, 2, 90, false), new T.MeshStandardMaterial({ color: '#070708', roughness: .8, side: T.DoubleSide }), A);
  const [py, pz] = front(.2, .012), pull = new T.Group(); pull.position.set(0, py, pz); mesh(new T.BoxGeometry(.03, .034, .014), M.steel, pull); const tab = new T.Shape(); tab.absellipse(0, 0, .013, .038, 0, 7); const hole = new T.Path(); hole.absellipse(0, .014, .006, .014, 0, 7, true); tab.holes.push(hole);
  const tm = mesh(new T.ExtrudeGeometry(tab, { depth: .005, bevelSize: .002, bevelThickness: .002, bevelSegments: 3, curveSegments: 24 }), M.steel, pull); tm.position.set(0, -.05, .006); A.add(pull);
  // visor: one curved shield with a nose notch, a steel bridge line and arms back to the ears
  const EY = .727, visor = new T.Group(), RX = .256, RZ = .33, cz = -.02, span = 1.16;
  const shell = (off) => (u, v) => { const a = (u - .5) * 2 * span, x = Math.sin(a) * (RX + off), z = cz + Math.cos(a) * (RZ + off), t = Math.abs(u - .5) * 2, top = .05 - .016 * t ** 3, bot = -.062 + .04 * Math.exp(-((t / .12) ** 2)) + .04 * t ** 2.4; return [x, EY + top + (bot - top) * v + .004 * Math.sin(v * Math.PI), z - .012 * (v - .5)]; };
  const lens = mesh(surface(shell(0), 120, 14, false), M.lens, visor); mesh(surface(shell(-.008), 120, 6, false), M.lens, visor);
  const edge = (v) => new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 61 }, (_, i) => new T.Vector3(...shell(-.003)(i / 60, v)))), 120, .0055, 8); mesh(edge(0), M.lens, visor); mesh(edge(1), M.lens, visor);
  for (const s of [-1, 1]) { const [x, , z] = shell(0)(.5 + s * .5, .5), c = new T.CatmullRomCurve3([[x, EY + .012, z], [x * 1.0, EY + .014, z - .05], [s * .252, EY + .004, -.03], [s * .243, EY - .04, -.1]].map((p) => new T.Vector3(...p))); mesh(new T.TubeGeometry(c, 40, .009, 10), M.lens, visor); const h = mesh(new T.BoxGeometry(.012, .03, .034), M.steel, visor); h.position.set(x * 1.012, EY + .012, z - .012); h.rotation.y = s * .25; }
  HA.add(visor);
  // outfit B: puffer (quilted tubes) and a ribbed beanie
  const q = (v) => Math.abs(Math.sin(Math.PI * (v < .33 ? v / .11 : 3 + (v - .33) / .085))) ** .55;
  mesh(surface((u, v) => ring(v, u, .012 + (.024 + .04 * sm(.2, .5, v)) * q(v) + (noise(u * 22, v * 26) * .006 + noise(u * 44, v * 18) * .004) * sm(.12, .4, v)), 260, 340), M.puff, B);
  mesh(surface((u, v) => { const a = u * Math.PI * 2, ph = v * 1.7, r = Math.sin(Math.min(ph, 1.62)), rib = 1 + .014 * Math.sin(u * Math.PI * 2 * 58), cuff = v > .72 ? .017 * sm(.72, .76, v) : 0; return [Math.sin(a) * (.258 * r * rib + cuff), .815 + .3 * Math.cos(ph) - .02 * Math.cos(a), -.026 - Math.cos(a) * (.326 * r * rib + cuff)]; }, 464, 70), M.knit, HB);
  // chain on the puffer
  const link = new T.TorusGeometry(.0175, .0052, 10, 24), n = 92, chain = new T.InstancedMesh(link, M.steel, n), qn = new T.Quaternion(), e = new T.Euler(); chain.castShadow = true;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, y = .17 - .1 * (.5 + .5 * Math.cos(a)); let v = 0; while (prof(v)[0] > y) v += .002; const [x, , z] = ring(v, .5 - i / n, .012 + .024 + .04 * sm(.2, .5, v) + .012); e.set(i % 2 ? 1.35 : .2, a, 1.4 * Math.sin(a) * .3); qn.setFromEuler(e); m4.compose(new T.Vector3(x, y, z), qn, new T.Vector3(1, 1.25, 1)); chain.setMatrixAt(i, m4); } B.add(chain);
  return { fig, neck, head, visor, lens, teeth, pull, M, outfit(o) { A.visible = HA.visible = o === 'A'; B.visible = HB.visible = o === 'B'; } };
}

export function makeWatch(M) {
  const w = new T.Group(), black = new T.MeshPhysicalMaterial({ color: '#0b0b0c', roughness: .3, clearcoat: .6 }), add = (g, m, z = 0, rx = Math.PI / 2) => { const o = new T.Mesh(g, m); o.rotation.x = rx; o.position.z = z; o.castShadow = o.receiveShadow = true; w.add(o); return o; };
  add(new T.CylinderGeometry(.5, .52, .16, 96), M.steel); add(new T.TorusGeometry(.475, .034, 20, 120), M.steel, .085, 0);
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#0c0c0d'; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512);
  for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); g.fillStyle = i % 5 ? '#77787c' : '#f4f4f2'; g.fillRect(i % 5 ? -2 : -9, -480, i % 5 ? 4 : 18, i % 5 ? 26 : 92); g.restore(); } g.strokeStyle = '#232326'; g.lineWidth = 2; for (let r = 60; r < 380; r += 14) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const dial = add(new T.CircleGeometry(.45, 96), new T.MeshStandardMaterial({ map: t, roughness: .5 }), .083, 0);
  const hand = (l, wd, z, m) => { const p = new T.Group(), o = new T.Mesh(new T.BoxGeometry(wd, l, .008), m); o.position.y = l / 2 - .05; p.add(o); p.position.z = z; w.add(p); return p; };
  const h = hand(.29, .032, .095, M.steel), mi = hand(.41, .022, .105, M.steel), s = hand(.47, .008, .115, new T.MeshBasicMaterial({ color: '#ff3a1c' }));
  add(new T.CylinderGeometry(.03, .03, .05, 24), M.steel, .1); add(new T.CylinderGeometry(.045, .045, .09, 24), M.steel).position.set(.56, 0, 0); w.children.at(-1).rotation.set(0, 0, Math.PI / 2);
  const strap = surface((u, v) => { const a = (v - .5) * 5.3, x = (u - .5) * .56; return [x * (1 - .12 * Math.abs(v - .5) * 2), Math.sin(a) * .74, -.62 + Math.cos(a) * .62]; }, 6, 90, false), sm2 = new T.Mesh(strap, new T.MeshStandardMaterial({ color: '#151516', roughness: .7, side: T.DoubleSide })); sm2.castShadow = sm2.receiveShadow = true; w.add(sm2);
  return { w, dial, set(sec) { s.rotation.z = -sec * Math.PI / 30; mi.rotation.z = -.9 - sec * .002; h.rotation.z = 1.05; } };
}

export function makeLights(scene, R) { // softboxes baked into an environment, one shadowed key, two rims
  const env = new T.Scene(); env.background = new T.Color('#050506'); const box = (x, y, z, w, h, i) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); env.add(o); };
  box(-6, 2, 3, 3, 8, 9); box(6, 1.5, 0, 1.2, 8, 6); box(0, 7, 1, 6, 2, 5); box(1.5, .5, 7, .5, 5, 3); box(-1.5, 1, 8, 3, 3, 1.1);
  const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(env, .01).texture;
  const key = new T.DirectionalLight('#fff', 1), rimL = new T.DirectionalLight('#fff', 1), rimR = new T.DirectionalLight('#fff', 1); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -1.1, right: 1.1, top: 1.3, bottom: -1, near: .5, far: 9 }); key.shadow.bias = -.0006; key.shadow.normalBias = .012; key.shadow.radius = 4;
  rimL.position.set(-3, 1.4, -2.4); rimR.position.set(3, 1.2, -2.2); scene.add(key, key.target, rimL, rimR);
  return (o) => { key.position.set(...(o.keyAt || [-2.6, 2, 2.6])).normalize().multiplyScalar(4.5); key.position.y += .4; key.target.position.set(0, .4, 0); key.intensity = o.key ?? 4; rimL.intensity = o.rimL ?? 1.5; rimR.intensity = o.rimR ?? 2; scene.environmentIntensity = o.env ?? .35; };
}
