// Effects for words, numbers and small things that arrive: pop-in, count-up, particles, kinetic type, typewriter, burst.
import { clamp, seg, lerp, smooth, outExpo, hash, frames, canvas, at, fade } from './kit.js';

// 2 POP-IN  measured on an icon: full size after 0.1 s, 7% too big at 0.17 s, at rest at 0.33 s. Stagger 0.033 to 0.07 s.
const POP = [[-1, 0], [0, .56], [1, .8], [2, .95], [3, 1.03], [4, 1.067], [5, 1.06], [7, 1.03], [10, 1], [12, 1]];
const RISE = [[-1, .85], [0, .62], [1, .32], [2, .08], [3, -.08], [4, -.16], [5, -.17], [6, -.12], [8, -.04], [11, 0], [13, 0]];
// lift is in heights of the thing itself (positive = still below its place)
export const popIn = (t) => ({ scale: frames(t, POP), lift: frames(t, RISE), alpha: seg(t, -.034, .13) });
export function pop(g, t, x, y, size, paint) { const p = popIn(t); fade(g, p.alpha, () => at(g, x, y + p.lift * size, p.scale, 0, paint)); }

// 4 COUNT-UP  17% of what is left goes by every frame of the reference: very fast, then a long soft landing. 1.28 s.
export const countUp = (t, { from = 0, to = 100, dur = 1.28 } = {}) => from + (to - from) * outExpo(t / dur);
export const thousands = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');

// Draws a running number without sideways jitter: every digit sits in the place it has in the final text.
export function steady(g, now, final, x, y, { align = 'center' } = {}) {
  const wide = (s) => g.measureText(s).width, left = x - (align === 'center' ? wide(final) / 2 : align === 'right' ? wide(final) : 0), skip = final.length - now.length;
  g.save(); g.textAlign = 'center'; for (let i = 0; i < now.length; i++) { const j = i + skip; if (j >= 0) g.fillText(now[i], left + (wide(final.slice(0, j)) + wide(final.slice(0, j + 1))) / 2, y); } g.restore();
}

