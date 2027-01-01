// Frames 679-750: the parcel tumbles onto the roller line, the next ones follow. Poses were solved from the corners
// of the boxes in the reference (one box length = 1 unit, camera 26.6 degrees), so camera space is the common frame.
import * as T from './vendor/three.module.js';
import { g, canvas, hash, key, key2, cl, seg, lerp, lin, rad, line, poly, on } from './kit.js';
import { label } from './label.js';
import { wipeEdge } from './wipe.js';
import { brand } from './outro.js';
import { tru, css } from './grade.js';
const DEEP = .705, HIGH = .322, D = Math.PI / 180, TAPE = [-.069, .045], LAB = [0, .182, .345, .239];
// frame, yaw, pitch, roll, x, y, z  (yaw about Y, then pitch, then roll)
const LINE1 = [[679, 0, 82, 0, 2.1, -.33, -2.2], [684, 3, 76, 4, 2.05, -.42, -2.2], [686, 4.4, 69, 7, 2, -.56, -2.25], [688, 6, 60, 9, 1.95, -.66, -2.35], [690, 6.5, 50, 10, 1.8, -.84, -2.6], [692.5, 8, 40, 10, 1.6, -1.7, -3], [696, 10, 25.5, 9.1, 1.4, -1.12, -3.2], [699, 12.06, 22.58, 9.05, 1.508, -.713, -3.393], [700, 13.04, 22.13, 9.07, 1.564, -.612, -3.48], [704, 17.02, 20.34, 9.22, 1.765, -.217, -3.839], [710, 23.9, 17.77, 10.49, 1.897, .138, -4.401], [717, 31.85, 16.04, 11.78, 1.936, .3, -4.998], [720, 35.92, 15.55, 13, 1.939, .364, -5.131], [722, 38.35, 15.45, 13.96, 1.937, .408, -5.185], [728, 42.22, 16.12, 16.76, 1.952, .532, -5.301], [736, 47.81, 17.64, 20.8, 1.984, .8, -5.56], [739.5, 49, 18, 21.6, 2, .87, -5.62]];
const LINE2 = [[739.5, 50.6, 18.5, 22, 2.14, .95, -6.24], [740, 50.45, 18.57, 22.08, 2.168, .976, -6.285], [745, 49, 20, 23.5, 2.43, 1.216, -6.65], [750, 48, 21, 24.4, 2.62, 1.39, -6.95]];
// first box: seen from the camera until 700, then riding with the line
const FREE = [[679, 0, 81.8, .6, .001, .134, -1.155], [680, 0, 81.82, .65, .002, .134, -1.159], [682, .4, 82, 1.2, .005, .136, -1.174], [684, 2, 77.49, 4.07, .007, .095, -1.272], [686, 3.6, 70.79, 7.17, .01, .039, -1.443], [688, 5, 61, 9.6, .013, -.021, -1.661], [690, 6, 50, 11.5, .016, -.078, -1.887], [693, 7.5, 39.18, 14.28, .025, -.134, -2.216], [696, 9.7, 30.6, 17.03, .03, -.075, -2.459], [698, 10.8, 26.5, 18.6, .028, .012, -2.61], [700, 11.8, 22.98, 19.82, .025, .08, -2.751]];
const REST = -2.08, GAP = -1.35;
const FALL1 = [[700, -1.5, .7, 11.4, -1.519, 1.029, .074], [702, -1.8, 0, 13.4, -1.65, .81, .08], [704, -2.5, -.6, 14.8, -1.79, .57, .06], [706, -3.6, -1, 15.6, -1.89, .31, .03], [707, -3.8, -1, 13.4, -1.95, .2, .02], [708, -3.6, -1.4, 8.1, -2, .078, .01], [709, -3, -2, 3, -2.05, .028, 0], [710, -2.4, -2.6, -.4, -2.085, .054, 0], [711, -2.2, -3, -2, -2.105, .1, 0], [712, -2, -3.4, -2.9, -2.118, .13, 0], [713, -1.7, -3.6, -3.8, -2.12, .13, 0], [714, -1.4, -3.4, -4.2, -2.118, .1, 0], [716, -.8, -2.2, -2.8, -2.1, .035, 0], [717.4, -.4, -1, -1, -2.09, .008, 0], [719, 0, 0, 0, -2.083, 0, 0], [721, 0, 0, 0, REST, 0, 0]];
const FALL2 = [[719, -3, 2, 17, -3.2, 1.3, 0], [722, -3, 2, 16.6, -3.32, .97, 0], [724, -3, 2.4, 15.6, -3.36, .79, 0], [726, -2.6, 2.4, 14.2, -3.37, .625, 0], [728, -2, 2.2, 12.6, -3.35, .47, 0], [731, -1.6, .4, 10.6, -3.38, .26, 0], [732.6, -.8, .4, 8.4, -3.4, .13, 0], [734, .3, .4, 3.2, -3.415, .02, 0], [735, 1, 0, -.6, -3.42, .012, 0], [736, .8, -.4, -1.6, -3.425, .03, 0], [737.4, .3, -.2, -.8, -3.43, .012, 0], [739, 0, 0, 0, -3.43, 0, 0]];
const kraft = (w, h, seed, ribs) => { const c = canvas(w, h); on(c.getContext('2d'), () => {
  g.fillStyle = '#e4a069'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { const x = hash(seed + i) * w, y = hash(seed + i * 1.7 + 9) * h, l = 10 + hash(seed + i * 2.3) * 60; line(x, y, x + l, y + (hash(i) - .5) * 3, hash(i * 3.7 + seed) > .5 ? 'rgba(255,214,170,.05)' : 'rgba(120,64,30,.055)', 1 + hash(i * 5) * 2); }
  if (ribs) for (let x = 0; x < w; x += 9) { const a = .1 + hash(x + seed) * .16; line(x, 0, x, h, `rgba(110,56,18,${a})`, 2.4); line(x + 3.6, 0, x + 3.6, h, `rgba(255,210,150,${a * .5})`, 1.6); }
}); return c; };
const tex = (c) => { const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 16; t.generateMipmaps = true; return t; };
const TW = 1500, TH = Math.round(TW * DEEP), px = (x) => (x + .5) * TW, pz = (z) => (z / DEEP + .5) * TH;
const basic = (map, o = {}) => new T.MeshBasicMaterial({ map, toneMapped: false, ...o });
let W, base;
// sun from the window on a box that rides the line: colour of the lid away from it and in it, centre of the patch (x, z) as seen in the reference
const SUN = { 0: [[125, 76, 32], [206, 136, 74], .42, .16], 1: [[122, 76, 34], [208, 138, 76], .42, .16], 2: [[122, 79, 38], [242, 172, 108], -.2, .4] };
const part = (c) => `rgb(${tru(...c).map((v, i) => Math.min(255, v / [228, 160, 105][i] * 255).toFixed(1))})`; // paint for 'multiply' over the bare board
function sunlit([dark, lit, cx, cz], k, up) {
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = k; g.setTransform(1.8, 0, 0, 1, px(cx), pz(cz)); const mixed = (t) => part(dark.map((v, i) => lerp(Math.min(240, v * up), lit[i], t))), R = TW * .76;
  g.fillStyle = g.createRadialGradient(0, 0, 0, 0, 0, R); for (const [s, t] of [[0, 1], [.18, .95], [.34, .76], [.5, .47], [.66, .2], [.8, .06], [1, 0]]) g.fillStyle.addColorStop(s, mixed(t)); g.fillRect(-2 * TW, -2 * TW, 4 * TW, 4 * TW); g.restore();
}
function lidFace(c, sheen, lead, trail, sun, tone, wash, warm, glow = 0, spot = 0, up = 1) { // top of a box: board, tape, label and the slanted light that slides over it
  base ||= kraft(TW, TH, 3); on(c, () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(base, 0, 0);
    const a = pz(TAPE[0]), b = pz(TAPE[1]); g.fillStyle = lin(0, 0, TW, 0, [0, `rgb(${sheen.slice(0, 3)})`], [1, `rgb(${sheen.slice(3)})`]); g.fillRect(0, a, TW, b - a); g.fillStyle = 'rgba(70,10,0,.4)'; g.fillRect(0, b, TW, 3); g.fillRect(0, a - 2, TW, 2);
    for (let i = 0; i < 26; i++) line(0, a + (b - a) * hash(i * 3.3), TW, a + (b - a) * hash(i * 3.3 + 1), `rgba(255,220,225,${hash(i) * .04})`, 2 + hash(i * 7) * 5);
    g.globalCompositeOperation = 'multiply'; const dk = 1 - tone; g.globalAlpha = 1 - glow; g.fillStyle = `rgb(${255 * tone | 0},${255 * tone * (1 - .22 * dk) | 0},${255 * tone * (1 - .52 * dk) | 0})`; g.fillRect(0, 0, TW, TH); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (glow > 0) sunlit(spot, glow, up);
    g.imageSmoothingQuality = 'high'; const x = px(LAB[0] - LAB[2] / 2), y = pz(LAB[1] - LAB[3] / 2), w = LAB[2] * TW, h = LAB[3] / DEEP * TH; g.save(); g.shadowColor = 'rgba(50,22,5,.5)'; g.shadowBlur = 7; g.shadowOffsetY = 3; g.drawImage(label(), x, y, w, h); g.shadowColor = 'transparent'; g.fillStyle = `rgba(30,14,6,${.55 * dk})`; g.fillRect(x, y, w, h); g.restore();
    if (sun < 1) { // band of shade between two slanted soft edges: x + .55 z
      g.save(); g.globalCompositeOperation = 'multiply'; const n = Math.hypot(1, .55), P = (s) => [px(s / n / n), pz(.55 * s / n / n)], [x0, y0] = P(lead - .13), [x1, y1] = P(trail + .13), L = trail - lead + .26, q = g.createLinearGradient(x0, y0, x1, y1), v = [Math.round(255 * sun), Math.round(246 * sun), Math.round(226 * sun)], C = `rgb(${v})`; q.addColorStop(0, '#fff'); q.addColorStop(cl(.24 / L, 0, .49), C); q.addColorStop(1 - cl(.24 / L, 0, .49), C); q.addColorStop(1, '#fff'); g.fillStyle = q; g.fillRect(0, 0, TW, TH); g.restore();
    }
    const lx = px(LAB[0]), lz = pz(LAB[1]), lw = LAB[2] * TW, lh = LAB[3] / DEEP * TH;
    if (warm > 0) { g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = rad(lx + 60, lz + 60, 620, [0, `rgba(255,226,180,${warm})`], [.4, `rgba(255,214,160,${warm * .6})`], [1, 'rgba(255,200,140,0)']); g.fillRect(0, 0, TW, TH); g.globalCompositeOperation = 'screen'; g.fillStyle = rad(lx - 40, lz + 110, 560, [0, `rgba(255,170,80,${warm * .3})`], [1, 'rgba(255,170,80,0)']); g.fillRect(0, 0, TW, TH); g.restore(); } // the lamp finds the corner with the label
    if (wash > 0) { g.globalAlpha = Math.min(1, wash * 2.2); g.drawImage(label(), lx - lw / 2, lz - lh / 2, lw, lh); g.globalAlpha = 1; g.fillStyle = `rgba(255,244,240,${wash})`; g.fillRect(lx - lw / 2, lz - lh / 2, lw, lh); } // glare on the paper
  });
}
function parcel(seed, falls) {
  const cv = canvas(TW, TH), map = tex(cv), f = kraft(1100, 354, seed, true), e = kraft(780, 354, seed + 5, true);
  on(f.getContext('2d'), () => { g.fillStyle = lin(0, 0, 0, 354, [0, 'rgba(255,225,170,.22)'], [.1, 'rgba(255,225,170,0)'], [.7, 'rgba(70,30,10,0)'], [1, 'rgba(70,30,10,.26)']); g.fillRect(0, 0, 1100, 354); g.fillStyle = rad(420, 60, 620, [0, 'rgba(255,214,150,.34)'], [.55, 'rgba(255,200,130,.05)'], [1, 'rgba(60,20,6,.34)']); g.fillRect(0, 0, 1100, 354); });
  on(e.getContext('2d'), () => { const a = (TAPE[0] / DEEP + .5) * 780, w = (TAPE[1] - TAPE[0]) / DEEP * 780; g.fillStyle = lin(0, 0, 0, 170, [0, '#ff4a26'], [1, '#e8351a']); g.fillRect(a, 0, w, 168); g.fillStyle = lin(0, 0, 0, 354, [0, 'rgba(60,26,8,0)'], [1, 'rgba(60,26,8,.34)']); g.fillRect(0, 0, 780, 354); });
  const top = basic(map), front = basic(tex(f)), end = basic(tex(e)), m = new T.Mesh(new T.BoxGeometry(1, HIGH, DEEP), [end, end, top, front, front, front]); m.geometry.translate(0, HIGH / 2, 0); if (falls) { const v = new Float32Array(72).fill(1); for (const [i, k] of [[16, 1.02], [17, .92], [18, 1], [19, .86]]) v.fill(k, i * 3, i * 3 + 3); m.geometry.setAttribute('color', new T.BufferAttribute(v, 3)); front.vertexColors = true; /* the front falls off towards the far end */ } m.rotation.order = 'YXZ';
  const lipTop = new T.MeshBasicMaterial(), lip = new T.Mesh(new T.BoxGeometry(1, HIGH, 1), [end, end, lipTop, front, front, front]); lip.position.y = HIGH / 2; lip.visible = false; m.add(lip); // the lid is a little deeper while the camera looks straight down
  return { m, lip, lipTop, cv, map, top, front, end };
}
function build() {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, canvas: canvas(1920, 1080) }); renderer.setSize(1920, 1080, false); renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.toneMapping = T.NoToneMapping;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(2 * Math.atan(360 / 1523) / D, 16 / 9, .1, 80), belt = new T.Group(); belt.rotation.order = 'YXZ'; s.add(belt);
  const rc = canvas(256, 256); on(rc.getContext('2d'), () => { // steel tube: u runs around it (0.5 = top), v along it
    g.fillStyle = lin(0, 0, 256, 0, [0, '#12060c'], [.28, '#1a0914'], [.35, '#4a3c50'], [.4, '#2c1c2c'], [.43, '#8f8794'], [.455, '#fffcf8'], [.55, '#f4eeea'], [.58, '#8a7f8c'], [.61, '#2a1626'], [.66, '#5d4a60'], [.71, '#1c0a16'], [1, '#12060c']); g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 70; i++) line(0, hash(i) * 256, 256, hash(i) * 256 + 2, `rgba(${hash(i * 3) > .5 ? '255,250,255' : '20,6,14'},${hash(i * 5) * .05})`, 2 + hash(i * 9) * 9);
    g.fillStyle = lin(0, 0, 0, 256, [0, 'rgba(22,4,10,.6)'], [.1, 'rgba(22,4,10,0)'], [.35, 'rgba(255,255,255,.3)'], [.7, 'rgba(22,4,10,.12)'], [1, 'rgba(22,4,10,.45)']); g.fillRect(0, 0, 256, 256); });
  const N = 78, tube = new T.CylinderGeometry(.057, .057, 1.04, 36, 1, false); tube.rotateX(Math.PI / 2); const rm = basic(tex(rc)), rollers = new T.InstancedMesh(tube, [rm, new T.MeshBasicMaterial({ color: '#2a1016' }), new T.MeshBasicMaterial({ color: '#2a1016' })], N), M = new T.Matrix4();
  for (let i = 0; i < N; i++) rollers.setMatrixAt(i, M.makeTranslation(-7.2 + i * .142, -.058, .07)); rollers.frustumCulled = false; belt.add(rollers);
  const slab = (w, h, d, x, y, z, mats) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mats); m.position.set(x, y, z); belt.add(m); return m; }, flat = (r, a, b) => { const m = new T.MeshBasicMaterial(); m.color.setRGB(r / 255, a / 255, b / 255); return m; };
  slab(11, .02, 1.04, -1.7, -.15, .07, flat(20, 3, 10));
  const hc = canvas(256, 256); on(hc.getContext('2d'), () => { g.fillStyle = lin(0, 0, 0, 256, [0, '#f06a50'], [.05, '#e24428'], [.3, '#d63418'], [.8, '#bd2510'], [.86, '#7c0d08'], [.9, '#c42c16'], [1, '#8a1009']); g.fillRect(0, 0, 256, 256); g.fillStyle = '#2c0408'; g.beginPath(); g.arc(128, 122, 15, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,140,110,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(128, 124, 16, .3, 2.8); g.stroke(); });
  const ht = tex(hc); ht.wrapS = T.RepeatWrapping; ht.repeat.set(52, 1); const topRed = flat(232, 84, 64), inner = flat(104, 10, 12);
  slab(11, .25, .05, -1.7, -.085, .625, [inner, inner, topRed, inner, basic(ht), inner]); slab(11, .16, .05, -1.7, -.04, -.475, [inner, inner, flat(214, 74, 66), inner, flat(150, 22, 14), inner]);
  const sc = canvas(256, 200); on(sc.getContext('2d'), () => { g.filter = 'blur(13px)'; g.fillStyle = 'rgba(14,2,6,1)'; g.fillRect(38, 34, 180, 134); }); const shadeTex = tex(sc);
  const boxes = [0, 1, 2, 3].map((i) => { const b = parcel(11 + i * 40, i === 2), q = new T.Mesh(new T.PlaneGeometry(1.62, 1.4), new T.MeshBasicMaterial({ map: shadeTex, transparent: true, depthWrite: false })); q.rotation.x = -Math.PI / 2; q.position.y = .003; belt.add(q); if (i !== 1) belt.add(b.m); return { ...b, q }; });
  return (W = { rm, renderer, s, cam, belt, boxes });
}
const place = (o, [y, p, r, a, b, c]) => { o.rotation.set(p * D, y * D, r * D); o.position.set(a, b, c); };
// brightness of top, front and end for every box
const TONE = {
  0: [[679, .5, .5, .42], [700, .52, .62, .5], [739, .5, .6, .46], [750, .56, .66, .5]],
  1: [[679, 1, .55, .6], [690, .98, .6, .54], [696, .94, .72, .56], [700, .92, .86, .62], [706, .84, .88, .66], [710, .8, .9, .74], [717, .68, .82, .7], [722, .6, .6, .54], [728, .58, .54, .5], [739, .58, .5, .46], [750, .64, .54, .48]],
  2: [[719, .66, .8, .66], [728, .84, .9, .84], [733, .74, .87, .76], [738, .66, .78, .68], [742, .62, .72, .62], [750, .62, .68, .58]],
  3: [[719, .7, .9, .7], [750, .78, .95, .7]],
};
const SHEEN = { 1: [[679, 238, 102, 102, 238, 100, 98], [688, 240, 96, 92, 238, 84, 74], [694, 238, 84, 76, 226, 48, 22], [698, 226, 52, 26, 232, 54, 30], [705, 226, 56, 34, 230, 66, 46], [709, 240, 124, 128, 236, 134, 150], [717, 240, 130, 136, 244, 170, 190], [739, 236, 96, 92, 238, 140, 150]], 2: [[719, 236, 56, 34, 232, 58, 40], [731, 236, 60, 40, 236, 80, 70], [738, 240, 96, 92, 240, 116, 120]] };
const WASH = { 0: [[0, .1]], 1: [[684, 0], [688, .12], [690, .2], [693, .3], [698, .5], [706, .52], [712, .5], [717, .4], [722, .3], [739, .2]], 2: [[719, .42], [731, .42], [736, .3], [744, .2]] }; // glare on the label
const WARM = { 0: [[0, .3]], 1: [[712, 0], [718, .6], [728, .9], [744, .9]], 2: [[719, .4], [736, .8], [744, .9]] };
export function solid(f) {
  const w = W || build(), P = key2(f, f < 739.5 ? LINE1 : LINE2); place(w.belt, P); const lift = [0, f < 700 ? 1 : key(f, FALL1.map((k) => [k[0], k[5]])), key(f, FALL2.map((k) => [k[0], k[5]])), 0];
  w.boxes.forEach((b, i) => {
    if (i === 1) { if (f < 700) { if (b.m.parent !== w.s) w.s.add(b.m); place(b.m, key2(f, FREE)); } else { if (b.m.parent !== w.belt) w.belt.add(b.m); place(b.m, key2(f, FALL1)); } }
    else place(b.m, i === 2 ? key2(f, FALL2) : [0, 0, 0, i ? REST + 2 * GAP : 0, 0, 0]);
    if (i !== 1 || f >= 700) { b.q.position.x = b.m.position.x + .06; b.q.position.z = b.m.position.z + .14; } b.q.material.opacity = .92 * (1 - seg(lift[i], .02, .75)); b.q.visible = lift[i] < .74;
    const [t, fr, e] = key2(f, TONE[i]); b.front.color.setRGB(fr, fr * (.76 + .17 * fr), fr * (.47 + .37 * fr)); b.end.color.setRGB(e, e * (.8 + .13 * e), e * (.5 + .33 * e)); b.m.visible = i === 2 ? f > 718.5 : true;
    const e2 = i === 1 ? key(f, [[679, .006], [682, .007], [684, .01], [687, 0]]) : 0; b.lip.visible = e2 > .0005; b.lip.scale.z = Math.max(.0005, e2); b.lip.position.z = DEEP / 2 + e2 / 2; b.lipTop.color.setRGB(t * 228 / 255, t * 160 / 255, t * 105 / 255);
    const glow = i === 3 ? 0 : i === 1 ? seg(f, 711, 726) : i ? 1 : seg(f, 706, 722), st = i === 1 ? `a${Math.round(f * 16)}` : i === 2 ? `b${Math.round(f * 2)}` : `c${Math.round(f)}`; if (b.state === st) return; b.state = st;
    const sun = i === 1 ? key(f, [[679, .42], [696, .5], [702, .62], [708, .8], [712, 1]]) : 1; lidFace(b.cv.getContext('2d'), key2(f, SHEEN[i] || [[0, 228, 104, 100, 226, 150, 160]]), key(f, [[683, .8], [684, .64], [686, .48], [688, .34], [690, .22], [693, 0], [696, -.35], [700, -.8]]), key(f, [[688, 1.3], [691, .85], [693, .56], [696, .18], [700, -.2], [704, -.36], [710, -.7]]), sun, t, key(f, WASH[i] || WASH[0]), key(f, WARM[i] || WARM[0]) * (1 - glow), glow, SUN[i], i === 2 ? key(f, [[719, 1.26], [730, 1.2], [736, 1], [750, 1]]) : 1); b.map.needsUpdate = true;
  });
  w.rm.color.setScalar(key(f, [[683, .6], [688, .85], [693, 1]])); w.renderer.render(w.s, w.cam); return w.renderer.domElement;
}
// red room: soft shafts of light on the wall, dust in the air
function room(f) {
  const p = seg(f, 697, 709), q = seg(f, 690, 695), r = key(f, [[686, 118], [688, 130], [690, 108], [692, 82], [700, 79], [708, 92], [728, 104]]);
  g.fillStyle = lin(0, 720, 1280, 0, [0, css(r, r > 100 ? 14 : 2, 18)], [.22, css(lerp(r, 118, .5), 5, 16)], [.45, `rgb(${lerp(84, 116, q)},3,13)`], [.72, `rgb(${lerp(112, 74, p)},2,${lerp(13, 20, p)})`], [1, `rgb(${lerp(96, 44, p)},0,${lerp(16, 26, p)})`]); g.fillRect(0, 0, 1280, 720);
  const y0 = key(f, [[684, -190], [688, -110], [690, 35], [692, 214], [694, 309], [697, 354], [700, 349], [704, 324], [708, 269], [712, 234], [717, 214], [722, 180], [728, 98], [734, 8], [739, -120]]), sl = key(f, [[688, -.34], [692, -.34], [697, -.315], [704, -.325], [717, -.33], [728, -.33], [739, -.33]]);
  const shaft = (o, w, a, x1 = 1280) => { if (a <= 0) return; g.save(); g.filter = 'blur(17px)'; g.fillStyle = lin(0, 0, x1, 0, [0, css(218, 58, 11, a)], [.6, css(218, 58, 11, a)], [1, css(212, 54, 14, a * .8)]); poly([[-60, y0 + o - w], [1340, y0 + o - w + 1400 * sl], [1340, y0 + o + w * .9 + 1400 * sl], [-60, y0 + o + w]]); g.fill(); g.restore(); };
  shaft(0, 62, 1); shaft(-178, 24, .82);
  g.fillStyle = rad(1100, 160, 620, [0, `rgba(44,0,28,${.7 * p})`], [1, 'rgba(44,0,28,0)']); g.fillRect(0, 0, 1280, 720);
  if (f < 710) return; // the lit floor below the line
  const [x0, yR] = key2(f, [[710, 1500, 720], [715, 1130, 600], [722, 1020, 610], [728, 910, 545], [736, 834, 444], [739.5, 800, 415], [740, 640, 300], [750, 680, 320]]);
  g.save(); g.filter = 'blur(14px)'; g.fillStyle = css(238, 81, 45); poly([[x0, 760], [1330, yR - 40], [1330, 760]]); g.fill(); g.restore();
}
function dust(f) {
  const a = seg(f, 689, 693); if (!a) return; g.save();
  for (let i = 0; i < 95; i++) { const h = (k) => hash(i * 7.7 + k), z = .4 + h(3) * 1.2, fall = f < 702 ? 17 : 17 * Math.exp(-(f - 702) * .22) + 2.2, travel = f < 702 ? (f - 689) * 17 : 221 + 17 / .22 * (1 - Math.exp(-(f - 702) * .22)) + 2.2 * (f - 702); const x = ((h(1) * 1400 + (h(5) - .5) * (f - 689) * 5 * z) % 1400 + 1400) % 1400 - 60, y = ((h(2) * 820 + travel * z * .8) % 820) - 50, r = .9 + h(4) ** 6 * 5; g.fillStyle = `rgba(255,214,176,${a * (.25 + .6 * h(6)) * (r > 3 ? .45 : 1)})`; g.beginPath(); g.ellipse(x, y, r, r * (1 + fall * .07), (h(7) - .5) * .6, 0, 7); g.fill(); }
  for (const [t0, x, y, len, slope, push] of [[708, 470, 536, 440, -.24, .45], [733.6, 330, 700, 60, 0, 1]]) { const u = f - t0; if (u <= 0 || u > 9) continue; for (let i = 0; i < 60; i++) { const h = (k) => hash(i * 3.9 + k + t0), an = -.9 + h(1) * 1.3, v = 18 + h(2) * 46, k = push * (1 - Math.exp(-u * .32)), along = (h(5) - .5) * len; g.fillStyle = `rgba(255,${190 + h(3) * 50 | 0},130,${(1 - u / 9) * .95})`; g.beginPath(); g.arc(x + Math.cos(an) * v * k * 5.4 + along, y + Math.sin(an) * v * k * 1.8 + 1.5 * u * push + along * slope + (h(6) - .5) * 30, 1 + h(4) * 1.7, 0, 7); g.fill(); } }
  g.restore();
}
// the lid of the parcel that already lies on the line shows below the first one while the camera backs away
const NEXT = [[683, 1300, 735, 728, 240, 205, 160], [684, 693, 716, 706, 236, 200, 152], [686, 760, 716, 700, 214, 168, 116], [688, 880, 706, 690, 150, 94, 50], [690, 845, 688, 664, 112, 62, 30], [691.4, 870, 730, 716, 100, 54, 28]];
function nextLid(f) {
  if (f < 683 || f > 691.4) return; const [x, y0, y1, ...c] = key2(f, NEXT); g.save(); g.filter = 'blur(2.5px)'; g.fillStyle = `rgb(${c.map(Math.round)})`; poly([[x, y0], [1300, y1], [1300, 740], [x - 30, 740]]); g.fill();
  if (f < 687) { g.globalAlpha = seg(f, 683, 684) * (1 - seg(f, 686, 687)); g.fillStyle = 'rgb(92,52,26)'; poly([[-20, 713], [x, 712], [x - 30, 740], [-20, 740]]); g.fill(); } g.restore();
}
export function belt(f) {
  room(f); if (f < 709) dust(f); g.drawImage(solid(f), 0, 0, 1280, 720); nextLid(f); if (f >= 709) dust(f); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = rad(640, 380, 860, [0, 'rgb(255,255,255)'], [.6, 'rgb(250,246,248)'], [1, 'rgb(176,150,170)']); if (f > 686) { g.globalAlpha = seg(f, 686, 694) * (1 - .6 * seg(f, 712, 724)); g.fillRect(0, 0, 1280, 720); } g.restore();
  wipeEdge(f); brand(f);
}
