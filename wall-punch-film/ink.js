// Rough brush ink. Everything is drawn in the units the reference was measured in: 720 x 570, ground at y = 493.
// The film is wider than the reference, so x runs from LEFT to RIGHT and the reference sits in the middle.
export const W = 1920, H = 1080, U = H / 570, LEFT = 360 - W / U / 2, RIGHT = 360 + W / U / 2, GROUND = 493, WALL = 597;
export const BLACK = '#040405', WHITE = '#fbfaf8', GREY = '#777478', PAPER = '#c9c9c4', RING = '#be2550';
export const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const rng = (seed) => { let s = (seed * 2654435761 + 12345) >>> 0 || 1; const n = (a = 0, b = 1) => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return a + (b - a) * (s / 4294967296); }; n(); n(); return n; };
export const units = (g) => g.setTransform(U, 0, 0, U, W / 2 - 360 * U, 0);
export const fill = (g, c) => { g.fillStyle = c; g.fillRect(LEFT - 40, -40, RIGHT - LEFT + 80, 650); };

/** Smooth points through a list of control points. */
export function curve(pts, gap = 4) {
  if (pts.length < 3) { const [a, b] = pts, n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap)); return Array.from({ length: n + 1 }, (_, i) => [mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]); }
  const out = []; for (let i = 0; i < pts.length - 1; i++) {
    const p = pts[i - 1] || pts[i], a = pts[i], b = pts[i + 1], q = pts[i + 2] || b, n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap));
    for (let j = i ? 1 : 0; j <= n; j++) { const t = j / n, u = t * t, v = u * t; out.push([0, 1].map((d) => .5 * (2 * a[d] + (b[d] - p[d]) * t + (2 * p[d] - 5 * a[d] + 4 * b[d] - q[d]) * u + (3 * a[d] - p[d] - 3 * b[d] + q[d]) * v))); }
  } return out;
}
const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); };

/** One brush line: pressure swells and fades, the edge is never clean. ends: how much of each end is taper (0 = blunt). */
export function ink(g, pts, w, r, { ends = [.25, .35], rough = .22, swell = .24 } = {}) {
  const c = curve(pts, Math.max(1.6, Math.min(5, w))), n = c.length - 1, up = [], dn = [], a = r(0, 6), b = r(1.5, 3.5);
  for (let i = 0; i <= n; i++) {
    const p = i / n, [x0, y0] = c[Math.max(0, i - 1)], [x1, y1] = c[Math.min(n, i + 1)], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
    const t = Math.min(ends[0] ? clamp(p / ends[0]) ** .6 : 1, ends[1] ? clamp((1 - p) / ends[1]) ** .6 : 1), h = w / 2 * t * (1.1 - swell + swell * Math.sin(a + p * 6.28 * b));
    up.push([c[i][0] + nx * h * r(1 - rough, 1 + rough), c[i][1] + ny * h * r(1 - rough, 1 + rough)]); dn.push([c[i][0] - nx * h * r(1 - rough, 1 + rough), c[i][1] - ny * h * r(1 - rough, 1 + rough)]);
  } poly(g, up.concat(dn.reverse()));
}

/** A wide dry stroke: many bristles, solid in the middle, torn at both ends. */
export function dry(g, x0, y0, x1, y1, w, r, { tear = .3, bend = 0, thin = 1 } = {}) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l, uy = (y1 - y0) / l, n = Math.max(3, Math.round(w / 2.6));
  for (let i = 0; i < n; i++) {
    const o = ((i + r(.2, .8)) / n - .5) * w, edge = Math.abs(o) / (w / 2), a = r(0, tear) * (.35 + edge), b = 1 - r(0, tear) * (.35 + edge), m = (a + b) / 2, k = o * thin, at = (p, q) => [x0 + ux * l * p - uy * (q + bend * Math.sin(p * 3.14)), y0 + uy * l * p + ux * (q + bend * Math.sin(p * 3.14))];
    ink(g, [at(a, k * r(.8, 1)), at(m, o), at(b, k * r(.8, 1))], w / n * r(1.5, 2.6), r, { ends: [.12, .16] });
  }
}

