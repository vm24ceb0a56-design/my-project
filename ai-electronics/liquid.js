// Liquid metal: chrome droplets float with depth of field and crawling highlights; the camera racks onto one big drop,
// pulls back while the others stream in and merge into it, the liquid flows out into the words, and a glare sweeps
// across them. Shading: drops and text add into one height field that is blurred, thresholded and environment-mapped
// per pixel, so merging and flowing read as one liquid. Everything is in screen space (1920 × 1080).
import { g, cl, seg, lerp, oCub, ioCub, hash, flare, spark } from './lib.js';

const W = 1920, H = 1080, THR = .5, K = 42; // K: height-gradient → normal tilt
const canvas = (read) => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d', read ? { willReadFrequently: true } : undefined)]; };
const [MC, m] = canvas(), [HC, hc] = canvas(true), [OC, oc] = canvas();

// chrome environment for a normal: lavender sky, a sharp dark horizon, violet ground, one key light. yt shifts the
// horizon with screen height (studio reflection across a word); ph slowly turns the light so highlights crawl
const C = new Float32Array(3);
function env(nx, ny, nz, yt, ph) {
  const rx = 2 * nz * nx, ry = 2 * nz * ny, rz = 2 * nz * nz - 1, e = ry + .28 * rx * Math.sin(ph) + yt;
  const t = cl(-e * 1.4), q = cl(e * 1.3), b = Math.min(1, q * 3) * (1 - .55 * q), m = cl((e + .035) / .07); // m: soft horizon, no stair edge
  C[0] = lerp(lerp(246, 92, t), lerp(10, 132, b), m); C[1] = lerp(lerp(242, 82, t), lerp(6, 92, b), m); C[2] = lerp(lerp(255, 150, t), lerp(22, 236, b), m);
  const lx = -.42 + .25 * Math.cos(ph), ly = -.62, lz = .66, s = Math.max(0, (rx * lx + ry * ly + rz * lz) / Math.hypot(lx, ly, lz)) ** 48 * 255;
  C[0] += s; C[1] += s; C[2] += s;
}

// a chrome sphere sprite for the out-of-focus drops (blurred with a filter when drawn)
const SPR = (() => {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const px = (i + .5) / S * 2 - 1, py = (j + .5) / S * 2 - 1, d = px * px + py * py; if (d >= 1) continue;
    env(px, py, Math.sqrt(1 - d), .05, .6); const o = (j * S + i) * 4;
    im.data[o] = Math.min(255, C[0]); im.data[o + 1] = Math.min(255, C[1]); im.data[o + 2] = Math.min(255, C[2]); im.data[o + 3] = cl((1 - Math.sqrt(d)) * S / 2) * 255;
  }
  x.putImageData(im, 0, 0); return c;
})();

// sphere-like height profile (1 at the centre, .5 at the rim, 0 just outside) so drops dome and sum into metaballs
function drop(x, y, r) {
  if (r < .5) return;
  const R = r * 1.12, gr = m.createRadialGradient(x, y, 0, x, y, R);
  for (const [p, v] of [[0, 255], [.446, 238], [.67, 212], [.8, 183], [.893, 128], [1, 0]]) gr.addColorStop(p, `rgb(${v},${v},${v})`);
  m.fillStyle = gr; m.fillRect(x - R, y - R, 2 * R, 2 * R);
}

// points inside the text, ordered left → right, where the flowing liquid lands
const SAMPLES = new Map();
function samples(text, font, cx, cy, n) {
  const key = [text, font, cx, cy, n].join('|'); if (SAMPLES.has(key)) return SAMPLES.get(key);
  const [c, x] = canvas(true); x.font = font; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(text, cx, cy);
  const w = x.measureText(text).width, d = x.getImageData(0, 0, W, H).data, pts = [];
  for (let y = 0; y < H; y += 9) for (let X = 0; X < W; X += 9) if (d[(y * W + X) * 4 + 3] > 200) pts.push([X, y]);
  const pick = pts.map((p, i) => [hash(i * 7.3 + 1), p]).sort((a, b) => a[0] - b[0]).slice(0, n).map((q) => q[1]).sort((a, b) => a[0] - b[0]);
  const out = { pts: pick, x0: cx - w / 2, x1: cx + w / 2 }; SAMPLES.set(key, out); return out;
}

const DROPS = Array.from({ length: 34 }, (_, i) => ({
  x: hash(i * 3 + 1) * 2100 - 90, y: hash(i * 5 + 2) * 1160 - 40, z: .35 + hash(i * 7 + 3) * 1.3,
  r: 14 + hash(i * 11 + 4) ** 2 * 50, vx: (hash(i * 13) - .5) * 40, vy: -10 - hash(i * 17) * 22, ph: hash(i * 19) * 6.28,
}));

