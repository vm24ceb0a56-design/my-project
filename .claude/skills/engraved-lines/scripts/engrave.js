// Redraws a picture as pen strokes that follow its shapes, like an ink engraving. Same picture and options, same drawing.
// const art = engrave(imageData, { ... }); createPen(...).draw(...) puts them on a canvas. Transparent parts count as white paper.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const noise = (n) => { const x = Math.sin(n * 91.345 + 47.853) * 47453.5453; return x - Math.floor(x); };

function blur(src, w, h, r) { // two box passes, edges held
  let a = src;
  for (const [step, n, lines, jump] of [[1, w, h, w], [w, h, w, 1], [1, w, h, w], [w, h, w, 1]]) {
    const out = new Float32Array(a.length);
    for (let l = 0; l < lines; l++) { const o = l * jump; let sum = 0; for (let i = -r; i <= r; i++) sum += a[o + clamp(i, 0, n - 1) * step]; for (let i = 0; i < n; i++) { out[o + i * step] = sum / (2 * r + 1); sum += a[o + Math.min(n - 1, i + r + 1) * step] - a[o + Math.max(0, i - r) * step]; } }
    a = out;
  }
  return a;
}

/** Direction of the shapes at every pixel: along the edges, falling back to `rest` (radians) where the picture is even. */
function flow(tone, w, h, soft, rest) {
  const xx = new Float32Array(w * h), yy = xx.slice(), xy = xx.slice();
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, gx = tone[i + 1] - tone[i - 1], gy = tone[i + w] - tone[i - w]; xx[i] = gx * gx; yy[i] = gy * gy; xy[i] = gx * gy; }
  const [a, b, c] = [xx, yy, xy].map((m) => blur(m, w, h, soft)), dir = new Float32Array(w * h), edge = new Float32Array(w * h);
  for (let i = 0; i < dir.length; i++) {
    const dx = a[i] - b[i], dy = 2 * c[i], len = Math.hypot(dx, dy), sure = clamp((len / (a[i] + b[i] + 1e-6) - .25) * 2) * clamp(len / 6e-4);
    // blend as doubled angles so that 1 and 179 degrees count as neighbours; + PI turns across-the-edge into along-the-edge
    const t = Math.atan2(dy, dx) + Math.PI, vx = mix(Math.cos(2 * rest), Math.cos(t), sure), vy = mix(Math.sin(2 * rest), Math.sin(t), sure);
    dir[i] = Math.atan2(vy, vx) / 2; edge[i] = Math.sqrt(a[i] + b[i]);
  }
  return { dir, edge };
}

/**
 * imageData: the picture, about 700 px wide. Lengths are in its pixels.
 * rest: angle of the lines in even areas; layers: [darker than, turn, spacing in the darkest, spacing in the lightest]
 * colour(r, g, b, x, y): return a CSS colour to ink that stroke differently, or null. x and y run 0..1.
 */
export function engrave(imageData, { rest = 0, soft = 3, contrast = 1.15, seed = 1, maxLength = 90, layers = [[.93, 0, .95, 4.6], [.52, 1.05, 1.3, 3.4], [.26, -.75, 1.2, 2.4]], colour = null } = {}) {
  const { data, width: w, height: h } = imageData, raw = new Float32Array(w * h); soft = Math.max(0, Math.round(soft));
  for (let i = 0; i < raw.length; i++) { const a = data[i * 4 + 3] / 255; raw[i] = clamp(((.2126 * data[i * 4] + .7152 * data[i * 4 + 1] + .0722 * data[i * 4 + 2]) / 255 * a + 1 - a - .5) * contrast + .5); }
  const tone = blur(raw, w, h, 1), { dir, edge } = flow(blur(raw, w, h, 2), w, h, soft, rest), strokes = [];
  layers.forEach(([below, turn, tight, loose], layer) => {
    const G = 4, gw = w * G, taken = new Uint8Array(gw * h * G), at = (x, y) => (y | 0) * w + (x | 0), inside = (x, y) => x >= 1 && y >= 1 && x < w - 1 && y < h - 1;
    const gap = (i) => mix(tight, loose, clamp(tone[i] / below) ** 1.5), free = (x, y, r) => { const R = Math.max(1, Math.round(r * G)), cx = Math.round(x * G), cy = Math.round(y * G); for (const [ox, oy] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R], [R * .7 | 0, R * .7 | 0], [-(R * .7 | 0), R * .7 | 0], [R * .7 | 0, -(R * .7 | 0)], [-(R * .7 | 0), -(R * .7 | 0)]]) if (taken[(cy + oy) * gw + cx + ox]) return false; return true; };
    const grow = (x, y, sign) => { const pts = []; let last = null; const start = [x, y];
      for (let n = 0; n < maxLength; n++) { const i = at(x, y); let a = dir[i] + turn; let dx = Math.cos(a), dy = Math.sin(a); if (last ? dx * last[0] + dy * last[1] < 0 : sign < 0) { dx = -dx; dy = -dy; } if (last) { if (dx * last[0] + dy * last[1] < .8) break; dx = mix(last[0], dx, .5); dy = mix(last[1], dy, .5); const l = Math.hypot(dx, dy); dx /= l; dy /= l; } x += dx; y += dy; last = [dx, dy]; if (!inside(x, y)) break; const j = at(x, y); if (tone[j] > below || Math.abs(tone[j] - tone[at(...start)]) > .2 || !free(x, y, gap(j) * .62)) break; pts.push([x, y]); } return pts; };
    const total = Math.round(w * h * .55); // seeds scattered evenly by the golden ratio, so no rows show
    for (let k = 0; k < total; k++) { const x = 1 + ((k * .7548776662 + seed * .13) % 1) * (w - 2), y = 1 + ((k * .5698402910 + seed * .37) % 1) * (h - 2), i = at(x, y); if (tone[i] > below || !free(x, y, gap(i))) continue;
      const pts = [...grow(x, y, -1).reverse(), [x, y], ...grow(x, y, 1)]; if (pts.length < 5) continue;
      for (const [px, py] of pts) taken[Math.round(py * G) * gw + Math.round(px * G)] = 1;
      for (let q = 0; q < pts.length - 1; q++) { const [ax, ay] = pts[q], [bx, by] = pts[q + 1]; for (let s = 1; s < 4; s++) taken[Math.round(mix(ay, by, s / 4) * G) * gw + Math.round(mix(ax, bx, s / 4) * G)] = 1; }
      const n = strokes.length, dark = 1 - tone[i], c = colour ? colour(data[i * 4], data[i * 4 + 1], data[i * 4 + 2], x / w, y / h) : null;
      strokes.push({ pts: pts.filter((_, q) => q % 2 === 0 || q === pts.length - 1).map(([px, py], q) => [px + (noise(n * 7 + q) - .5) * .28, py + (noise(n * 11 + q) - .5) * .28]), wide: mix(.42, 1.02, dark ** 1.2) * mix(.85, 1.15, noise(n)) + clamp(edge[i] * 5) * .22, ink: c, layer, x: x / w, y: y / h, n }); }
  });
  return { strokes, width: w, height: h };
}

