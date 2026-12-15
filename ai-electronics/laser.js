// Laser writing: a small violet laser dot traces each letter's real outline (read from the font file), leaving a hot
// trail and a few sparks; each letter fills in once its outline has closed.
import opentype from './vendor/opentype.module.js';
import { g, INK, V, VL, vA, seg, hash, spark } from './lib.js';

// outline fonts, keyed by name; the default instance of a variable font is its regular weight
const FILES = { serif: 'InstrumentSerif', italic: 'InstrumentSerif-Italic', black: 'ArchivoBlack', display: 'PlayfairDisplay', 'display-italic': 'PlayfairDisplay-Italic', mono: 'JetBrainsMono', inter: 'Inter' };
const FONTS = Object.fromEntries(await Promise.all(Object.entries(FILES).map(async ([k, f]) => {
  const r = await fetch(`fonts/${f}.ttf`); if (!r.ok) throw new Error(`laser.js: fonts/${f}.ttf ${r.status}`);
  return [k, opentype.parse(await r.arrayBuffer())];
})));

// flatten every glyph to contours of [x, y, cumulative length]; cached per layout
const CACHE = new Map();
function layout(s, font, size, x, y) {
  const key = [s, font, size, x, y].join('|'); if (CACHE.has(key)) return CACHE.get(key);
  const out = FONTS[font].getPaths(s, x, y, size).map((p) => {
    const cs = []; let c = null, px = 0, py = 0;
    const add = (X, Y) => { const q = c[c.length - 1]; c.push([X, Y, q ? q[2] + Math.hypot(X - q[0], Y - q[1]) : 0]); };
    for (const m of p.commands) {
      if (m.type === 'M') { c = []; cs.push(c); add(m.x, m.y); }
      else if (m.type === 'L') add(m.x, m.y);
      else if (m.type === 'Q') for (let i = 1; i <= 8; i++) { const t = i / 8, a = (1 - t) ** 2, b = 2 * (1 - t) * t, d = t * t; add(a * px + b * m.x1 + d * m.x, a * py + b * m.y1 + d * m.y); }
      else if (m.type === 'C') for (let i = 1; i <= 10; i++) { const t = i / 10, a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, e = 3 * (1 - t) * t * t, d = t ** 3; add(a * px + b * m.x1 + e * m.x2 + d * m.x, a * py + b * m.y1 + e * m.y2 + d * m.y); }
      else if (m.type === 'Z' && c) { add(c[0][0], c[0][1]); px = c[0][0]; py = c[0][1]; continue; }
      if (m.x !== undefined) { px = m.x; py = m.y; }
    }
    let off = 0; const cont = cs.filter((q) => q.length > 1).map((pts) => { const r = { pts, off, len: pts[pts.length - 1][2] }; off += r.len; return r; });
    return { cont, L: off, d: new Path2D(p.toPathData(2)) };
  });
  CACHE.set(key, out); return out;
}
const at = (pts, l) => { let i = 1; while (i < pts.length - 1 && pts[i][2] < l) i++; const a = pts[i - 1], b = pts[i], k = (l - a[2]) / Math.max(1e-6, b[2] - a[2]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
function strokeRange(gl, d0, d1) { // stroke the outline between two distances along the glyph
  g.beginPath();
  for (const { pts, off, len } of gl.cont) {
    const a = Math.max(d0, off) - off, b = Math.min(d1, off + len) - off; if (b <= a) continue;
    g.moveTo(...at(pts, a)); for (const p of pts) if (p[2] > a && p[2] < b) g.lineTo(p[0], p[1]); g.lineTo(...at(pts, b));
  }
  g.stroke();
}
const headAt = (gl, d) => { for (const c of gl.cont) if (d <= c.off + c.len) return at(c.pts, d - c.off); return null; };

// write s with the laser, one letter every 1/cps s (a space is a beat with the laser off); returns the dot's position
export function laserWrite(s, x, y, size, u, t0, { font = 'serif', cps = 6, col = INK, beam = V, align = 'left', trail = 90 } = {}) {
  if (u < t0) return null;
  const W = FONTS[font].getAdvanceWidth(s, size), x0 = align === 'center' ? x - W / 2 : align === 'right' ? x - W : x;
  const per = 1 / cps, lw = Math.max(1.4, size * .012); let head = null;
  layout(s, font, size, x0, y).forEach((gl, i) => {
    const a = t0 + i * per, p = seg(u, a, a + per * .92); if (!gl.L || p <= 0) return;
    const f = seg(u, a + per, a + per + .35); // the fill comes up once the outline has closed
    if (f > 0) { g.save(); g.globalAlpha = f; g.fillStyle = col; g.fill(gl.d); g.restore(); }
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = beam; g.lineWidth = lw; g.shadowColor = vA(.9); g.shadowBlur = 10; g.globalAlpha = 1 - .75 * f;
    strokeRange(gl, 0, p * gl.L);
    if (p < 1) { g.strokeStyle = VL; g.lineWidth = lw * 2; g.shadowBlur = 20; strokeRange(gl, p * gl.L - trail, p * gl.L); head = headAt(gl, p * gl.L); }
    g.restore();
  });
  if (!head) return null;
  const [hx, hy] = head, r = g.createRadialGradient(hx, hy, 0, hx, hy, size * .2);
  r.addColorStop(0, vA(.6)); r.addColorStop(1, vA(0)); g.fillStyle = r; g.fillRect(hx - size * .2, hy - size * .2, size * .4, size * .4);
  g.save(); g.fillStyle = VL; // sparks thrown off the dot, falling and fading
  for (let j = 0; j < 7; j++) { const age = (u * 2.6 + hash(j)) % 1; g.globalAlpha = 1 - age; g.fillRect(hx + (hash(j * 3 + Math.floor(u * 2.6 + hash(j))) - .5) * 60 * age, hy + 70 * age * age - 10 * age, 2.5, 2.5); }
  g.restore();
  spark(hx, hy, 1, 7);
  return head;
}
