// Ransom-note letters. Every (glyph, style) pair is baked once: chrome, blue glass, clear glass, torn paper, brush, plain.
import { g, canvas, on, cl, lerp, hash, noise, spline, txt, width, lin, smooth } from './kit.js';
const PX = 340, PAD = 60; // cap height and margin of a baked glyph
const FONT = { sans: ['900', 'Inter', .727], slab: ['400', 'Slab', .76] };
// width / cap height of each plain letter, measured on the settled headline
const ASPECT = { S: .75, N: .75, G: .81, W: 1.2, H: .74, A: .88, T: .74, I: .27, '’': .27 };
const narrow = (ch, face, w) => (face === 'sans' ? ASPECT[ch] * PX / w : ch === 'G' || ch === 'N' ? .76 : .86);
function glyph(ch, face, paint) { // draws the glyph with cap height PX, centred
  const [wt, fam, cap] = FONT[face], size = PX / cap, font = `${wt} ${size}px ${fam}`, raw = width(ch, font), nw = narrow(ch, face, raw), w = raw * nw, c = canvas(Math.ceil(w + PAD * 2), PX + PAD * 2);
  on(c.getContext('2d'), () => { g.translate(PAD, PAD + PX); g.scale(nw, 1); g.font = font; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineCap = 'round'; paint((x = 0, y = 0) => g.fillText(ch, x, y), (x = 0, y = 0) => g.strokeText(ch, x, y), w); });
  return c;
}
function boxBlur(a, w, h, r) { const o = new Float32Array(a.length), t = new Float32Array(a.length), n = 2 * r + 1;
  for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += a[y * w + cl(x, 0, w - 1)]; for (let x = 0; x < w; x++) { t[y * w + x] = s / n; s += a[y * w + Math.min(w - 1, x + r + 1)] - a[y * w + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += t[cl(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } } return o; }
const ramp = (S) => (v) => { v = cl(v); let i = 0; while (i < S.length - 2 && v > S[i + 1][0]) i++; const t = cl((v - S[i][0]) / (S[i + 1][0] - S[i][0])); return [1, 2, 3].map((k) => lerp(S[i][k], S[i + 1][k], t)); };
// what the metal mirrors, from the ground (0) to the sky (1); measured on the chrome S
const CHROME = ramp([[0, 6, 12, 52], [.1, 26, 50, 130], [.2, 170, 210, 245], [.25, 40, 76, 160], [.36, 14, 30, 92], [.42, 236, 250, 255], [.46, 30, 96, 170], [.56, 92, 190, 238], [.62, 255, 255, 255], [.68, 84, 120, 196], [.8, 120, 156, 220], [.9, 180, 234, 252], [1, 255, 255, 255]]);
const GLASS = ramp([[0, 6, 16, 96], [.22, 14, 44, 150], [.42, 20, 64, 180], [.56, 30, 92, 224], [.68, 60, 140, 246], [.76, 125, 230, 255], [.82, 176, 244, 255], [.88, 80, 160, 250], [1, 60, 120, 240]]);
const CLEAR = ramp([[0, 40, 74, 170], [.3, 78, 126, 226], [.55, 120, 168, 246], [.7, 190, 222, 255], [.76, 240, 250, 255], [.84, 140, 186, 250], [1, 110, 160, 240]]);
function metal(ch, look) {
  const c = glyph(ch, 'sans', (fill, stroke) => { fill(); g.lineWidth = look === CLEAR ? 10 : 16; stroke(); }), k = c.getContext('2d'), w = c.width, h = c.height, im = k.getImageData(0, 0, w, h), d = im.data, m = new Float32Array(w * h);
  for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] / 255;
  const chrome = look === CHROME, b1 = boxBlur(boxBlur(m, w, h, 5), w, h, 5), wide = chrome ? 24 : 11, b2 = boxBlur(boxBlur(boxBlur(m, w, h, wide), w, h, wide), w, h, wide), z = new Float32Array(w * h), sd = ch.charCodeAt(0);
  for (let i = 0; i < z.length; i++) z[i] = Math.sqrt(cl((b2[i] - .5) * 2)) * (chrome ? 58 : 26) + b1[i] * 10;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, o = i * 4; if (m[i] < .01) continue;
    const nx = (z[i - 1] - z[i + 1]) / 2, ny = (z[i - w] - z[i + w]) / 2, l = Math.hypot(nx, ny, 1), X = nx / l, Y = ny / l, wob = noise(x / 74 + sd, y / 60) - .5, wob2 = noise(x / 26 + sd, y / 22 + 9) - .5; let rgb, e;
    if (chrome) { const v = .56 - Y * .5 + X * .1 + wob * .34 + wob2 * .07 - (y / h - .5) * .16; rgb = look(v); e = smooth(cl((Math.abs(b1[i] - .56)) < .1 ? 1 - Math.abs(b1[i] - .56) / .1 : 0)); rgb = rgb.map((q) => lerp(q, 255, e * .8)); }
    else { // glass: caustic veins run through the body, the bevel catches light at the top and goes dark at the foot
      const wx = noise(x / 90 + 3, y / 70 + sd) - .5, n = noise(x / 150 + sd + wx * 1.3, y / 78 + wx * 1.6 + wob2 * .25), vein = Math.max(0, 1 - Math.abs(n - .5) / .19) ** 1.6 + .55 * Math.max(0, 1 - Math.abs(n - .74) / .05) ** 2 + .5 * Math.max(0, 1 - Math.abs(n - .27) / .04) ** 2, foot = smooth(cl((y / h - .8) / .1)) * .5;
      rgb = look(cl(.3 + n * .26 + vein * .5 - Y * .3 - X * .1 - foot + wob2 * .06)); e = Math.max(0, 1 - Math.abs(b1[i] - .62) / .12) * (.42 + .6 * (Y < 0 ? -Y : 0) + .2); rgb = rgb.map((q, j) => lerp(q, [125, 230, 255][j], cl(e))); }
    d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; if (look === CLEAR) d[o + 3] *= .9;
  }
  k.putImageData(im, 0, 0); return c;
}
const torn = (x0, y0, x1, y1, sd, amp = 5) => { const P = [], n = 26; for (const [ax, ay, bx, by] of [[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]]) for (let i = 0; i < n * 3; i++) { const t = i / n / 3, q = P.length + sd * 91, j = (hash(q) - .5) * amp + (noise(q / 7) - .5) * amp * 1.6; P.push([lerp(ax, bx, t) + (ay === by ? 0 : j), lerp(ay, by, t) + (ay === by ? j : 0)]); } return P; };
const trace = (P, dx = 0, dy = 0) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); g.closePath(); };
const speck = (w, h, n, a, sd) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${hash(i + sd) > .5 ? '255,255,255' : '40,30,10'},${a * hash(i * 3 + sd)})`; g.fillRect(hash(i * 5 + sd) * w, hash(i * 7 + sd) * h, 1 + 2 * hash(i), 1 + 2 * hash(i + 1)); } };
function paper(ch, back, ink) {
  const src = glyph(ch, 'slab', (fill) => { g.fillStyle = ink; fill(); }), m = -26, c = canvas(src.width + m, src.height + m), sd = ch.charCodeAt(0);
  on(c.getContext('2d'), () => {
    const P = torn(16, 16, c.width - 18, c.height - 26, sd); trace(P, 3, 13); g.fillStyle = '#0f22e6'; g.fill(); trace(P); g.fillStyle = back === '#1f58ea' ? '#4a78ee' : '#fffaea'; g.fill();
    g.save(); trace(P.map(([x, y]) => [lerp(x, c.width / 2, .012), lerp(y, c.height / 2, .012)])); g.clip(); g.fillStyle = back; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, m / 2, m / 2); speck(c.width, c.height, 1500, .1, sd);
    for (const [a, b] of [[.62, .78], [.3, .16]]) { g.save(); g.translate(0, c.height * a); g.rotate(Math.atan2(c.height * (b - a), c.width)); const L2 = c.width * 1.3; g.fillStyle = lin(0, -34, 0, 0, [0, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,.42)']); g.fillRect(-40, -34, L2, 34); g.fillStyle = lin(0, 0, 0, 40, [0, 'rgba(20,18,40,.34)'], [.25, 'rgba(20,18,40,.16)'], [1, 'rgba(20,18,40,0)']); g.fillRect(-40, 0, L2, 40); g.restore(); /* a fold: light on one side, shade on the other */ }
    g.fillStyle = lin(0, 0, c.width, c.height, [0, 'rgba(255,255,255,.12)'], [.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,30,.2)']); g.fillRect(0, 0, c.width, c.height); g.restore();
  }); return c;
}
// brush letters are single strokes along hand-set skeletons (units of the letter height)
const SKEL = {
  N: [[[0, 1], [.07, .55], [.14, .1]], [[.14, .1], [.34, .5], [.54, .88]], [[.54, .88], [.64, .45], [.74, 0]]], W: [[[0, .06], [.08, .5], [.2, .95]], [[.2, .95], [.4, .3]], [[.4, .3], [.58, .92]], [[.58, .92], [.74, .5], [.98, 0]]],
  S: [[[.82, .06], [.6, .07], [.3, .16], [.16, .32], [.34, .46], [.58, .56], [.64, .72], [.48, .88], [.24, .96], [0, .98]]], G: [[[.84, .14], [.7, .05], [.44, .14], [.18, .4], [.05, .7], [.16, .93], [.42, .94], [.64, .74], [.72, .56]], [[.4, .6], [.62, .55], [.88, .48]], [[.76, .56], [.7, .76], [.62, .98]]],
  H: [[[.14, .04], [.1, .5], [.04, .96]], [[.68, 0], [.62, .5], [.54, 1]], [[.08, .56], [.36, .5], [.66, .48]]], A: [[[0, .98], [.2, .5], [.42, .02]], [[.42, .02], [.52, .5], [.6, .98]], [[.14, .68], [.36, .64], [.58, .62]]], T: [[[0, .1], [.4, .05], [.8, .03]], [[.44, .06], [.38, .5], [.3, 1]]],
};
function brush(ch, ink, a, b) {
  const K = SKEL[ch], wd = Math.max(...K.flat().map((p) => p[0])) * PX, c = canvas(Math.ceil(wd + PAD * 2), PX + PAD * 2), sw = PX * (ch === 'N' || ch === 'S' || ch === 'G' ? .17 : .245);
  on(c.getContext('2d'), () => {
    g.translate(PAD, PAD); g.lineCap = g.lineJoin = 'round';
    for (const [q, dx, dy] of [[a, -9, 9], [b, 9, 3], [ink, 0, 0]]) { g.strokeStyle = q; K.forEach((S, si) => { const P = spline(S.map(([x, y]) => [x * PX * (1 - sw / PX * .5) + sw * .3, y * (PX - sw) + sw / 2]), 16); for (let i = 0; i < P.length - 1; i++) { g.lineWidth = sw * (1 + .16 * (noise(i * .55 + si * 9 + ch.charCodeAt(0), dx + 20) - .5)); g.beginPath(); g.moveTo(P[i][0] + dx, P[i][1] + dy); g.lineTo(P[i + 1][0] + dx, P[i + 1][1] + dy); g.stroke(); } }); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; speck(c.width, c.height, 700, .1, ch.charCodeAt(0));
  }); return c;
}
const plain = (ch, top, bot) => glyph(ch, 'sans', (fill, stroke) => { g.fillStyle = lin(0, -PX, 0, 0, [0, top], [.55, top], [1, bot]); fill(); g.strokeStyle = g.fillStyle; g.lineWidth = 9; stroke(); });
const MAKE = {
  white: (c) => plain(c, '#fdfcfa', '#d3daf6'), cyan: (c) => plain(c, '#1cc6ec', '#16b4ea'), chrome: (c) => metal(c, CHROME), glass: (c) => metal(c, GLASS), clear: (c) => metal(c, CLEAR),
  black: (c) => paper(c, '#efe6cf', '#0b0a0c'), red: (c) => paper(c, '#efe6cf', '#ca1013'), blue: (c) => paper(c, '#1f58ea', '#f2efe2'), orange: (c) => paper(c, '#f0e4c8', '#f0441c'),
  cream: (c) => brush(c, '#fdf6ee', '#1722f0', '#ff4a1e'), aqua: (c) => brush(c, '#22b8f2', '#1424e8', '#e8481f'), ice: (c) => brush(c, '#fbfbff', '#1722f0', '#2a3cf0'),
};
const cache = new Map();
export function baked(ch, style) { const k = ch + style; if (!cache.has(k)) cache.set(k, MAKE[style](ch)); return cache.get(k); }
// draw so that the cap height is h; paper boxes are measured by their box, so h is the box height there
const BOXED = { black: 1, red: 1, blue: 1, orange: 1 };
export function letter(ch, style, x, y, h, rot = 0, { sx = 1, sy = 1, shadow = .45 } = {}) {
  const c = baked(ch, style), s = BOXED[style] ? h * .9 / (c.height - 42) : h / PX; g.save(); g.translate(x, y); g.rotate(rot * Math.PI / 180); g.scale(s * sx, s * sy);
  if (shadow) { g.shadowColor = `rgba(1,4,30,${shadow})`; g.shadowBlur = 26; g.shadowOffsetX = 7; g.shadowOffsetY = 13; } g.drawImage(c, -c.width / 2, -c.height / 2); g.restore();
}
