// The shoe, modelled in 3D, so its turn over the sole is a real turn. Own design: no real maker's shape, stripe or name.
import * as THREE from './vendor/three.module.js';
import { canvas, cl, lerp, markPath } from './kit.js';
import { LEN, X, half, SHAPES, upper } from './last.js';

export const SPAN = 4.75; // world units across one picture
const TOP = 2.4;

function grid(nu, nv, at, uv) {
  const pos = [], tex = [], ix = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const p = at(i / nu, j / nv); pos.push(...p); tex.push(...uv(p, i / nu, j / nv)); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const side = (p) => [(p[0] + LEN / 2) / LEN, p[1] / TOP], plan = (p) => [(p[0] + LEN / 2) / LEN, .5 + p[2] / 2];
const crowd = (t) => .5 - .5 * Math.cos(Math.PI * t); // more points at both ends, where the outline is round
function texture(w, h, draw) { const c = canvas(w, h), g = c.getContext('2d'); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

function sideArt(o) {
  return texture(2048, 1152, (g, w, h) => {
    const at = (u, y) => [u * w, h - (y / TOP) * h], line = (pts, close) => { g.beginPath(); pts.forEach((p, i) => { const [x, y] = at(p[0], p[1]); if (!i) g.moveTo(x, y); else if (p.length === 4) { const [a, b] = at(p[2], p[3]); g.quadraticCurveTo(a, b, x, y); } else g.lineTo(x, y); }); if (close) g.closePath(); };
    g.fillStyle = o.upper; g.fillRect(0, 0, w, h);
    const panel = (pts, col, stitch) => { g.save(); g.shadowColor = o.seam; g.shadowBlur = 9; line(pts, true); g.fillStyle = col; g.fill(); g.restore(); g.strokeStyle = o.seam; g.lineWidth = 3; line(pts, true); g.stroke(); if (stitch) { g.setLineDash([7, 6]); g.lineWidth = 2; g.save(); g.clip(); g.lineWidth = 22; g.setLineDash([]); g.strokeStyle = col; g.stroke(); g.setLineDash([7, 6]); g.lineWidth = 2; g.strokeStyle = o.seam; line(pts, true); g.stroke(); g.restore(); } };
    if (o.knit) { g.fillStyle = o.knit; for (let y = 0; y < h; y += 13) for (let x = (y / 13) % 2 ? 0 : 9; x < w * .74; x += 18) { g.beginPath(); g.ellipse(x, y, 5.4, 2.9, -.5, 0, 7); g.fill(); } }
    // toe box, eye stay, quarter, heel counter
    panel([[-.02, .2], [-.02, 1.3], [.06, 1.3], [.2, .98, .15, 1.2], [.31, .62, .28, .84], [.33, .2]], o.toe ?? o.panel, true);
    panel([[.33, 1.02], [.4, 1.02, .36, .98], [.6, 1.36, .5, 1.12], [.66, 1.9], [.5, 1.9], [.3, 1.2]], o.panel, true);
    panel([[.8, .2], [.815, .92, .8, .7], [.9, 1.3, .83, 1.2], [1.02, 1.5], [1.02, .2]], o.heel ?? o.panel, true);
    g.fillStyle = o.seam; for (const [u, y] of [[.36, 1.12], [.405, 1.2], [.45, 1.3], [.495, 1.4], [.54, 1.51], [.585, 1.62]]) { const [x, yy] = at(u, y); g.beginPath(); g.arc(x, yy, 9, 0, 7); g.fill(); }
    if (o.mark) { const [x, y] = at(.668, .98); for (const [r, c] of [[1, o.mark]]) { g.save(); g.translate(x, y); g.scale(1.03, 1); g.rotate(.32); g.beginPath(); markPath(g, 0, 0, 316 * r); g.fillStyle = c; g.fill(); g.restore(); } }
  });
}
function treadArt(o) {
  return texture(1024, 512, (g, w, h) => {
    g.fillStyle = o.tread; g.fillRect(0, 0, w, h); g.strokeStyle = o.groove; g.lineWidth = 5;
    for (const [cx, cy, n] of [[.25, .5, 11], [.83, .5, 8]]) for (let r = 1; r <= n; r++) { g.beginPath(); g.ellipse(cx * w, cy * h, r * 19, r * 15.5, 0, 0, 7); g.stroke(); }
    for (let x = .47; x < .66; x += .022) { g.beginPath(); g.moveTo(x * w, h * .1); g.quadraticCurveTo((x + .02) * w, h * .5, x * w, h * .9); g.stroke(); }
  });
}

export function build(o) {
  const S = SHAPES[o.shape], G = new THREE.Group(), mat = (color, x = {}) => new THREE.MeshStandardMaterial({ color, roughness: .62, metalness: 0, side: THREE.DoubleSide, ...x }), add = (g, m) => { const k = new THREE.Mesh(g, m); G.add(k); return k; };
  const art = mat('#ffffff', { map: sideArt(o), roughness: o.gloss ?? .55 });
  for (const s of [1, -1]) add(grid(96, 26, (a, b) => upper(S, crowd(a), b, s), side), art);
  // the lining: from the edge down into the shoe
  const lining = mat(o.lining, { roughness: .95 });
  for (const s of [1, -1]) add(grid(50, 8, (a, b) => { const u = lerp(.34, 1, Math.sin(a * Math.PI / 2)), p = upper(S, u, 1, s); return [p[0] * (1 - .02 * b), lerp(p[1], .62, b), p[2] * lerp(.97, 1.12, b)]; }, side), lining);
  add(grid(40, 8, (a, b) => { const u = lerp(.34, .985, a); return [X(u), .64, lerp(half(u, 1), -half(u, -1), b) * .8]; }, plan), mat(o.insole ?? o.lining, { roughness: 1 }));
  // the sole: a wall that bulges a little, and the tread under it
  const wall = (k) => [[0, .955], [.05, 1], [.3, S.bulge], [.72, S.bulge * .995], [.93, S.bulge * .975], [1, S.bulge * .93], [1.0, .9]][k], bands = 6;
  const soleMat = o.sole2 ? texture(512, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, o.sole); q.addColorStop(.52, o.sole); q.addColorStop(.56, o.sole2); q.addColorStop(1, o.sole2); g.fillStyle = q; g.fillRect(0, 0, w, h); }) : texture(512, 256, (g, w, h) => { g.fillStyle = o.sole; g.fillRect(0, 0, w, h); if (o.foxing) { g.fillStyle = o.foxing; g.fillRect(0, h * .72, w, h * .28); } g.fillStyle = o.line; g.fillRect(0, h * .2, w, 4); g.fillRect(0, h * .7, w, 3); for (let x = 0; x < w; x += 5) g.fillRect(x, h * .8, 1.6, h * .15); });
  for (const s of [1, -1]) add(grid(96, bands * 3, (a, b) => { const u = crowd(a), f = b * bands, i = Math.min(bands - 1, Math.floor(f)), A = wall(i), B = wall(i + 1), t = f - i, k = lerp(A[0], B[0], t), w = lerp(A[1], B[1], t), y0 = S.lift(u), y = y0 + (S.sole(u) + .03 - y0) * k, stretch = lerp(1, w, .3); return [X(u) * stretch, y, s * half(u, s) * w]; }, (p, a, b) => [(p[0] + LEN / 2) / LEN, b]), mat('#ffffff', { map: soleMat, roughness: o.soleRough ?? .5 }));
  add(grid(96, 10, (a, b) => { const u = crowd(a); return [X(u) * .98, S.lift(u) - .012 + .02 * Math.abs(b - .5), lerp(half(u, 1), -half(u, -1), b) * .955]; }, plan), mat('#ffffff', { map: treadArt(o), roughness: .8 }));
  // padded collar, tongue, laces, pull loop
  const tube = (pts, r, m, n = 80) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 10, false), m), collar = [];
  for (let i = 0; i <= 26; i++) { const u = lerp(.63, 1, Math.sin((i / 26) * Math.PI / 2)), p = upper(S, u, 1, 1); collar.push([p[0], p[1], p[2]]); }
  for (let i = 25; i >= 0; i--) { const u = lerp(.63, 1, Math.sin((i / 26) * Math.PI / 2)), p = upper(S, u, 1, -1); collar.push([p[0], p[1], p[2]]); }
  tube(collar, .062, mat(o.collar ?? o.panel), 140);
  const soft = mat(o.tongue ?? o.panel, { roughness: .8 }), ridge = (a) => { const u = lerp(.335, .655, a); return [X(u) + .03 * a, lerp(S.top(.335) - .02, S.tongue, a ** 1.12)]; };
  for (const d of [0, 1]) add(grid(90, 24, (i, b) => { const a = 1 - (1 - i) ** 2, [x, y] = ridge(a), z = b * 2 - 1, w = lerp(.17, .37, a), end = cl((a - .74) / .26), tip = Math.sqrt(1 - end * end), rim2 = 1 - z * z, th = d * (.06 + .27 * a) * tip * rim2; return [x + th * .72, y - .07 * z * z - th * .7, z * w * tip]; }, side), soft);
  const lace = mat(o.lace ?? o.panel, { roughness: .85 });
  for (let i = 0; i < 7; i++) { const u = .355 + i * .04, v = u + .022, a = upper(S, u, .955, 1), b = upper(S, v, .955, -1), my = Math.max(a[1], b[1]) + .1, mx = (a[0] + b[0]) / 2 - .03; for (const f of [1, -1]) tube([[a[0], a[1] + .012, f * a[2]], [lerp(a[0], mx, .55), lerp(a[1], my, .8), f * a[2] * .55], [mx, my, 0], [lerp(b[0], mx, .55), lerp(b[1], my, .8), -f * Math.abs(b[2]) * .55], [b[0], b[1] + .012, f * b[2]]], .034, lace, 26); }
  if (S.loop) { const p = upper(S, 1, 1, 1), x = p[0] - .06, y = p[1]; tube([[x - .06, y - .05, 0], [x - .08, y + .22, 0], [x + .02, y + .33, 0], [x + .1, y + .2, 0], [x + .06, y - .12, 0]], .03, mat(o.line), 40); }
  const pivot = new THREE.Group(); G.position.y = -(o.pivot ?? .98); pivot.add(G); return pivot;
}