/** Parallel hatching laid along a path: how the scribbled fighter and the torn smoke edges are drawn. */
export function hatch(g, pts, len, angle, w, r, gap = 3.2) { for (const [x, y] of curve(pts, gap)) { const l = len * r(.45, 1.15), dx = Math.cos(angle) * l / 2, dy = Math.sin(angle) * l / 2, j = r(-.2, .2) * len; ink(g, [[x - dx + j, y - dy], [x + dx + j, y + dy]], w * r(.6, 1.3), r); } }

/** Zigzag scribble inside a slanted box. */
export function scribble(g, x0, y0, x1, y1, amp, turns, w, r) { const p = [], l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l; for (let i = 0; i <= turns; i++) { const k = i / turns, s = (i % 2 ? 1 : -1) * amp * r(.5, 1); p.push([mix(x0, x1, k) + nx * s, mix(y0, y1, k) + ny * s]); } ink(g, p, w, r, { ends: [.05, .08], rough: .3 }); }

/** A shape with a torn, tufted edge. tuft: how far the bristles stick out; lean: their direction (null = straight out). */
export function rag(g, pts, tuft, r, { gap = 5, lean = null, closed = true } = {}) {
  const c = curve(closed ? pts.concat([pts[0]]) : pts, gap); poly(g, c); if (!tuft) return;
  const cx = c.reduce((s, p) => s + p[0], 0) / c.length, cy = c.reduce((s, p) => s + p[1], 0) / c.length;
  for (const [x, y] of c) { if (r() < .25) continue; const a = lean ?? Math.atan2(y - cy, x - cx), l = tuft * r(.2, 1) ** 1.6; ink(g, [[x - Math.cos(a) * 5, y - Math.sin(a) * 5], [x + Math.cos(a + r(-.25, .25)) * l, y + Math.sin(a + r(-.25, .25)) * l]], gap * r(.8, 1.9), r, { ends: [0, .8] }); }
}
export const blob = (x, y, rx, ry, r, wob = .12, n = 9, turn = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, k = 1 + r(-wob, wob), px = Math.cos(a) * rx * k, py = Math.sin(a) * ry * k; return [x + px * Math.cos(turn) - py * Math.sin(turn), y + px * Math.sin(turn) + py * Math.cos(turn)]; });

/** Glint: arms that flare out of a ragged core and run out to a hair. arms: [angle, length] */
export function glint(g, x, y, arms, core, r, tuft = core * .5) {
  for (const [a, l] of arms) { const up = [], dn = [], n = 26, ca = Math.cos(a), sa = Math.sin(a); for (let i = 0; i <= n; i++) { const p = i / n, h = (core * .95 * (1 - p) ** 7 + Math.min(core * .16, 4) * (1 - p) ** .8) * r(.85, 1.15), d = p * l; up.push([x + ca * d - sa * h, y + sa * d + ca * h]); dn.push([x + ca * d + sa * h, y + sa * d - ca * h]); } poly(g, up.concat(dn.reverse())); }
  if (core > 2) rag(g, blob(x, y, core * .8, core * .8, r, .1), tuft, r, { gap: Math.max(1.5, core * .16) });
}

/** The air: hair-thin long lines that are redrawn all the time. A few of them hook back. */
export function air(g, r, n, c = '#fff', a = .3, y0 = -5, y1 = 575) {
  g.save(); g.fillStyle = c; for (let i = 0; i < n; i++) {
    const y = r(y0, y1), x = r(LEFT - 60, RIGHT - 150), l = r(160, 620), t = r(-.05, .05); g.globalAlpha = a * r(.4, 1.2);
    const p = [[x, y], [x + l * .5, y + l * t * .5 + r(-5, 5)], [x + l, y + l * t]]; if (r() < .16) p.push([x + l + 14, y + l * t + r(4, 9)], [x + l - r(40, 140), y + l * t + r(10, 20)]);
    ink(g, p, r(.9, 2), r, { ends: [.3, .3], rough: .1 });
  } g.restore();
}

