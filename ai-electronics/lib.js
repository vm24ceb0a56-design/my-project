// Shared drawing kit: white + violet theme. Every function draws on the current context `g`.
export let g = null;
export const setCtx = (c) => { g = c; };

export const BG = '#F6F5FA', INK = '#16121F', INK2 = '#5E5875', MUTE = '#A9A3BC';
export const V = '#7C3AED', V2 = '#A78BFA', VD = '#4C1D95', RED = '#E5372B';
export const vA = (a) => `rgba(124,58,237,${a})`;
export const inkA = (a) => `rgba(22,18,31,${a})`;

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

// ---- stage ----
export function stage({ grid = 1, tint = 1 } = {}) {
  g.fillStyle = BG; g.fillRect(-100, -100, 2120, 1280);
  let r = g.createRadialGradient(960, 80, 0, 960, 80, 1200);
  r.addColorStop(0, `rgba(255,255,255,${tint})`); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(-100, -100, 2120, 1280);
  r = g.createRadialGradient(1550, 900, 0, 1550, 900, 800);
  r.addColorStop(0, vA(.07 * tint)); r.addColorStop(1, vA(0));
  g.fillStyle = r; g.fillRect(-100, -100, 2120, 1280);
  if (!grid) return;
  g.lineWidth = 1;
  for (let i = -2, x = -96; x <= 2016; x += 48, i++) { g.strokeStyle = vA((i % 4 ? .045 : .09) * grid); g.beginPath(); g.moveTo(x + .5, -100); g.lineTo(x + .5, 1180); g.stroke(); }
  for (let i = -2, y = -84; y <= 1180; y += 48, i++) { g.strokeStyle = vA((i % 4 ? .045 : .09) * grid); g.beginPath(); g.moveTo(-100, y + .5); g.lineTo(2020, y + .5); g.stroke(); }
}
export function vignette(a = .18) {
  const r = g.createRadialGradient(960, 540, 500, 960, 540, 1200);
  r.addColorStop(0, vA(0)); r.addColorStop(1, `rgba(60,30,120,${a})`);
  g.fillStyle = r; g.fillRect(-100, -100, 2120, 1280);
}

// ---- type ----
export function txt(s, x, y, font, color = INK, align = 'left', glow = 0, glowCol = vA(.45)) {
  g.save(); g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (glow) { g.shadowColor = glowCol; g.shadowBlur = glow; g.fillText(s, x, y); g.shadowBlur = glow * .3; }
  g.fillText(s, x, y); g.restore();
}
export const width = (s, font) => { g.font = font; return g.measureText(s).width; };
// letters rise in one by one (k from t0), retract on exit
export function riseText(s, cx, y, font, u, t0, out = 1e9, color = INK, glow = 26, stagger = .028) {
  const w = width(s, font); let x = cx - w / 2;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i], cw = width(ch, font);
    const a0 = t0 + i * stagger, ki = oBack(seg(u, a0, a0 + .32)), ko = ioCub(seg(u, out + i * .01, out + i * .01 + .18));
    const a = seg(u, a0, a0 + .14) * (1 - ko);
    if (a > 0) { g.save(); g.globalAlpha *= a; txt(ch, x, y + (1 - ki) * 46 - ko * 34, font, color, 'left', glow); g.restore(); }
    x += cw;
  }
}
// colour wipe across a line: grey ghost → ink, words in `acc` turn violet
export function wipeText(s, cx, y, font, k, acc = []) {
  const w = width(s, font), x0 = cx - w / 2, edge = x0 + lerp(-40, w + 40, k);
  g.save(); g.globalAlpha *= .22; txt(s, x0, y, font, MUTE); g.restore();
  g.save(); g.beginPath(); g.rect(x0 - 20, y - 200, edge - x0 + 20, 300); g.clip();
  let x = x0;
  for (const word of s.split(' ')) { txt(word, x, y, font, acc.includes(word) ? V : INK, 'left', acc.includes(word) ? 22 : 10); x += width(word + ' ', font); }
  g.restore();
  if (k > 0 && k < 1) { const r = g.createLinearGradient(edge - 60, 0, edge, 0); r.addColorStop(0, vA(0)); r.addColorStop(1, vA(.35)); g.fillStyle = r; g.fillRect(edge - 60, y - 90, 60, 120); }
}
export function typed(s, u, t0, cps = 18) { return s.slice(0, Math.floor(cl((u - t0) * cps, 0, s.length))); }
export function caret(x, y, h, u, on = true) {
  if (!on || Math.floor(u * 3.5) % 2) return;
  g.save(); g.shadowColor = V; g.shadowBlur = 14; g.fillStyle = V; g.fillRect(x, y - h, 5, h); g.restore();
}

