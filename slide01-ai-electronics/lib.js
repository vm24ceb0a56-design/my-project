// Shared drawing kit: dark stage, white type, violet heat. Every function draws on the current context `g`.
export let g = null;
export const setCtx = (c) => { g = c; };

export const BG = '#08070F', INK = '#F5F3FF', INK2 = '#B3ADC9', MUTE = '#6E6887', PAPER_INK = '#17131F';
export const V = '#8B5CF6', V2 = '#A78BFA', VL = '#DDD0FF', HOT = '#B07CFF', VD = '#4C1D95', PINK = '#F472B6';
export const vA = (a) => `rgba(139,92,246,${a})`;
export const wA = (a) => `rgba(245,243,255,${a})`;
export const inkA = (a) => `rgba(23,19,31,${a})`;

// ---- math ----
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const seg = (t, a, b) => cl((t - a) / (b - a));
export const lerp = (a, b, k) => a + (b - a) * k;
export const oCub = (k) => 1 - Math.pow(1 - k, 3);
export const oQuint = (k) => 1 - Math.pow(1 - k, 5);
export const ioCub = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const oBack = (k, s = 1.3) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
export const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const bez = (p, k) => { const u = 1 - k; return [0, 1].map((i) => u * u * u * p[0][i] + 3 * u * u * k * p[1][i] + 3 * u * k * k * p[2][i] + k * k * k * p[3][i]); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixC = (a, b, k) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
// mean of f over the last `span` seconds: a deterministic, lagging follow-camera
// eased (Hann-weighted) mean of f over the last `span` seconds: a deterministic, smoothly lagging follow-camera
export const follow = (f, u, span = .5, n = 40) => {
  let s = 0, w = 0;
  for (let j = 0; j < n; j++) { const k = Math.sin(Math.PI * (j + .5) / n) ** 2; s += k * f(u - span * j / (n - 1)); w += k; }
  return s / w;
};

// ---- stage ----
export function stage({ grid = 1, light = 1 } = {}) {
  g.fillStyle = BG; g.fillRect(-4000, -3000, 10000, 8000);
  const r = g.createRadialGradient(960, -320, 0, 960, -320, 1350);
  r.addColorStop(0, `rgba(205,195,255,${.17 * light})`); r.addColorStop(.45, `rgba(140,115,230,${.06 * light})`); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(-4000, -3000, 10000, 8000);
  if (grid <= 0) return;
  g.lineWidth = 1;
  for (const major of [0, 1]) {
    g.beginPath();
    for (let i = 0, x = -1920; x <= 3840; x += 48, i++) if ((i % 4 === 0) === !!major) { g.moveTo(x + .5, -2200); g.lineTo(x + .5, 3300); }
    for (let i = 0, y = -2148; y <= 3300; y += 48, i++) if ((i % 4 === 0) === !!major) { g.moveTo(-1920, y + .5); g.lineTo(3840, y + .5); }
    g.strokeStyle = wA((major ? .075 : .035) * grid); g.stroke();
  }
}

// ---- type ----
const MC = document.createElement('canvas').getContext('2d'), OFF = new Map();
export function offsets(s, font) { // x offset of every prefix: kerning-correct per-letter placement
  const key = font + '\u0001' + s; let o = OFF.get(key);
  if (!o) { MC.font = font; o = []; for (let i = 0; i <= s.length; i++) o.push(MC.measureText(s.slice(0, i)).width); OFF.set(key, o); }
  return o;
}
export const width = (s, font) => offsets(s, font)[s.length];
export function txt(s, x, y, font, color = INK, align = 'left', glow = 0, glowCol = vA(.6)) {
  g.save(); g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (glow) { g.shadowColor = glowCol; g.shadowBlur = glow; }
  g.fillText(s, x, y); g.restore();
}
function accMask(s, acc) {
  const m = new Array(s.length).fill(false); let i = 0;
  for (const w of s.split(' ')) { if (acc.includes(w)) for (let j = 0; j < w.length; j++) m[i + j] = true; i += w.length + 1; }
  return m;
}
// Signature reveal: every letter lands hot (bright violet, glow, colour fringe) and cools to its final colour.
// Returns { x0, w, head (x of the write head), done }.
export function heat(s, x, y, font, u, t0, o = {}) {
  const { cps = 30, cool = .6, acc = [], align = 'left', head = false, fin = INK, accCol = V2, glow = 1, paper = false } = o;
  const off = offsets(s, font), W = off[s.length], x0 = align === 'center' ? x - W / 2 : align === 'right' ? x - W : x;
  const am = accMask(s, acc), n = Math.min(s.length, Math.max(0, Math.floor((u - t0) * cps) + 1));
  if (u < t0) return { x0, w: W, head: x0, done: false };
  g.save(); g.font = font; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  // settled runs: one fillText per run of the same colour
  let i = 0;
  while (i < n) {
    const k = (u - t0 - i / cps) / cool; if (k < 1) { i++; continue; }
    let j = i; while (j < n && am[j] === am[i] && (u - t0 - j / cps) / cool >= 1) j++;
    const a = am[i];
    if (!paper && glow) { g.shadowColor = a ? vA(.85) : wA(.3); g.shadowBlur = (a ? 22 : 9) * glow; } else g.shadowBlur = 0;
    g.fillStyle = a ? (paper ? V : accCol) : fin; g.fillText(s.slice(i, j), x0 + off[i], y); i = j;
  }
  // hot letters
  for (let i = 0; i < n; i++) {
    const age = u - t0 - i / cps, k = age / cool; if (k >= 1 || s[i] === ' ') continue;
    const e = oCub(cl(k)), px = x0 + off[i], a = cl(age / .05);
    g.globalAlpha = a;
    if (k < .7 && !paper) {
      const f = (1 - k / .7) * 3;
      g.shadowBlur = 0; g.fillStyle = `rgba(244,114,182,${.42 * (1 - k)})`; g.fillText(s[i], px - f, y);
      g.fillStyle = `rgba(103,232,249,${.3 * (1 - k)})`; g.fillText(s[i], px + f, y);
    }
    g.shadowColor = vA(.95); g.shadowBlur = (12 + 38 * (1 - e)) * (paper ? .4 : glow);
    g.fillStyle = mixC(HOT, am[i] ? (paper ? V : accCol) : fin, e); g.fillText(s[i], px, y);
    g.globalAlpha = 1;
  }
  g.restore();
  const hx = x0 + off[n], done = n >= s.length;
  if (head && (u - t0) * cps < s.length + 3) {
    const fs = parseFloat(font.match(/(\d+)px/)[1]);
    flare(hx + 2, y - fs * .35, .55, fs * 3.2, false);
  }
  return { x0, w: W, head: hx, done };
}
// big extruded letters: pop in hot, settle white (or violet for accent words)
export function slab(s, x, y, font, u, t0, o = {}) {
  const { stagger = .06, cool = .7, acc = [], align = 'left', depth = 10, ex = [.45, .8], fin = INK } = o;
  const off = offsets(s, font), W = off[s.length], x0 = align === 'center' ? x - W / 2 : x, am = accMask(s, acc);
  const fs = parseFloat(font.match(/(\d+)px/)[1]);
  g.save(); g.font = font; g.textBaseline = 'alphabetic';
  for (let i = 0; i < s.length; i++) {
    const a = u - t0 - i * stagger; if (a < 0 || s[i] === ' ') continue;
    const e = oCub(cl(a / cool)), p = oBack(seg(a, 0, .28), 1.8), sc = lerp(1.35, 1, p), px = x0 + off[i], cw = off[i + 1] - off[i];
    g.save(); g.globalAlpha = cl(a / .06); g.translate(px + cw / 2, y - fs * .35); g.scale(sc, sc); g.translate(-cw / 2, fs * .35);
    for (let d = depth; d >= 1; d--) { g.fillStyle = mixC('#120F1E', '#3B3360', 1 - d / depth); g.fillText(s[i], ex[0] * d, ex[1] * d); }
    g.shadowColor = vA(1); g.shadowBlur = 14 + 46 * (1 - e);
    g.fillStyle = mixC(HOT, am[i] ? V2 : fin, e); g.fillText(s[i], 0, 0);
    g.restore();
  }
  g.restore();
  return { x0, w: W };
}
export function typed(s, u, t0, cps = 18) { return s.slice(0, Math.floor(cl((u - t0) * cps, 0, s.length))); }
export function caret(x, y, h, u, on = true, col = V2) {
  if (!on || Math.floor(u * 3.5) % 2) return;
  g.save(); g.shadowColor = V; g.shadowBlur = 14; g.fillStyle = col; g.fillRect(x, y - h, 4, h); g.restore();
}
export function scramble(s, u, t1, seed = 1) {
  return u >= t1 ? s : s.replace(/\d/g, (_, i) => String(Math.floor(hash(i * 13 + Math.floor(u * 22) + seed) * 10)));
}

// ---- surfaces ----
export function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
export function panel(x, y, w, h, { fill = 'rgba(13,12,24,.92)', border = wA(.22), r = 10, title = '', right = '', a = 1 } = {}) {
  g.save(); g.globalAlpha *= a; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 50; g.shadowOffsetY = 20;
  rr(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.restore();
  g.save(); g.globalAlpha *= a; rr(x + .5, y + .5, w - 1, h - 1, r); g.strokeStyle = border; g.lineWidth = 1.2; g.stroke(); g.restore();
  if (title || right) {
    g.save(); g.globalAlpha *= a;
    txt(title, x + 22, y + 32, '600 15px Mono', INK2); txt(right, x + w - 22, y + 32, '500 15px Mono', V2, 'right');
    g.fillStyle = wA(.09); g.fillRect(x + 1, y + 50, w - 2, 1); g.restore();
  }
}
// a box whose border is drawn by a running streak of light, then fills in
export function drawBox(x, y, w, h, k, opt = {}) {
  if (k <= 0) return;
  if (k >= 1) { panel(x, y, w, h, opt); return; }
  panel(x, y, w, h, { ...opt, a: seg(k, .55, 1), title: '', right: '' });
  const e = polyline([[x, y], [x + w, y], [x + w, y + h]], oCub(k), wA(.75), 1.5);
  const f = polyline([[x + w, y + h], [x, y + h], [x, y]], oCub(k), wA(.75), 1.5);
  if (e) spark(e[0], e[1], 1, 7); if (f) spark(f[0], f[1], .8, 6);
}
export function node(cx, cy, w, h, label, sub, k = 1, hot = 0) {
  if (k <= 0) return;
  drawBox(cx - w / 2, cy - h / 2, w, h, k, { r: 6, border: hot ? vA(.9) : wA(.3) });
  if (hot) { g.save(); g.shadowColor = V; g.shadowBlur = 30 * hot; rr(cx - w / 2, cy - h / 2, w, h, 6); g.strokeStyle = vA(hot); g.lineWidth = 2; g.stroke(); g.restore(); }
  g.save(); g.globalAlpha *= seg(k, .5, 1);
  txt(label, cx, cy + (sub ? -2 : 7), '700 19px Mono', INK, 'center');
  if (sub) txt(sub, cx, cy + 22, '500 13px Mono', INK2, 'center');
  g.restore();
}
export function cornerTicks(a = 1, col = wA(.5), m = 70, L = 40, lw = 3) {
  if (a <= 0) return;
  g.save(); g.strokeStyle = col; g.globalAlpha *= a; g.lineWidth = lw;
  for (const [x, y, dx, dy] of [[m, m, 1, 1], [1920 - m, m, -1, 1], [m, 1080 - m, 1, -1], [1920 - m, 1080 - m, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * L); g.lineTo(x, y); g.lineTo(x + dx * L, y); g.stroke(); }
  g.restore();
}
// the video-player bar the film opens and closes on
export function playerBar(a, k = 0) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; const y = 1000, x0 = 330, x1 = 1590;
  g.fillStyle = wA(.18); g.fillRect(x0, y, x1 - x0, 3); g.fillStyle = V2; g.fillRect(x0, y, (x1 - x0) * k, 3);
  for (let i = 0; i <= 40; i++) { g.fillStyle = wA(i % 5 ? .18 : .4); g.fillRect(x0 + i * (x1 - x0) / 40, y + 12, 2, i % 5 ? 5 : 9); }
  g.fillStyle = wA(.8); g.beginPath(); g.moveTo(270, y - 10); g.lineTo(290, y + 2); g.lineTo(270, y + 14); g.fill();
  txt('0:00 / 2:04', 1640, y + 10, '500 15px Mono', wA(.6));
  g.restore();
}

// ---- light ----
export function spark(x, y, k = 1, rad = 9) {
  if (k <= 0) return;
  g.save();
  const r = g.createRadialGradient(x, y, 0, x, y, rad * 10);
  r.addColorStop(0, vA(.6 * k)); r.addColorStop(.25, vA(.2 * k)); r.addColorStop(1, vA(0));
  g.fillStyle = r; g.fillRect(x - rad * 10, y - rad * 10, rad * 20, rad * 20);
  g.fillStyle = `rgba(255,255,255,${k})`; g.beginPath(); g.arc(x, y, rad * .5, 0, 7); g.fill();
  g.strokeStyle = vA(.55 * k); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - rad * 6, y); g.lineTo(x + rad * 6, y); g.stroke();
  g.restore();
}
export function flare(x, y, k, R = 260, streak = true) {
  if (k <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  const r = g.createRadialGradient(x, y, 0, x, y, R); r.addColorStop(0, `rgba(170,130,255,${.55 * k})`); r.addColorStop(.3, `rgba(130,80,240,${.18 * k})`); r.addColorStop(1, 'rgba(130,80,240,0)');
  g.fillStyle = r; g.fillRect(x - R, y - R, R * 2, R * 2);
  const s = g.createLinearGradient(0, y - 2, 0, y + 2); s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.5, `rgba(235,225,255,${.9 * k})`); s.addColorStop(1, 'rgba(255,255,255,0)');
  if (streak) { g.fillStyle = s; g.fillRect(x - R * 1.6, y - 2, R * 3.2, 4); }
  g.fillStyle = `rgba(255,255,255,${k})`; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill();
  g.restore();
}
// a straight beam of light that draws itself; head sparks while moving
export function laser(x1, y1, x2, y2, k, { a = 1, w = 3, head = true } = {}) {
  if (k <= 0 || a <= 0) return;
  const x = lerp(x1, x2, k), y = lerp(y1, y2, k);
  g.save(); g.globalAlpha *= a; g.lineCap = 'round';
  g.strokeStyle = vA(.5); g.lineWidth = w * 4; g.shadowColor = V; g.shadowBlur = 26;
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x, y); g.stroke();
  g.shadowBlur = 0; g.strokeStyle = 'rgba(244,238,255,.95)'; g.lineWidth = w * .7; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x, y); g.stroke();
  g.restore();
  if (head && k < 1) spark(x, y, a, 10);
}
export function comet(path, k, len = .2, w = 6) {
  if (k <= 0) return;
  g.save(); g.lineCap = 'round';
  for (let j = 1; j <= 18; j++) {
    const [ax, ay] = bez(path, cl(k - j * len / 18)), [bx, by] = bez(path, cl(k - (j - 1) * len / 18));
    g.strokeStyle = vA((1 - j / 19) * .8); g.lineWidth = w * (1 - j / 19); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
  }
  g.restore();
  const [x, y] = bez(path, k); spark(x, y, 1);
}
// comet with a dotted wake
export function dotted(path, k, n = 16, gap = .022) {
  if (k <= 0) return;
  for (let j = 1; j <= n; j++) { const q = k - j * gap; if (q < 0) break; const [x, y] = bez(path, q); g.fillStyle = vA(.9 * (1 - j / n)); g.beginPath(); g.arc(x, y, 3.2 * (1 - j / (n + 4)), 0, 7); g.fill(); }
  const [x, y] = bez(path, k); spark(x, y, 1, 9);
}
export function burst(x, y, k, n = 26, R = 150, seed = 1) {
  if (k <= 0 || k >= 1) return;
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * Math.PI * 2, sp = .5 + hash(i * 3 + seed) * .5, d = oCub(k) * R * sp;
    const x1 = x + Math.cos(a) * d, y1 = y + Math.sin(a) * d, tail = 26 * (1 - k);
    g.strokeStyle = i % 3 ? vA(1 - k) : `rgba(255,255,255,${1 - k})`; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(x1 - Math.cos(a) * tail, y1 - Math.sin(a) * tail); g.lineTo(x1, y1); g.stroke();
  }
  g.restore();
  spark(x, y, 1 - k, 14);
}
// overexposure sweep across a panel
export function glare(x, y, w, h, k, r = 10) {
  if (k <= 0 || k >= 1) return;
  const p = Math.sin(Math.PI * k);
  g.save(); rr(x, y, w, h, r); g.clip();
  g.fillStyle = `rgba(236,232,255,${Math.pow(p, 1.4) * .93})`; g.fillRect(x, y, w, h);
  const bx = lerp(x - w * .5, x + w * 1.3, k), b = g.createLinearGradient(bx, 0, bx + w * .35, 0);
  b.addColorStop(0, 'rgba(255,255,255,0)'); b.addColorStop(.5, `rgba(255,255,255,${.8 * p})`); b.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = b; g.fillRect(x, y, w, h); g.restore();
  g.save(); g.shadowColor = `rgba(220,210,255,${p})`; g.shadowBlur = 90; rr(x, y, w, h, r); g.strokeStyle = `rgba(255,255,255,${.8 * p})`; g.lineWidth = 3; g.stroke(); g.restore();
}

