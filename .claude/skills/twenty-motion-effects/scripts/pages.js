// Effects that take one page to the next. a, b: canvases, images or video frames; w, h: size on screen.
import { clamp, lerp, smooth, hash, frames, layer, sizeOf } from './kit.js';

// 3 LIQUID TRANSITION  leaning ribbons flood in. The foot of each edge leads, the top hangs back, so straight edges bend while they
// move and are straight again at rest. Reference: 0.85 s, lean 37% of the height, about 5 frames between foot and top.
export function liquid(g, a, b, p, { w = 1920, h = 1080, colors = ['#e4472f', '#ffb648', '#2c4a73'], lean = .37, band = .15, side = 1, carry = .16 } = {}) {
  if (p <= 0) { g.drawImage(a, 0, 0, w, h); return; } if (p >= 1) { g.drawImage(b, 0, 0, w, h); return; }
  const n = colors.length, L = h * lean, B = w * band, from = w + L, to = -L - 60;
  const edge = (i, v) => { // x of ribbon i at height v (0 top, 1 foot)
    const lag = (1 - v) * .2 + i * .075, k = smooth(clamp((p * 1.42 - lag) / (1.42 - .2 - n * .075)));
    const roll = Math.sin(v * 5.2 + p * 7 + i * .9) * 46 * Math.sin(k * Math.PI), wide = B * i * Math.sin(k * Math.PI) ** .5;
    return lerp(from, to, k) + wide + L * (.5 - v) + roll;
  };
  const region = (q, i) => { q.beginPath(); for (let s = 0; s <= 40; s++) q.lineTo(edge(i, s / 40), h * s / 40); q.lineTo(w + 10, h + 1); q.lineTo(w + 10, -1); q.closePath(); };
  g.save(); if (side < 0) { g.translate(w, 0); g.scale(-1, 1); }
  const flip = (c) => (side < 0 ? layer('mirror', w, h, (q) => { q.translate(w, 0); q.scale(-1, 1); q.drawImage(c, 0, 0, w, h); }) : c);
  const away = w * carry * smooth(p), old = flip(a), [ow, oh] = sizeOf(old); g.drawImage(old, -away, 0, w, h); if (away > 0) g.drawImage(old, ow - 2, 0, 2, oh, w - away - 1, 0, away + 2, h); // its last column fills the gap
  colors.forEach((c, i) => { region(g, i); g.fillStyle = c; g.fill(); });
  region(g, n); g.clip(); g.drawImage(flip(b), w * carry * (1 - smooth(clamp(p * 1.1))), 0, w, h); g.restore();
}
// 6 MASK TRANSITION  measured opening of the circle, as a share of the size that covers the page. 1.07 s: slow, then all at once, then soft.
const OPEN = [[0, .16], [4, .172], [7, .207], [10, .272], [12, .33], [14, .434], [16, .524], [18, .648], [20, .75], [22, .845], [24, .91], [28, .975], [32, 1]];
export const opening = (t) => frames(t, OPEN);
// shape(g, r): optional outline to use instead of a circle. zoom: the new page starts smaller inside the window and grows with it.
export function maskOpen(g, a, b, t, { w = 1920, h = 1080, x = w / 2, y = h / 2, zoom = .62, shape, grow = 1 } = {}) {
  const k = opening(t), far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)), r = far * k * grow, s = lerp(zoom, 1, (k - .16) / .84);
  if (a) g.drawImage(a, 0, 0, w, h); if (r <= 0) return r;
  g.save(); g.translate(x, y); g.beginPath(); shape ? shape(g, r) : g.arc(0, 0, r, 0, 7); g.clip(); g.scale(s, s); g.drawImage(b, -x, -y, w, h); g.restore(); return r;
}

// 12 SHAPE TRANSITION  four slanted bars sweep across, cover everything, then go on the same way and uncover b.
// Reference: next bar 0.067 s later, each crosses in 0.2 s, covered for 0.2 s, 0.87 s in all.
const CROSS = [[0, 0], [1, .14], [2, .36], [3, .62], [4, .82], [5, .94], [6.5, 1]];
export const BANDS = { covered: .4, end: .9 };
export function bands(g, a, b, t, { w = 1920, h = 1080, colors, slant = .75, gap = 2, out = .5 } = {}) {
  const n = colors.length, H = h / n, S = H * slant, x = (q) => lerp(-S - 4, w + S + 4, frames(q, CROSS)), step = gap / 30;
  g.drawImage(t < BANDS.covered + .04 ? a : b, 0, 0, w, h);
  colors.forEach((c, i) => {
    const lead = x(t - i * step), back = x(t - out - i * step), y = Math.floor(i * H), z = Math.ceil((i + 1) * H); if (lead <= -S || back >= w + S) return;
    g.fillStyle = c; g.beginPath(); g.moveTo(back + S, y); g.lineTo(lead + S, y); g.lineTo(lead, z + .5); g.lineTo(back, z + .5); g.closePath(); g.fill();
  });
}

// 10 GLITCH  the picture holds each broken state for 4 or 5 reference frames (never one), cut into bars that slide sideways,
// with a warm copy to the left and a cold copy to the right (warm + cold = white, so untouched parts keep their colour). power 0..1. Average brightness hardly changes, so it does not flash.
export function glitch(g, pic, t, { w = 1920, h = 1080, power = 1, seed = 1, rate = 7, bars = ['#ffb648', '#ff5c33', '#7fd6e8'], split = .011, warm = '#ff5a3c', cold = '#00a5c3' } = {}) {
  const state = Math.floor(t * rate) + seed * 31;
  const tint = (name, c) => layer(name, w, h, (q) => { q.drawImage(pic, 0, 0, w, h); q.globalCompositeOperation = 'multiply'; q.fillStyle = c; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(pic, 0, 0, w, h); });
  if (power <= .001) { g.drawImage(pic, 0, 0, w, h); return; }
  const R = tint('glitch-warm', warm), C = tint('glitch-cold', cold), dx = w * split * power * (.6 + .8 * hash(state));
  let y = 0, i = 0; g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  while (y < h) { // bars of uneven height; about half of them stay in place
    const bar = Math.ceil(h * (.012 + .085 * hash(state * 3 + i * 1.9) ** 2)), k = hash(state * 7 + i * 2.7), shift = k < .45 ? 0 : (hash(state * 11 + i * 5.3) - .5) * w * .13 * power, H = Math.min(bar, h - y);
    const put = (src, x) => { x = ((x % w) + w) % w; g.drawImage(src, 0, y, w, H, x, y, w, H); g.drawImage(src, 0, y, w, H, x - w, y, w, H); }; // what leaves on one side comes back on the other
    g.globalCompositeOperation = 'source-over'; put(R, Math.round(shift - dx)); g.globalCompositeOperation = 'lighter'; put(C, Math.round(shift + dx)); y += bar; i++;
  }
  g.globalCompositeOperation = 'source-over';
  bars.forEach((c, j) => { if (hash(state * 5 + j) > power) return; g.fillStyle = c; g.fillRect(w * (.1 + .68 * hash(state * 13 + j * 3)), h * (.22 + .52 * hash(state * 17 + j * 7)), w * (.07 + .1 * hash(state + j * 9)), h * .014); });
  g.restore();
}
