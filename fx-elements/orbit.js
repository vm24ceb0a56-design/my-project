// Orbit logo reveal (8 s), copied from orbit/index.html for the element reel: one glowing dot traces the ring, a
// shockwave on the close, pieces fall in, impact frames and beam bursts on the planet hit, then the wordmark.
// Keep in step with orbit/index.html (the page is the source; re-copy rather than edit here).

// ---- every beat, in seconds: re-time here ----
const B = {
  light: [0.0, 0.9],     // opening beat (the sound bed starts here)
  trace: [0.35, 2.32],   // the dot draws the ring; it touches its start point at trace[1] = hit 1 (on a whole frame)
  gather: [2.45, 3.72],  // pieces fall in after the ring is closed; the last one hits the planet at gather[1]
  tilt: [2.4, 3.95],     // ring tilts into its orbit
  moon: [3.85, 4.8],     // moon smears round the ring, then keeps a slow orbit
  slide: [4.6, 6.3],     // mark slides left, wordmark rides in with it
  word: 5.2,             // wordmark fades up
  sheen: [5.9, 7.2],     // glints pop on the wordmark
  tag: 6.1, cta: 6.85,   // tagline words, then "Coming soon."
  cam: [0, 6.4],         // camera pull-back and roll; locked after this
};
const FPS = 25, END = 8, W = 1920, H = 1080; let SCALE = 1;
const IMPACTS = [{ at: B.trace[1], amp: 5, punch: 0.012, seed: 3, frames: false }, { at: B.gather[1], amp: 38, punch: 0.06, seed: 7, frames: true }]   // ring close: a shockwave only; planet hit: impact frames
  .map(m => ({ ...m, at: Math.ceil(m.at * FPS - 1e-6) / FPS }));   // each impact starts on a whole frame
const INK = '#000000', PAPER = '#F3F0E8', GREY = '#8E8C88';
let cv, MAIN, FR, ACC, ctx;   // own canvases, sized to the reel's on the first call
const mk = () => { const c = document.createElement('canvas'); c.width = W * SCALE; c.height = H * SCALE; return c; };
const clamp01 = v => Math.max(0, Math.min(1, v)), lerp = (a, b, k) => a + (b - a) * k, prog = (t, a, b) => clamp01((t - a) / (b - a));
const outCubic = k => 1 - Math.pow(1 - clamp01(k), 3), smooth9 = k => { const x = clamp01(k); return x ** 5 * (126 - 420 * x + 540 * x * x - 315 * x ** 3 + 70 * x ** 4); };   // the keyhole curve: zero velocity, acceleration, jerk and snap at both ends, so nothing lands with a jolt

const boil = t => Math.floor(t * 12), TAU = Math.PI * 2;   // effect lines and lettering redraw 12 times a second (on twos)
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---- the mark (world units = px at the end framing; y is down) ----
const R = 300, LW = 6, PR = 150, MR = 26, TILT = 0.34, SLANT = -0.18, MOON_W = 0.38;
const markOffset = t => smooth9(prog(t, ...B.slide));
const ENTRY = -0.75 * Math.PI;   // the dot starts (and ends) upper left, nearest the light, and runs clockwise
const DOT = (() => {   // traced fraction of the ring: speed v(u) starts at rest, peaks near u=1/3, eases near 2/3, fastest at contact
  const n = 400, v = u => 0.9 * Math.sin(1.5 * Math.PI * u) ** 2 + 2.2 * u ** 6, F = [0];
  for (let i = 1; i <= n; i++) F.push(F[i - 1] + v((i - 0.5) / n));
  return u => { const x = clamp01(u) * n, i = Math.min(n - 1, Math.floor(x)); return lerp(F[i], F[i + 1], x - i) / F[n]; };
})();
const traced = t => DOT(prog(t, ...B.trace)), contact = cx => [cx + R * Math.cos(ENTRY), R * Math.sin(ENTRY)];
const ringRy = t => lerp(1, TILT, smooth9(prog(t, ...B.tilt))), ringRot = t => SLANT * smooth9(prog(t, ...B.tilt));
const moonAngle = t => Math.PI * 0.15 + 5.2 * outCubic(prog(t, ...B.moon)) + MOON_W * Math.max(0, t - B.moon[0]);
const planetScale = t => smooth9(prog(t, B.gather[1] - 0.42, B.gather[1]));
const ellPt = (cx, a, r, ry, rot) => { const x = r * Math.cos(a), y = r * ry * Math.sin(a); return [cx + x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)]; };