// ---- surfaces ----
export function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }
export function panel(x, y, w, h, { fill = '#FFFFFF', border = inkA(.10), r = 14, title = '', right = '', shadow = 1 } = {}) {
  g.save(); g.shadowColor = `rgba(60,30,120,${.14 * shadow})`; g.shadowBlur = 44; g.shadowOffsetY = 16;
  rr(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.restore();
  rr(x + .5, y + .5, w - 1, h - 1, r); g.strokeStyle = border; g.lineWidth = 1; g.stroke();
  if (title || right) {
    txt(title, x + 24, y + 36, '600 17px Mono', INK2); txt(right, x + w - 24, y + 36, '500 17px Mono', V, 'right');
    g.fillStyle = inkA(.07); g.fillRect(x + 1, y + 56, w - 2, 1);
  }
}
export function node(cx, cy, w, h, label, sub, k = 1, hot = 0) {
  if (k <= 0) return;
  g.save(); g.globalAlpha *= cl(k * 2); const s = lerp(.85, 1, oBack(k));
  g.translate(cx, cy); g.scale(s, s);
  panel(-w / 2, -h / 2, w, h, { r: 8, border: hot ? vA(.7) : inkA(.18) });
  if (hot) { g.save(); g.shadowColor = V; g.shadowBlur = 30 * hot; rr(-w / 2, -h / 2, w, h, 8); g.strokeStyle = vA(hot); g.lineWidth = 2; g.stroke(); g.restore(); }
  txt(label, 0, sub ? -2 : 8, '700 22px Mono', INK, 'center');
  if (sub) txt(sub, 0, 24, '500 14px Mono', INK2, 'center');
  g.restore();
}
export function cornerTicks(a = 1, col = inkA(.5), m = 70, L = 40, lw = 3) {
  g.strokeStyle = col; g.globalAlpha *= a; g.lineWidth = lw;
  for (const [x, y, dx, dy] of [[m, m, 1, 1], [1920 - m, m, -1, 1], [m, 1080 - m, 1, -1], [1920 - m, 1080 - m, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * L); g.lineTo(x, y); g.lineTo(x + dx * L, y); g.stroke(); }
  g.globalAlpha = 1;
}

// ---- light ----
export function spark(x, y, k = 1, rad = 9) {
  if (k <= 0) return;
  g.save();
  const r = g.createRadialGradient(x, y, 0, x, y, rad * 10);
  r.addColorStop(0, vA(.55 * k)); r.addColorStop(.25, vA(.18 * k)); r.addColorStop(1, vA(0));
  g.fillStyle = r; g.fillRect(x - rad * 10, y - rad * 10, rad * 20, rad * 20);
  g.fillStyle = `rgba(255,255,255,${k})`; g.beginPath(); g.arc(x, y, rad * .55, 0, 7); g.fill();
  g.strokeStyle = vA(.5 * k); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - rad * 6, y); g.lineTo(x + rad * 6, y); g.stroke();
  g.restore();
}
export function comet(path, k, len = .2, w = 6) {
  if (k <= 0) return;
  g.save(); g.lineCap = 'round';
  for (let j = 1; j <= 18; j++) {
    const [ax, ay] = bez(path, cl(k - j * len / 18)), [bx, by] = bez(path, cl(k - (j - 1) * len / 18));
    g.strokeStyle = vA((1 - j / 19) * .7); g.lineWidth = w * (1 - j / 19); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
  }
  g.restore();
  const [x, y] = bez(path, k); spark(x, y, 1);
}
export function burst(x, y, k, n = 26, R = 150, seed = 1) {
  if (k <= 0 || k >= 1) return;
  g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = hash(i + seed) * Math.PI * 2, sp = .5 + hash(i * 3 + seed) * .5, d = oCub(k) * R * sp;
    const x1 = x + Math.cos(a) * d, y1 = y + Math.sin(a) * d, tail = 26 * (1 - k);
    g.strokeStyle = i % 3 ? vA(1 - k) : `rgba(236,72,153,${1 - k})`; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(x1 - Math.cos(a) * tail, y1 - Math.sin(a) * tail); g.lineTo(x1, y1); g.stroke();
  }
  g.restore();
  spark(x, y, 1 - k, 14);
}
export function flare(x, y, k) {
  if (k <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  const r = g.createRadialGradient(x, y, 0, x, y, 600); r.addColorStop(0, `rgba(190,160,255,${.5 * k})`); r.addColorStop(1, 'rgba(190,160,255,0)');
  g.fillStyle = r; g.fillRect(x - 600, y - 600, 1200, 1200);
  const s = g.createLinearGradient(0, y - 3, 0, y + 3); s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.5, `rgba(255,255,255,${.8 * k})`); s.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = s; g.fillRect(x - 900 * k, y - 3, 1800 * k, 6);
  g.restore();
}

