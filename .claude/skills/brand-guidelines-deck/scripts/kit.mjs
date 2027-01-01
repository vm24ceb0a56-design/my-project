// Shared helpers: colour choice, the logo, the pattern, perspective.
const rgb = (hex) => { const h = hex.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const lum = (hex) => { const [r, g, b] = rgb(hex).map((v) => { const s = v / 255; return s <= .03928 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
export const rgbText = (hex) => rgb(hex).join(', ');
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// Which brand colour the logo takes on a given ground: the preferred one if it reads (3:1), else the best of the rest.
export function inkOn(brand, ground) {
  const { light, accent, dark, black } = brand.colors, want = contrast(ground, black.hex) < contrast(ground, light.hex) ? [accent.hex, light.hex] : [dark.hex, black.hex];
  return want.find((c) => contrast(c, ground) >= 3) ?? [light.hex, black.hex].sort((a, b) => contrast(b, ground) - contrast(a, ground))[0];
}

// mark: { inner, box: [x, y, w, h] }; word: { width, left } measured in the browser, in em
export function makeLogo(brand, mark, word) {
  const w = brand.wordmark, cap = w.capHeight, mh = (w.markHeight ?? 1) * cap, mw = mh * mark.box[2] / mark.box[3], gap = (w.gap ?? .3) * cap, H = Math.max(mh, cap), W = mw + gap + word.width;
  const U = 100, n = (v) => +(v * U).toFixed(2);
  const markSvg = (color, h) => `<svg class="mark" style="color:${color};height:${h}px;width:${h * mark.box[2] / mark.box[3]}px" viewBox="${mark.box.join(' ')}">${mark.inner}</svg>`;
  const logo = (color, h) => `<svg class="logo" style="color:${color};height:${h}px;width:${h * W / H}px" viewBox="0 0 ${n(W)} ${n(H)}">
    <svg x="0" y="${n((H - mh) / 2)}" width="${n(mw)}" height="${n(mh)}" viewBox="${mark.box.join(' ')}">${mark.inner}</svg>
    <text x="${n(mw + gap - word.left)}" y="${n((H + cap) / 2)}" fill="currentColor" style="font:${w.weight ?? 700} ${U}px '${w.font}';font-stretch:${w.stretch ?? 100}%;letter-spacing:${w.tracking ?? 0}em">${esc(w.text)}</text></svg>`;
  return { logo, mark: markSvg, ratio: W / H, markRatio: mark.box[2] / mark.box[3] };
}

// The pattern: one piece of the mark repeated, each copy wider than the last, at a constant height.
export function pieces(brand, w, h, { count = 9, from = .018, gap = .016 } = {}) {
  const p = brand.pattern, [bx, by, bw, bh] = p.box, room = 1 - gap * (count - 1); let g = 1.35, lo = 1, hi = 3;
  const total = (q) => from * (q ** count - 1) / (q - 1);
  for (let i = 0; i < 50; i++) { g = (lo + hi) / 2; if (total(g) > room) hi = g; else lo = g; }
  let x = 0, out = [];
  for (let i = 0; i < count; i++) { const pw = from * g ** i; out.push(`<path d="${p.path}" transform="translate(${x * w} 0) scale(${pw * w / bw} ${h / bh}) translate(${-bx} ${-by})"/>`); x += pw + gap; }
  return out.join('');
}
let ids = 0;
export const pattern = (brand, w, h, color, o) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block" fill="${color}">${pieces(brand, w, h, o)}</svg>`;
export function photoInPattern(brand, src, w, h, o) {
  if (!src) return pattern(brand, w, h, brand.colors.accent.hex, o); // no photo yet: the pattern itself
  const id = `pp${ids++}`;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block"><clipPath id="${id}">${pieces(brand, w, h, o)}</clipPath><image href="${src}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/></svg>`;
}

// Put a flat w x h element onto four corners (top left, top right, bottom right, bottom left).
export function onto(w, h, q, html, extra = '') {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det, k = (dx1 * sy - sx * dy1) / det, a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => +v.toFixed(8));
  return `<div style="position:absolute;left:0;top:0;width:${w}px;height:${h}px;transform-origin:0 0;transform:matrix3d(${m.join(',')});${extra}">${html}</div>`;
}
