// Shared kit. Space is the reference's 960x720 (drawn at 1.5x). `f` is a reference frame number (20 per second).
export const W = 960, H = 720, S = 1.5;
export const BG = '#ecece7', INK = '#1c1f1c', DARK = '#0c0c0b';
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (f, a, b) => cl((f - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const oCub = (k) => 1 - (1 - k) ** 3, io = (k) => (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);
export const smooth = (k) => k * k * (3 - 2 * k);
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// monotone cubic through measured keys [[frame, value], ...]
export function key(f, K) {
  const n = K.length; if (f <= K[0][0]) return K[0][1]; if (f >= K[n - 1][0]) return K[n - 1][1];
  let i = 0; while (f > K[i + 1][0]) i++;
  const d = (j) => (K[j + 1][1] - K[j][1]) / (K[j + 1][0] - K[j][0]);
  const m = (j) => { if (j === 0) return d(0); if (j === n - 1) return d(n - 2); const a = d(j - 1), b = d(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
  const h = K[i + 1][0] - K[i][0], t = (f - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * h * m(i) + (3 * t2 - 2 * t3) * K[i + 1][1] + (t3 - t2) * h * m(i + 1);
}
export const keys = (f, K) => K[0].slice(1).map((_, i) => key(f, K.map((k) => [k[0], k[i + 1]])));
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
// a picture drawn once at `s` pixels per unit
export function pic(w, h, s, draw) { const c = canvas(w * s, h * s), q = c.getContext('2d'); q.scale(s, s); draw(q, w, h); c.uw = w; c.uh = h; return c; }
export const save = (g, fn) => { g.save(); fn(g); g.restore(); };
export const at = (g, x, y, s, r, fn) => { g.save(); g.translate(x, y); if (r) g.rotate(r); if (s !== 1) g.scale(s, s); fn(g); g.restore(); };
export const alpha = (g, a, fn) => { if (a <= .003) return; g.save(); g.globalAlpha *= cl(a); fn(g); g.restore(); };
export const fill = (g, c) => { g.fillStyle = c; g.fillRect(-2, -2, W + 4, H + 4); };
export const rr = (g, x, y, w, h, r = 0) => { g.beginPath(); g.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2))); };
export const disc = (g, x, y, r, c) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); if (c) { g.fillStyle = c; g.fill(); } };
export const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
export const rad = (g, x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
export const seq = (g, pts, close) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
export const line = (g, pts, c, w = 1) => { seq(g, pts); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
// smooth curve through points
export function curve(g, p) {
  g.beginPath(); g.moveTo(...p[0]);
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
}
export const sans = (w, px) => `${Math.round(w)} ${px}px Tight`, mono = (px, w = 700) => `${w} ${px}px Mono`;
const MC = canvas(8, 8).getContext('2d'); MC.fontKerning = 'normal';
const cache = new Map();
export function tw(s, font, track = 0) { const k = font + s; let w = cache.get(k); if (w === undefined) { MC.font = font; w = MC.measureText(s).width; cache.set(k, w); } return w + track * s.length; }
export function txt(g, s, x, y, font, c, o = {}) { // o: align, track (px per letter)
  g.font = font; g.letterSpacing = `${o.track || 0}px`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if (c) g.fillStyle = c;
  const w = tw(s, font, o.track || 0); g.fillText(s, x - (o.align === 'center' ? w / 2 : o.align === 'right' ? w : 0), y); g.letterSpacing = '0px'; return w;
}
// letters one by one; fn(i, char) returns {a, dx, dy, ch} or null to skip
export function letters(g, s, x, y, font, c, track, fn) {
  for (let i = 0; i < s.length; i++) { const o = fn(i, s[i]); if (!o || o.a <= 0) continue;
    const px = x + tw(s.slice(0, i + 1), font, 0) - tw(s[i], font, 0) + track * i; alpha(g, o.a ?? 1, () => txt(g, o.ch || s[i], px + (o.dx || 0), y + (o.dy || 0), font, c)); }
}
// scratch layers the size of the film
const pool = {};
export function layer(name) { const c = pool[name] ||= canvas(W * S, H * S), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.filter = 'none'; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.setTransform(S, 0, 0, S, 0, 0); return q; }
export const put = (g, q, blur = 0, a = 1) => { g.save(); g.globalAlpha *= a; if (blur > .05) g.filter = `blur(${blur * S}px)`; g.drawImage(q.canvas, 0, 0, W, H); g.restore(); };
export const soft = (g, blur, fn, a = 1) => { if (blur < .05 && a >= .999) return fn(g); const q = layer('soft'); fn(q); put(g, q, blur, a); };
// the "swell": shapes grow fat by d units and melt together, edges soft
export function swell(g, d, fn, a = 1, k = .3, op = 'source-over', tint = 0) {
  if (d < .12) return alpha(g, a, fn);
  const q = layer('swellA'); fn(q); const m = layer('swellB'); m.globalCompositeOperation = op; // 'lighten': pale shapes eat into dark ones
  for (const r of d > 5 ? [d, d * .55] : [d]) { const n = d > 5 ? 14 : 10; for (let i = 0; i < n; i++) m.drawImage(q.canvas, Math.cos(i / n * 6.2832) * r, Math.sin(i / n * 6.2832) * r, W, H); }
  m.drawImage(q.canvas, 0, 0, W, H);
  if (tint) { m.globalCompositeOperation = 'source-atop'; m.globalAlpha = tint; m.fillStyle = '#b4ff9c'; m.fillRect(0, 0, W, H); } put(g, m, d * k, a);
}
// picture into a four-cornered shape [tl, tr, br, bl] with true perspective
// the eight numbers of the perspective map from the unit square to those corners
export function matrix(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, den = dx1 * dy2 - dx2 * dy1;
  const G = (sx * dy2 - dx2 * sy) / den, I = (dx1 * sy - sx * dy1) / den, a = x1 - x0 + G * x1, b = x3 - x0 + I * x3, d = y1 - y0 + G * y1, e = y3 - y0 + I * y3;
  return [a, b, x0, d, e, y0, G, I];
}
export function homog(q) { const [a, b, c, d, e, f, G, I] = q.length === 8 ? q : matrix(q); return (u, v) => { const w = G * u + I * v + 1; return [(a * u + b * v + c) / w, (d * u + e * v + f) / w, w]; }; }
export function quad(g, img, q, n = 18) {
  const h = homog(q), iw = img.width, ih = img.height;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const A = h(i / n, j / n), B = h((i + 1) / n, j / n), C = h((i + 1) / n, (j + 1) / n), D = h(i / n, (j + 1) / n);
    if (Math.min(A[2], B[2], C[2], D[2]) < .02) continue;
    const xs = [A[0], B[0], C[0], D[0]], ys = [A[1], B[1], C[1], D[1]]; if (Math.max(...xs) < -5 || Math.min(...xs) > W + 5 || Math.max(...ys) < -5 || Math.min(...ys) > H + 5) continue;
    tri(g, img, A, B, C, i / n * iw, j / n * ih, (i + 1) / n * iw, j / n * ih, (i + 1) / n * iw, (j + 1) / n * ih);
    tri(g, img, A, C, D, i / n * iw, j / n * ih, (i + 1) / n * iw, (j + 1) / n * ih, i / n * iw, (j + 1) / n * ih);
  }
}
function tri(g, img, a, b, c, u0, v0, u1, v1, u2, v2) {
  const D = (u1 - u0) * (v2 - v0) - (u2 - u0) * (v1 - v0), m = (p) => [((b[p] - a[p]) * (v2 - v0) - (c[p] - a[p]) * (v1 - v0)) / D, ((c[p] - a[p]) * (u1 - u0) - (b[p] - a[p]) * (u2 - u0)) / D];
  const [A, C] = m(0), [B, E] = m(1), cx = (a[0] + b[0] + c[0]) / 3, cy = (a[1] + b[1] + c[1]) / 3;
  const out = (p) => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1, k = 1 + 1.1 / l; return [cx + dx * k, cy + dy * k]; };
  g.save(); g.beginPath(); g.moveTo(...out(a)); g.lineTo(...out(b)); g.lineTo(...out(c)); g.closePath(); g.clip();
  g.transform(A, B, C, E, a[0] - A * u0 - C * v0, a[1] - B * u0 - E * v0); g.drawImage(img, 0, 0); g.restore();
}
// film noise tile, for metal and paper
export function grain(g, w, h, a, seed = 1, px = 1) { const c = canvas(w / px, h / px), q = c.getContext('2d'), d = q.createImageData(c.width, c.height); let s = seed * 7919 + 17; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = s & 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = a * 255; } q.putImageData(d, 0, 0); g.save(); g.globalCompositeOperation = 'overlay'; g.drawImage(c, 0, 0, w, h); g.restore(); }
