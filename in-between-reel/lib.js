// Shared helpers for the IN BETWEEN reel: palette, easing, springs, buffers, type.
import { clamp, lerp, progress, spring, outQuint, rng, mixLinear } from './motion-kit.mjs';
const inQuint = (k) => k ** 5;
const inOutQuint = (k) => (k < 0.5 ? 16 * k ** 5 : 1 - (-2 * k + 2) ** 5 / 2);

export { clamp, lerp, rng, mixLinear };
export const W = 1920, H = 1080, CX = 960, CY = 540;
export const SAFE = { x: 96, y: 54, sub: 920 }; // EBU graphics safe; keep key type above y 920 (subtitles)

// Tone of the reels: near-black and white with the electric blue of the blue square film (#2748F5),
// supported by Royal Sapphire from the glow-palettes house colours. Keys keep their roles:
// K ground, W paper, R accent (clip blue), Y highlight (Sapphire 5), S deep (Sapphire 2).
export const C = { K: '#0b0b0d', W: '#ffffff', R: '#2748f5', Y: '#7db2ff', S: '#0d2c8e', P: '#e6f0ff', CR: '#efe9dc' };
export const RGB = { K: [11, 11, 13], W: [255, 255, 255], R: [39, 72, 245], Y: [125, 178, 255], S: [13, 44, 142], P: [230, 240, 255] };
export const rgbStr = (a) => `rgb(${a[0]},${a[1]},${a[2]})`;

// One easing family: quint
export const E = { o: outQuint, i: inQuint, io: inOutQuint };
export const P = (t, t0, d) => progress(t, t0, d);

// Springs (closed form, frame-rate independent). Overshoot: snap 5.8 %, land 2.8 %, card 7.6 %, pop 4.3 %.
const SPRING_CFG = {
  snap: { stiffness: 320, damping: 24 },
  land: { stiffness: 300, damping: 26 },
  card: { stiffness: 140, damping: 15 },
  pop: { stiffness: 200, damping: 20 },
};
const springCache = {};
export function sp(name, dt) {
  if (!springCache[name]) springCache[name] = spring(SPRING_CFG[name]);
  return springCache[name](dt);
}

// Offscreen buffers, cleared on each request. makeCanvas works in the browser and in Node (@napi-rs/canvas).
let makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function setCanvasFactory(fn) { makeCanvas = fn; }
const pool = {};
export function buf(name, w = W, h = H) {
  let b = pool[name];
  if (!b || b.c.width !== w || b.c.height !== h) {
    const c = makeCanvas(w, h);
    b = pool[name] = { c, x: c.getContext('2d') };
  }
  const x = b.x;
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none';
  x.globalCompositeOperation = 'source-over'; x.imageSmoothingEnabled = true;
  x.clearRect(0, 0, w, h);
  return b;
}

export function bg(ctx, col) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); }

export function zoomAt(ctx, px, py, s) { ctx.translate(px, py); ctx.scale(s, s); ctx.translate(-px, -py); }

export function rrect(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}

// ---------- type ----------
export function font(ctx, fam, size) {
  if (fam === 'serif') ctx.font = `italic ${size}px ISerif`;
  else if (fam === 'mono') ctx.font = `500 ${size}px Mono`;
  else ctx.font = `${size}px Archivo`;
}

export function measure(ctx, str, fam, size) { font(ctx, fam, size); return ctx.measureText(str).width; }

export function text(ctx, str, x, y, size, fam, color, align = 'left') {
  font(ctx, fam, size); ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color; ctx.fillText(str, x, y); ctx.textAlign = 'left';
}

/**
 * Letters rise from behind a baseline mask (and optionally exit upward through it).
 * colors: string or (index) => string. Returns { x, w } of the laid-out line.
 */
export function rise(ctx, str, x, y, size, fam, colors, t, t0, o = {}) {
  const { dur = 0.6, stag = 0.035, align = 'left', exit = null, exitDur = 0.42, exitStag = 0.022, exitEase = E.i, maskTop = 1.05, maskBot = 0.32, alpha = 1 } = o;
  font(ctx, fam, size); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const w = ctx.measureText(str).width;
  const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]; if (ch === ' ') continue;
    const k = E.o(P(t, t0 + i * stag, dur)); if (k <= 0) continue;
    let dy = (1 - k) * size * 1.12;
    if (exit != null) { const e = exitEase(P(t, exit + i * exitStag, exitDur)); if (e >= 1) continue; dy -= e * size * 1.12; }
    const cx = x0 + ctx.measureText(str.slice(0, i)).width, cw = ctx.measureText(ch).width;
    ctx.save();
    ctx.beginPath(); ctx.rect(cx - size * 0.2, y - size * maskTop, cw + size * 0.4, size * (maskTop + maskBot)); ctx.clip();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = typeof colors === 'function' ? colors(i) : colors;
    ctx.fillText(ch, cx, y + dy);
    ctx.restore();
  }
  return { x: x0, w };
}

/** Type-on: first n characters of str, with an optional solid cursor while typing. */
export function typeOn(ctx, str, x, y, size, color, t, t0, cps = 24, align = 'center') {
  const n = Math.max(0, Math.min(str.length, Math.floor((t - t0) * cps)));
  if (t < t0) return;
  font(ctx, 'mono', size);
  const full = ctx.measureText(str).width;
  const x0 = align === 'center' ? x - full / 2 : x;
  ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.fillText(str.slice(0, n), x0, y);
  if (n < str.length) { const cw = ctx.measureText(str.slice(0, n)).width; ctx.fillRect(x0 + cw + 3, y - size * 0.8, size * 0.55, size * 0.95); }
}

// ---------- glyph probing (find a pixel point inside a letter's stroke or counter) ----------
/** Returns the centre of the first filled run (stroke) or the first gap after it (counter) on a row. */
export function probeGlyph(ch, fam, size, rowFrac, which = 'stroke') {
  const w = Math.ceil(size * 1.4), h = Math.ceil(size * 1.4);
  const b = buf('probe', w, h);
  font(b.x, fam, size); b.x.fillStyle = '#000'; b.x.textBaseline = 'alphabetic';
  const base = Math.round(size * 1.1);
  b.x.fillText(ch, 0, base);
  const y = Math.round(base - size * rowFrac);
  const row = b.x.getImageData(0, y, w, 1).data;
  const on = (i) => row[i * 4 + 3] > 128;
  let i = 0; while (i < w && !on(i)) i++;
  const s0 = i; while (i < w && on(i)) i++;
  const s1 = i; while (i < w && !on(i)) i++;
  const g1 = i;
  return which === 'stroke' ? { x: (s0 + s1) / 2, y: base - y } : { x: (s1 + g1) / 2, y: base - y };
  // x: offset from the glyph's drawing x; y: height above the baseline
}

/** Cover-fit an image into a rect. */
export function cover(ctx, img, x, y, w, h) {
  const r = Math.max(w / img.width, h / img.height);
  const sw = w / r, sh = h / r;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}
