// One parametric hoodie. It is painted once as a grey "light map" (128 = the fabric's own colour), then tinted per colour
// through a 256-step ramp. Local units: neck V at (0,0), hem at y 728, cuffs near (+-525, 830).
import { g, canvas, hash } from './kit.js';

const S = 2, OX = 660, OY = 260, CW = 1320 * S, CH = 1180 * S;
const mir = (p) => p.map(([x, y]) => [-x, y]);
const spline = (c, pts, move = true) => { // Catmull-Rom through points
  if (move) c.moveTo(...pts[0]); else c.lineTo(...pts[0]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
};
// right-hand halves; the left is the mirror
const BODY = [[196, -92], [246, -70], [258, -36], [266, 40], [272, 123], [286, 200], [309, 280], [330, 370], [340, 450], [340, 540], [331, 616], [320, 680], [310, 728]];
const SLEEVE_OUT = [[204, -90], [262, -56], [306, 16], [345, 105], [395, 248], [470, 450], [520, 588], [546, 668], [560, 720], [576, 786]];
const CUFF = [[576, 786], [530, 815], [480, 832]];
const SLEEVE_IN = [[480, 832], [452, 792], [438, 774], [421, 764], [398, 722], [331, 612]];
const HOOD_OUT = [[150, -202], [166, -192], [186, -150], [206, -88]];
const HOOD_IN = [[142, -192], [128, -150], [112, -112], [70, -54], [0, 0]];

const path = (c, fn) => { c.beginPath(); fn(c); c.closePath(); };
const body = (c) => { spline(c, BODY); c.lineTo(-310, 728); spline(c, mir(BODY).reverse(), false); };
const sleeve = (k) => (c) => { const m = k < 0 ? mir : (p) => p; spline(c, m(SLEEVE_OUT)); spline(c, m(CUFF), false); spline(c, m(SLEEVE_IN), false); spline(c, m(BODY.slice(0, 11)).reverse(), false); };
const hood = (c) => { c.moveTo(-146, -202); c.quadraticCurveTo(0, -210, 146, -202); spline(c, HOOD_OUT, false); c.bezierCurveTo(160, -40, 70, 16, 0, 26); c.bezierCurveTo(-70, 16, -160, -40, -206, -88); spline(c, mir(HOOD_OUT).reverse(), false); };
const opening = (c) => { c.moveTo(-140, -196); c.quadraticCurveTo(0, -204, 140, -196); spline(c, HOOD_IN, false); spline(c, mir(HOOD_IN).reverse(), false); };
const silhouette = (c) => { for (const f of [body, sleeve(1), sleeve(-1), hood]) { path(c, f); c.fill(); } };

const grey = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
function soft(c, blur, color, w, fn) { c.save(); c.filter = `blur(${blur * S}px)`; c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); fn(c); c.stroke(); c.restore(); }
const clipTo = (c, fn, draw) => { c.save(); path(c, fn); c.clip(); draw(); c.restore(); };

