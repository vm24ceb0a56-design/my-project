// The only true 3D: a laptop on ribbed panels (camera solved from the reference's corners) and a homography warp for flat art in perspective.
import * as T from './vendor/three.module.js';
import { LIGHT } from './floorlight.js';
import { W, H, canvas, on, lerp, key, seg, smooth, hash, cl, g, rr, lin, rad, SANS } from './kit.js';
const R = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.outputColorSpace = T.SRGBColorSpace; R.shadowMap.enabled = false;
const tex = (c, srgb = true) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

// ---- warp: src drawn so its corners land on quad [tl,tr,br,bl] ----
const WS = new T.Scene(), WC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), wm = new T.ShaderMaterial({ transparent: true, depthTest: false, uniforms: { m: { value: null }, h: { value: new T.Matrix3() } },
  vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `uniform sampler2D m;uniform mat3 h;void main(){vec3 p=h*vec3(gl_FragCoord.x,${H}.-gl_FragCoord.y,1.);vec2 u=p.xy/p.z;vec4 c=vec4(0.);if(p.z>0.&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)c=texture2D(m,vec2(u.x,1.-u.y));gl_FragColor=c;}` });
WS.add(new T.Mesh(new T.PlaneGeometry(2, 2), wm));
function square2quad([[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, a = (dx3 * dy2 - dx2 * dy3) / d, b = (dx1 * dy3 - dx3 * dy1) / d;
  return new T.Matrix3().set(x1 - x0 + a * x1, x3 - x0 + b * x3, x0, y1 - y0 + a * y1, y3 - y0 + b * y3, y0, a, b, 1);
}
const cache = new Map();
export function warp(src, quad, rect) { // rect: the part of src (px) that maps onto the quad, so art outside it extends in the same plane
  let t = cache.get(src); if (!t) { t = tex(src, false); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.premultiplyAlpha = true; cache.set(src, t); } t.needsUpdate = true;
  const h = square2quad(quad).invert(); if (rect) { const [x, y, w, k] = rect; h.premultiply(new T.Matrix3().set(w / src.width, 0, x / src.width, 0, k / src.height, y / src.height, 0, 0, 1)); }
  wm.uniforms.m.value = t; wm.uniforms.h.value.copy(h); wm.premultipliedAlpha = true; wm.blending = T.NoBlending; R.setClearColor(0, 0); R.outputColorSpace = T.LinearSRGBColorSpace; R.render(WS, WC); R.outputColorSpace = T.SRGBColorSpace; return R.domElement;
}

// ---- laptop ----
const A = [-71.7862, 79.7433, 214.9119, -.2862, -.3175, .0094, 12.0025, .2523], Z = [17.0418, 79.4448, 238.8151, -.2714, .0763, -.0137, 12, .1966];
const scene = new T.Scene(), cam = new T.PerspectiveCamera(12, W / H, 10, 2000); let built = null;
function floorTex() { // ribbed panels: long planks with a bright lip and a dark groove, plus dust
  const c = canvas(4096, 4096); on(c.getContext('2d'), () => {
    g.fillStyle = '#2e2c31'; g.fillRect(0, 0, 4096, 4096);
    for (let i = 0; i < 32; i++) { const x = i * 128; g.fillStyle = lin(x, 0, x + 128, 0, [0, '#1b1a1e'], [.05, '#4c4a50'], [.09, '#333136'], [.55, '#2d2b30'], [.86, '#35333a'], [.9, '#5c5961'], [.93, '#211f24'], [1, '#0c0b0e']); g.fillRect(x, 0, 128, 4096); }
    for (let i = 0; i < 9; i++) for (let j = 0; j < 32; j++) { const y = i * 480 + (j % 3) * 150; g.fillStyle = 'rgba(8,7,10,.65)'; g.fillRect(j * 128 + 10, y, 104, 3); g.fillStyle = 'rgba(190,186,200,.12)'; g.fillRect(j * 128 + 10, y + 3, 104, 2); }
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${hash(i) > .5 ? '215,210,222' : '0,0,0'},${hash(i * 3) * .06})`; g.fillRect(hash(i * 5) * 4096, hash(i * 7) * 4096, 1 + hash(i) * 2, 2 + hash(i * 11) * 22); }
  }); return c;
}
function keysTex() { const c = canvas(1424, 992); on(c.getContext('2d'), () => {
  g.fillStyle = lin(0, 0, 1424, 992, [0, '#6e6c72'], [.5, '#8b898f'], [1, '#77757b']); g.fillRect(0, 0, 1424, 992); g.fillStyle = '#0b0b0d'; rr(170, 60, 1084, 440, 10); g.fill();
  const rows = [14, 14, 14, 13, 12, 9]; rows.forEach((n, r) => { const h = r ? 70 : 44, y = 68 + (r ? 50 + (r - 1) * 76 : 0), w = 1072 / n; for (let i = 0; i < n; i++) { const wide = r === 5 && i === 4; g.fillStyle = '#1d1c20'; rr(176 + i * w, y, w - 7, h, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(176 + i * w + w / 2 - 7, y + h / 2 - 5, wide ? 0 : 8, 9); } });
  g.fillStyle = 'rgba(0,0,0,.14)'; rr(440, 560, 544, 380, 14); g.fill(); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; g.stroke(); g.fillStyle = 'rgba(0,0,0,.35)'; rr(600, 982, 224, 14, 6); g.fill(); }); return c; }
function build(screen) {
  const W2 = 17.8, D = 12.4, HH = 23.5, Y = 1.1, fl = tex(floorTex()); fl.wrapS = fl.wrapT = T.RepeatWrapping;
  // the floor is lit by three soft slanted light bars, written straight into its shader
  const fm = new T.ShaderMaterial({ uniforms: { m: { value: fl }, r: { value: .3 }, L: { value: null } }, vertexShader: 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `uniform sampler2D m,L;uniform float r;varying vec3 p;
    void main(){float cs=cos(r),sn=sin(r);vec2 q=vec2(p.x*cs-p.z*sn,p.x*sn+p.z*cs);vec3 c=pow(texture2D(m,vec2(q.x/235.,q.y/150.)).rgb,vec3(1.));
    float b=texture2D(L,gl_FragCoord.xy/vec2(1920.,1080.)).r;
    float sh=1.-.6*smoothstep(1.2,.9,max(abs(p.x)/${W2.toFixed(2)},abs(p.z-1.)/${D.toFixed(2)}));gl_FragColor=vec4(b*sh*1.24*pow(c/.045,vec3(.5))*vec3(1.,.985,1.02),1.);}` });
  const floor = new T.Mesh(new T.PlaneGeometry(420, 420), fm); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const metal = new T.MeshBasicMaterial({ color: '#4a484e' }), front = new T.MeshBasicMaterial({ color: '#8d8b92' }), top = new T.MeshBasicMaterial({ map: tex(keysTex()) });
  const base = new T.Mesh(new T.BoxGeometry(W2 * 2, .9, D * 2), [metal, metal, top, metal, front, metal]); base.position.y = Y - .45; scene.add(base);
  const lid = new T.Group(); lid.position.set(0, Y, -D); scene.add(lid);
  const shape = (w, h, r) => { const s = new T.Shape(); s.moveTo(-w, 0); s.lineTo(w, 0); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); return s; };
  const add = (geo, mat, z) => { const m = new T.Mesh(geo, mat); m.position.z = z; lid.add(m); return m; };
  add(new T.ShapeGeometry(shape(W2, HH, 1.1), 24), new T.MeshBasicMaterial({ color: '#77747d' }), 0); add(new T.ShapeGeometry(shape(W2 - .13, HH - .13, 1), 24), new T.MeshBasicMaterial({ color: '#050407' }), .05);
  const st = tex(screen), sg = new T.PlaneGeometry(W2 * 2 - 1.1, HH - 1.6); const s = add(sg, new T.MeshBasicMaterial({ map: st, toneMapped: false }), .1); s.position.y = HH / 2 + .1;
  built = { fm, lid, st, metal, front, top };
}
// the light field: cubic upsample of the measured grid, blended between its key frames
const LC = canvas(256, 144), LS = canvas(16, 9), LK = Object.keys(LIGHT).map(Number); let LT = null;
function light(f) {
  let i = 0; while (i < LK.length - 2 && f > LK[i + 1]) i++; const k = cl((f - LK[i]) / (LK[i + 1] - LK[i])), c = LS.getContext('2d'), d = c.createImageData(16, 9);
  LIGHT[LK[i]].forEach((v, j) => { d.data.fill(lerp(v, LIGHT[LK[i + 1]][j], k), j * 4, j * 4 + 3); d.data[j * 4 + 3] = 255; }); c.putImageData(d, 0, 0);
  const o = LC.getContext('2d'); o.imageSmoothingQuality = 'high'; o.filter = 'blur(5px)'; o.drawImage(LS, -4, -4, 264, 152); o.filter = 'none'; if (!LT) LT = tex(LC, false); LT.needsUpdate = true; return LT;
}
export function laptop(f, screen) {
  if (!built) build(screen); const k = smooth(seg(f, 150, 395)) * .5 + seg(f, 176, 380) * .5, p = A.map((a, i) => lerp(a, Z[i], k));
  cam.position.set(p[0], p[1], p[2]); cam.rotation.set(p[3], p[4], p[5], 'YXZ'); cam.fov = p[6]; cam.zoom = key(f, [[176, 1.067], [178, 1.015], [181, .97], [184, .948], [187, .936], [205, .935], [300, .985], [380, 1]]); cam.setViewOffset(W, H, 0, key(f, [[176, 0], [181, 15], [187, 20], [300, 5], [380, 0]]), W, H); cam.updateProjectionMatrix(); built.lid.rotation.x = -p[7];
  built.fm.uniforms.L.value = light(f); built.fm.uniforms.r.value = 0;
  built.top.color.setScalar(lerp(1.36, .86, k)); built.front.color.set('#8d8b92').multiplyScalar(lerp(.95, .8, k)); built.st.needsUpdate = true; R.setClearColor('#030205', 1); R.render(scene, cam); return R.domElement;
}
