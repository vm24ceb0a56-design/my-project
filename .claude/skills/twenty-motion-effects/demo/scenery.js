// Painted landscapes: mountains with a lit and a shaded side, pines, water, the night train on its viaduct.
import { hash, noise, mix, rgba, picture, pill, at } from '../scripts/index.js';
import { C, W, H, stars, grain, crescent } from './brand.js';

const down = (g, y0, y1, ...s) => { const q = g.createLinearGradient(0, y0, 0, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
export const glow = (g, x, y, r, color, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, rgba(color, a * (1 - i / 8) ** 2.2)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };

// one mountain: jagged outline, a wandering spine splits light from shade, snow hangs from the top
export function mountain(g, x, y, w, h, { lit, shade, haze, snow, seed = 1 }) {
  const side = (d) => Array.from({ length: 15 }, (_, i) => { const k = i / 14; return [x + d * w / 2 * (k + (hash(seed + i * 3 + d) - .5) * .13 * Math.sin(k * 3.14)), y - h * (1 - k) ** 1.12 - (hash(seed * 2 + i + d) - .5) * h * .05 * (i ? 1 : 0)]; });
  const spine = Array.from({ length: 11 }, (_, i) => { const k = i / 10; return [x + (hash(seed * 5 + i) - .45) * w * .2 * k + (i % 2 ? 1 : -1) * w * .022 * k, y - h * (1 - k)]; });
  const L = side(-1), R = side(1), face = (edge, a) => { g.beginPath(); edge.forEach((p) => g.lineTo(...p)); [...spine].reverse().forEach((p) => g.lineTo(...p)); g.closePath(); g.fillStyle = down(g, y - h, y, a, mix(a, haze, .35), haze); g.fill(); };
  face(L, lit); face(R, shade);
  if (!snow) return;
  const cap = (edge, color) => { // snow follows the slope, with teeth running down the gullies
    g.save(); g.beginPath(); edge.forEach((p) => g.lineTo(...p)); [...spine].reverse().forEach((p) => g.lineTo(...p)); g.closePath(); g.clip(); g.beginPath(); g.moveTo(x - w, y - h * 1.1); g.lineTo(x + w, y - h * 1.1);
    for (let i = 0; i <= 22; i++) { const u = 1 - i / 11, deep = .3 + .2 * hash(seed * 9 + i) + (i % 2 ? .13 : -.05); g.lineTo(x + u * w * .55, y - h * (1 - deep) - h * .05 * Math.abs(u)); } g.closePath(); g.fillStyle = color; g.fill(); g.restore();
  };
  cap(L, snow[0]); cap(R, snow[1]);
}
export function hills(g, y, amp, seed, colors, w = W, h = H, rough = 1) {
  g.beginPath(); g.moveTo(-10, h + 10); for (let x = -10; x <= w + 10; x += 6) g.lineTo(x, y - amp * (noise(x / 420, seed) * 1.1 + noise(x / 130, seed + 3) * .42 * rough + noise(x / 34, seed + 7) * .1 * rough)); g.lineTo(w + 10, h + 10); g.closePath(); g.fillStyle = down(g, y - amp, y + amp * 1.6, ...colors); g.fill();
}
export function pine(g, x, y, h, color, seed = 1) {
  g.fillStyle = color; g.fillRect(x - h * .014, y - h * .2, h * .028, h * .22); const n = 11;
  g.beginPath(); g.moveTo(x, y - h);
  for (const d of [1, -1]) { for (let j = 0; j < n; j++) { const i = d > 0 ? j : n - 1 - j, k = (i + 1) / n, r = h * .2 * k ** .82 * (.8 + .4 * hash(seed + i * 3 + d)), top = y - h + h * .9 * k; if (d > 0) { g.lineTo(x + r, top + h * .012); g.lineTo(x + r * .42, top - h * .012); } else { g.lineTo(x - r * .42, top - h * .012); g.lineTo(x - r, top + h * .012); } } }
  g.closePath(); g.fill();
}
export const forest = (g, y, n, size, color, seed, w = W, wave = 40) => { for (let i = 0; i < n; i++) { const x = (i + hash(i + seed)) / n * w; pine(g, x, y + noise(x / 300, seed) * wave, size * (.6 + .6 * hash(i * 3 + seed)), color, i + seed); } };
export function water(g, y, h, w, top, bottom, light, lx, seed = 1) {
  g.fillStyle = down(g, y, y + h, top, bottom); g.fillRect(0, y, w, h);
  for (let i = 0; i < 90; i++) { const k = hash(i + seed) ** 1.6, yy = y + 3 + k * h, near = Math.exp(-(((hash(i * 3 + seed) - .5) * 3) ** 2)); g.fillStyle = rgba(light, .5 * near * (1 - k * .55)); const l = (10 + 60 * k) * (.5 + hash(i * 7)); g.fillRect(lx + (hash(i * 3 + seed) - .5) * (60 + 260 * k) - l / 2, yy, l, 1 + 2.6 * k); }
}

// small landscapes for the wall, the tunnel and the tickets
export const PLACES = {
  sea: { sky: ['#1c3358', '#6b7fa0', '#ffb27a', '#ffd99b'], sun: [.62, .5, 1], sea: ['#e89a72', '#1d3a60'], ridge: ['#53698f', '#8f8ea6'] },
  alps: { sky: ['#0d1b34', '#2f4f7c', '#a9bccf'], peaks: 1, snow: ['#f3f7fa', '#7f9abc'], ridge: ['#223c62', '#4d6c97'], trees: '#0d1c31' },
  forest: { sky: ['#3d6188', '#a9bccf', '#e8edf1'], ridge: ['#47688f', '#a9bccf'], trees: '#142d42', mist: 1 },
  lake: { sky: ['#070f1f', '#14243f', '#2f4f7c'], moon: [.68, .24], peaks: 1, snow: ['#a9bccf', '#4a6890'], ridge: ['#0f1f38', '#1f3860'], sea: ['#1b3154', '#081223'], stars: 1 },
  dunes: { sky: ['#2f4f7c', '#d8a08a', '#ffc879'], sun: [.3, .52, .8], ridge: ['#d97b4f', '#ffb27a'], fields: ['#b9553a', '#6e3140'] },
  city: { sky: ['#0b1526', '#2a4168', '#f08a5a'], city: 1, sea: ['#50597c', '#0b1526'], stars: 1 },
};
export function place(name, w = 760, h = 560, seed = 3) {
  const o = PLACES[name]; return picture(w, h, (g) => {
    const hz = h * .6; g.fillStyle = down(g, 0, hz * 1.05, ...o.sky); g.fillRect(0, 0, w, h); if (o.stars) stars(g, w, h * .5, 90, seed);
    if (o.sun) { glow(g, w * o.sun[0], h * o.sun[1], h * .62, '#ffd99b', .75); g.fillStyle = '#fff1d2'; g.beginPath(); g.arc(w * o.sun[0], h * o.sun[1], h * .062, 0, 7); g.fill(); }
    if (o.moon) { glow(g, w * o.moon[0], h * o.moon[1], h * .4, '#e8edf1', .35); at(g, w * o.moon[0], h * o.moon[1], 1, 0, () => { crescent(g, h * .065); g.fillStyle = '#ffe9c4'; g.fill(); }); }
    if (o.peaks) [[.86, .42, .5], [.18, .5, .62], [.52, .66, .72]].forEach(([x, hh, ww], i) => mountain(g, w * x, hz + 8, w * ww, h * hh * .78, { lit: mix(o.ridge[1], '#ffffff', .1), shade: o.ridge[0], haze: o.ridge[1], snow: o.snow, seed: seed + i * 7 }));
    else if (o.ridge) { hills(g, hz - h * .02, h * .15, seed, [mix(o.ridge[0], o.ridge[1], .5), o.ridge[1]], w, h, .5); hills(g, hz + h * .03, h * .1, seed + 4, [o.ridge[0], o.ridge[1]], w, h, .5); }
    if (o.peaks && !o.sea) { hills(g, hz + h * .06, h * .09, seed + 20, ['#34527f', '#1c3355'], w, h, 1); forest(g, hz + h * .2, 26, h * .16, '#1a3052', seed + 8, w, 20); hills(g, hz + h * .24, h * .07, seed + 26, ['#152a49', '#0d1c31'], w, h, 1); }
    if (o.city) for (let i = 0; i < 40; i++) { const x = i / 40 * w, bw = w * (.02 + .035 * hash(i + 2)), bh = h * (.06 + .3 * hash(i * 3 + 1) ** 2); g.fillStyle = mix('#14243f', '#2a4168', hash(i * 5)); g.fillRect(x, hz - bh, bw, bh + 4); for (let j = 0; j < 14; j++) if (hash(i * 13 + j) > .45) { g.fillStyle = rgba(C.lamp, .4 + .6 * hash(j + i * 3)); g.fillRect(x + 3 + (j % 3) * bw * .28, hz - bh + 6 + Math.floor(j / 3) * 9, 3, 4); } }
    if (o.sea) water(g, hz, h - hz, w, ...o.sea, o.sun ? '#ffe2b0' : o.city ? '#ffb648' : '#e8edf1', w * (o.sun || o.moon || [.5])[0], seed);
    if (o.fields) { hills(g, h * .78, h * .16, seed + 9, o.fields, w, h, .15); hills(g, h * .95, h * .16, seed + 14, [mix(o.fields[0], o.fields[1], .6), '#3a1f35'], w, h, .15); }
    if (o.mist) for (let i = 0; i < 4; i++) { const y = h * (.56 + .13 * i); forest(g, y + h * .16, 16 - i * 2, h * (.24 + .1 * i), mix('#a9bccf', o.trees, .25 + .25 * i), seed + i * 5, w, 20); g.fillStyle = down(g, y, y + h * .2, 'rgba(200,214,226,0)', `rgba(200,214,226,${.42 - i * .12})`); g.fillRect(0, y, w, h * .2); }
    else if (o.trees) forest(g, h * 1.0, 13, h * .3, o.trees, seed, w, 24);
    grain(g, w, h, 9, seed);
  });
}

// the train, drawn to the right; x is its nose, y the rail
export function train(g, x, y, s = 1, cars = 7) {
  at(g, x, y, s, 0, () => {
    glow(g, 40, -26, 330, C.lamp, .5); g.fillStyle = (() => { const q = g.createLinearGradient(0, 0, 420, 0); q.addColorStop(0, rgba(C.lamp, .5)); q.addColorStop(1, rgba(C.lamp, 0)); return q; })(); g.beginPath(); g.moveTo(-6, -24); g.lineTo(420, -60); g.lineTo(420, 16); g.lineTo(-6, -16); g.fill();
    for (let i = cars; i >= 0; i--) {
      const L = 236, X = -(i + 1) * (L + 6), body = down(g, -62, -8, '#3c5f92', '#1b3157', '#101f3a'); g.fillStyle = body; g.beginPath();
      if (i === 0) { g.moveTo(X, -62); g.lineTo(X + L * .72, -62); g.quadraticCurveTo(X + L * .93, -56, X + L, -22); g.quadraticCurveTo(X + L, -8, X + L - 12, -8); g.lineTo(X, -8); } else g.roundRect(X, -62, L, 54, 7); g.closePath(); g.fill();
      g.fillStyle = C.ember; g.fillRect(X, -19, i ? L : L - 6, 4); g.fillStyle = 'rgba(232,237,241,.35)'; g.fillRect(X + 4, -61, i ? L - 8 : L * .7, 1.6);
      for (let j = 0; j < 7; j++) { if (!i && j > 4) continue; const on = hash(i * 7 + j * 3) > .24; g.fillStyle = on ? mix(C.lamp, '#ffe7bd', hash(i + j * 5)) : '#0d1a30'; pill(g, X + 15 + j * 31, -49, 20, 21, 5); g.fill(); }
      if (!i) { g.fillStyle = '#0a1426'; g.beginPath(); g.moveTo(X + L * .76, -53); g.quadraticCurveTo(X + L * .89, -48, X + L * .945, -32); g.lineTo(X + L * .77, -32); g.fill(); g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(X + L - 9, -20, 3.6, 0, 7); g.fill(); }
      g.fillStyle = '#070e1b'; for (const q of [30, 56, L - 62, L - 36]) { g.beginPath(); g.arc(X + q, -4, 6.5, 0, 7); g.fill(); }
    }
  });
}
export function viaduct(g, y, w, h, light, dark) {
  const span = 210; g.fillStyle = down(g, y, y + h, light, dark); g.beginPath(); g.rect(0, y, w, h);
  for (let x = 24; x < w; x += span) { const r = (span - 48) / 2; g.moveTo(x + r * 2, y + h); g.lineTo(x + r * 2, y + 34 + r); g.arc(x + r, y + 34 + r, r, 0, Math.PI, true); g.lineTo(x, y + h); g.closePath(); } g.fill('evenodd');
  g.fillStyle = mix(light, '#ffffff', .18); g.fillRect(0, y, w, 5); g.fillStyle = rgba('#050b16', .35); g.fillRect(0, y + 5, w, 7);
}