// ---- impact frame pieces, ported from the keyhole intro (fx-elements/keyhole.js) ----
function focusLines(cx, cy, r0, n, seed, col, wmax = 12) {   // thin wedges aimed at the hit
  const r = rng(seed); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const a = r() * TAU, ri = r0 * (0.8 + r() * 0.7), w = r() ** 2 * wmax + 1;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * ri, cy + Math.sin(a) * ri);
    ctx.lineTo(cx + Math.cos(a) * 2600 - Math.sin(a) * w, cy + Math.sin(a) * 2600 + Math.cos(a) * w);
    ctx.lineTo(cx + Math.cos(a) * 2600 + Math.sin(a) * w, cy + Math.sin(a) * 2600 - Math.cos(a) * w); ctx.fill(); }
}
function tube(x, y, dark, bg) {   // one diagonal tube through the hit: pale core, hard shaded rims
  ctx.save(); ctx.translate(x - 80, y + 80); ctx.rotate(-Math.PI / 4);
  const g = ctx.createLinearGradient(0, -330, 0, 330), rim = dark ? '#d8d8d8' : '#121212', core = dark ? '#0a0a0a' : '#fbfbf9';
  g.addColorStop(0, bg); g.addColorStop(0.02, rim); g.addColorStop(0.12, core); g.addColorStop(0.88, core); g.addColorStop(0.98, rim); g.addColorStop(1, bg);
  ctx.fillStyle = g; ctx.fillRect(-2600, -330, 5200, 660); ctx.restore();
}

