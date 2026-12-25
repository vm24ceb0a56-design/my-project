// Backdrops for the shop pictures. The materials are shaded per pixel from a height field, small and then enlarged, which gives them the softness of a
// photo behind a sharp product. Every set fills the box 0,0,w,h with g already moved there. a and b are the two colours of the shop's pictures.
import { g, canvas, hash, rad, lin, cl } from './kit.js';
import { room, leaf, mix } from './products.js';
const rgb = (c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const green = (c) => { const [r, q, b] = rgb(c); return q > r * .95 && q > b ? c : '#3d6b35'; };
const grid = (x, y) => hash(x * 1.37 + y * 57.31 + 3.1), ease = (t) => t * t * (3 - 2 * t);
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j), p = grid(i, j), q = grid(i, j + 1); return (p + (grid(i + 1, j) - p) * u) * (1 - v) + (q + (grid(i + 1, j + 1) - q) * u) * v; };
const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 9) * .17;
const tone = ([r, q, b], k) => (k < 0 ? [r * (1 + k), q * (1 + k), b * (1 + k)] : [r + (255 - r) * k, q + (255 - q) * k, b + (255 - b) * k]);
const blend = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
function shade(w, h, px, wide = 300) {
  const W = wide, H = Math.max(8, Math.round(wide * h / w)), c = canvas(W, H), x = c.getContext('2d'), d = x.createImageData(W, H), k = 1 / H;
  for (let j = 0, o = 0; j < H; j++) for (let i = 0; i < W; i++, o += 4) { const p = px(i * k, j * k); d.data[o] = p[0]; d.data[o + 1] = p[1]; d.data[o + 2] = p[2]; d.data[o + 3] = 255; }
  x.putImageData(d, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h);
}
const satin = (seed) => (x, y) => { const q = fbm(x * 1.6 + seed, y * 1.6) * 3.2; return Math.sin(x * 5 + y * 3.4 + q * 2.6) * .5 + Math.sin(x * 11 - y * 4 + q * 3.7) * .2; };

