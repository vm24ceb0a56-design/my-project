// Light that runs along an edge and makes it look like polished metal. Canvas 2D, no dependencies.
// Every function draws one moment from the numbers it is given, so any frame can be drawn by itself.
const TAU = Math.PI * 2, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = cl(t); return t * t * t * (t * (6 * t - 15) + 10); };
export const seg = (t, a, b) => cl((t - a) / (b - a));
const rgb = (c, a = 1) => `rgb(${c.map((v) => Math.round(cl(v, 0, 255))).join(' ')} / ${a})`;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// lo: edge in shadow, mid: body colour, hi: the reflection itself, glow: what the light throws around it
export const METALS = {
  silver: { lo: [26, 29, 36], mid: [128, 138, 154], hi: [255, 255, 255], glow: [150, 186, 255] },
  gold: { lo: [44, 25, 8], mid: [196, 132, 44], hi: [255, 243, 204], glow: [255, 160, 48] },
  rose: { lo: [42, 20, 20], mid: [196, 118, 104], hi: [255, 236, 226], glow: [255, 128, 104] },
  ember: { lo: [40, 6, 4], mid: [206, 38, 14], hi: [255, 226, 168], glow: [255, 74, 16] },
  steel: { lo: [16, 22, 32], mid: [74, 98, 130], hi: [226, 240, 255], glow: [70, 140, 255] },
};