// ---- beam burst, ported from the keyhole intro's beam shot, in black and white ----
// separate crisp wedges with dark gaps, edges that flow, a flare star at the source: [offset from the fan's centre (deg), half width (deg), core, tail, inner sliver]
const BANDS = [[-23, 4.0, '#d9d6ce', '#5c5b58', 'rgba(0,0,0,0.5)'], [-6, 5.5, '#f3f0e8', '#3a3936', 'rgba(255,255,255,0.35)'], [8, 7.0, '#ffffff', '#b9b6ae', 'rgba(0,0,0,0.35)'], [22, 6.0, '#a8a59e', '#262524', 'rgba(0,0,0,0.6)']];
const bulge = (k, p) => 1 / (1 + Math.exp(-(k - p) / 0.045));   // smooth step that bulges an edge past fraction p of the beam
function wavyWedge(ox, oy, ang, half, len, ph, lt, amp) {   // wedge whose edges carry soft bulges that slide out along it, plus a slow ripple
  ctx.beginPath(); ctx.moveTo(ox, oy);
  for (const [side, dir] of [[-1, 1], [1, -1]]) {
    const p1 = 0.22 + 0.18 * (0.5 + 0.5 * Math.sin(ph * 3.1 + side)) + lt * 0.14, p2 = p1 + 0.28 + 0.1 * Math.sin(ph * 1.7 - side), s1 = Math.sin(ph * 2.3 + side * 1.9) > 0 ? 1 : -1;
    for (let i = 0; i <= 48; i++) { const k = dir > 0 ? i / 48 : 1 - i / 48, d = k * len, off = amp * (s1 * bulge(k, p1) - 0.6 * s1 * bulge(k, p2)) + 0.02 * k * Math.sin(k * 6 + ph - lt * 2.2), a = ang + side * (half + off * Math.min(1, k * 4));
      ctx.lineTo(ox + Math.cos(a) * d, oy + Math.sin(a) * d); } }
  ctx.closePath();
}
function beams(ox, oy, centre, u, life, seed) {   // u: seconds since the hit; shoots out, holds, then pulls back to nothing
  if (u < 0 || u > life) return; const D = Math.PI / 180, grow = smooth9(u / 0.22), widen = lerp(0.15, 1, smooth9(u / 0.35)), out = 1 - smooth9((u - life * 0.55) / (life * 0.45)), L = 2600 * grow;
  ctx.save(); ctx.globalAlpha = out;
  BANDS.forEach(([deg, hw, c0, c1, inner], i) => { const ang = centre + deg * D + u * 0.03 * (deg < 0 ? -1 : 1), half = hw * D * widen * (0.4 + 0.6 * out);
    const g = ctx.createLinearGradient(ox, oy, ox + Math.cos(ang) * 1800, oy + Math.sin(ang) * 1800); g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.fillStyle = g; wavyWedge(ox, oy, ang, half, L, i * 1.7 + seed, u, half * 0.35); ctx.fill();
    ctx.fillStyle = inner; wavyWedge(ox, oy, ang + half * 0.25, half * 0.45, L, i * 1.7 + seed + 2, u, half * 0.5); ctx.fill(); });
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.2;   // hairlines between the bands
  for (const a of [-15, 1, 15]) { const ang = centre + a * D; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(ang) * L * 0.92, oy + Math.sin(ang) * L * 0.92); ctx.stroke(); }
  const fl = ctx.createRadialGradient(ox, oy, 0, ox, oy, 170);   // flare at the source: glow and a four-point star
  fl.addColorStop(0, 'rgba(255,255,255,1)'); fl.addColorStop(0.1, 'rgba(255,255,255,0.8)'); fl.addColorStop(0.45, 'rgba(255,255,255,0.12)'); fl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = fl; ctx.beginPath(); ctx.arc(ox, oy, 170, 0, TAU); ctx.fill();
  for (const [sx, sy, len] of [[1, 0, 420], [0, 1, 170]]) { const g = ctx.createLinearGradient(ox - sx * len, oy - sy * len, ox + sx * len, oy + sy * len);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(ox - sx * len - sy * 2.5, oy - sy * len - sx * 2.5, sx * len * 2 + sy * 5, sy * len * 2 + sx * 5); }
  ctx.restore();
}
function shockwave(u, cx) {   // thin rings racing out of the closed orbit, in its plane, thinning and fading; a brief flare where the dot joined
  if (u < 0 || u > 1.3) return; const ry = ringRy(IMPACTS[0].at + u), rot = ringRot(IMPACTS[0].at + u);
  ctx.save(); ctx.translate(cx, 0); ctx.rotate(rot); ctx.scale(1, ry);
  [[0, 1, 5], [0.1, 0.45, 2.5]].forEach(([lag, a, w]) => { const k = clamp01((u - lag) / 1.2); if (k <= 0 || k >= 1) return; const r = R + 1000 * outCubic(k), fade = a * Math.pow(1 - k, 1.4), band = 160 * (1 - 0.5 * k);
    const g = ctx.createRadialGradient(0, 0, r - band, 0, 0, r);   // a soft band of light trailing the front
    g.addColorStop(0, 'rgba(243,240,232,0)'); g.addColorStop(0.85, `rgba(243,240,232,${0.16 * fade})`); g.addColorStop(1, `rgba(243,240,232,${0.3 * fade})`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.arc(0, 0, r - band, 0, TAU, true); ctx.fill();
    ctx.globalAlpha = fade; ctx.strokeStyle = PAPER; ctx.lineWidth = w * (1 - 0.6 * k); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; });
  ctx.restore(); ctx.save();
  const f = 1 - smooth9(u / 0.35); if (f > 0) { const [x, y] = contact(cx), g = ctx.createRadialGradient(x, y, 0, x, y, 140);
    g.addColorStop(0, `rgba(255,255,255,${f})`); g.addColorStop(0.15, `rgba(255,255,255,${0.5 * f})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 140, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function burst(t, cx) {   // the only background effect: beams out of each hit, gone within a second
  const u1 = t - IMPACTS[1].at - 2 / FPS;
  shockwave(t - IMPACTS[0].at, cx);                                        // ring closes: a shockwave out of the orbit
  beams(cx, 0, -0.82, u1, 1.0, 3); beams(cx, 0, -0.82 + Math.PI, u1, 1.0, 5);   // planet hit: two fans out from behind the planet
}

// ---- sparkle (from the manga-panels kit) ----
function star(x, y, Rr, rot = 0, col = PAPER, edge = INK) {   // 4-point sparkle, inked edge
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr = i % 2 ? Rr * 0.16 : Rr; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); if (edge) { ctx.lineWidth = Math.max(1.5, Rr * 0.06); ctx.strokeStyle = edge; ctx.stroke(); } ctx.restore();
}
// ---- assets built once ----
const A = {};
function build() {
  const g = document.createElement('canvas'); g.width = g.height = 256; const gx = g.getContext('2d'), d = gx.createImageData(256, 256), r = rng(5);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  gx.putImageData(d, 0, 0); A.grain = g;
  const m = document.createElement('canvas').getContext('2d');
  const meas = (txt, font, ls) => { m.font = font; m.letterSpacing = ls; const k = m.measureText(txt); return { w: k.actualBoundingBoxLeft + k.actualBoundingBoxRight, l: k.actualBoundingBoxLeft, asc: k.actualBoundingBoxAscent, dsc: k.actualBoundingBoxDescent }; };
  const wm = meas('Orbit', '600 230px Inter', '-6.9px'), markW = 2 * (R + LW), gap = 80, total = markW + gap + wm.w;
  A.L = { wm, markX: -total / 2 + markW / 2, wmX: -total / 2 + markW + gap, cta: meas('Coming soon.', '500 30px Inter', '-0.9px') };
  const ws = ['Keep', 'everything', 'in', 'orbit.'].map(w => ({ w, m: meas(w, '500 46px Inter', '-1.4px') })), sp = 13, tw = ws.reduce((a, b) => a + b.m.w, 0) + sp * 3; let x = -tw / 2;
  A.L.tag = ws.map(o => { const r0 = { ...o, x }; x += o.m.w + sp; return r0; });
  const r3 = rng(7); A.pieces = Array.from({ length: 26 }, (_, i) => { const last = i === 25;
    return { a0: r3() * TAU, r0: 1000 + r3() * 900, size: last ? 30 : 8 + r3() * 13, swirl: 1.5 + r3() * 1.3, dur: 0.7 + r3() * 0.15, last,
      arrive: last ? B.gather[1] : lerp(B.gather[1] - 0.37, B.gather[1] - 0.1, i / 24) + (r3() - 0.5) * 0.04 }; });
}

// ---- drawing the world ----
function piecePos(pc, t, cx) {   // one gravity: constant acceleration inward, landing on the planet's surface at pc.arrive
  const k = prog(t, pc.arrive - pc.dur, pc.arrive), e = k * k, tgt = PR * 0.9 * planetScale(pc.arrive), r = tgt + (pc.r0 - tgt) * (1 - e), a = pc.a0 + pc.swirl * (1 - e);
  return { k, p: [cx + r * Math.cos(a), r * Math.sin(a) * 0.8] };
}
function planet(cx, sc, pal, t) {
  const r = PR * sc; if (r < 1) return; const u = t - IMPACTS[1].at, sq = u > 0 && u < 0.5 ? 0.09 * Math.exp(-u / 0.09) * Math.cos(u * 38) : 0;   // squash on the hit, settling
  ctx.save(); ctx.translate(cx, 0); ctx.scale(1 + sq, 1 - sq); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = pal.fg; ctx.fill();
  ctx.restore();
}
function moon(t, cx, ry, rot, pal, back) {
  if (t < B.moon[0]) return; const m = moonAngle(t), front = Math.sin(m) > 0; if (front === back) return;
  const vel = 5.2 * 3 * Math.pow(1 - prog(t, ...B.moon), 2) / (B.moon[1] - B.moon[0]) + MOON_W, sc = smooth9(prog(t, B.moon[0], B.moon[0] + 0.3));
  if (pal.fx && vel > 1.2) for (let i = 10; i >= 1; i--) { const [x, y] = ellPt(cx, m - i * vel * 0.012, R, ry, rot); ctx.globalAlpha = 0.5 * (1 - i / 11); ctx.fillStyle = pal.fg; ctx.beginPath(); ctx.arc(x, y, MR * sc * (1 - i / 13), 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1; const [x, y] = ellPt(cx, m, R, ry, rot); ctx.beginPath(); ctx.arc(x, y, MR * sc, 0, TAU); ctx.fillStyle = pal.fg; ctx.fill();

}
function mark(t, pal) {
  const cx = markOffset(t) * A.L.markX, ry = ringRy(t), rot = ringRot(t), closed = t >= B.trace[1];
  if (pal.focus) { ctx.strokeStyle = pal.bg; ctx.lineWidth = LW + 16; ctx.beginPath(); ctx.ellipse(cx, 0, R, R * ry, rot, 0, TAU); ctx.stroke(); if (planetScale(t) > 0) { ctx.fillStyle = pal.bg; ctx.beginPath(); ctx.arc(cx, 0, PR * planetScale(t) + 15, 0, TAU); ctx.fill(); } }   // impact frames: a halo keeps the silhouette readable over the lines
  ctx.lineCap = 'round'; ctx.strokeStyle = pal.fg; ctx.lineWidth = LW;
  if (!closed) dot(t, cx, pal);
  if (closed) { ctx.beginPath(); ctx.ellipse(cx, 0, R, R * ry, rot, Math.PI, TAU); ctx.stroke(); }
  moon(t, cx, ry, rot, pal, true);
  planet(cx, planetScale(t), pal, t);
  A.pieces.forEach(pc => { const { k, p } = piecePos(pc, t, cx); if (k <= 0 || k >= 1) return; const q0 = piecePos(pc, t - 0.05, cx).p, sz = pc.size * lerp(1.4, 0.8, k * k);
    if (pal.fx) { ctx.strokeStyle = pal.fg; ctx.globalAlpha = 0.55; ctx.lineWidth = sz * 0.9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.fillStyle = pal.fg; ctx.beginPath(); ctx.arc(p[0], p[1], sz, 0, TAU); ctx.fill(); if (pal.shade) { ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); } });
  if (closed) { ctx.lineCap = 'butt'; ctx.strokeStyle = pal.bg; ctx.lineWidth = LW + 10; ctx.beginPath(); ctx.ellipse(cx, 0, R, R * ry, rot, 0.4, Math.PI - 0.4); ctx.stroke();
    ctx.lineCap = 'round'; ctx.strokeStyle = pal.fg; ctx.lineWidth = LW; ctx.beginPath(); ctx.ellipse(cx, 0, R, R * ry, rot, 0, Math.PI); ctx.stroke(); }
  moon(t, cx, ry, rot, pal, false);
}
function dot(t, cx, pal) {   // the ring drawn so far, and the dot drawing it: paper core, soft glow, a faint glare star
  const pop = smooth9(prog(t, B.trace[0] - 0.3, B.trace[0])); if (pop <= 0) return; const f = traced(t), a = ENTRY + TAU * f, x = cx + R * Math.cos(a), y = R * Math.sin(a);
  if (f > 0.002) { ctx.beginPath(); ctx.arc(cx, 0, R, ENTRY, a); ctx.stroke(); }
  if (pal.fx) { const g = ctx.createRadialGradient(x, y, 0, x, y, 120 * pop); g.addColorStop(0, 'rgba(243,240,232,0.45)'); g.addColorStop(0.25, 'rgba(243,240,232,0.14)'); g.addColorStop(1, 'rgba(243,240,232,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 120 * pop, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.75; star(x, y, 46 * pop, a, PAPER, null); ctx.globalAlpha = 1; }
  ctx.fillStyle = pal.fg; ctx.beginPath(); ctx.arc(x, y, 8 * pop, 0, TAU); ctx.fill();
}
function words(t) {   // wordmark, tagline, CTA: each fades up from blurred to sharp with a small rise
  const L = A.L, mo = markOffset(t);
  const put = (txt, font, ls, x, y, t0, fill) => { const k = smooth9(prog(t, t0, t0 + 0.75)); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k; ctx.filter = k < 1 ? `blur(${(1 - k) * 9 * SCALE}px)` : 'none'; ctx.font = font; ctx.letterSpacing = ls; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = fill; ctx.fillText(txt, x, y + 26 * (1 - k)); ctx.restore(); };
  const wx = L.wmX - (1 - mo) * L.markX, base = (L.wm.asc - L.wm.dsc) / 2, g = ctx.createLinearGradient(0, base - L.wm.asc, 0, base + L.wm.dsc);
  g.addColorStop(0, PAPER); g.addColorStop(0.5, PAPER); g.addColorStop(1, GREY);
  put('Orbit', '600 230px Inter', '-6.9px', wx + L.wm.l, base, B.word, g);
  L.tag.forEach((o, i) => put(o.w, '500 46px Inter', '-1.4px', o.x + o.m.l, 272, B.tag + i * 0.08, '#D9D6CE'));
  put('Coming soon.', '500 30px Inter', '-0.9px', -L.cta.w / 2 + L.cta.l, 336, B.cta, GREY);
  [[0.08, -0.55, 46], [0.62, -0.95, 30], [0.96, -0.35, 38]].forEach(([u, v, s], i) => { const t0 = B.sheen[0] + i * 0.22, k = prog(t, t0, t0 + 0.5); if (k <= 0 || k >= 1) return;
    star(wx + u * L.wm.w, base + v * L.wm.asc, s * Math.sin(Math.PI * k), k * 1.2); });
}
function shards(t, col = PAPER) {   // paper shards kicked out of the hit, then falling
  const m = IMPACTS.find(m => m.frames && t >= m.at && t < m.at + 0.55); if (!m) return; const u = t - m.at, cx = markOffset(m.at) * A.L.markX, r = rng(m.seed * 31), first = m === IMPACTS[0];
  const hits = first ? [[...contact(cx), ENTRY + Math.PI / 2]] : [[cx, 0, null]];   // the first hit sprays along the dot's travel
  ctx.fillStyle = col; ctx.globalAlpha = 1 - u / 0.55;
  hits.forEach(([hx, hy, out]) => { for (let i = 0; i < (first ? 18 : 24); i++) { const a = out === null ? r() * TAU : out + (r() - 0.5) * 1.6, v = 700 + r() * 1300, sz = 4 + r() * 8, d = (first ? 0 : PR) + v * u * (1 - u * 0.9);
    ctx.save(); ctx.translate(hx + Math.cos(a) * d, hy + Math.sin(a) * d + 900 * u * u); ctx.rotate(a + u * 9); ctx.beginPath(); ctx.moveTo(sz * 2.2, 0); ctx.lineTo(-sz, sz * 0.6); ctx.lineTo(-sz, -sz * 0.6); ctx.fill(); ctx.restore(); } });
  ctx.globalAlpha = 1;
}
function camera(t) {   // one continuous pull-back with a roll that settles; locked after B.cam[1]
  const k = prog(t, ...B.cam); return { Z: Math.exp(lerp(Math.log(1.5), 0, smooth9(k))), roll: -0.07 * (1 - outCubic(k)) };
}
function scene(t, pal, sx = 0, sy = 0, zz = 1) {
  const c = camera(t), cx = markOffset(t) * A.L.markX; ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2 + sx, H / 2 + sy); ctx.scale(c.Z * zz, c.Z * zz); ctx.rotate(c.roll);
  if (pal.fx) burst(t, cx);
  if (pal.focus) { tube(pal.fx0, pal.fy0, pal.dark, pal.bg); focusLines(pal.fx0, pal.fy0, pal.rx, 170, pal.seed, pal.dark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.85)'); }
  mark(t, pal); if (pal.focus) shards(t + 0.06, pal.fg); if (!pal.fx) return;
  shards(t); words(t);
}
function finish(t) {   // grain on twos and a soft vignette over the whole frame
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); const r = rng(boil(t) + 1);
  ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.16; ctx.scale(SCALE, SCALE); ctx.translate(-r() * 256, -r() * 256); ctx.fillStyle = ctx.createPattern(A.grain, 'repeat'); ctx.fillRect(0, 0, W + 256, H + 256); ctx.restore();
  const g = ctx.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * 0.45, cv.width / 2, cv.height / 2, cv.height * 1.05); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
}
const NORMAL = { bg: INK, fg: PAPER, shade: true, fx: true }, SUB = 6, SHUTTER = 0.5 / FPS;
let built = false;
function render(t) {
  if (!built) { build(); built = true; }
  const im = IMPACTS.find(m => m.frames && t >= m.at && t < m.at + 2 / FPS);
  if (im) {   // impact frame: frame 1 black with paper silhouettes, frame 2 the inverse; the pose holds on the hit
    const dark = t < im.at + 1 / FPS, first = im === IMPACTS[0], [fx0, fy0] = first ? contact(markOffset(im.at) * A.L.markX) : [markOffset(im.at) * A.L.markX, 0]; ctx = MAIN;
    scene(im.at, { bg: dark ? INK : '#f6f5f2', fg: dark ? '#ffffff' : '#0a0a0a', dark, shade: false, fx: false, focus: true, seed: im.seed * 10 + (dark ? 11 : 23), fx0, fy0, rx: first ? 140 : PR * 1.25 });
    return finish(t);
  }
  const m = IMPACTS.find(m => t >= m.at + (m.frames ? 2 / FPS : 0) && t < m.at + 0.6), u = m ? t - m.at - (m.frames ? 2 / FPS : 0) : 0, sr = rng(Math.round(t * FPS) * 13 + (m ? m.seed : 0));
  const e = m ? m.amp * Math.exp(-u / 0.07) : 0, sx = (sr() * 2 - 1) * e, sy = (sr() * 2 - 1) * e, zz = m ? 1 + m.punch * Math.exp(-u / 0.12) : 1;   // shake (manga-panels, tau 0.07 s) and punch-in
  const Ac = ACC.getContext('2d'); Ac.setTransform(1, 0, 0, 1, 0, 0); Ac.globalAlpha = 1; Ac.clearRect(0, 0, ACC.width, ACC.height);
  for (let i = 0; i < SUB; i++) { const ts = Math.max(0, Math.min(END, t + (i / (SUB - 1) - 0.5) * SHUTTER)); ctx = FR.getContext('2d'); ctx.globalAlpha = 1; scene(ts, NORMAL, sx, sy, zz); Ac.globalAlpha = 1 / (i + 1); Ac.drawImage(FR, 0, 0); }
  ctx = MAIN; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(ACC, 0, 0); finish(t);
}
// reel entry: draws Orbit at its own time t (seconds) over the whole frame, in the reel's coordinates
export const DUR = END;
export function orbit(c, t) {
  if (!cv) { SCALE = c.canvas.width / W; cv = mk(); MAIN = ctx = cv.getContext('2d'); FR = mk(); ACC = mk(); }
  render(Math.min(END - 1e-3, Math.max(0, t)));
  c.save(); c.globalAlpha = 1; c.filter = 'none'; c.drawImage(cv, 0, 0, W, H); c.restore();   // in the reel's 1920x1080 units, so its slow camera push still applies
}