const COURT = { shape: 'court', upper: '#fbfbfb', panel: '#f7f7f8', toe: '#e9e9eb', seam: 'rgba(120,120,128,.55)', sole: '#d2d2d5', line: '#c4c4c8', tread: '#e2e2e4', groove: '#bdbdc2', lining: '#dcdce0', mark: '#070608', lace: '#f4f4f5' };
export const MODELS = {
  court: COURT, green: { ...COURT, mark: '#1f8a55', foxing: '#2f9c66', line: '#8fbda5' }, navy: { ...COURT, mark: '#27305f', foxing: '#2c3563', line: '#a9adc4' }, red: { ...COURT, mark: '#d2394b' },
  runner: { shape: 'runner', upper: '#060508', knit: '#111014', panel: '#070609', heel: '#040305', seam: 'rgba(70,70,76,.6)', sole: '#f1f1f3', sole2: '#0c0a0e', soleRough: .24, line: '#c9c9cd', tread: '#222126', groove: '#111013', lining: '#0b0a0d', lace: '#161518', mark: null, pivot: 1.05 },
  ridge: { shape: 'chunk', upper: '#eceded', knit: '#dcdcdf', panel: '#f5f5f6', seam: 'rgba(120,120,128,.6)', sole: '#eeeeef', line: '#c9c9cd', tread: '#dddde0', groove: '#aaaaae', lining: '#d2d2d6', lace: '#ededf0', mark: null, pivot: 1.02 },
  ridgeDark: { shape: 'chunk', upper: '#3b3c40', knit: '#26272a', panel: '#48494d', seam: 'rgba(16,16,18,.7)', sole: '#5b5c60', line: '#8f9094', tread: '#303135', groove: '#1c1d20', lining: '#2c2d30', lace: '#5a5b60', mark: null, pivot: 1.02 },
};

