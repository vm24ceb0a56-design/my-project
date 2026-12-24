// Parts of the sewing shot: knitted cloth, twisted stitches, needle light and the painted chrome of the presser foot.
import * as T from './vendor/three.module.js';
import { canvas, hash, cl, smooth, lerp } from './kit.js';
export const BW = 2.4, PITCH = .196, TOP = .22;
export const tex = (c) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
export function rope() { // knitted cable ribs: overlapping bundles of soft fibre, two per rib, as colour and as height
  const S = 1536, RB = 4, w = S / RB, a = canvas(S, S), b = canvas(S, S), c = a.getContext('2d'), h = b.getContext('2d'), step = 96, u = 1.5;
  c.fillStyle = '#050506'; c.fillRect(0, 0, S, S); h.fillStyle = '#000'; h.fillRect(0, 0, S, S); c.lineCap = h.lineCap = 'round';
  for (let r = 0; r < RB; r++) for (let i = -2; i < S / step + 3; i++) for (const side of [-1, 1]) {
    const seed = r * 97 + ((i + 16) % 16) * 7 + (side + 1) * 31, x = (r + .5) * w, y = i * step + (side > 0 ? step / 2 : 0), n0 = hash(seed * 1.3);
    for (let k = 0; k < 74; k++) {
      const q = (k + .5) / 74 * 2 - 1, n = hash(seed + k * 3.3), m = hash(seed + k * 7.1), lift = Math.sqrt(1 - q * q * .97), wob = (n - .5) * 24 * u;
      const x0 = x - side * 20 * u + wob, y0 = y + (84 + q * 32) * u, x1 = x + side * (70 + n * 16) * u, y1 = y + (16 + q * 44 + (m - .5) * 14) * u, x2 = x + side * (96 + n * 26 + (m - .5) * 22) * u, y2 = y + (-58 + q * 30 + (hash(seed + k * 9.7) - .5) * 18) * u + wob * .8;
      const v = lift * (.32 + m * m * .95) * (.82 + n0 * .3), L = c.createLinearGradient(x0, y0, x2, y2), H = h.createLinearGradient(x0, y0, x2, y2), z = lift * 225;
      L.addColorStop(0, `rgb(${16 * v},${16 * v},${17 * v})`); L.addColorStop(.5, `rgb(${122 * v},${116 * v},${110 * v})`); L.addColorStop(1, `rgb(${28 * v},${27 * v},${27 * v})`);
      H.addColorStop(0, `rgb(${z * .7},${z * .7},${z * .7})`); H.addColorStop(.45, `rgb(${z},${z},${z})`); H.addColorStop(1, `rgb(${z * .25},${z * .25},${z * .25})`);
      for (const [p, s, lw] of [[h, H, 8], [c, L, 1.5 + n * 1.7]]) { p.strokeStyle = s; p.lineWidth = lw; p.beginPath(); p.moveTo(x0, y0); p.quadraticCurveTo(x1, y1, x2, y2); p.stroke(); }
    }
  }
  let i = 1; const rnd = () => hash(i++ * 1.37); c.lineWidth = 1.1; // loose hairs
  for (let k = 0; k < 2600; k++) { const x = rnd() * S, y = rnd() * S; c.strokeStyle = `rgba(158,148,136,${rnd() * .27})`; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (rnd() - .5) * 90, y + (rnd() - .5) * 70, x + (rnd() - .5) * 120, y + (rnd() - .5) * 120); c.stroke(); }
  const s = canvas(S, S), q = s.getContext('2d'); q.filter = 'blur(9px)'; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) q.drawImage(b, dx, dy); // smooth bundles
  const t = canvas(S, S), p = t.getContext('2d'); p.filter = 'blur(1.1px)'; p.drawImage(a, 0, 0); return [t, s, a]; // soft fibres: hard ones sparkle when the cloth moves
}
export function fibre() { // fine diagonal filaments on the thread
  const c = canvas(256, 256), q = c.getContext('2d'); q.fillStyle = '#c4c4c4'; q.fillRect(0, 0, 256, 256); q.lineCap = 'round';
  for (let i = -10; i < 42; i++) { const n = (i + 40) % 8, v = 170 + hash(n * 3.1 + 1) * 48 | 0; q.strokeStyle = `rgb(${v},${v},${v})`; q.lineWidth = 5 + hash(n * 5.3) * 4; q.beginPath(); q.moveTo(-32, i * 8 - 8); q.lineTo(288, i * 8 + 72); q.stroke(); } // repeats without a seam
  return c;
}
const merge = (gs) => { const g = new T.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) { const l = gs.map((q) => q.attributes[n].array), a = new Float32Array(l.reduce((s, x) => s + x.length, 0)); let o = 0; l.forEach((x) => { a.set(x, o); o += x.length; }); g.setAttribute(n, new T.BufferAttribute(a, n === 'uv' ? 2 : 3)); } let base = 0; const ix = []; gs.forEach((q) => { for (const i of q.index.array) ix.push(i + base); base += q.attributes.position.count; }); g.setIndex(ix); return g; };
function ply(phase, turns, orbit, tube, dx = 0, dy = 0, seed = 0) { // one strand, from the far edge over the top into the cloth at the near edge
  class C extends T.Curve { getPoint(u, o = new T.Vector3()) {
    const v = u * 2 - 1, e = Math.min(1, (1 - Math.abs(v)) / .2), y = TOP * (.6 + .4 * (1 - v * v)) - .4 * (1 - Math.sqrt(1 - (1 - e) ** 2)), wob = .5 * Math.sin(u * 5 + seed * 2.1) + .35 * Math.sin(u * 11.3 + seed * 4.7), a = (u + .06 * wob) * turns * Math.PI * 2 + phase;
    return o.set(Math.cos(a) * orbit + v * .1 + dx + .012 * wob, y + Math.sin(a) * orbit * .8 + dy, v * BW / 2);
  } }
  return new T.TubeGeometry(new C(), 110, tube, 10, false);
}
export function stitch(i) { // one of the differently twisted stitches; valleys and diving ends are painted darker
  const turns = [2.1, 3, 1.6, 2.6, 3.4][i], p0 = hash(i * 3.7) * 6.28, g = merge([ply(p0, turns, .034, .07, 0, 0, i), ply(p0 + Math.PI, turns, .034, .07, 0, 0, i), ply(0, 0, 0, .08, PITCH / 2, -.085), ply(0, 0, 0, .08, -PITCH / 2, -.085)]);
  const p = g.attributes.position.array, c = new Float32Array(p.length);
  for (let k = 0; k < p.length; k += 3) { const side = Math.abs(p[k] - p[k + 2] / (BW / 2) * .1) / (PITCH / 2), v = (1 - .74 * smooth(cl((side - .4) / .6))) * (.42 + .58 * smooth(cl((p[k + 1] + .2) / .4))); c[k] = v; c[k + 1] = c[k + 2] = v * v; }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  const fp = new Float32Array(p.length), fn = new Float32Array(p.length), top = (v) => .1 + TOP * (.55 + .45 * (1 - v * v)) - .6 * Math.max(0, (Math.abs(v) - .35) / .65) ** 3.2; // the same stitch melted into a smooth, slightly scalloped strip
  for (let k = 0; k < p.length; k += 3) { const v = cl(p[k + 2] / (BW / 2), -1, 1), x = cl(p[k] - v * .1, -PITCH * .62, PITCH * .62), d = (top(cl(v + .01, -1, 1)) - top(cl(v - .01, -1, 1))) / (.01 * BW) * .3, l = Math.hypot(1, d); /* lit as if it were flatter: no crease along the middle */ fp[k] = x + v * .1; fp[k + 1] = top(v); fp[k + 2] = p[k + 2] * (1.01 - .035 * (x / PITCH / .5) ** 2); fn[k + 1] = 1 / l; fn[k + 2] = -d / l; }
  g.setAttribute('flatP', new T.BufferAttribute(fp, 3)); g.setAttribute('flatN', new T.BufferAttribute(fn, 3)); return g;
}
export function meltable(mat) { // instance attribute "melt": 1 = smooth ribbon, 0 = twisted stitch
  mat.onBeforeCompile = (s) => { const C = T.ShaderChunk;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float melt; attribute vec3 flatP, flatN; varying float vMelt, vNear; varying vec2 vCell; float toward() { return flatP.z * sign(instanceMatrix[2][2]); } float melted() { return melt * (1. - 1.3 * (1. - melt) * smoothstep(-.3, 1., toward())); }').replace('#include <beginnormal_vertex>', 'vMelt = melted(); vec3 objectNormal = normalize(mix(normal, flatN, vMelt));').replace('#include <begin_vertex>', 'vMelt = melted(); vNear = smoothstep(-.9, 1.1, toward()); vec3 transformed = mix(position, flatP, vMelt); vCell = (instanceMatrix * vec4(flatP, 1.)).xz;').replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb = mix(vColor.rgb, instanceColor.rgb, melted());\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vMelt, vNear; varying vec2 vCell;
float cell(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float scales(vec2 p) { vec2 i = floor(p), u = fract(p); u = u * u * (3. - 2. * u); return mix(mix(cell(i), cell(i + vec2(1., 0.)), u.x), mix(cell(i + vec2(0., 1.)), cell(i + 1.), u.x), u.y); }`).replace('#include <map_fragment>', 'diffuseColor *= mix(texture2D(map, vMapUv), vec4(.78, .78, .78, 1.), vMelt);').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1. - vMelt * (.1 + .3 * vNear); float grain = scales(vCell * vec2(7.5, 6.)); diffuseColor.rgb *= 1. + vMelt * .46 * (grain - .5); diffuseColor.rgb += vMelt * (1. - .85 * vNear) * clamp(vColor.b - 1., 0., 1.) * vec3(.0, .11, .11);').replace('#include <normal_fragment_maps>', C.normal_fragment_maps.replace('dHdxy_fwd()', 'dHdxy_fwd() * (1. - vMelt)') + '\nvec2 lump = vec2(scales(vCell * vec2(7.5, 6.) + vec2(.25, 0.)) - grain, scales(vCell * vec2(7.5, 6.) + vec2(0., .25)) - grain); normal = normalize(normal + vMelt * .9 * vec3(lump, 0.));'); };
  return mat;
}
// needle: a round chrome bar painted across its width (x: -1 left edge, 1 right edge): three wide, uneven, soft reflections
const CHROME = [[-1, 10, 11, 16], [-.92, 40, 46, 62], [-.84, 214, 222, 240], [-.7, 252, 252, 255], [-.62, 150, 154, 170], [-.54, 26, 25, 31], [-.45, 90, 22, 10], [-.37, 190, 58, 30], [-.3, 40, 18, 16], [-.22, 116, 106, 96], [-.06, 206, 196, 180], [.1, 255, 250, 238], [.24, 214, 202, 184], [.32, 60, 52, 48], [.4, 14, 12, 15], [.5, 20, 22, 30], [.57, 150, 160, 186], [.64, 246, 248, 255], [.76, 190, 198, 220], [.83, 40, 44, 60], [.92, 14, 14, 20], [1, 6, 6, 10]];
export const CORD = [[-1, 84, 14, 2], [-.7, 176, 40, 10], [-.35, 244, 78, 28], [-.1, 255, 158, 112], [.15, 250, 96, 44], [.55, 206, 50, 14], [.85, 122, 24, 4], [1, 70, 10, 0]];
export function needleSkin(stops = CHROME) {
  const c = canvas(512, 32), q = c.getContext('2d'), map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace;
  const m = new T.MeshMatcapMaterial({ matcap: map, transparent: true, toneMapped: false, fog: false });
  m.userData.across = { value: new T.Vector2(1, 0) };
  m.onBeforeCompile = (s) => { s.uniforms.across = m.userData.across; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 across;').replace('vec4 matcapColor', 'uv = vec2(dot(uv - .5, across) + .5, .5);\nvec4 matcapColor').replace('#include <opaque_fragment>', 'diffuseColor.a = 1. - smoothstep(.88, 1., abs(uv.x - .5) / .495);\n#include <opaque_fragment>'); }; // edges melt into the dark, a little out of focus
  m.userData.paint = (slide, k) => { const L = q.createLinearGradient(0, 0, 512, 0); for (const [x, ...v] of stops) { const u = x + slide * (1 - x * x) * (1 + .6 * Math.sin(x * 5)); L.addColorStop(cl((u + 1) / 2), `rgb(${v.map((n) => Math.min(255, n * k) | 0)})`); } q.fillStyle = L; q.fillRect(0, 0, 512, 32); map.needsUpdate = true; };
  return m;
}
// ---- presser foot: chrome painted round the section of the bar (v) and along it (u)
const RAMP = [[0, 6, 7, 11], [.04, 60, 76, 112], [.09, 118, 128, 158], [.14, 146, 146, 158], [.17, 52, 50, 56], [.2, 14, 12, 13], [.235, 20, 17, 16], [.25, 250, 226, 184], [.3, 236, 208, 166], [.4, 158, 134, 106], [.47, 206, 184, 150], [.495, 255, 244, 220], [.51, 26, 24, 28], [.55, 12, 12, 16], [.61, 120, 136, 176], [.66, 60, 70, 98], [.7, 16, 14, 18], [.75, 40, 14, 10], [1, 6, 7, 11]];
function chrome(streaks) {
  const c = canvas(1024, 256), q = c.getContext('2d'), L = q.createLinearGradient(0, 256, 0, 0); for (const [v, ...k] of RAMP) L.addColorStop(v, `rgb(${k})`); q.fillStyle = L; q.fillRect(0, 0, 1024, 256);
  q.globalCompositeOperation = 'multiply'; const H = q.createLinearGradient(0, 0, 1024, 0); for (let i = 0; i <= 24; i++) { const v = lerp(1 - streaks, 1, .5 + .5 * Math.sin(i * 1.05 + 1.4 * Math.sin(i * .63))) * 255 | 0; H.addColorStop(i / 24, `rgb(${v},${v},${v})`); } q.fillStyle = H; q.fillRect(0, 0, 1024, 256);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t;
}
function bar(path, w, h, steps, map, up) { // rounded bar along a path; v starts at the lower edge of the side wall that faces -normal
  const pos = [], uv = [], ix = [], M = 64, sec = []; let len = 0;
  for (let k = 0; k <= M; k++) { const a = (k / M) * 2 * Math.PI - Math.PI * .75 - Math.PI * .5, p = 3.4, c = Math.cos(-a), s = Math.sin(-a); sec.push([Math.sign(c) * Math.abs(c) ** (2 / p) * w / 2, Math.sign(s) * Math.abs(s) ** (2 / p) * h / 2]); }
  for (let i = 0; i <= steps; i++) { const [o, n, b] = path(i / steps); sec.forEach(([x, y], k) => { pos.push(o.x + n.x * x + b.x * y, o.y + n.y * x + b.y * y, o.z + n.z * x + b.z * y); uv.push(i / steps, k / M); }); }
  for (let i = 0; i < steps; i++) for (let k = 0; k < M; k++) { const a = i * (M + 1) + k, b = a + M + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return new T.Mesh(g, map);
}
function endFrame(mat) { // hollow end: a rounded frame with a dark, slightly red inside
  const G = new T.Group(), box = (w, h, r) => { const s = new T.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return s; };
  const o = box(.27, .17, .06); o.holes.push(box(.23, .13, .04)); const c = canvas(128, 128), q = c.getContext('2d'), L = q.createLinearGradient(0, 128, 128, 0); L.addColorStop(0, '#2a303c'); L.addColorStop(.35, '#0b0b10'); L.addColorStop(.6, '#7a2c1c'); L.addColorStop(.75, '#1a0a0a'); L.addColorStop(1, '#a9b2c4'); q.fillStyle = L; q.fillRect(0, 0, 128, 128);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.repeat.set(2.1, 3.7); t.offset.set(.5, .5);
  G.add(new T.Mesh(new T.ExtrudeGeometry(o, { depth: .1, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 3, curveSegments: 8 }), [mat('#d3dcea'), mat('#3f4858')]), new T.Mesh(new T.ShapeGeometry(box(.24, .14, .04)), new T.MeshBasicMaterial({ map: t }))); G.children[0].position.z = -.05; G.children[1].position.z = -.02; return G;
}
export function foot() {
  const G = new T.Group(), r = 1.18 * BW + .2, a0 = -14 * Math.PI / 180, a1 = 140 * Math.PI / 180, V = (...p) => new T.Vector3(...p), mats = [], mat = (c) => { const m = new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, toneMapped: false, fog: false }); mats.push([m, m.color.clone()]); return m; }, skin = (s, c = '#ffffff') => { const m = mat(c); m.map = chrome(s); return m; };
  G.add(bar((u) => { const a = lerp(a0, a1, u); return [V(Math.cos(a) * r, 0, -Math.sin(a) * r), V(Math.cos(a), 0, -Math.sin(a)), V(0, 1, 0)]; }, .42, .3, 150, skin(.5)));
  for (const [a, s] of [[a1, 1], [a0, -1]]) { const cap = endFrame(mat); cap.position.set(Math.cos(a) * r, 0, -Math.sin(a) * r); cap.rotation.y = a + (s > 0 ? Math.PI : 0); G.add(cap); }
  G.userData.arms = [[[1.32, .1, -2.78], [1.32, .22, -3.02], [1.26, .8, -3.2], [1.2, 1.6, -3.35], [1.1, 2.6, -4.2], [1, 4.2, -6]], [[.25, .1, -3], [.2, .3, -3.3], [.16, .9, -3.6], [.05, 1.6, -3.75], [-.1, 2.6, -4.6], [-.2, 4.2, -6.4]]].map((pts) => { // the arm sits where each shot shows it
    const c = new T.CatmullRomCurve3(pts.map((p) => V(...p))), X = V(1, 0, 0), arm = bar((u) => { const t = c.getTangent(u); return [c.getPoint(u), X.clone(), t.clone().cross(X).negate().normalize()]; }, .56, .16, 70, skin(.6, '#d3dcf6')); G.add(arm); return arm; });
  G.userData.expose = (k) => mats.forEach(([m, c]) => m.color.copy(c).multiplyScalar(k)); G.position.y = .55; return G;
}