// the whole sequence; beats (s after t0): rack focus 1.3–2.4, pull back + merge 2.6–3.8, flow 3.9–5.5,
// hardening into solid metal letters 5.0–5.9, glare 5.9–6.8
export function liquidMetal(text, u, t0, { font = '900 210px Inter', cx = 960, cy = 610, hero = [1250, 420], flow = 110 } = {}) {
  const t = u - t0; if (t < 0) return;
  const focus = ioCub(seg(t, 1.3, 2.4)), Z = 1 + 1.4 * focus - 1.4 * ioCub(seg(t, 2.6, 3.8));
  const Cx = lerp(hero[0], 960, focus), Cy = lerp(hero[1], 540, focus), ph = .6 + t * .55;
  const view = (x, y) => [Cx + (x - hero[0]) * Z, Cy + (y - hero[1]) * Z]; // world → screen around the hero drop
  const S = samples(text, font, cx, cy, flow);
  // hero target: the word's centre, so the pulled-back camera lands on the text
  const hx = hero[0], hy = hero[1];
  m.globalCompositeOperation = 'source-over'; m.fillStyle = '#000'; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'lighter';
  let bx0 = W, by0 = H, bx1 = 0, by1 = 0; const box = (x, y, r) => { bx0 = Math.min(bx0, x - r); by0 = Math.min(by0, y - r); bx1 = Math.max(bx1, x + r); by1 = Math.max(by1, y + r); };
  let merged = 0;
  // 1) far drops: blurred chrome sprites until they stream in, then they join the height field
  for (let i = 0; i < DROPS.length; i++) {
    const d = DROPS[i], par = 1 / d.z, wx = d.x + d.vx * t * par + 14 * Math.sin(t * .9 + d.ph), wy = d.y + d.vy * t * par + 10 * Math.cos(t * .7 + d.ph);
    const k = ioCub(seg(t, 2.6 + hash(i * 23) * .5, 3.3 + hash(i * 23) * .5)), sw = Math.sin(Math.PI * k) * 160 * (i % 2 ? 1 : -1);
    const px = lerp(wx, hx, k) - sw * (wy - hy) / 900, py = lerp(wy, hy, k) + sw * (wx - hx) / 1600, r = d.r * (1 - .5 * k);
    if (k >= .85) { merged += d.r * d.r; continue; }
    const [sx, sy] = view(px, py), sr = r * Z * (k > .4 ? 1 : 1 / Math.sqrt(d.z));
    if (k > .4) { drop(sx, sy, sr); box(sx, sy, sr * 1.2); continue; }
    const blur = (Math.abs(d.z - 1) * 14 + 10 * focus) * (1 - k / .4);
    g.save(); g.globalAlpha = cl(t * 2) * (1 - k / .4 * .3); g.filter = blur > .5 ? `blur(${blur.toFixed(1)}px)` : 'none';
    g.drawImage(SPR, sx - sr, sy - sr, sr * 2, sr * 2); g.restore();
    if (i % 6 === 0 && blur < 6) spark(sx - sr * .35, sy - sr * .45, .6 + .4 * Math.sin(t * 5 + i), 5);
  }
  // 2) the hero drop: swells as the others merge in, then empties as the liquid flows out into the word
  const out = ioCub(seg(t, 3.9, 5.0)), HR = Math.min(170, Math.sqrt(78 * 78 + merged * .6)) * (1 - out);
  const [hsx, hsy] = view(hx, hy);
  if (HR > 1) { drop(hsx, hsy, HR * Z); box(hsx, hsy, HR * Z * 1.2); }
  // 3) flow: streams of drops arc from the hero to points inside the letters, left to right
  const span = S.x1 - S.x0;
  S.pts.forEach(([tx, ty], j) => {
    const o = (tx - S.x0) / span, a = 3.9 + o * .9 + hash(j * 31) * .15, k = oCub(seg(t, a, a + .65)); if (k <= 0) return;
    const r = lerp(24, 16, k) * (1 - seg(t, a + .75, a + 1.2)); if (r <= .5) return;
    const x = lerp(hsx, tx, k), y = lerp(hsy, ty, k) - Math.sin(Math.PI * k) * 120;
    drop(x, y, r); box(x, y, r * 1.2);
  });
  // 4) the word fills in behind the arriving liquid
  const front = lerp(S.x0 - 150, S.x1 + 150, seg(t, 4.3, 5.5));
  if (front > S.x0 - 150) {
    const gr = m.createLinearGradient(front - 160, 0, front + 30, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000');
    m.font = font; m.textAlign = 'center'; m.fillStyle = gr; m.fillText(text, cx, cy);
    const sz = parseFloat(font.match(/(\d+)px/)[1]); box((S.x0 + S.x1) / 2, cy - sz * .35, Math.max(span / 2, sz) + 30);
  }
  // 5) the liquid hardens into solid metal letters behind a second front; the glare then crosses the solid word
  const hard = lerp(S.x0 - 120, S.x1 + 120, seg(t, 5.0, 5.9)), ramp = (c) => { const gr = c.createLinearGradient(hard - 90, 0, hard + 90, 0); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); return gr; };
  const gk = seg(t, 5.9, 6.8), gs = lerp(S.x0 - 400, S.x1 + 700, gk); // glare band along x + .5 y
  g.save(); g.shadowColor = 'rgba(139,92,246,.45)'; g.shadowBlur = 40;
  if (bx1 > bx0 && t < 5.9) {
    hc.clearRect(0, 0, W, H); hc.filter = 'blur(7px)'; hc.drawImage(MC, 0, 0); hc.filter = 'none';
    shade(hc, bx0 - 30, by0 - 30, bx1 + 30, by1 + 30, K, null, cy, ph, -1e4, 0);
    if (t > 5.0) { oc.globalCompositeOperation = 'destination-out'; oc.fillStyle = ramp(oc); oc.fillRect(0, 0, W, H); oc.globalCompositeOperation = 'source-over'; }
    g.drawImage(OC, 0, 0);
  }
  if (t > 5.0) {
    const T = solid(text, font, cx, cy);
    shade(T.h, T.x0, T.y0, T.x1, T.y1, 26, T.a, cy, ph, gk > 0 && gk < 1 ? gs : -1e4, 1);
    if (t < 5.9) { oc.globalCompositeOperation = 'destination-in'; oc.fillStyle = ramp(oc); oc.fillRect(0, 0, W, H); oc.globalCompositeOperation = 'source-over'; }
    g.drawImage(OC, 0, 0);
  }
  g.restore();
  if (gk > 0 && gk < 1) flare(cl(gs - (cy - 60) * .5, S.x0, S.x1), cy - 60, Math.sin(Math.PI * gk), 220, true);
}