function paintLight() {
  const cv = canvas(CW, CH), c = cv.getContext('2d', { willReadFrequently: true });
  c.scale(S, S); c.translate(OX, OY);
  for (const k of [-1, 1]) clipTo(c, sleeve(k), () => {
    c.fillStyle = grey(k < 0 ? 112 : 118); c.fillRect(-700, -300, 1400, 1300);
    soft(c, 26, grey(154, .8), 46, (q) => spline(q, (k < 0 ? mir : (p) => p)([[330, 60], [420, 300], [500, 520], [548, 700]])));
    soft(c, 16, grey(70, .7), 34, (q) => spline(q, (k < 0 ? mir : (p) => p)(BODY.slice(1, 11))));
    soft(c, 12, grey(80, .5), 26, (q) => spline(q, (k < 0 ? mir : (p) => p)([[340, 612], [404, 716], [452, 792]])));
    soft(c, 2, grey(70, .7), 5, (q) => spline(q, (k < 0 ? mir : (p) => p)([[436, 772], [490, 746], [552, 700]])));
    for (let i = 0; i < 14; i++) soft(c, .6, grey(i % 2 ? 96 : 140, .3), 2, (q) => { q.moveTo(k * (440 + i * 9), 770 - i * 5); q.lineTo(k * (482 + i * 7), 836 - i * 3.6); });
  });
  clipTo(c, body, () => {
    const q = c.createLinearGradient(-330, 0, 330, 0); q.addColorStop(0, grey(120)); q.addColorStop(.12, grey(134)); q.addColorStop(.45, grey(127)); q.addColorStop(.75, grey(140)); q.addColorStop(1, grey(116)); c.fillStyle = q; c.fillRect(-400, -200, 800, 1000);
    for (const [x0, y0, x1, y1, w, v, a] of [[-150, 120, -110, 640, 70, 104, .35], [40, 60, 30, 660, 90, 150, .3], [170, 160, 230, 600, 60, 156, .3], [-250, 200, -270, 640, 40, 150, .35], [-30, 420, -60, 700, 60, 108, .3], [130, 300, 90, 700, 50, 112, .25], [230, 40, 100, 130, 40, 146, .25], [-230, 40, -90, 140, 40, 146, .2]])
      soft(c, 30, grey(v, a), w, (p) => { p.moveTo(x0, y0); p.quadraticCurveTo((x0 + x1) / 2 + 24, (y0 + y1) / 2, x1, y1); });
    for (const k of [-1, 1]) { // kangaroo pocket openings
      soft(c, 7, grey(96, .4), 10, (p) => { p.moveTo(k * 206, 392); p.quadraticCurveTo(k * 232, 500, k * 288, 582); });
      soft(c, 1, grey(90, .4), 2.4, (p) => { p.moveTo(k * 202, 392); p.quadraticCurveTo(k * 228, 500, k * 284, 586); });
      soft(c, 1, grey(158, .35), 2, (p) => { p.moveTo(k * 194, 394); p.quadraticCurveTo(k * 220, 502, k * 276, 588); });
    }
    soft(c, 1.2, grey(88, .35), 2, (p) => { p.moveTo(-202, 392); p.lineTo(202, 392); });
    soft(c, 14, grey(90, .55), 26, (p) => { p.moveTo(-330, 730); p.lineTo(330, 730); });
    soft(c, 1.4, grey(86, .5), 2.4, (p) => { p.moveTo(-318, 668); p.quadraticCurveTo(0, 676, 318, 668); });
    for (let x = -312; x < 312; x += 7) { c.fillStyle = grey(hash(x) > .5 ? 100 : 146, .1); c.fillRect(x, 672, 3, 60); }
  });
  for (const k of [-1, 1]) soft(c, 1.6, grey(164, .16), 3, (q) => spline(q, (k < 0 ? mir : (p) => p)(BODY.slice(1, 11).map(([x, y]) => [x - 5, y]))));
  soft(c, 10, grey(74, .4), 16, (q) => { q.moveTo(-204, -80); q.bezierCurveTo(-150, -20, -70, 34, 0, 42); q.bezierCurveTo(70, 34, 150, -20, 204, -80); });
  clipTo(c, hood, () => {
    c.fillStyle = grey(122); c.fillRect(-300, -300, 600, 400);
    for (const k of [-1, 1]) { soft(c, 14, grey(160, .5), 22, (q) => { q.moveTo(k * 176, -140); q.quadraticCurveTo(k * 130, -50, k * 34, 6); }); soft(c, 8, grey(92, .6), 12, (q) => { q.moveTo(k * 212, -84); q.quadraticCurveTo(k * 120, 0, 0, 30); }); }
    c.save(); c.setLineDash([5, 3]); for (const k of [-1, 1]) soft(c, .4, grey(84, .55), 1.4, (q) => { q.moveTo(k * 150, -176); q.quadraticCurveTo(k * 100, -62, k * 14, 8); }); c.restore();
  });
  clipTo(c, opening, () => {
    c.fillStyle = grey(92); c.fillRect(-300, -300, 600, 400);
    soft(c, 14, grey(116, .7), 44, (q) => { q.moveTo(-90, -150); q.lineTo(90, -150); });
    c.save(); c.filter = `blur(${1.5 * S}px)`; c.fillStyle = grey(44); c.beginPath(); c.moveTo(-104, -84); c.quadraticCurveTo(0, -72, 104, -84); c.lineTo(0, 12); c.fill(); c.restore();
    soft(c, 5, grey(50, .85), 9, (q) => { for (const k of [-1, 1]) spline(q, (k < 0 ? mir : (p) => p)(HOOD_IN)); });
    soft(c, 1, grey(158, .6), 3, (q) => { q.moveTo(-108, -90); q.quadraticCurveTo(0, -78, 108, -90); });
  });
  soft(c, 1.5, grey(70, .8), 3, (q) => { q.moveTo(34, -18); q.quadraticCurveTo(6, 8, -14, 24); }); // the overlap at the V
  soft(c, 1.5, grey(178, .5), 4, (q) => { q.moveTo(70, -50); q.quadraticCurveTo(30, -10, -2, 12); });
  return cv;
}