// 5 PARTICLES  makeDots samples anything you can draw; drawDots pushes the dots out of the pointer's way and lets them drift home.
export function makeDots(paint, w, h, { gap = 9, seed = 1, radius = 2.6 } = {}) {
  const c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }); paint(g); const px = g.getImageData(0, 0, w, h).data, dots = [];
  for (let y = gap / 2, n = 0; y < h; y += gap) for (let x = gap / 2; x < w; x += gap, n++) {
    const u = x + (hash(n + seed) - .5) * gap * 1.3, v = y + (hash(n * 1.7 + seed + 9) - .5) * gap * 1.3, i = (Math.round(v) * w + Math.round(u)) * 4;
    if (px[i + 3] > 128) { const k = hash(n * 2.3 + seed); dots.push({ x: u, y: v, r: radius * (k > .96 ? 2.4 : .55 + k * .7), k, n }); }
  }
  return dots;
}
// pointer(t) gives [x, y]. gather: 0..1 flies every dot to target(dot) -> [x, y]. Reference radius: 18% of the panel width.
export function drawDots(g, dots, t, { pointer, radius = 200, memory = .5, color = () => '#fff', gather = 0, target, alpha = 1 } = {}) {
  const steps = 8, past = pointer ? Array.from({ length: steps }, (_, i) => pointer(t - i * memory / steps)) : [], weight = past.map((_, i) => (1 - i / steps) ** 1.5), total = weight.reduce((a, b) => a + b, 0) / 1.35;
  for (const d of dots) {
    let ox = 0, oy = 0; const edge = radius * (.82 + .42 * d.k);
    past.forEach(([px, py], i) => { const dx = d.x - px, dy = d.y - py, l = Math.hypot(dx, dy) || 1; if (l < edge) { const f = (edge - l) * weight[i] / total / l; ox += dx * f; oy += dy * f; } });
    let x = d.x + ox + Math.sin(t * 2.1 + d.n) * 1.6, y = d.y + oy + Math.cos(t * 1.8 + d.n * 1.3) * 1.6;
    if (gather > 0) { const [a, b] = target(d), k = smooth(seg(gather, d.k * .3, .7 + d.k * .3)); x = lerp(x, a, k); y = lerp(y, b, k); }
    g.globalAlpha = alpha * (d.k > .96 ? .55 : .75 + .25 * d.k); g.fillStyle = color(d); g.beginPath(); g.arc(x, y, d.r, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}

// 7 KINETIC TYPOGRAPHY  letters roll through their slots until they spell the new words. Letters shared by both ends stay put.
// how(i, a, b): 'roll' (0.47 s), 'flip' (0.17 s round its own axis) or 'swing' (0.33 s, falls in from a quarter turn).
const SWING = [[0, -1.57], [2, -1.1], [4, -.35], [6, .18], [7.5, .24], [10, 0]];
export function rollText(g, from, to, t, { x = 0, y = 0, font, size, color = '#fff', stagger = .05, how = () => 'roll', align = 'left', track = 0 } = {}) {
  g.save(); g.font = font; g.letterSpacing = `${track}px`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  let same = 0; while (same < Math.min(from.length, to.length) && from[from.length - 1 - same] === to[to.length - 1 - same]) same++;
  const ha = from.length - same, hb = to.length - same, n = Math.max(ha, hb) + same, wide = (s) => g.measureText(s).width;
  const start = (s) => x - (align === 'center' ? wide(s) / 2 : 0), mid = (s, i) => start(s) + (wide(s.slice(0, i)) + wide(s.slice(0, i + 1))) / 2;
  const move = smooth(seg(t, 0, .4 + stagger * Math.max(ha, hb)));
  for (let i = 0; i < n; i++) {
    const tail = i >= n - same, ia = tail ? from.length - (n - i) : i, ib = tail ? to.length - (n - i) : i, a = from[ia] || '', b = to[ib] || '';
    if (tail) { g.fillText(b, lerp(mid(from, ia), mid(to, ib), move), y); continue; }
    const q = t - i * stagger, kind = how(i, a, b), ax = a ? mid(from, ia) : mid(to, ib), bx = b ? mid(to, ib) : ax, cx = lerp(ax, bx, move);
    if (kind === 'flip') { const k = smooth(seg(q, 0, .17)), s = Math.cos(k * Math.PI); at(g, cx, 0, [Math.max(.02, Math.abs(s)), 1], 0, () => g.fillText(s > 0 ? a : b, 0, y)); continue; }
    if (kind === 'swing') { fade(g, 1 - seg(q, 0, .1), () => g.fillText(a, cx, y)); fade(g, seg(q, 0, .16), () => at(g, cx, y - size * .3, 1, frames(q, SWING), () => g.fillText(b, 0, size * .3))); continue; }
    const k = smooth(seg(q, 0, .47)), h = size * 1.12; if (k <= 0) { g.fillText(a, cx, y); continue; } if (k >= 1) { g.fillText(b, cx, y); continue; }
    g.save(); g.beginPath(); g.rect(cx - size * 1.5, y - size * .86, size * 3, h); g.clip();
    g.fillText(a, cx, y - h * k); g.fillText(b, cx, y + h * (1 - k)); g.restore();
  }
  g.restore();
}

// 13 TYPEWRITER  about 23 letters a second, never even: one or two reference frames each, a longer wait after a word.
export function typewriter(text, t, { cps = 23, seed = 3 } = {}) {
  let clock = 0, n = 0; for (; n < text.length; n++) { clock += (.62 + .76 * hash(n * 3.1 + seed) + (text[n] === ' ' ? .5 : 0)) / cps; if (clock > t) break; }
  return { text: text.slice(0, n), done: n === text.length, caret: n < text.length || (t * 1.9) % 1 < .55 };
}
export const typingTime = (text, o) => { let t = 0; while (!typewriter(text, t, o).done && t < 60) t += 1 / 60; return t; };

// 11 BURST  first frame: pieces are already 80% of the way out. Then they drift, turn and fade between 0.27 and 0.6 s.
const FLY = [[0, .5], [1, .8], [3, .91], [6, .98], [9, 1], [20, 1.05]];
export function burst(g, x, y, t, { r = 180, colors = ['#fff'], n = 14, seed = 2, size = 1 } = {}) {
  if (t < 0 || t > .72) return; g.save(); g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const a = (i + (hash(i + seed) - .5) * .7) / n * Math.PI * 2, d = r * (.72 + .5 * hash(i * 3 + seed)) * frames(t, FLY), s = size * (13 + 9 * hash(i * 5 + seed)), life = 1 - smooth(seg(t, .27 + .14 * hash(i + 4), .68));
    fade(g, life, () => at(g, x + Math.cos(a) * d, y + Math.sin(a) * d + 26 * t * t * size, 1, a + t * (hash(i * 7) - .5) * 3, () => {
      g.strokeStyle = g.fillStyle = colors[i % colors.length]; g.lineWidth = 6 * size; g.beginPath();
      const kind = i % 4; if (kind === 0) { g.arc(0, 0, s * .42, 0, 7); g.fill(); return; }
      if (kind === 1) [0, 1, 2, 3, 4].forEach((j) => g.lineTo((j - 2) * s * .72, (j % 2 ? -1 : 1) * s * .36));
      if (kind === 2) { g.moveTo(-s, 0); g.lineTo(s * (1 - 1.2 * seg(t, .1, .6)), 0); }
      if (kind === 3) { g.moveTo(-s / 2, 0); g.lineTo(s / 2, 0); g.moveTo(0, -s / 2); g.lineTo(0, s / 2); }
      g.stroke();
    }));
  }
  g.restore();
}
// The thing that was tapped: pressed in before the burst, swells on it. t = 0 is the burst.
export const tapped = (t) => frames(t, TAP);
const TAP = [[-4, 1], [-2, .9], [-.5, .88], [1, 1.14], [3, 1.09], [6, .98], [9, 1.01], [12, 1]];
// Ring that opens from the fingertip and fades. t = 0 is the press.
export function ring(g, x, y, t, r = 90, color = '#fff') { if (t < 0 || t > .36) return; g.save(); g.globalAlpha *= 1 - smooth(t / .36); g.strokeStyle = color; g.lineWidth = lerp(7, 1, clamp(t / .36)); g.beginPath(); g.arc(x, y, r * (.25 + .75 * Math.sqrt(t / .36)), 0, 7); g.stroke(); g.restore(); }