// ---------- paths ----------
// Even steps, corners rounded by averaging (so the direction never jumps), outward normals, and a pace that slows the light in bends.
export function prepare(points, { closed = true, step = 2, round = 5, linger = 1.4 } = {}) {
  if (points.length < 2) throw new Error('a path needs at least two points');
  const src = closed ? [...points, points[0]] : points, d = [0];
  for (let i = 1; i < src.length; i++) d.push(d[i - 1] + Math.hypot(src[i][0] - src[i - 1][0], src[i][1] - src[i - 1][1]));
  const total = d.at(-1), n = Math.max(8, Math.round(total / step)), even = [];
  for (let i = 0, j = 1; i < n + (closed ? 0 : 1); i++) {
    const s = i / n * total; while (j < d.length - 1 && d[j] < s) j++;
    const k = (s - d[j - 1]) / (d[j] - d[j - 1] || 1); even.push([lerp(src[j - 1][0], src[j][0], k), lerp(src[j - 1][1], src[j][1], k)]);
  }
  const N = even.length, wrap = (i) => (closed ? (i + N) % N : cl(i, 0, N - 1)), reach = Math.round(round / step * 1.6);
  const p = even.map((_, i) => {
    const r = closed ? reach : Math.min(reach, i, N - 1 - i); let x = 0, y = 0, w = 0;
    for (let j = -r; j <= r; j++) { const m = Math.exp(-3 * (j / (r + 1)) ** 2), q = even[wrap(i + j)]; x += m * q[0]; y += m * q[1]; w += m; }
    return [x / w, y / w];
  });
  const normal = p.map((_, i) => { const a = p[wrap(i - 1)], b = p[wrap(i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
  const bend = normal.map((a, i) => { const b = normal[wrap(i + 1)], z = normal[wrap(i - 1)]; return Math.abs(Math.atan2(z[0] * b[1] - z[1] * b[0], z[0] * b[0] + z[1] * b[1])) / 2; });
  const pace = [0]; for (let i = 0; i < N - (closed ? 0 : 1); i++) pace.push(pace[i] + 1 + linger * Math.min(1.5, bend[i] * 8));
  const corners = []; // the sharpest place of each bend, for glints
  const W = Math.max(3, Math.round(14 / step));
  for (let i = 0; i < N; i++) { let sum = 0, top = true; for (let j = -W; j <= W; j++) { const b = bend[wrap(i + j)]; sum += b; if (b > bend[i] || (b === bend[i] && j < 0)) top = false; } if (top && sum > .45) corners.push({ i, power: cl(sum / 1.5) }); }
  return { p, normal, bend, pace, corners, closed, length: total };
}
// where the light is at u (0..1 of the journey), as an index into the path; bends take longer
const place = (path, u) => {
  const { pace } = path, laps = path.closed ? Math.floor(u) : 0, want = (path.closed ? u - laps : cl(u)) * pace.at(-1); let a = 0, b = pace.length - 1;
  while (b - a > 1) { const m = (a + b) >> 1; if (pace[m] <= want) a = m; else b = m; }
  return laps * path.p.length + a + (want - pace[a]) / (pace[b] - pace[a] || 1);
};
const sample = (path, s) => { const N = path.p.length, w = (i) => (path.closed ? ((i % N) + N) % N : cl(i, 0, N - 1)), i = Math.floor(s), k = s - i, a = path.p[w(i)], b = path.p[w(i + 1)], n = path.normal[w(i)], m = path.normal[w(i + 1)]; return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(n[0], m[0], k), lerp(n[1], m[1], k)]; };
export const pointAt = (path, u) => sample(path, place(path, u));

// Outlines of anything that can be drawn: text, a logo picture, a Path2D. Outer edges run clockwise, holes the other way.
export function outlines(draw, w, h, { fine = 2, least = 24, ...options } = {}) {
  const W = Math.ceil(w * fine) + 2, H = Math.ceil(h * fine) + 2, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d', { willReadFrequently: true });
  x.setTransform(fine, 0, 0, fine, 1, 1); draw(x); const A = x.getImageData(0, 0, W, H).data, at = (i, j) => (i <= 0 || j <= 0 || i >= W - 1 || j >= H - 1 ? 0 : A[(j * W + i) * 4 + 3]);
  // corners of a cell: 8 top left, 4 top right, 2 bottom right, 1 bottom left; sides T R B L; the shape is always on the right hand
  const CASES = { 8: 'TL', 4: 'RT', 2: 'BR', 1: 'LB', 12: 'RL', 3: 'LR', 6: 'BT', 9: 'TB', 7: 'LT', 11: 'TR', 13: 'RB', 14: 'BL', 5: 'RTLB', 10: 'TLBR' }, next = new Map(), spot = new Map();
  for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) {
    const a = at(i, j), b = at(i + 1, j), e = at(i + 1, j + 1), f = at(i, j + 1), k = CASES[(a > 127) * 8 + (b > 127) * 4 + (e > 127) * 2 + (f > 127)]; if (!k) continue;
    const cut = (p, q) => (127.5 - p) / (q - p), side = { T: () => [(j * W + i) * 2, i + cut(a, b), j], B: () => [((j + 1) * W + i) * 2, i + cut(f, e), j + 1], L: () => [(j * W + i) * 2 + 1, i, j + cut(a, f)], R: () => [(j * W + i + 1) * 2 + 1, i + 1, j + cut(b, e)] };
    for (let q = 0; q < k.length; q += 2) { const [m, mx, my] = side[k[q]](), [n, nx, ny] = side[k[q + 1]](); next.set(m, n); spot.set(m, [mx, my]); spot.set(n, [nx, ny]); }
  }
  const loops = []; while (next.size) { const loop = []; let k = next.keys().next().value; while (next.has(k)) { const [X, Y] = spot.get(k); loop.push([(X + .5 - 1) / fine, (Y + .5 - 1) / fine]); const n = next.get(k); next.delete(k); k = n; } loops.push(loop); }
  return loops.map((l) => prepare(l, options)).filter((l) => l.length >= least);
}
// from an SVG path string; `size` scales it
export function fromSvg(d, { scale = 1, x = 0, y = 0, ...options } = {}) { const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', d); const L = el.getTotalLength(), n = Math.max(16, Math.round(L * scale / 2)); return prepare(Array.from({ length: n }, (_, i) => { const q = el.getPointAtLength(i / n * L); return [x + q.x * scale, y + q.y * scale]; }), options); }
export function area(paths) { const P = new Path2D(); for (const { p } of [paths].flat()) { p.forEach((q, i) => (i ? P.lineTo(...q) : P.moveTo(...q))); P.closePath(); } return P; }

// ---------- metal ----------
// How bright an edge is depends on which way it faces: one main reflection, a weaker one on the far side, two faint bands between.
const shine = (nx, ny, light) => { const d = nx * Math.cos(light) + ny * Math.sin(light), e = nx * -Math.sin(light) + ny * Math.cos(light); return .1 + .92 * Math.max(0, d) ** 5 + .3 * Math.max(0, -d) ** 9 + .16 * Math.max(0, Math.sin(e * 5.2 + d * 2)) ** 4; };
const tone = (m, v) => (v < .42 ? mix(m.lo, m.mid, v / .42) : mix(m.mid, m.hi, cl((v - .42) / .58)));
// The polished edge itself. light: angle the light comes from, in radians. from..to: how much of the edge exists yet (0..1).
// Drawn with `lighten`, so pieces that touch never add up into beads. For dark grounds; on a bright ground draw it on a layer first.
export function rim(g, path, { metal = 'silver', width = 3, light = -2.2, amount = 1, from = 0, to = 1, bevel = true } = {}) {
  if (amount <= .004 || to <= from) return; const m = METALS[metal] || metal, N = path.p.length, a = place(path, from), b = to - from >= 1 ? a + N - (path.closed ? 0 : 1) : place(path, to), hop = 2, ends = to - from < 1;
  g.save(); g.globalCompositeOperation = 'lighten'; g.lineCap = 'butt';
  for (const [shift, w, turn, k] of bevel ? [[-width * .95, width * .8, -1, .5], [0, width, 1, 1]] : [[0, width, 1, 1]]) {
    g.lineWidth = w; let last = null;
    for (let s = a; s < b; s += hop) {
      const e = Math.min(b, s + hop), [x0, y0, u, v] = sample(path, s), [x1, y1, u1, v1] = sample(path, Math.min(b, e + 1.5)), tip = ends ? smooth(cl((b - s) / 26)) * (path.closed && from === 0 ? 1 : smooth(cl((s - a) / 26))) : 1;
      const c = rgb(tone(m, shine(u * turn, v * turn, light)).map((q) => q * k * amount * tip)); if (c !== last) { if (last) g.stroke(); g.strokeStyle = c; g.beginPath(); g.moveTo(x0 + u * shift, y0 + v * shift); last = c; } // pieces of one colour are one stroke, so straight edges have no seams
      g.lineTo(x1 + u1 * shift, y1 + v1 * shift);
    }
    if (last) g.stroke();
  }
  g.restore();
}
// The flat front: dark brushed metal whose bands slide as the light turns. paths: one path or all outlines of a shape.
let GRAIN = null; const grain = () => { if (GRAIN) return GRAIN; const c = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }), x = c.getContext('2d'); let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 2600; i++) { x.fillStyle = `rgb(${rnd() < .5 ? '255 255 255' : '0 0 0'} / ${.05 + .1 * rnd()})`; const y = Math.floor(rnd() * 512), w = 60 + 300 * rnd(), X = rnd() * 512; x.fillRect(X, y, w, 1); x.fillRect(X - 512, y, w, 1); } return (GRAIN = c); };
export function face(g, paths, { metal = 'silver', light = -2.2, amount = 1, depth = .5 } = {}) {
  if (amount <= .004) return; const m = METALS[metal] || metal, all = [paths].flat().flatMap((q) => q.p), xs = all.map((q) => q[0]), ys = all.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2, a = light + .5, q = g.createLinearGradient(cx - Math.cos(a) * R, cy - Math.sin(a) * R, cx + Math.cos(a) * R, cy + Math.sin(a) * R), slide = light * .55;
  for (let i = 0; i <= 24; i++) { const s = i / 24, v = .5 + .5 * Math.sin(s * 7 + slide * 5), w = Math.max(0, Math.sin(s * 3.1 - slide * 4)) ** 14; q.addColorStop(s, rgb(mix(mix(m.lo, m.mid, depth * v), m.hi, .42 * w * depth * 2))); }
  g.save(); g.globalAlpha *= amount; g.clip(area(paths), 'evenodd'); g.fillStyle = q; g.fillRect(x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4); g.globalCompositeOperation = 'overlay'; g.translate(x0, y0); g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(-2, -2, x1 - x0 + 4, y1 - y0 + 4); g.restore();
}

