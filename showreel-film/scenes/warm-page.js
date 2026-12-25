// The luvia page: headline, subline and glass prompt panel. Used full size in the garden and small on the laptop.
import { track, seg, smooth, clamp } from '../kit.js';
import { hex, css, mix, fit, flower, globe, plus } from './warm-ui.js';
import { glass } from './warm-glass.js';
// The page. Everything on it sits in the layout of frame 378 and follows the camera.
const WHITE = [255, 255, 255], TINT = ['#b83fe0', '#d05cea', '#e79cf2', '#f3c9f6'].map(hex), aged = (k) => { const v = clamp(k) * 4; return v >= 4 ? WHITE : mix(TINT[Math.floor(v)], TINT[Math.floor(v) + 1] || WHITE, v % 1); };
// Letters arrive one by one: `when(i)` = the frame letter i lands on; it goes from violet to white in `cool` frames.
export function lettering(g, text, x, y, w, font, f, when, cool, cold = null) {
  g.font = font; g.letterSpacing = '0px'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; const gap = (w - g.measureText(text).width) / text.length;
  for (let i = 0; i < text.length; i++) { const age = f - when(i); if (age < 0) continue; const k = age / cool; g.fillStyle = cold ? css(cold, clamp(.8 + age)) : css(aged(k), clamp(.55 + age) * (1 - (cool < 5 ? .4 : 0) * Math.exp(-(((k - .55) / .16) ** 2)))); g.fillText(text[i], x + g.measureText(text.slice(0, i + 1)).width - g.measureText(text[i]).width + gap * i, y); }
}
export const landing = (path) => (i) => { const n = i + 1; if (n <= path[0][1]) return path[0][0]; for (let j = 1; j < path.length; j++) if (n <= path[j][1]) return path[j - 1][0] + (path[j][0] - path[j - 1][0]) * (n - path[j - 1][1]) / (path[j][1] - path[j - 1][1]); return path[path.length - 1][0]; };
// o: when each part arrives, the glass of the panel, and how far the two headlines sit above it (up, upSub).
export function page(g, f, o) {
  const { up: lift = 0, upSub = 0 } = o;
  const H = '700 66px Inter'; lettering(g, 'Build something', 249, 199 - lift, 470, H, f, o.head, o.cool);
  const bloom = track(o.bloom, f), fy = 176 - lift; if (bloom > 0) { const c = g.createRadialGradient(790, fy, 0, 790, fy, 175); c.addColorStop(0, `rgba(${o.glow},${.75 * bloom})`); c.addColorStop(.35, `rgba(${o.glow},${.38 * bloom})`); c.addColorStop(1, `rgba(${o.glow},0)`); g.fillStyle = c; g.fillRect(600, fy - 180, 400, 360); }
  if (f >= o.opens) { const turn = -.5 * (1 - smooth(seg(f, o.opens, o.opens + 5))); flower(g, 786, fy, 36, { turn }); if (bloom > .1) flower(g, 786, fy, 36, { turn, flat: o.flash, hole: o.hole || '#fff', alpha: Math.min(1, bloom * (o.flashy || .6)) }); }
  lettering(g, 'luvia', 859, 199 - lift, 136, H, f, o.name, 7.4); lettering(g, 'Create apps and websites by chatting with AI', 289, 248 - upSub, 668, '500 35px Inter', f, o.sub, 3.6);
  glass(g, 253, 274, 740, 246, 37, o.panel);
  lettering(g, 'Ask luvia to create something...', 296, 328, 331, '400 27px Inter', f, o.ask, 1, [255, 255, 255]);
  const warm = 1 - seg(f, ...o.warm), ink = mix(WHITE, hex('#e6a6ee'), warm), chip = (cx, cy, w, h, a, hue = true) => { const c = g.createLinearGradient(cx - w * .2, cy - h / 2, cx + w * .1, cy + h / 2); c.addColorStop(0, `rgba(226,224,224,${a})`); c.addColorStop(1, `rgba(200,198,200,${a * .22})`); g.fillStyle = c; g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, h / 2); g.fill(); if (hue && warm > 0) { g.fillStyle = `rgba(196,90,200,${.16 * warm})`; g.fill(); } };
  chip(320, 472, 57, 57, .24); plus(g, 320, 472, 34, 3.5, o.turn[2] * (1 - smooth(seg(f, o.turn[0], o.turn[1]))), css(ink)); chip(440, 473.5, 146, 57, .22); globe(g, 399, 473, 14.6, css(ink), 2.4); g.fillStyle = css(ink, .92); fit(g, 'Public', 426, 486, 75, '400 31.5px Inter');
  chip(856, 476, 60, 60, .36, false); chip(932, 476, 59, 59, .24, false); const up = track(o.rise, f); if (up >= 45) return;
  g.save(); g.beginPath(); g.rect(800, 440, 190, 66); g.clip(); g.translate(0, up); g.fillStyle = '#eef0ee'; [8, 20, 12, 31, 12, 20, 8].forEach((h, i) => g.fillRect(855 + (i - 3) * 4.7, 476 - h / 2, 1.9, h)); g.strokeStyle = '#f4f5f4'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(931, 494); g.lineTo(931, 460); g.moveTo(923, 468.5); g.lineTo(931, 460); g.lineTo(939, 468.5); g.stroke(); g.restore();
}