// ---- lines and marks ----
export function polyline(pts, k, col = wA(.55), lw = 2, dash = null) {
  if (k <= 0) return null;
  const L = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); tot += d; }
  let rem = tot * k; g.save(); g.strokeStyle = col; g.lineWidth = lw; if (dash) g.setLineDash(dash);
  g.beginPath(); g.moveTo(...pts[0]); let end = pts[0];
  for (let i = 1; i < pts.length && rem > 0; i++) { const f = Math.min(1, rem / L[i - 1]); end = [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; g.lineTo(...end); rem -= L[i - 1]; }
  g.stroke(); g.restore(); return end;
}
export function arrow(x1, y1, x2, y2, k, col = inkA(.55)) {
  if (k <= 0) return; const e = oCub(k), xe = lerp(x1, x2, e), ye = lerp(y1, y2, e);
  g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(xe, ye); g.stroke();
  if (k > .85) { const a = Math.atan2(y2 - y1, x2 - x1); g.beginPath(); g.moveTo(xe - 13 * Math.cos(a - .5), ye - 13 * Math.sin(a - .5)); g.lineTo(xe, ye); g.lineTo(xe - 13 * Math.cos(a + .5), ye - 13 * Math.sin(a + .5)); g.stroke(); }
}
export function cross(x, y, k, s = 22, col = V2, glow = 18) {
  if (k <= 0) return; g.save(); g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'round'; g.shadowColor = V; g.shadowBlur = glow;
  const a = seg(k, 0, .5), b = seg(k, .5, 1);
  g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x - s + 2 * s * a, y - s + 2 * s * a); g.stroke();
  if (b > 0) { g.beginPath(); g.moveTo(x + s, y - s); g.lineTo(x + s - 2 * s * b, y - s + 2 * s * b); g.stroke(); }
  g.restore();
}
export function marker(x0, x1, y, k, seed = 1, col = V, lw = 9) {
  if (k <= 0) return null; g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.globalAlpha *= .9; g.beginPath();
  const xe = lerp(x0, x1, k); let yy = y;
  for (let x = x0; x <= xe; x += 8) { yy = y - (x - x0) * .01 + Math.sin(x * .013 + seed) * 4; x === x0 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
  g.stroke(); g.restore(); return [xe, yy];
}
export function check(x, y, k, s = 20, col = V) {
  if (k <= 0) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  polyline([[x - s * .6, y], [x - s * .15, y + s * .45], [x + s * .7, y - s * .5]], k, col, 4); g.restore();
}
export function checkbox(x, y, k, s = 26, col = inkA(.6)) {
  g.strokeStyle = col; g.lineWidth = 2; g.strokeRect(x, y, s, s);
  if (k > 0) check(x + s / 2, y + s / 2, k, s * .5);
}
export function cursor(x, y, col = V2) {
  g.save(); g.translate(x, y); g.shadowColor = V; g.shadowBlur = 16; g.fillStyle = col;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 26); g.lineTo(7, 19); g.lineTo(13, 31); g.lineTo(18, 29); g.lineTo(12, 17); g.lineTo(21, 17); g.closePath(); g.fill(); g.restore();
}

