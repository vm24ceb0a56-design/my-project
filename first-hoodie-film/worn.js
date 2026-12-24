// The hoodies in the three prints: they hang from a hook in the pose of the shot. Same cut as the flat-lay garment, but with
// dropped shoulders, bent elbows and pulled folds. Units: neck V at (0,0), hem at y 712.
import { g, hash, lin, rad, lerp } from './kit.js';
import { fleece, weave } from './cloth.js';
import { curve } from './type.js';
const mir = (p) => p.map(([x, y]) => [-x, y]);
const BODY = [[120, -95], [200, -86], [262, -64], [302, -30], [318, 40], [322, 160], [327, 320], [333, 480], [330, 590], [318, 656], [306, 706], [160, 716], [0, 718]];
const HOOD = [[0, -186], [66, -190], [122, -184], [156, -166], [176, -130], [198, -88], [178, -58], [122, -18], [58, 14], [0, 26]], OPEN = [[0, -170], [64, -174], [112, -167], [126, -148], [114, -112], [92, -76], [54, -38], [0, 2]];
// outer edge, cuff end, inner edge, then the folds: [points, width, light, dark]
const HANG = { edge: [[230, -78], [300, -46], [348, 28], [378, 150], [400, 300], [418, 410], [414, 530], [400, 630], [397, 676], [392, 738], [356, 752], [318, 742], [318, 680], [300, 610], [304, 480], [298, 330], [288, 180], [280, 50]], cuff: [[398, 676], [358, 690], [317, 680]], folds: [
  [[[404, 330], [360, 372], [312, 384]], 20, .5, .9], [[[414, 420], [372, 428], [320, 404]], 16, .42, .8], [[[412, 500], [366, 470], [318, 452]], 22, .5, .9], [[[404, 588], [360, 560], [312, 560]], 13, .34, .7], [[[400, 640], [352, 622], [306, 606]], 17, .45, .85], [[[330, 20], [344, 130], [352, 250]], 24, .26, .5], [[[296, 60], [318, 160], [316, 280]], 16, .16, .6]] };
const ELBOW = { edge: [[230, -78], [304, -46], [362, 40], [414, 170], [466, 318], [498, 420], [494, 506], [452, 588], [418, 632], [394, 672], [350, 664], [318, 630], [316, 560], [320, 470], [312, 330], [294, 180], [280, 50]], cuff: [[420, 630], [372, 622], [326, 590]], folds: [
  [[[484, 380], [420, 410], [344, 400]], 24, .55, .95], [[[498, 440], [430, 446], [360, 470]], 18, .5, .9], [[[482, 520], [430, 490], [352, 506]], 22, .5, .9], [[[446, 588], [404, 548], [346, 556]], 15, .4, .8], [[[352, 50], [386, 170], [428, 300]], 30, .36, .5], [[[300, 60], [330, 190], [352, 320]], 18, .18, .65], [[[330, 300], [390, 340], [440, 346]], 12, .3, .6]] };
const TUCK = { edge: [[230, -78], [300, -48], [352, 28], [396, 170], [430, 320], [438, 420], [412, 512], [352, 584], [296, 628], [258, 610], [232, 562], [286, 506], [312, 430], [306, 300], [290, 160], [280, 50]], cuff: [[338, 594], [312, 556], [276, 518]], folds: [
  [[[430, 350], [376, 380], [318, 376]], 22, .55, .95], [[[438, 414], [384, 420], [316, 412]], 16, .45, .85], [[[424, 486], [376, 458], [306, 452]], 22, .5, .95], [[[392, 542], [350, 504], [296, 494]], 14, .4, .8], [[[340, 40], [366, 170], [396, 290]], 26, .32, .5], [[[298, 60], [316, 180], [322, 300]], 16, .16, .6]] };