// crisp text: its exact mask (solid edges) and a lightly blurred copy as height (a rounded bevel, flat face); cached
const SOLID = new Map();
function solid(text, font, cx, cy) {
  const key = [text, font, cx, cy].join('|'); if (SOLID.has(key)) return SOLID.get(key);
  const [c, x] = canvas(true), [hC, h] = canvas(true); x.font = font; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText(text, cx, cy);
  h.fillStyle = '#000'; h.fillRect(0, 0, W, H); h.filter = 'blur(3.5px)'; h.drawImage(c, 0, 0); h.filter = 'none'; // on black: height lives in red
  const w = x.measureText(text).width, sz = parseFloat(font.match(/(\d+)px/)[1]);
  const T = { h, a: x.getImageData(0, 0, W, H).data, x0: cx - w / 2 - 20, x1: cx + w / 2 + 20, y0: cy - sz, y1: cy + sz * .35 };
  SOLID.set(key, T); return T;
}

// environment-mapped metal into OC over a rect, from a height canvas. alpha: liquid = threshold of the height;
// solid = the crisp mask A (full-frame RGBA). glare: x + .5y position of a white band (-1e4 = none)
function shade(hx, bx0, by0, bx1, by1, k, A, cy, ph, gs, metal) {
  const x0 = Math.max(3, Math.floor(bx0)), y0 = Math.max(3, Math.floor(by0)), x1 = Math.min(W - 3, Math.ceil(bx1)), y1 = Math.min(H - 3, Math.ceil(by1));
  oc.clearRect(0, 0, W, H); if (x1 <= x0 || y1 <= y0) return;
  const rw = x1 - x0, rh = y1 - y0, src = hx.getImageData(x0 - 3, y0 - 3, rw + 6, rh + 6).data, sw2 = rw + 6, R4 = sw2 * 4, im = oc.createImageData(rw, rh), o = im.data;
  for (let y = 0; y < rh; y++) for (let x = 0; x < rw; x++) {
    const X = x + x0, Y = y + y0, i = ((y + 3) * sw2 + x + 3) * 4, h = src[i] / 255;
    const a = A ? A[(Y * W + X) * 4 + 3] / 255 : cl((h - THR + .04) / .08); if (a <= 0) continue;
    let gx = 0, gy = 0; // averaged over a 7×5 window: 8-bit height steps would otherwise show as contour rings
    for (let j = -2; j <= 2; j++) { gx += src[i + j * R4 + 12] - src[i + j * R4 - 12]; gy += src[i + j * 4 + 3 * R4] - src[i + j * 4 - 3 * R4]; }
    let nx = -gx / 7650 * k, ny = -gy / 7650 * k; const inv = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= inv; ny *= inv;
    env(nx, ny, inv, (Y - cy + 70) / 260, ph);
    // solid: a bevel lit from the top left (the env alone barely changes across a sideways tilt) + faint brushing
    const lit = -.7 * nx - .7 * ny, br = metal ? (hash(Y * .37) - .5) * 9 * inv ** 8 + (lit > 0 ? 190 : 140) * lit : 0, gl = Math.exp(-(((X + Y * .5 - gs) / 110) ** 2)) * 230;
    const q = (y * rw + x) * 4; o[q] = C[0] + gl + br; o[q + 1] = C[1] + gl + br; o[q + 2] = C[2] + gl + br; o[q + 3] = a * 255;
  }
  oc.putImageData(im, x0, y0);
}