export const SET = {
  window: (w, h, a, b, s) => room(w, h, a, b, s, 'window'), leaves: (w, h, a, b, s) => room(w, h, green(a), b, s, 'leaves'), dust: (w, h, a, b, s) => room(w, h, a, b, s, 'dust'),
  fabric(w, h, a, b, s) { const f = satin(s), A = rgb(a); shade(w, h, (x, y) => { const l = (f(x + .012, y + .008) - f(x, y)) * 13; return tone(A, cl(l * .55 + .06 + f(x, y) * .12, -.62, .62)); }); },
  water(w, h, a, b, s) { const A = rgb(a), B = rgb(b); shade(w, h, (x, y) => { const p = fbm(x * 3 + s, y * 3) * 5, l = (1 - Math.abs(Math.sin(x * 9 + p * 1.9))) ** 5 + (1 - Math.abs(Math.sin(y * 8 - x * 3 + p * 2.3))) ** 5; return tone(blend(B, A, cl(y)), cl(-.12 + l * .5, -.3, .8)); }); },
  stone(w, h, a, b, s) { const A = rgb(a), B = rgb(b); shade(w, h, (x, y) => { const edge = .66 + .03 * noise(x * 3 + s, 1), t = y > edge, n = fbm(x * (t ? 5 : 3) + s, y * (t ? 14 : 3)), c = Math.abs(fbm(x * 2 + s, y * 2 + 4) - .5) < .008 ? -.08 : 0; return tone(t ? B : A, (n - .5) * .75 + (t ? .12 - (y - edge) * .5 : -.12 + .3 * (1 - x * .8)) + c - (t && y < edge + .015 ? -.25 : 0)); }); },
  marble(w, h, a, b, s) { const A = rgb(a), B = rgb(b); shade(w, h, (x, y) => { const v = Math.abs(Math.sin((x * 1.3 + y * 2 + fbm(x * 2 + s, y * 2) * 3.4) * 3)), k = Math.max(0, 1 - v * 7); return blend(tone(A, .45 + (fbm(x * 4, y * 4 + s) - .5) * .25 - y * .12), B, k * .6); }); },
  sand(w, h, a, b, s) { const A = rgb(a), f = (x, y) => Math.sin(y * 34 + fbm(x * 1.6 + s, y * 1.6) * 16) * .5; shade(w, h, (x, y) => tone(A, cl((f(x + .006, y + .01) - f(x, y)) * .85 + (noise(x * 90, y * 90) - .5) * .1 + .1 - y * .2, -.5, .5))); },
  hills(w, h, a, b, s) { const A = rgb(a), B = rgb(b), sky = tone(A, .62), sun = [255, 226, 176]; shade(w, h, (x, y) => { let c = blend(tone(A, .2), sky, cl(y * 1.7)); const d = Math.hypot(x - 1.25, y - .36); c = blend(c, sun, Math.max(0, .85 - d * 1.5));
    for (let i = 0; i < 5; i++) { const e = .4 + i * .125 + .16 * (fbm(x * (1.4 + i * .5) + i * 9 + s, i) - .5) * (1.6 - i * .15); if (y > e) c = blend(blend(sky, B, .25 + i * .17), tone(B, -.45), cl((y - e) * 1.1 + (fbm(x * 16, y * 16) - .5) * .35 * (i / 4))); } return c; }); },
  wood(w, h, a, b, s) { const B = rgb(b); shade(w, h, (x, y) => { const p = Math.floor(y * 4.5), n = fbm(x * 1.4 + p * 11 + s, y * 34), gap = (y * 4.5) % 1 < .035; return tone(B, gap ? -.7 : (n - .5) * .8 + (hash(p + s) - .5) * .22 - .05); }); },
  // a laid table seen from above: bowls of beans, biscuits, powder
  food(w, h, a, b, s) { SET.wood(w, h, a, b, s); for (let i = 0; i < 7; i++) { const x = w * (.06 + .15 * i + .05 * hash(i + s)), y = h * (i % 2 ? .82 + .12 * hash(i) : .1 + .22 * hash(i + s)), r = h * (.13 + .06 * hash(i + 2 * s)); i % 3 === 2 ? biscuits(x, y, r, i + s) : bowl(x, y, r, ['#e9dfcf', '#2f5a63', '#d49a2a', '#a5432f'][(i + s) % 4], i % 2 ? '#4a2614' : '#8a5a2c', i + s); }
    for (let i = 0; i < 260; i++) { const q = hash(i) * 6.3, r = h * .2 * hash(i + 7); g.fillStyle = `rgba(${70 + 40 * hash(i)},35,16,.55)`; g.beginPath(); g.arc(w * .42 + r * 1.7 * Math.cos(q), h * .55 + r * Math.sin(q), 1 + 2.4 * hash(i + 3), 0, 7); g.fill(); } },
  plain(w, h, a, b) { g.fillStyle = lin(0, 0, w, h, [0, mix(a, .35)], [1, mix(a, -.06)]); g.fillRect(0, 0, w, h); g.fillStyle = lin(0, h * .72, 0, h, [0, mix(b, .1)], [1, mix(b, -.12)]); g.fillRect(0, h * .72, w, h * .28); },
};
const drop = (x, y, r) => { g.fillStyle = rad(x + r * .14, y + r * .2, r * 1.35, [0, 'rgba(12,5,2,.6)'], [.68, 'rgba(12,5,2,.45)'], [1, 'rgba(12,5,2,0)']); g.beginPath(); g.arc(x + r * .14, y + r * .2, r * 1.35, 0, 7); g.fill(); };
const disc = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function bowl(x, y, r, c, f, s) {
  drop(x, y, r); disc(x, y, r, lin(x - r, y - r, x + r, y + r, [0, mix(c, .45)], [.5, c], [1, mix(c, -.35)])); disc(x, y, r * .86, lin(x - r, y - r, x + r, y + r, [0, mix(c, -.45)], [1, mix(c, .12)])); disc(x, y + r * .03, r * .78, mix(f, -.4));
  for (let i = 0; i < 80; i++) { const q = hash(i + s) * 6.3, d = r * .72 * Math.sqrt(hash(i + s + 50)), u = x + d * Math.cos(q), v = y + d * Math.sin(q), k = r * .11; g.save(); g.translate(u, v); g.rotate(q * 3); g.fillStyle = lin(0, -k, 0, k, [0, mix(f, .35)], [.5, f], [1, mix(f, -.5)]); g.beginPath(); g.ellipse(0, 0, k * 1.35, k * .8, 0, 0, 7); g.fill(); g.restore(); }
}
function biscuits(x, y, r, s) { for (let i = 0; i < 4; i++) { const u = x + r * .75 * Math.cos(i * 1.7 + s), v = y + r * .6 * Math.sin(i * 1.7 + s), q = r * .56; drop(u, v, q); disc(u, v, q, lin(u - q, v - q, u + q, v + q, [0, '#e2ab6a'], [.6, '#bd7c3e'], [1, '#8a5226'])); for (let k = 0; k < 9; k++) disc(u + q * .7 * (hash(k + i * 9 + s) - .5) * 1.7, v + q * .7 * (hash(k + i * 5 + s) - .5) * 1.7, q * (.07 + .08 * hash(k)), '#3b1c0d'); } }
// loose greenery in front of or behind a product
export const sprig = (x, y, l, r, c, n = 7) => { for (let i = 0; i < n; i++) leaf(x, y, l * (.6 + .4 * hash(i + l)), r + (i / (n - 1) - .5) * 1.9, l * .24, mix(c, (hash(i) - .5) * .5)); };