// ---- 3D ----
export function proj(x, y, z, cam) {
  // pinhole camera at (cam.x, cam.y, cam.z) looking +z, with yaw then pitch
  const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
  const cp = Math.cos(cam.pitch || 0), sp = Math.sin(cam.pitch || 0), cy = Math.cos(cam.yaw || 0), sy = Math.sin(cam.yaw || 0);
  const x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
  const y2 = dy * cp - z1 * sp, z2 = dy * sp + z1 * cp;
  const f = cam.f || 1100; return z2 <= 1 ? null : [960 + x1 * f / z2, 540 + y2 * f / z2, z2];
}
// map a flat panel (x, y, w, h at depth z) onto the screen with an affine fit
export function quad(x, y, w, h, cam, z) {
  const a = proj(x, y, z, cam), b = proj(x + w, y, z, cam), c = proj(x, y + h, z, cam);
  if (!a || !b || !c) return false;
  g.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (c[0] - a[0]) / h, (c[1] - a[1]) / h, a[0], a[1]); return true;
}
export function floorGrid(cam, y = 300, a = 1, step = 120, n = 22) {
  g.save(); g.lineWidth = 1;
  for (let i = -n; i <= n; i++) {
    const p = proj(i * step, y, -400, cam), q = proj(i * step, y, -400 + n * step * 3, cam);
    if (p && q) { g.strokeStyle = wA(.13 * a); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
  }
  for (let j = 0; j <= n * 3; j++) {
    const z = -400 + j * step, p = proj(-n * step, y, z, cam), q = proj(n * step, y, z, cam);
    if (p && q) { g.strokeStyle = wA(.13 * a * (1 - j / (n * 3.2))); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
  }
  g.restore();
}
export function wireBox(cx, cy, cz, sx, sy, sz, rot, cam, col = wA(.6), lw = 1.5) {
  const c = Math.cos(rot), s = Math.sin(rot), c2 = Math.cos(rot * .7), s2 = Math.sin(rot * .7);
  const P = [];
  for (const X of [-1, 1]) for (const Y of [-1, 1]) for (const Z of [-1, 1]) {
    let x = X * sx, y = Y * sy, z = Z * sz;
    [x, z] = [x * c - z * s, x * s + z * c]; [y, z] = [y * c2 - z * s2, y * s2 + z * c2];
    P.push(proj(cx + x, cy + y, cz + z, cam));
  }
  g.save(); g.strokeStyle = col; g.lineWidth = lw;
  for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) {
    if (!P[a] || !P[b]) continue; g.beginPath(); g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); g.stroke();
  }
  g.restore(); return P;
}