// ---- light -------------------------------------------------------------------------------------------------------------
const CH = [['255,30,10', -1], ['30,255,40', 0], ['20,40,255', 1]];
const soft = (v, c, a, hold) => { for (let i = 0; i <= 12; i++) { const p = i / 12, k = p < hold ? 1 : 1 - (p - hold) / (1 - hold); v.addColorStop(p, `rgba(${c},${a * k * k * (3 - 2 * k)})`); } };
/** Oval light, split like a cheap lens: red high, blue low, white where all three meet. Added on top, so it washes over whatever is drawn. */
export function glow(g, x, y, rx, ry, { split = .16, a = 1, hold = .45, side = .1, pale = .3 } = {}) {
  g.save(); g.globalCompositeOperation = 'screen'; const oval = (c, dx, dy, k, al) => { g.save(); g.translate(x + dx, y + dy); g.scale(1, ry / rx); const v = g.createRadialGradient(0, 0, 0, 0, 0, rx * k); soft(v, c, al, hold); g.fillStyle = v; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
  for (const [c, k] of CH) oval(pastel(c, pale), k * rx * side, k * ry * split, 1, a * .8); oval('255,252,248', 0, 0, .86, a * .8); g.restore();
}
const pastel = (c, k) => c.split(',').map((v) => Math.round(+v * (1 - k * .42) + 255 * k * .42 * (+v > 200 ? 1 : .62))).join();
/** Straight band of light with the same split. x1: where it ends, tail: how softly. */
export function beam(g, y, h, { x1 = RIGHT + 60, tail = 0, split = .2, a = 1, hold = .5 } = {}) {
  g.save(); g.globalCompositeOperation = 'lighter'; const x0 = LEFT - 60; for (const [c, k] of CH) { const cy = y + k * h * split * .8, v = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); for (let i = 0; i <= 20; i++) { const p = Math.abs(i / 10 - 1), q = p < hold ? 1 : 1 - (p - hold) / (1 - hold); v.addColorStop(i / 20, `rgba(${pastel(c, .6)},${a * q * q * (3 - 2 * q)})`); } g.fillStyle = v; cut(g, x0, cy - h / 2, x1 + k * tail * .3, h, tail); } g.restore();
}
/** A rectangle whose right edge melts away. */
export function cut(g, x0, y, x1, h, tail) { if (!tail) return g.fillRect(x0, y, x1 - x0, h); const a = g.globalAlpha, n = 24; g.fillRect(x0, y, x1 - tail - x0, h); for (let i = 0; i < n; i++) { const k = 1 - (i + .5) / n; g.globalAlpha = a * k * k * (3 - 2 * k); g.fillRect(x1 - tail + tail * i / n, y, tail / n + .2, h); } g.globalAlpha = a; }

/** Out-of-register print: the same drawing three times. mode 'light' = white on black, 'ink' = black on white. blur in units. */
const L = new OffscreenCanvas(W, H), lg = L.getContext('2d');
export function split(g, draw, off, { mode = 'light', blur = 0 } = {}) {
  const light = mode === 'light', cols = light ? ['#ff1828', '#18ff50', '#2028ff'] : ['#ef3322', '#1ec48c', '#1410cc'];
  fill(g, light ? '#000' : WHITE); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (blur) g.filter = `blur(${blur * U}px)`; if (light) g.globalCompositeOperation = 'lighter';
  cols.concat(light ? [] : [BLACK]).forEach((c, i) => { lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, W, H); units(lg); lg.fillStyle = lg.strokeStyle = c; draw(lg); g.drawImage(L, (off[i] || [0, 0])[0] * U, (off[i] || [0, 0])[1] * U); }); g.restore();
}