// ---------- light ----------
const taper = (q) => Math.sin(Math.PI * cl(q ** 1.7, .0005, .9995)) ** .9; // thin tail, full just behind the head, pointed tip
function strip(g, C, layers, color, a) {
  for (const [wide, k] of layers) { g.beginPath(); C.forEach(([x, y, u, v, h], i) => (i ? g.lineTo(x + u * h * wide, y + v * h * wide) : g.moveTo(x, y))); for (let i = C.length - 1; i >= 0; i--) { const [x, y, u, v, h] = C[i]; g.lineTo(x - u * h * wide, y - v * h * wide); } g.closePath(); g.fillStyle = rgb(color, a * k); g.fill(); }
}
const HALO = [[13, .012], [10, .016], [7.4, .024], [5.4, .034], [3.8, .05], [2.6, .08], [1.8, .14]], CORE = [[1, 1]];
// One stroke of light. u: where its head is (closed paths may go past 1 for more laps). len: its length as a share of the path.
// It grows in at the start and is used up at the end of an open path. glint: stars at corners. fringe: a hint of split colour.
export function trace(g, path, { u, len = .22, width = 4, metal = 'silver', power = 1, glint = 1, fringe = .35, start = 0, end = path.closed ? Infinity : 1 } = {}) {
  const head = Math.min(u, end), tail = Math.max(u - len, start); if (power <= .004 || head - tail < .002) return;
  const m = METALS[metal] || metal, a = place(path, tail), b = place(path, head), n = cl(Math.round((b - a) / 3), 24, 260), fade = power * smooth((head - tail) / (len * .6));
  const C = Array.from({ length: n + 1 }, (_, i) => { const q = i / n, [x, y, nx, ny] = sample(path, lerp(a, b, q)), l = Math.hypot(nx, ny) || 1; return [x, y, nx / l, ny / l, width * .5 * taper(q)]; });
  g.save(); g.globalCompositeOperation = 'lighter'; strip(g, C, HALO, m.glow, fade);
  if (fringe) for (const [side, color] of [[1, [255, 70, 40]], [-1, [40, 110, 255]]]) strip(g, C.map(([x, y, s, v, h]) => [x + s * h * side * .9, y + v * h * side * .9, s, v, h]), CORE, color, fade * fringe);
  strip(g, C, CORE, m.hi, fade);
  if (glint) { const N = path.p.length, reach = N * len * .5; for (const { i, power: k } of path.corners) { const s = path.closed ? i + N * Math.round((b - i) / N) : i, d = b - width - s; for (const e of path.closed ? [d, d + N] : [d]) { if (e < -6 || e > reach) continue; const [x, y] = path.p[i]; star(g, x, y, width * (5 + 9 * k) * (e < 0 ? 1 + e / 6 : (1 - e / reach) ** 2), { metal, power: fade * glint * k * (e < 0 ? 1 + e / 6 : (1 - e / reach) ** 1.5) }); } } }
  g.restore();
}
// A small four-pointed glint
export function star(g, x, y, r, { metal = 'silver', power = 1, turn = .3 } = {}) {
  if (power <= .004 || r <= .5) return; const m = METALS[metal] || metal; g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter';
  const soft = g.createRadialGradient(0, 0, 0, 0, 0, r * .8); soft.addColorStop(0, rgb(m.glow, .5 * power)); soft.addColorStop(.35, rgb(m.glow, .14 * power)); soft.addColorStop(1, rgb(m.glow, 0)); g.fillStyle = soft; g.fillRect(-r, -r, r * 2, r * 2); g.rotate(turn);
  for (const [w, h] of [[r * 1.5, Math.min(5, r * .045)], [Math.min(5, r * .045), r * 1.1]]) { g.save(); g.scale(w, Math.max(.6, h)); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, rgb(m.hi, power)); q.addColorStop(.3, rgb(m.hi, .45 * power)); q.addColorStop(1, rgb(m.glow, 0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
  g.restore();
}
// Light falling from the stroke onto the front of the shape. inside: all outlines of the shape.
export function spill(g, path, inside, { u, radius = 160, metal = 'silver', power = .5 } = {}) {
  if (power <= .004) return; const m = METALS[metal] || metal, [x, y] = pointAt(path, u), q = g.createRadialGradient(x, y, 0, x, y, radius); [[0, 1], [.2, .55], [.5, .16], [1, 0]].forEach(([s, k]) => q.addColorStop(s, rgb(m.glow, power * k)));
  g.save(); g.clip(inside instanceof Path2D ? inside : area(inside), 'evenodd'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - radius, y - radius, radius * 2, radius * 2); g.restore();
}
// The whole move: the light runs round once, the edge exists only where it has passed, the front wakes up behind it. q: 0..1.
export function forge(g, paths, q, { metal = 'gold', width = 3, light = -2.2, len = .24, stagger = .25, front = true, radius = 160, depth = .5 } = {}) {
  const list = [paths].flat(), big = Math.max(...list.map((p) => p.length)); if (front) face(g, list, { metal, light, depth, amount: smooth(seg(q, .5, 1)) });
  list.forEach((path, i) => { const late = list.length > 1 ? stagger * i / (list.length - 1) : 0, L = cl(len * big / path.length, len, len * 1.6), u = smooth(seg(q, late, late + 1 - stagger)) * (1 + L); // short outlines get a longer stroke
    if (u <= 0) return; rim(g, path, { metal, width, light, to: cl(u) }); if (front) spill(g, path, list, { u: Math.min(u, 1), radius, metal, power: .55 * Math.sin(Math.PI * cl(u / (1 + L))) }); trace(g, path, { u, len: L, width: width * 1.5, metal, end: 1 }); });
}
// Fine moving grain. Dark glows show steps of colour without it, above all after video compression. Call it last; frame: any number.
let NOISE = null;
export function dither(g, w, h, frame = 0, amount = .014) {
  if (!NOISE) { NOISE = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }); const x = NOISE.getContext('2d'), d = x.createImageData(256, 256); let r = 11; for (let i = 0; i < d.data.length; i += 4) { r = (r * 16807) % 2147483647; d.data[i] = d.data[i + 1] = d.data[i + 2] = r % 256; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); }
  const X = (frame * 97) % 256, Y = (frame * 57) % 256; g.save(); g.setTransform(1, 0, 0, 1, -X, -Y); g.globalCompositeOperation = 'lighter'; g.globalAlpha = amount; g.fillStyle = g.createPattern(NOISE, 'repeat'); g.fillRect(X, Y, w, h); g.restore();
}
