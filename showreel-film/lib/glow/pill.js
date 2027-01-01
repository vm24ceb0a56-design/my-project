// A glass pill that blurs what is behind it, with light on two opposite corners, and typing whose newest letters still glow.
import { cl, seg, smooth, rgb } from './gl.js';
const css = (c, a) => `rgb(${rgb(c).map((v) => Math.round(v * 255)).join(' ')} / ${a})`; let back = null;
export function glassPill(g, { x, y, w, h, radius = h / 2, blur = 16, tint = '#0a1208', dim = .42, rim = '#f4ffe2', line = 1.6, amount = 1 } = {}) {
  if (amount <= .003 || w < 2 || h < 2) return; const W = g.canvas.width, H = g.canvas.height, m = blur * 3; back ||= document.createElement('canvas'); back.width = Math.ceil(w + m * 2); back.height = Math.ceil(h + m * 2);
  back.getContext('2d').drawImage(g.canvas, x - w / 2 - m, y - h / 2 - m, w + m * 2, h + m * 2, 0, 0, back.width, back.height);
  g.save(); g.globalAlpha *= amount; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, radius); g.save(); g.clip(); g.filter = `blur(${blur}px) saturate(1.25)`; g.drawImage(back, x - w / 2 - m, y - h / 2 - m, w + m * 2, h + m * 2); g.filter = 'none';
  const f = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); f.addColorStop(0, css(tint, dim * .75)); f.addColorStop(1, css(tint, dim * 1.2)); g.fillStyle = f; g.fillRect(x - w / 2, y - h / 2, w, h); g.restore();
  g.lineWidth = line; const s = g.createLinearGradient(x - w / 2, y - h, x + w / 2, y + h); for (const [o, a] of [[0, .95], [.14, .7], [.3, .12], [.5, .05], [.7, .12], [.88, .7], [1, .95]]) s.addColorStop(o, css(rim, a)); g.strokeStyle = s; g.stroke(); g.restore();
}
// n: how many letters are typed (fractions fade the newest one in). glow: colour of the light at the cursor, or null.
export function typed(g, text, n, { x, y, font = '400 40px sans-serif', color = '#ffffff', glow = '#c8ee44', cursor = true, trail = 5, amount = 1 } = {}) {
  g.save(); g.font = font; g.textAlign = 'left'; g.textBaseline = 'middle'; g.globalAlpha *= amount; const size = +/(\d+(?:\.\d+)?)px/.exec(font)[1], left = (i) => g.measureText(text.slice(0, i)).width, i0 = Math.floor(n), head = x + left(Math.min(i0, text.length)) + (left(Math.min(i0 + 1, text.length)) - left(Math.min(i0, text.length))) * (n - i0);
  const busy = glow ? 1 - smooth(seg(n, text.length, text.length + 8)) : 0;
  if (busy > 0 && n > 0) { const r = size * 3.4, q = g.createRadialGradient(head, y, 0, head, y, r); [[0, .5], [.25, .22], [.6, .06], [1, 0]].forEach(([s, a]) => q.addColorStop(s, css(glow, a * busy))); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(head - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }
  for (let i = 0; i < Math.min(text.length, Math.ceil(n)); i++) { const a = smooth(cl((n - i) / 1.6)), hot = busy * cl(1 - (n - i) / trail); g.save(); g.globalAlpha *= a; g.fillStyle = color; if (hot > .02) { g.shadowColor = css(glow, hot); g.shadowBlur = size * .5; } g.fillText(text[i], x + left(i), y + size * .16 * (1 - a)); g.restore(); }
  if (cursor) { g.fillStyle = color; if (busy > 0) { g.shadowColor = css(glow, 1); g.shadowBlur = size * .55 * busy; } g.fillRect(head + size * .09, y - size * .56, Math.max(1.5, size * .045), size * 1.08); } g.restore();
}
