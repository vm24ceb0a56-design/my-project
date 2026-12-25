// Three prints on a table. No people: each hoodie stands as if on an invisible mannequin, in the pose and light of the shot.
import { g, lin, rad, rr, hash, lerp, canvas, on, line } from './kit.js';
import { worn } from './worn.js';
import { css } from './grade.js';
import { emb } from './script.js';
import { paperGrain, weave } from './cloth.js';
// local units: every print is 1000 wide. text = middle of the lettering, z = its size, s = hoodie scale
export const PRINTS = {
  a: { h: 1490, text: [0, -95], z: 63.3, s: .86, drop: 152, pose: 'hang', rim: 21 }, b: { h: 1370, text: [-95, -122], z: 72, s: 1.08, drop: 176, pose: 'bent', rim: 17 }, c: { h: 1316, text: [8, 45], z: 88, s: 1.09, drop: 196, pose: 'pocket', rim: 17 },
};
const back = {
  a(w, h) { g.fillStyle = lin(-w / 2, -h / 2, w / 2, h / 2, [0, '#d3ccc6'], [.4, '#e6e0da'], [.75, '#e2dad5'], [1, '#d0c6c0']); g.fillRect(-w / 2, -h / 2, w, h); weave(paperGrain(), .8, -w / 2, -h / 2, w, h, 1.4); },
  b(w, h) { g.fillStyle = lin(-w * .1, -h / 2, w * .1, h / 2, [0, '#3f7ab4'], [.45, '#5b95c8'], [1, '#93bfdf']); g.fillRect(-w / 2, -h / 2, w, h); g.save(); g.filter = 'blur(5px)'; line(170, -330, 520, -520, 'rgba(225,238,250,.3)', 5); line(200, -120, 520, -270, 'rgba(225,238,250,.14)', 9); g.restore(); },
  c(w, h) { // roller shutter
    g.fillStyle = '#c23a28'; g.fillRect(-w / 2, -h / 2, w, h); const n = 44; for (let y = -h / 2, i = 0; y < h / 2; y += n, i++) { g.fillStyle = lin(0, y, 0, y + n, [0, '#6e160c'], [.1, '#a52c1c'], [.32, '#d9503a'], [.55, '#d04432'], [.82, '#b03222'], [1, '#7c1b10']); g.fillRect(-w / 2, y, w, n); line(-w / 2, y + n * .3, w / 2, y + n * .3, `rgba(255,170,140,${.12 + hash(i) * .16})`, 2); }
    g.save(); g.filter = 'blur(22px)'; g.fillStyle = 'rgba(50,8,6,.62)'; g.beginPath(); g.moveTo(330, h / 2 + 40); g.lineTo(300, 60); g.quadraticCurveTo(330, -150, 420, -190); g.lineTo(w, -240); g.lineTo(w, h); g.fill(); g.restore(); weave(paperGrain(), .5, -w / 2, -h / 2, w, h, 1.4);
  },
};
const SHOT = { a: { sun: -1, cast: [['rgb(84,64,50)', 54, 22, 2, .72], ['rgb(90,66,54)', 18, 54, 12, .3]] }, b: { sun: 1 }, c: { sun: -1, cast: [['rgb(46,8,6)', 60, 28, 4, .62]] } };
const rim = { a: [-1, 'rgba(255,240,225,.26)'], b: [1, 'rgba(255,240,220,.36)'], c: [-1, 'rgba(255,205,180,.3)'] };
function paint(k) {
  const p = PRINTS[k], W = 1000, H = p.h, [tx, ty] = p.text;
  rr(-W / 2, -H / 2, W, H, 6); g.fillStyle = '#fbf9f5'; g.fill(); g.save(); g.beginPath(); g.rect(-W / 2 + p.rim, -H / 2 + p.rim, W - 2 * p.rim, H - 2 * p.rim); g.clip(); back[k](W, H);
  worn(p.pose, tx, ty - p.drop, p.s, { ...SHOT[k], hook: 1 });
  emb('dry', 'orange', tx - 643 / 400 * p.z, ty + 98 / 400 * p.z, p.z, { sh: .5 });
  const [d, c] = rim[k]; g.globalCompositeOperation = 'soft-light'; g.fillStyle = rad(d * 330, -260, 900, [0, c], [1, 'rgba(255,240,225,0)']); g.fillRect(-W / 2, -H / 2, W, H); g.globalCompositeOperation = 'source-over'; g.restore();
}
const cache = {};
const picture = (k) => (cache[k] ||= (() => { const c = canvas(1500, PRINTS[k].h * 1.5), x = c.getContext('2d'); x.scale(1.5, 1.5); x.translate(500, PRINTS[k].h / 2); on(x, () => paint(k)); return c; })());
export function print(k, cx, cy, w, deg) { // centre, width in frame px, tilt
  const u = w / 1000, h = PRINTS[k].h; g.save(); g.translate(cx, cy); g.rotate(deg * Math.PI / 180); g.scale(u, u); const m = g.getTransform(), q = Math.hypot(m.a, m.b);
  g.save(); g.shadowColor = 'rgba(60,48,40,.42)'; g.shadowBlur = 46 * q; g.shadowOffsetX = 12 * q; g.shadowOffsetY = 24 * q; g.fillStyle = '#fff'; g.fillRect(-500, -h / 2, 1000, h); g.restore();
  g.imageSmoothingQuality = 'high'; g.drawImage(picture(k), -500, -h / 2, 1000, h); g.restore();
}
export function table() { g.fillStyle = lin(0, 0, 1280, 720, [0, '#c6c1b7'], [.3, '#d6d2c9'], [.6, '#c9c4ba'], [1, '#98938a']); g.fillRect(0, 0, 1280, 720); g.save(); g.filter = 'blur(50px)'; g.fillStyle = 'rgba(110,102,92,.2)'; g.beginPath(); g.moveTo(900, -60); g.lineTo(1090, -60); g.lineTo(760, 800); g.lineTo(520, 800); g.fill(); g.beginPath(); g.moveTo(1240, -60); g.lineTo(1400, -60); g.lineTo(1200, 800); g.lineTo(1000, 800); g.fill(); g.restore(); weave(paperGrain(), .6, 0, 0, 1280, 720, 1); }
// light leak: a red streak sweeps across and adds its light to the picture. Ahead of it the film is fogged warm; behind it the
// haze dies away over the next three or four frames. `mask` limits it to one print; T, G = length and strength of the haze behind it.
export function leak(x, dir, a = 1, mask, [T, G] = [1, 1]) {
  if (a <= 0) return; const fog = mask ? a * .3 : a; g.save(); if (mask) { const [k, cx, cy, w, deg] = mask, h = PRINTS[k].h * w / 1000; g.beginPath(); const r = deg * Math.PI / 180, C = Math.cos(r), S = Math.sin(r); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.lineTo(cx + u * w / 2 * C - v * h / 2 * S, cy + u * w / 2 * S + v * h / 2 * C); g.clip(); }
  const D0 = -1300, D1 = 1500, sweep = (...s) => { g.fillStyle = lin(x + D0 * dir, 0, x + D1 * dir, 60, ...s.map(([d, c]) => [(d - D0) / (D1 - D0), c])); g.fillRect(0, 0, 1280, 720); };
  g.globalCompositeOperation = 'multiply'; sweep([-500, 'rgb(255,255,255)'], [-60, css(255, lerp(255, 248, a), lerp(255, 216, a))], [200, css(255, lerp(255, 240, a), lerp(255, 206, a))], [900, css(255, lerp(255, 240, a), lerp(255, 204, a))]);
  g.globalCompositeOperation = 'source-over'; const P = (k) => css(232, 168, 132, k * fog); sweep([-400, P(0)], [0, P(.05)], [260, P(.09)], [1200, P(.09)]); // lifts the lettering to peach
  g.globalCompositeOperation = 'screen'; const H = (r, q, b, k = a) => css(r * k, q * k, b * k); sweep([Math.max(-1290, -1050 * T), 'rgb(0,0,0)'], [-640 * T, H(14, 8, 6, fog * G)], [-320 * T, H(46, 29, 20, fog * G)], [-110 * T, H(50, 30, 21, fog * G)], [-10, H(108, 28, 14)], [70, H(82, 22, 14)], [190, H(30, 15, 16, fog)], [420, H(28, 12, 18, fog)]); g.restore();
}
// draw a flat canvas into a four-sided shape (corners tl, tr, br, bl), with the perspective of a tilting card
export function warp(img, [A, B, C, D], n = 60) {
  const wt = Math.hypot(B[0] - A[0], B[1] - A[1]), wb = Math.hypot(C[0] - D[0], C[1] - D[1]), W = img.width, H = img.height, T = (v) => v * wt / ((1 - v) * wb + v * wt), mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  for (let i = 0; i < n; i++) {
    const v0 = i / n, v1 = Math.min(1, (i + 1.35) / n), L0 = mix(A, D, T(v0)), R0 = mix(B, C, T(v0)), L1 = mix(A, D, T(v1)), dv = (v1 - v0) * H;
    g.save(); g.transform((R0[0] - L0[0]) / W, (R0[1] - L0[1]) / W, (L1[0] - L0[0]) / dv, (L1[1] - L0[1]) / dv, L0[0], L0[1]); g.drawImage(img, 0, v0 * H, W, dv, 0, 0, W, dv); g.restore();
  }
}