const POSE = { hang: [HANG, HANG], bent: [HANG, ELBOW], pocket: [TUCK, TUCK] }; // left, right
const BASE = [16, 15, 16], LIGHT = [68, 63, 61], DARK = [3, 3, 4], tint = (c, a) => `rgba(${c},${a})`;
const trace = (p, k = 1) => { const q = curve(k < 0 ? mir(p) : p, 8); q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); return q; };
const half = (p) => [...p, ...mir(p).reverse()], fillOf = (p, c) => { g.beginPath(); trace(p); g.closePath(); g.fillStyle = c; g.fill(); };
const within = (p, fn) => { g.save(); g.beginPath(); trace(p); g.closePath(); g.clip(); fn(); g.restore(); };
function blade(p, w, c, dx, dy, b) { // a fold tapers to nothing at both ends
  const q = curve(p, 9), L = [], R = []; q.forEach(([x, y], i) => { const a = q[Math.max(0, i - 1)], z = q[Math.min(q.length - 1, i + 1)], d = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1, t = i / (q.length - 1), s = w * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** .8 * (.8 + .4 * hash(i * 1.7 + p[0][0])) / 2; L.push([x + dx - (z[1] - a[1]) / d * s, y + dy + (z[0] - a[0]) / d * s]); R.push([x + dx + (z[1] - a[1]) / d * s, y + dy - (z[0] - a[0]) / d * s]); });
  g.save(); g.filter = `blur(${b}px)`; g.fillStyle = c; g.beginPath(); [...L, ...R.reverse()].forEach(([x, y]) => g.lineTo(x, y)); g.fill(); g.restore();
}
const fold = ([p, w, hi, lo], k, sun) => { const q = k < 0 ? mir(p) : p; blade(q, w * 1.25, tint(DARK, lo), 0, w * .55, w * .42); blade(q, w * .8, tint(LIGHT, hi * (k === sun ? .75 : .45)), 0, -w * .35, w * .34); };
const stroke = (p, c, w, b = 0) => { g.save(); if (b) g.filter = `blur(${b}px)`; g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); trace(p); g.stroke(); g.restore(); };
function rib(a, b, n) { for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = [lerp(a[0][0], a[1][0], t), lerp(a[0][1], a[1][1], t)], y = [lerp(b[0][0], b[1][0], t), lerp(b[0][1], b[1][1], t)]; g.beginPath(); g.moveTo(...x); g.lineTo(...y); g.strokeStyle = i % 2 ? tint(DARK, .55) : tint(LIGHT, .22); g.lineWidth = 2.6; g.stroke(); } }
function sleeve(A, k, sun) {
  const E = k < 0 ? mir(A.edge) : A.edge, c = k < 0 ? mir(A.cuff) : A.cuff; within(half(BODY), () => stroke(E.slice(8), tint(DARK, .8), 18, 11)); fillOf(E, tint(BASE, 1));
  within(E, () => {
    const mid = A.edge.slice(1, 8).map(([x, y]) => [k * (x - 46), y]); stroke(mid, tint(LIGHT, k === sun ? .24 : .1), 34, 17); stroke(E.slice(0, 9), tint(DARK, .6), 16, 9); stroke(E.slice(-7, -2), tint(DARK, .8), 24, 12); stroke(E.slice(-3), tint(DARK, .28), 20, 12);
    A.folds.forEach(([p, w, hi, lo]) => fold([p, w * 1.12, hi * .62, lo * .72], k, sun)); stroke(c, tint(DARK, .95), 5, 1.6); stroke(c.map(([x, y]) => [x, y - 6]), tint(LIGHT, .3), 5, 3);
    const n = A.edge.length, out = A === HANG ? [[392, 738], [318, 742]] : A === ELBOW ? [[394, 676], [318, 630]] : [[296, 628], [232, 562]], m = (p) => (k < 0 ? mir(p) : p); rib([c[0], c[2]], m(out), n > 0 ? 15 : 0);
  });
}
function torso(pose, sun) {
  const P = half(BODY); fillOf(P, tint(BASE, 1));
  within(P, () => {
    g.fillStyle = rad(sun * 150, 130, 470, [0, tint(LIGHT, .24)], [.6, tint(LIGHT, .06)], [1, tint(LIGHT, 0)]); g.fillRect(-400, -120, 800, 860);
    for (const f of [[[[-250, 40], [-170, 96], [-80, 118]], 26, .22, .4], [[[240, 30], [180, 100], [90, 130]], 24, .2, .42], [[[-292, 210], [-230, 330], [-214, 470]], 30, .26, .55], [[[288, 230], [236, 340], [228, 500]], 28, .24, .55], [[[-120, 470], [-60, 560], [40, 600]], 24, .2, .45], [[[180, 440], [130, 560], [60, 640]], 22, .22, .45], [[[-280, 560], [-200, 612], [-110, 622]], 20, .28, .6], [[[284, 570], [216, 622], [120, 634]], 18, .28, .6], [[[-30, 250], [20, 350], [10, 450]], 30, .1, .28]]) fold(f, 1, sun);
    const top = pose === 'pocket' ? 404 : 396; for (const k of [-1, 1]) { stroke([[k * 196, top], [k * 226, 500], [k * 274, 590]], tint(DARK, .9), 5, 2); stroke([[k * 188, top], [k * 217, 502], [k * 264, 592]], tint(LIGHT, .42), 3.4, 1); } stroke([[-198, top], [0, top + 5], [198, top]], tint(DARK, .75), 3, .8); stroke([[-198, top - 5], [0, top], [198, top - 5]], tint(LIGHT, .24), 2.4, .8);
    stroke([[-322, 652], [0, 664], [322, 652]], tint(DARK, .95), 5, 1.4); stroke([[-322, 645], [0, 657], [322, 645]], tint(LIGHT, .28), 6, 3); rib([[-320, 656], [320, 656]], [[-308, 716], [308, 716]], 92); g.fillStyle = lin(0, 660, 0, 720, [0, tint(DARK, 0)], [1, tint(DARK, .6)]); g.fillRect(-340, 660, 680, 70);
  });
  for (const k of [-1, 1]) stroke([[k * 300, -40], [k * 322, 40], [k * 326, 120], [k * 300, 176]], tint(DARK, .5), 3.4, 1.6); // dropped shoulder seam
}
const garment = (pose) => { g.beginPath(); for (const p of [half(BODY), mir(POSE[pose][0].edge).reverse(), POSE[pose][1].edge]) { trace(p); g.closePath(); } };
function hood(pose, sun) {
  const P = half(HOOD), O = half(OPEN); g.save(); garment(pose); g.clip(); stroke([[-214, -80], [-110, 14], [0, 48], [110, 14], [214, -80]], tint(DARK, .9), 22, 11); g.restore(); fillOf(P, tint(BASE, 1)); // its shadow stays on the garment
  within(P, () => { for (const k of [-1, 1]) { stroke([[k * 142, -156], [k * 130, -100], [k * 84, -36], [k * 18, 10]], tint(LIGHT, k === sun ? .36 : .18), 18, 9); fold([[[k * 184, -100], [k * 122, -34], [k * 36, 18]], 20, .3, .8], 1, sun); fold([[[k * 164, -134], [k * 150, -90], [k * 118, -52]], 12, .3, .7], 1, sun); } });
  fillOf(O, '#0a090a'); within(O, () => { g.fillStyle = lin(0, -200, 0, -80, [0, tint(LIGHT, .26)], [.5, tint(LIGHT, .1)], [1, tint(DARK, .5)]); g.fillRect(-160, -200, 320, 130); fold([[[-120, -150], [0, -128], [120, -152]], 18, .3, .7], 1, sun); fold([[[-54, -168], [-36, -130], [-60, -92]], 8, .14, .4], 1, sun); fillOf([[-98, -84], [0, -74], [98, -84], [50, -30], [0, 4], [-50, -30], [-98, -84]], '#040304'); stroke([[-100, -86], [0, -75], [100, -86]], tint(LIGHT, .5), 3, 1); });
  for (const k of [-1, 1]) { stroke([[k * 126, -150], [k * 114, -112], [k * 56, -38], [0, 4]], tint(DARK, .8), 4, 1.5); g.setLineDash([6, 4]); stroke([[k * 139, -152], [k * 127, -106], [k * 70, -30], [k * 10, 14]], tint(LIGHT, .4), 1.6); g.setLineDash([]); }
  stroke([[36, -22], [8, 8], [-14, 28]], tint(DARK, .95), 4, 1);
}
const outline = (pose) => { for (const p of [half(BODY), half(HOOD), mir(POSE[pose][0].edge), POSE[pose][1].edge]) { g.beginPath(); trace(p); g.closePath(); g.fill(); } };
// x, y = neck V, s = scale; sun = side of the light; cast = [colour, dx, dy, blur, strength]...; hook = height of the hook above the hood
export function worn(pose, x, y, s, { sun = -1, cast = [], hook = 0 } = {}) {
  g.save(); g.translate(x, y); g.scale(s, s); const wire = (c, w, dx = 0, dy = 0) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(dx, -170 + dy); g.lineTo(dx, -262 + dy); g.bezierCurveTo(dx, -290 + dy, dx + 34, -292 + dy, dx + 34, -322 + dy); g.arc(dx, -322 + dy, 34, 0, Math.PI * 1.12, true); g.stroke(); };
  for (const [c, dx, dy, b, a] of cast) { g.save(); g.globalAlpha *= a; g.filter = `blur(${b}px)`; g.translate(dx, dy); g.fillStyle = c; outline(pose); if (hook) wire(c, 8); g.restore(); }
  if (hook) { wire('#26221f', 8); wire('rgba(240,228,214,.75)', 2.4, -1.6, -1); }
  const [L, R] = POSE[pose]; torso(pose, sun); sleeve(L, -1, sun); sleeve(R, 1, sun); hood(pose, sun);
  g.save(); g.beginPath(); for (const p of [half(BODY), half(HOOD), mir(L.edge), R.edge]) { trace(p); g.closePath(); } g.clip(); weave(fleece(), .5, -520, -240, 1040, 1010, .42); g.restore(); g.restore();
}
