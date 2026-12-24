// Shared drawing tools. Positions are written on a 245 x 158 grid (the size the reference was measured at).
export const W = 1920, H = 1080, KX = W / 245, KY = H / 158, INK = '#0b0a0c', PAPER = '#c9cac5', GREY = '#777478', CRIMSON = '#b31552';
export const X = (v) => v * KX, Y = (v) => v * KY, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export const seg = (f, a, b) => clamp((f - a) / (b - a)), smooth = (x) => x * x * x * (x * (6 * x - 15) + 10), out = (x) => 1 - (1 - x) ** 3;
export const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 1; return (a = 0, b = 1) => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return a + (b - a) * (s / 4294967296); }; };
export const fill = (g, c) => { g.fillStyle = c; g.fillRect(0, 0, W, H); };

/** A dry brush stroke: pointed ends, ragged sides. */
export function brush(g, x0, y0, x1, y1, w, r, bend = 0) {
  const n = 14, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, up = [], down = [], tip = r(.25, .75);
  for (let i = 0; i <= n; i++) { const p = i / n, half = w / 2 * (p < tip ? (p / tip) ** .55 : ((1 - p) / (1 - tip)) ** .55), arc = Math.sin(p * Math.PI) * bend, px = x0 + dx * p + nx * arc, py = y0 + dy * p + ny * arc, a = half * r(.72, 1.12), b = half * r(.72, 1.12); up.push([px + nx * a, py + ny * a]); down.push([px - nx * b, py - ny * b]); }
  g.beginPath(); g.moveTo(x0, y0); for (const p of up) g.lineTo(...p); g.lineTo(x1, y1); for (const p of down.reverse()) g.lineTo(...p); g.closePath(); g.fill();
}

/** Four-point glint with hollow sides. */
export function star(g, x, y, rx, ry, waist = .07) {
  const a = Math.min(rx, ry) * waist * 2.2; g.beginPath(); g.moveTo(x, y - ry);
  for (const [cx, cy, px, py] of [[a, -a, rx, 0], [a, a, 0, ry], [-a, a, -rx, 0], [-a, -a, 0, -ry]]) g.bezierCurveTo(x + cx, y + cy, x + cx, y + cy, x + px, y + py);
  g.closePath(); g.fill();
}

/** Spiky splash: many rays of uneven length around a point. `aim` lengthens rays near that angle. */
export function splash(g, x, y, r0, r1, n, r, aim = null, focus = 1) {
  g.beginPath(); for (let i = 0; i < n; i++) { const a = (i + r(-.3, .3)) / n * Math.PI * 2, near = aim === null ? 1 : .35 + .65 * Math.max(0, Math.cos(a - aim)) ** focus * 1.6, far = mix(r0, r1, r(.15, 1) ** 1.7) * near, half = Math.PI / n; for (const [q, d] of [[a - half, r0 * r(.75, 1.1)], [a, Math.max(far, r0)]]) g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d * .85); } g.closePath(); g.fill();
}

/** Focus shards: loose brush marks that all point at (x, y). */
export function shards(g, x, y, from, to, n, w, r, a0 = 0, a1 = Math.PI * 2) { for (let i = 0; i < n; i++) { const a = mix(a0, a1, (i + r()) / n), p = from * r(.8, 1.5), q = mix(p, to, r(.4, 1)); brush(g, x + Math.cos(a) * p, y + Math.sin(a) * p, x + Math.cos(a) * q, y + Math.sin(a) * q, w * r(.3, 1.3), r); } }

/** Light band with split colours: red rides high, blue rides low, white where they meet. Additive. */
export function beam(g, { x0 = 0, x1 = W, y, h, split = .18, soft = .5, alpha = 1, tail = 0 }) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = alpha;
  for (const [c, o] of [['255,40,20', -split], ['20,255,70', 0], ['30,60,255', split]]) { const cy = y + o * h, v = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); const hold = .5 - soft / 2; v.addColorStop(0, `rgba(${c},0)`); v.addColorStop(clamp(.5 - hold, 0, .5), `rgba(${c},1)`); v.addColorStop(clamp(.5 + hold, .5, 1), `rgba(${c},1)`); v.addColorStop(1, `rgba(${c},0)`); g.fillStyle = v;
    if (!tail) g.fillRect(x0, cy - h / 2, x1 - x0, h); else { const cols = 40; g.fillRect(x0, cy - h / 2, x1 - x0 - tail, h); for (let i = 0; i < cols; i++) { g.globalAlpha = alpha * smooth(1 - (i + .5) / cols); g.fillRect(x1 - tail + tail * i / cols, cy - h / 2, tail / cols + .6, h); } g.globalAlpha = alpha; } }
  g.restore();
}

/** Soft oval light with split colours. */
export function flare(g, x, y, rx, ry, split, alpha = 1) {
  g.save(); g.globalCompositeOperation = 'lighter'; for (const [c, o] of [['255,60,20', -split], ['50,255,90', 0], ['60,90,255', split]]) { g.save(); g.translate(x, y + o * ry); g.scale(1, ry / rx); const v = g.createRadialGradient(0, 0, 0, 0, 0, rx); v.addColorStop(0, `rgba(${c},${alpha})`); v.addColorStop(.35, `rgba(${c},${alpha * .85})`); v.addColorStop(1, `rgba(${c},0)`); g.fillStyle = v; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); } g.restore();
}

export function wind(g, n, r, alpha = .3, colour = '255,255,255', y0 = 0, y1 = H, w = 3) { for (let i = 0; i < n; i++) { const y = r(y0, y1), x = r(-W * .3, W * .7), l = r(W * .25, W); g.fillStyle = `rgba(${colour},${alpha * r(.4, 1)})`; brush(g, x, y, x + l, y + r(-22, 22), w * r(.5, 1.4), r, r(-14, 14)); } }

/** Flat cloud made of overlapping rounds, all one tone. */
export function cloud(g, x, y, s, r, c) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 9; i++) { const a = r(0, 6.28), d = s * r(.2, .75), q = s * r(.32, .62), px = x + Math.cos(a) * d * 1.3, py = y + Math.sin(a) * d * .7; g.moveTo(px + q, py); g.arc(px, py, q, 0, 7); } g.fill(); }

/** Draw a picture three times in red, green and blue, shifted, on black: printed-out-of-register colour. */
const layer = new OffscreenCanvas(W, H), lg = layer.getContext('2d');
export function split(g, draw, dx, dy, blur = 0) {
  fill(g, '#000'); g.save(); g.globalCompositeOperation = 'lighter'; if (blur) g.filter = `blur(${blur}px)`;
  [['#ff2030', -1], ['#20ff60', 0], ['#3040ff', 1]].forEach(([c, k]) => { lg.save(); lg.globalCompositeOperation = 'source-over'; fill(lg, '#000'); draw(lg); lg.globalCompositeOperation = 'multiply'; fill(lg, c); lg.restore(); g.drawImage(layer, dx * k, dy * k); }); g.restore();
}
