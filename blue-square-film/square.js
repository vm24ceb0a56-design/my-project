// The hero: one square whose motion carries the film. Reusable on its own; the only input is a list of keys.
//   (a key given twice on one frame is a hard cut)
//   const sq = createSquare({ keys: [[frame, x, y, side, stretch], ...], color: '#224ffe' });
//   sq.at(f)            where it is: { x, y, s, w, h }   (w and h are never below a sliver, area is kept when it squashes)
//   sq.draw(ctx, f)     the square      sq.ring(ctx, f)  the thin circle that follows three frames behind
// Motion blur is not faked here: average several draws inside one frame (see shutter() below), as the reference does.
import { key, cl } from './kit.js';

const RING = 1.7;                             // measured: ring radius is 1.7 x the side the square had three frames ago
export function createSquare({ keys, color, offset = () => [0, 0], stretch = 0, lag = () => 3 }) {
  // two keys on the same frame are a cut: the path ends there and starts again somewhere else
  const parts = keys.reduce((P, k, i) => { if (i && k[0] === keys[i - 1][0]) P.push([]); P[P.length - 1].push(k); return P; }, [[]])
    .map((part) => ({ keys: part, from: part[0][0], logs: part.map((k) => [k[0], Math.log(k[3])]), forms: part.map((k) => [k[0], k[4] ?? 1]) }));
  const at = (f) => {
    let n = parts.length - 1; while (n && f < parts[n].from) n--;
    const { keys, logs, forms } = parts[n], [dx, dy] = offset(f), x = key(f, keys, 1) + dx, y = key(f, keys, 2) + dy, s = Math.exp(key(f, logs)), k = key(f, forms);
    let w = s * k, h = s / k;
    if (stretch) { // for new films without measured shapes: lengthen along the travel, thin across it
      const vx = key(f + .2, keys, 1) - key(f - .2, keys, 1), vy = key(f + .2, keys, 2) - key(f - .2, keys, 2), v = Math.hypot(vx, vy) * 2.5;
      const q = 1 + cl(v / (s * 12), 0, 1) * stretch, ax = Math.abs(vx) / (Math.abs(vx) + Math.abs(vy) + 1e-6); w *= q ** (2 * ax - 1); h /= q ** (2 * ax - 1);
    }
    return { x, y, s, w, h };
  };
  const draw = (g, f) => { const p = at(f); g.fillStyle = color; g.fillRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h); return p; };
  const ring = (g, f, a = .17, c = color) => {
    const p = at(f - lag(f)); if (p.s > 62) return;
    g.save(); g.globalAlpha *= a; g.strokeStyle = c; g.lineWidth = 1.3; g.beginPath(); g.arc(p.x, p.y, p.s * RING, 0, 7); g.stroke(); g.restore();
  };
  return { at, draw, ring, color };
}

// Place the square as the dot of an i or as a full stop. T is a line from type.js set(), written with a dotless ı.
export const dotOfI = (T, i, base, side) => ({ x: T.mid(i), y: base - T.size * .727 + side / 2 - T.size * .01, s: side });
export const fullStop = (T, base, side, gap = .04) => ({ x: T.x1 + T.size * gap + side / 2, y: base - side / 2, s: side });

// Liquid in a bowl: draw it, then draw the glyph on top so the ring hides the edge. surface(u) gives y for u in 0..1 across the bowl.
export function liquid(g, { x, y, rx, ry, surface, color, steps = 40 }) {
  g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip(); g.fillStyle = color; g.beginPath(); g.moveTo(x - rx, y + ry);
  for (let i = 0; i <= steps; i++) g.lineTo(x - rx + 2 * rx * i / steps, surface(i / steps));
  g.lineTo(x + rx, y + ry); g.closePath(); g.fill(); g.restore();
}
// A surface for new films: every drop lifts the level and starts a swing that dies out. drops: [[frame, lift, push -1..1], ...]
export const slosh = (level, drops, swing = 26) => (f) => (u) => drops.reduce((y, [t, lift, push = 1]) => {
  const d = f - t; if (d <= 0) return y;
  return y - lift * (1 - Math.exp(-d / 2)) - push * swing * Math.exp(-d / 5) * (Math.cos(2 * Math.PI * u) * -Math.cos(d * .42) + .5 * Math.cos(Math.PI * u) * Math.sin(d * .3));
}, level);
// frames taken by a drop to fall from y0 to y1 with acceleration a (units per frame squared), and its place on the way
export const fall = (f, t0, y0, a) => y0 + a / 2 * Math.max(0, f - t0) ** 2;

// The square multiplies: every split doubles the count, along x or y or both, and the copies slide apart from where their parent stood.
// stages: [{ t, axis: 'x' | 'y' | 'xy', n, side }]; returns the cells at frame f, already in place.
export function multiply(f, stages, first, w, h, rate = 1.65) {
  let cells = first.map((p) => [...p]), nx = 1, ny = first.length, side = stages.side0;
  for (const s of stages) {
    if (f < s.t) break;
    const e = 1 - Math.exp(-rate * (f - s.t)), qx = s.axis.includes('x') ? w / nx / 4 : 0, qy = s.axis.includes('y') ? h / ny / 4 : 0, next = [];
    for (const [x, y] of cells) for (const a of qx ? [-1, 1] : [0]) for (const b of qy ? [-1, 1] : [0]) next.push([x + a * qx * e, y + b * qy * e, x + a * qx, y + b * qy]);
    cells = e > .9995 ? next.map((c) => [c[2], c[3]]) : next; if (qx) nx *= 2; if (qy) ny *= 2; side += (s.side - side) * e;
  }
  return { cells, side, home: (c) => (c.length > 2 ? [c[2], c[3]] : c) };
}

// Camera shutter: calls paint(f + offset) n times inside the open time and averages the pictures. open is in reference frames; when a film runs slower, pass open x speed.
export function shutter(src, dst, w, h, OPEN = .55) {
  const sum = new Uint16Array(w * h * 4), res = dst.createImageData(w, h);
  return (f, n, paint, min = 0, open = OPEN) => {
    if (n > 1) { // nothing moves between the first and the last moment: one drawing is enough
      const at = (k) => { paint(Math.max(min, f + ((k + .5) / n - .5) * open)); return src.getImageData(0, 0, w, h).data; };
      const a = new Uint32Array(at(0).buffer), z = at(n - 1), b = new Uint32Array(z.buffer); let same = true;
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { same = false; break; }
      if (same) { res.data.set(z); dst.putImageData(res, 0, 0); return 1; }
      const a8 = new Uint8ClampedArray(a.buffer); for (let i = 0; i < sum.length; i++) sum[i] = a8[i] + z[i];
      for (let k = 1; k < n - 1; k++) { const d = at(k); for (let i = 0; i < sum.length; i++) sum[i] += d[i]; }
      const o = res.data; for (let i = 0; i < sum.length; i++) o[i] = sum[i] / n; // the array rounds by itself
      dst.putImageData(res, 0, 0); return n;
    }
    paint(Math.max(min, f)); dst.drawImage(src.canvas, 0, 0); return 1;
  };
}