// ---- lines ----
export function polyline(pts, k, col = inkA(.55), lw = 2, dash = null) {
  if (k <= 0) return;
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
export function cross(x, y, k, s = 22, col = RED) {
  if (k <= 0) return; g.save(); g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'round';
  const a = seg(k, 0, .5), b = seg(k, .5, 1);
  g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x - s + 2 * s * a, y - s + 2 * s * a); g.stroke();
  if (b > 0) { g.beginPath(); g.moveTo(x + s, y - s); g.lineTo(x + s - 2 * s * b, y - s + 2 * s * b); g.stroke(); }
  g.restore();
}
export function marker(x0, x1, y, k, seed = 1, col = RED, lw = 9) {
  if (k <= 0) return; g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.globalAlpha *= .9; g.beginPath();
  const xe = lerp(x0, x1, ioCub(k));
  for (let x = x0; x <= xe; x += 8) { const yy = y - (x - x0) * .01 + Math.sin(x * .013 + seed) * 4; x === x0 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
  g.stroke(); g.restore();
}
export function check(x, y, k, s = 20, col = V) {
  if (k <= 0) return; g.save(); g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
  polyline([[x - s * .6, y], [x - s * .15, y + s * .45], [x + s * .7, y - s * .5]], k, col, 4); g.restore();
}
export function checkbox(x, y, k, s = 26) {
  g.strokeStyle = inkA(.6); g.lineWidth = 2; g.strokeRect(x, y, s, s);
  if (k > 0) { g.save(); g.globalAlpha *= cl(k * 3); g.fillStyle = vA(.12); g.fillRect(x + 2, y + 2, s - 4, s - 4); g.restore(); check(x + s / 2, y + s / 2, k, s * .5); }
}

// ---- 3D ----
export function proj(x, y, z, cam) {
  // simple pinhole: camera at (cam.x, cam.y, cam.z) looking +z, with pitch rotation
  const dx = x - cam.x, dy = y - cam.y, dz = z - cam.z;
  const cp = Math.cos(cam.pitch || 0), sp = Math.sin(cam.pitch || 0), cy = Math.cos(cam.yaw || 0), sy = Math.sin(cam.yaw || 0);
  const x1 = dx * cy - dz * sy, z1 = dx * sy + dz * cy;
  const y2 = dy * cp - z1 * sp, z2 = dy * sp + z1 * cp;
  const f = cam.f || 1100; return z2 <= 1 ? null : [960 + x1 * f / z2, 540 + y2 * f / z2, z2];
}
export function floorGrid(cam, y = 300, a = 1, step = 120, n = 18) {
  g.save(); g.lineWidth = 1;
  for (let i = -n; i <= n; i++) {
    const p = proj(i * step, y, 200, cam), q = proj(i * step, y, 200 + n * step * 2, cam);
    if (p && q) { g.strokeStyle = vA(.18 * a); g.beginPath(); g.moveTo(...p.slice(0, 2)); g.lineTo(...q.slice(0, 2)); g.stroke(); }
  }
  for (let j = 0; j <= n * 2; j++) {
    const z = 200 + j * step, p = proj(-n * step, y, z, cam), q = proj(n * step, y, z, cam);
    if (p && q) { g.strokeStyle = vA(.18 * a * (1 - j / (n * 2.2))); g.beginPath(); g.moveTo(...p.slice(0, 2)); g.lineTo(...q.slice(0, 2)); g.stroke(); }
  }
  g.restore();
}
export function wireBox(cx, cy, cz, sx, sy, sz, rot, cam, col = vA(.8), lw = 2) {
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
export function morph(cx, cy, size, k, rot, col = V) {
  g.save(); g.translate(cx, cy); g.rotate(rot);
  rr(-size / 2, -size / 2, size, size, lerp(4, size / 2, k));
  g.shadowColor = vA(.6); g.shadowBlur = 40; g.fillStyle = col; g.fill(); g.restore();
}
export function easeGraph(x, y, w, h, fn, k, label = 'ease(t)') {
  g.strokeStyle = inkA(.25); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.lineTo(x + w, y + h); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath();
  for (let i = 0; i <= 80; i++) { const q = i / 80; const px = x + q * w, py = y + h - fn(q) * h; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
  spark(x + k * w, y + h - fn(k) * h, 1, 6);
  txt(label, x + w + 14, y + 12, '500 16px Mono', INK2);
}