let gl = null; const built = {}, stills = new Map();
function studio() {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setClearColor(0, 0); r.setPixelRatio(1);
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-SPAN / 2, SPAN / 2, SPAN / 2, -SPAN / 2, .1, 20); cam.position.z = 8;
  scene.add(new THREE.HemisphereLight('#ffffff', '#d6d6dc', 1.7)); for (const [x, y, z, i] of [[-2.2, 5, 4.2, 1.35], [4, 2.4, 3, .42], [0, -3, 4, .3]]) { const l = new THREE.DirectionalLight('#ffffff', i); l.position.set(x, y, z); scene.add(l); }
  return { r, scene, cam, size: 0 };
}
// One picture of the shoe, `size` pixels square, turned by `deg` about its long axis. `blur` is how far it turns while the shutter is open.
export function shoe(name, deg, size, blur = 0) {
  const still = blur < .3 && Math.abs(deg % 360) < .05, id = `${name} ${size}`; if (still && stills.has(id)) return stills.get(id);
  gl ??= studio(); if (gl.size !== size) { gl.r.setSize(size, size, false); gl.size = size; } built[name] ??= build(MODELS[name]); const m = built[name]; gl.scene.add(m);
  const n = blur < .3 ? 1 : Math.min(16, Math.max(3, Math.ceil(blur / 2.2))), out = canvas(size, size), g = out.getContext('2d'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 / n;
  for (let i = 0; i < n; i++) { m.rotation.x = (-(deg + (n > 1 ? (i / (n - 1) - .5) * blur : 0)) * Math.PI) / 180; gl.r.render(gl.scene, gl.cam); g.drawImage(gl.r.domElement, 0, 0); }
  gl.scene.remove(m); if (still) stills.set(id, out); return out;
}
