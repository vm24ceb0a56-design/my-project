// The film: one line, then rows of lines, then a picture made of nothing but lines.
import { engrave, order, createPen } from './engrave.js';
import { lake } from './lake.js';
const W = 1920, H = 1080, DUR = 11, SW = 1200, SH = 675, PAPER = '#f1ece1', RED = '#c01f36', o = document.getElementById('c').getContext('2d');
const seg = (t, a, b, e = (x) => x * x * x * (x * (6 * x - 15) + 10)) => e(Math.min(1, Math.max(0, (t - a) / (b - a)))), mix = (a, b, k) => a + (b - a) * k;
const src = document.createElement('canvas'); src.width = SW; src.height = SH; const g = src.getContext('2d', { willReadFrequently: true });
lake(g, SW, SH, 4.1, { season: 1 }); const day = g.getImageData(0, 0, SW, SH);
const SUN = [.135, .235, .075], wave = (x, y) => Math.sin(x * 9 + Math.sin(y * 21) * 1.4) + Math.sin(x * 23 + y * 60) * .5 + Math.sin(y * 170) * .45;
for (let i = 0, d = day.data; i < d.length; i += 4) { // paper-white sun, red lines around it that break off raggedly near the hills
  const n = i / 4, x = (n % SW) / SW, y = Math.floor(n / SW) / SH; const sun = Math.hypot((x - SUN[0]) * SW / SH, y - SUN[1]) < SUN[2]; if (!sun && (y > .41 || d[i + 2] <= 118)) continue;
  const open = y > .20 + .13 * (wave(x, y) * .5 + .5);
  d[i] = d[i + 1] = d[i + 2] = sun || open ? 255 : 255 * mix(.60, .80, y / .34);
}
const art = order(engrave(day, { soft: 4, maxLength: 150, contrast: 1.35, layers: [[.94, 0, 1.0, 5.2], [.44, 1.05, 1.5, 4], [.2, -.75, 1.3, 2.6]], colour: (r, gg, b, x, y) => (r === b && r === gg && y < .41 ? RED : null) }), (s) => (s.ink ? .30 + s.x * .5 : s.layer * .20 + (s.y > .47 ? 0 : .10) + s.x * .42));
const pen = createPen(art, { width: 3840, span: .045 }), sheet = document.createElement('canvas'); sheet.width = 3840; sheet.height = pen.height; const sc = sheet.getContext('2d');

function render(t) {
  const p = seg(t, .1, 8.6, (x) => x ** 1.9 * .55 + x ** 1.1 * .45), out = seg(t, .6, 9.4), z = mix(4.2, 1, out), fx = mix(.045, .5, out), fy = mix(.56, .5, out);
  sc.fillStyle = PAPER; sc.fillRect(0, 0, 3840, sheet.height); pen.draw(sc, p);
  const w = 3840 / z, h = sheet.height / z, x = Math.min(3840 - w, Math.max(0, fx * 3840 - w / 2)), y = Math.min(sheet.height - h, Math.max(0, fy * sheet.height - h / 2));
  o.imageSmoothingQuality = 'high'; o.drawImage(sheet, x, y, w, h, 0, 0, W, H);
}
Object.assign(window, { DUR, render, READY: true });