const LIGHT = paintLight().getContext('2d').getImageData(0, 0, CW, CH);
const MASK = canvas(CW, CH), M = (() => { const c = MASK.getContext('2d', { willReadFrequently: true }); c.scale(S, S); c.translate(OX, OY); c.fillStyle = '#000'; silhouette(c); return c.getImageData(0, 0, CW, CH).data; })();
// area and centroid of the silhouette: the reference was tracked by these
export const MOM = (() => { let n = 0, x = 0, y = 0; for (let j = 0; j < CH; j += 4) for (let i = 0; i < CW; i += 4) if (M[(j * CW + i) * 4 + 3] > 127) { n++; x += i; y += j; } return { x: x / n / S - OX, y: y / n / S - OY, a: Math.sqrt(n * 16) / S }; })();

export const COLORS = { // shadow, base, highlight
  black: [[13, 14, 15], [29, 30, 32], [53, 55, 57]], navy: [[17, 26, 38], [38, 52, 68], [66, 84, 104]], cream: [[222, 202, 160], [246, 236, 212], [254, 249, 236]],
  white: [[216, 215, 212], [247, 247, 245], [254, 254, 253]], gray: [[116, 116, 117], [150, 150, 150], [170, 170, 170]],
};
const cache = {};
export function sprite(name) {
  if (cache[name]) return cache[name];
  const [lo, md, hi] = COLORS[name], dark = md[0] < 100, out = canvas(CW, CH), c = out.getContext('2d'), I = c.createImageData(CW, CH), D = I.data;
  for (let i = 0, p = 0; p < D.length; i++, p += 4) {
    if (!M[p + 3]) continue;
    const x = i % CW, y = (i / CW) | 0, n = (hash(x * .37 + y * 1.91) - .5) * (dark ? 9 : 5) + ((x + y) % 4 < 2 ? 1.5 : -1.5), v = Math.max(0, Math.min(255, LIGHT.data[p] + n)), t0 = v / 128, t = dark || t0 > 1 ? t0 : 1 - (1 - t0) * .62;
    for (let k = 0; k < 3; k++) D[p + k] = t < 1 ? lo[k] + (md[k] - lo[k]) * Math.max(0, (t - .3) / .7) : md[k] + (hi[k] - md[k]) * (t - 1);
    D[p + 3] = M[p + 3];
  }
  c.putImageData(I, 0, 0);
  // the pictures are drawn at many sizes: smaller copies keep the edges clean
  const set = [out]; while (set[set.length - 1].width > 300) { const a = set[set.length - 1], b = canvas(a.width >> 1, a.height >> 1), q = b.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(a, 0, 0, b.width, b.height); set.push(b); }
  return (cache[name] = set);
}
export const pick = (set, px) => { let i = 0; while (i < set.length - 1 && set[i + 1].width >= px) i++; return set[i]; };
const shadows = {};
function shadow(blur, rgb) { // blurred silhouette in one colour, at 1/8 size
  return (shadows[rgb + blur] ||= (() => {
    const o = canvas(CW / 8 + 80, CH / 8 + 80), q = o.getContext('2d');
    q.filter = `blur(${blur}px)`; q.drawImage(MASK, 40, 40, CW / 8, CH / 8); q.filter = 'none';
    q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${rgb})`; q.fillRect(0, 0, o.width, o.height); return o;
  })());
}
// (x, y) = where the neck V goes, s = scale of the local units, r = radians
export function hoodie(name, x, y, s, r = 0, { sh = .4, dx = 14, dy = 78, blur = 9, tint = '96,72,74', sx = 1, front } = {}) {
  g.save(); g.translate(x, y); g.rotate(r); g.scale(s * sx, s);
  if (sh) {
    const c = shadow(blur, tint), u = 8 / S;
    g.save(); g.globalAlpha *= sh; g.drawImage(c, dx - OX - 40 * u, dy - OY - 40 * u, c.width * u, c.height * u); g.restore();
  }
  const m = g.getTransform(), px = Math.hypot(m.a, m.b) * CW / S;
  g.imageSmoothingQuality = 'high'; g.drawImage(pick(sprite(name), px), -OX, -OY, CW / S, CH / S);
  front?.(); g.restore();
}
// placed by the tracked numbers: centroid, square root of the area, hem angle in degrees
export function hoodieT(name, [cx, cy, a, deg], o = {}) { const s = a / MOM.a, r = deg * Math.PI / 180, x = MOM.x * s, y = MOM.y * s; hoodie(name, cx - x * Math.cos(r) + y * Math.sin(r), cy - x * Math.sin(r) - y * Math.cos(r), s, r, o); }