// ---- misc ----
export function morph(cx, cy, size, k, rot, col = INK, glowCol = wA(.7)) {
  g.save(); g.translate(cx, cy); g.rotate(rot);
  rr(-size / 2, -size / 2, size, size, lerp(4, size / 2, k));
  g.shadowColor = glowCol; g.shadowBlur = 60; g.fillStyle = col; g.fill(); g.restore();
}
export function easeGraph(x, y, w, h, fn, k) {
  g.strokeStyle = wA(.25); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.lineTo(x + w, y + h); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath();
  for (let i = 0; i <= 80; i++) { const q = i / 80; const px = x + q * w, py = y + h - fn(q) * h; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
  spark(x + k * w, y + h - fn(k) * h, 1, 5);
}
// storyboard bullets as a lower caption, one at a time: cap = [[text, t0, t1], ...]
export function caption(u, cap, acc = []) {
  for (const [s, t0, t1] of cap) {
    const a = seg(u, t0, t0 + .25) * (1 - seg(u, t1 - .3, t1));
    if (a <= 0) continue;
    g.save(); g.globalAlpha = a;
    rr(160, 948, 1600, 66, 33); g.fillStyle = 'rgba(13,12,24,.82)'; g.fill(); g.strokeStyle = wA(.12); g.lineWidth = 1; g.stroke();
    g.fillStyle = V; g.beginPath(); g.arc(204, 981, 6, 0, 7); g.fill();
    heat(s, 228, 992, '500 30px Inter', u, t0, { cps: 50, fin: INK, acc });
    g.restore();
  }
}
// logo reveal: the word smears out sideways from its left edge (an ember) and snaps sharp
export function smearIn(s, x, y, font, u, t0, { dur = .55, col = INK } = {}) {
  const e = oCub(seg(u, t0, t0 + dur)); if (u < t0) return;
  g.save(); g.font = font; g.textBaseline = 'alphabetic';
  for (let j = 4; j >= 0; j--) {
    g.save(); g.translate(x + j * 40 * (1 - e), y); g.scale(lerp(.04, 1, e) * (1 + j * .12 * (1 - e)), 1);
    g.globalAlpha = j ? .22 * (1 - e) : cl(e * 3); g.shadowColor = vA(.9); g.shadowBlur = 30 * (1 - e) + 8;
    g.fillStyle = j ? VL : mixC(HOT, col, e); g.fillText(s, 0, 0); g.restore();
  }
  g.restore();
  spark(x - 18, y - parseFloat(font.match(/(\d+)px/)[1]) * .35, 1 - .5 * e, 9);
}
export const keys = (t0, n, cps) => Array.from({ length: n }, (_, i) => [t0 + i / cps, 'key']);