/** Give every stroke its moment. `sweep(stroke)` returns 0..1: when it starts. Default: layer by layer, left to right. */
export function order(art, sweep = (s) => s.layer * .24 + s.x * .46 + noise(s.n + .5) * .06) {
  const strokes = art.strokes.map((s) => ({ ...s, from: sweep(s) })), top = strokes.reduce((m, s) => Math.max(m, s.from), 0) || 1;
  return { ...art, strokes: strokes.map((s) => ({ ...s, from: (s.from / top) * .94 })).sort((a, b) => a.from - b.from) };
}

function line(ctx, s, k, u, px) { // one tapered stroke, k = how much of it is drawn
  const n = s.pts.length - 1, end = n * k, side = []; if (end <= .05) return;
  for (let i = 0; i <= Math.ceil(end); i++) { const q = Math.min(i, end), a = Math.floor(q), f = q - a, p = s.pts[a], r = s.pts[Math.min(n, a + 1)], b = s.pts[Math.max(0, a - 1)], dx = r[0] - b[0], dy = r[1] - b[1], l = Math.hypot(dx, dy) || 1, v = q / n, half = Math.max(.32 / u * px, s.wide * .5 * Math.min(1, .3 + v * 6, .3 + (1 - v) * 4)); side.push([mix(p[0], r[0], f) * u, mix(p[1], r[1], f) * u, -dy / l * half * u, dx / l * half * u]); }
  ctx.moveTo(side[0][0] + side[0][2], side[0][1] + side[0][3]); for (const [x, y, a, b] of side) ctx.lineTo(x + a, y + b); for (let i = side.length - 1; i >= 0; i--) ctx.lineTo(side[i][0] - side[i][2], side[i][1] - side[i][3]); ctx.closePath();
}

/** Draws on a clear canvas. Finished strokes are kept on a hidden sheet, so playing forward is quick; jumping back redraws. */
export function createPen(art, { width, ink = '#16130f', span = .06 } = {}) {
  const u = width / art.width, height = Math.round(art.height * u), sheet = new OffscreenCanvas(width, height), sc = sheet.getContext('2d'); let done = 0, last = 0;
  const batch = (ctx, list) => { const by = new Map(); for (const [s, k] of list) { const c = s.ink ?? ink; if (!by.has(c)) by.set(c, []); by.get(c).push([s, k]); } for (const [c, all] of by) { ctx.fillStyle = c; ctx.beginPath(); let m = 0; for (const [s, k] of all) { line(ctx, s, k, u, 1); if (++m % 400 === 0) { ctx.fill(); ctx.beginPath(); } } ctx.fill(); } };
  return { height, draw(ctx, progress) {
    if (progress < last) { sc.clearRect(0, 0, width, height); done = 0; } last = progress;
    const fresh = []; while (done < art.strokes.length && art.strokes[done].from + span <= progress) fresh.push([art.strokes[done++], 1]); batch(sc, fresh);
    ctx.drawImage(sheet, 0, 0); const live = []; for (let i = done; i < art.strokes.length && art.strokes[i].from < progress; i++) live.push([art.strokes[i], clamp((progress - art.strokes[i].from) / span)]); batch(ctx, live);
  } };
}
