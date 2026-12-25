// Device scenes: PHONE SHOWCASE on BLUE RIPPLE (6 s) and FLOATING DESKTOP on SILK with cursor + window cuts (4 s).
// Footage: footage/dev_sf (song-finder app screen), dev_carry (carry film phone UI),
// dev_ot (one-tool board, greyed), dev_nc (ninja-card phone/watch/card, sapphire duotone).
import { W, H, CX, CY, C, E, P, sp, buf, bg, rrect, cover, lerp, clamp } from './lib.js';
import { clip } from './scenes_a.js';

export const PHONE_BLUR = [[0.08, 0.85, 6], [2.2, 3.3, 6], [5.4, 6.0, 6]]; // pull-back, 3D turn, zoom-through
export const DESKTOP_BLUR = [[0.04, 0.7, 5], [3.5, 3.96, 5]]; // square grows, collapse to coin
export const PHONE_LABELS = [
  [0, 'PHONE SHOWCASE'], [0.9, 'BLUE RIPPLE + VINYL SPIN'], [1.2, 'GLOSS SWEEP'], [2.2, '3D TURN'],
  [3.5, 'WATCH JOINS'], [5.4, 'ZOOM-THROUGH'],
];
export const DESKTOP_LABELS = [
  [0, 'FLOATING DESKTOP'], [0.3, 'SILK BACKGROUND'], [0.95, 'CURSOR + CLICK RIPPLE'], [1.72, 'CURSOR + WINDOW CUTS'],
  [3.5, 'COLLAPSE TO COIN'],
];
// Same convention as scenes_smolder.js: the 4th field names the scene (local time of that scene).
export const BLUR = [...PHONE_BLUR.map((b) => [...b, 'phone']), ...DESKTOP_BLUR.map((b) => [...b, 'desktop'])];
export const LABELS = [...PHONE_LABELS.map((l) => [...l, 'phone']), ...DESKTOP_LABELS.map((l) => [...l, 'desktop'])];

const F = 2200, DEG = Math.PI / 180, TAU = Math.PI * 2;
const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const R_ = [39, 72, 245], S_ = [13, 44, 142], Y_ = [125, 178, 255], P_ = [230, 240, 255], K_ = [11, 11, 13], W_ = [255, 255, 255];

// ---------- 3D slab: rounded-rect device with thickness, front/back faces mesh-mapped ----------
function rot(x, y, z, ry, rx) {
  const x1 = x * Math.cos(ry) + z * Math.sin(ry), z1 = -x * Math.sin(ry) + z * Math.cos(ry);
  return [x1, y * Math.cos(rx) - z1 * Math.sin(rx), y * Math.sin(rx) + z1 * Math.cos(rx)];
}
function projector(cx, cy, s, ry, rx) {
  return (x, y, z) => { const r = rot(x, y, z, ry, rx), k = F / (F + r[2]); return [cx + r[0] * k * s, cy + r[1] * k * s]; };
}
function facing(nx, ny, nz, px, py, pz, ry, rx) {
  const n = rot(nx, ny, nz, ry, rx), p = rot(px, py, pz, ry, rx);
  return n[0] * p[0] + n[1] * p[1] + n[2] * (p[2] + F) < 0;
}
function tri(ctx, img, s0, s1, s2, d0, d1, d2, cell) {
  const den = (s1[0] - s0[0]) * (s2[1] - s0[1]) - (s2[0] - s0[0]) * (s1[1] - s0[1]);
  if (Math.abs(den) < 1e-9) return;
  const a = ((d1[0] - d0[0]) * (s2[1] - s0[1]) - (d2[0] - d0[0]) * (s1[1] - s0[1])) / den;
  const c = ((d2[0] - d0[0]) * (s1[0] - s0[0]) - (d1[0] - d0[0]) * (s2[0] - s0[0])) / den;
  const b = ((d1[1] - d0[1]) * (s2[1] - s0[1]) - (d2[1] - d0[1]) * (s1[1] - s0[1])) / den;
  const d = ((d2[1] - d0[1]) * (s1[0] - s0[0]) - (d1[1] - d0[1]) * (s2[0] - s0[0])) / den;
  const e = d0[0] - a * s0[0] - c * s0[1], f = d0[1] - b * s0[0] - d * s0[1];
  const gx = (d0[0] + d1[0] + d2[0]) / 3, gy = (d0[1] + d1[1] + d2[1]) / 3;
  const ex = (p) => { const dx = p[0] - gx, dy = p[1] - gy, l = Math.hypot(dx, dy) || 1; return [p[0] + (dx / l) * 0.9, p[1] + (dy / l) * 0.9]; };
  const q0 = ex(d0), q1 = ex(d1), q2 = ex(d2);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.closePath(); ctx.clip();
  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(img, cell[0], cell[1], cell[2], cell[3], cell[0], cell[1], cell[2], cell[3]);
  ctx.restore();
}
/** Map region (0,0,bw,bh) of img through map(u,v) -> [x,y] using an nx*ny triangle mesh. */
function meshMap(ctx, img, bw, bh, map, nx, ny) {
  const pts = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pts.push(map((i / nx) * bw, (j / ny) * bh));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const u0 = (i / nx) * bw, u1 = ((i + 1) / nx) * bw, v0 = (j / ny) * bh, v1 = ((j + 1) / ny) * bh;
    const cx0 = Math.max(0, Math.floor(u0) - 3), cy0 = Math.max(0, Math.floor(v0) - 3);
    const cell = [cx0, cy0, Math.min(img.width, Math.ceil(u1) + 3) - cx0, Math.min(img.height, Math.ceil(v1) + 3) - cy0];
    const p00 = pts[j * (nx + 1) + i], p10 = pts[j * (nx + 1) + i + 1], p01 = pts[(j + 1) * (nx + 1) + i], p11 = pts[(j + 1) * (nx + 1) + i + 1];
    tri(ctx, img, [u0, v0], [u1, v0], [u1, v1], p00, p10, p11, cell);
    tri(ctx, img, [u0, v0], [u1, v1], [u0, v1], p00, p11, p01, cell);
  }
}
function perimeter(w, h, r, n = 8) {
  const out = [], cs = [[w / 2 - r, -h / 2 + r, -90], [w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 90], [-w / 2 + r, -h / 2 + r, 180]];
  for (const [ox, oy, a0] of cs) for (let i = 0; i <= n; i++) {
    const a = (a0 + (90 * i) / n) * DEG;
    out.push({ x: ox + r * Math.cos(a), y: oy + r * Math.sin(a), nx: Math.cos(a), ny: Math.sin(a) });
  }
  return out;
}
const LIGHT = (() => { const l = [-0.55, -0.6, -0.58], m = Math.hypot(...l); return l.map((v) => v / m); })();
/**
 * o: { front, back, bw, bh, pad, sc, w, h, r, d, cx, cy, s, ry, rx, dark, light, nx, ny }
 * Buffers hold the face at sc px per world unit, body offset by pad px.
 */
function slab(ctx, o) {
  const pr = projector(o.cx, o.cy, o.s, o.ry, o.rx), d2 = o.d / 2;
  if (o.d > 0.5) {
    const per = perimeter(o.w, o.h, Math.min(o.r, o.w / 2, o.h / 2));
    for (let i = 0; i < per.length; i++) {
      const a = per[i], b = per[(i + 1) % per.length];
      const nx = (a.nx + b.nx) / 2, ny = (a.ny + b.ny) / 2;
      if (!facing(nx, ny, 0, (a.x + b.x) / 2, (a.y + b.y) / 2, 0, o.ry, o.rx)) continue;
      const n = rot(nx, ny, 0, o.ry, o.rx), lit = clamp(0.5 + 0.8 * (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]));
      const q = [pr(a.x, a.y, -d2), pr(b.x, b.y, -d2), pr(b.x, b.y, d2), pr(a.x, a.y, d2)];
      ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); for (let k = 1; k < 4; k++) ctx.lineTo(q[k][0], q[k][1]); ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle = rgba(mix(o.dark, o.light, lit * lit)); ctx.lineWidth = 0.8; ctx.fill(); ctx.stroke();
    }
  }
  const front = facing(0, 0, -1, 0, 0, -d2, o.ry, o.rx) || !o.back;
  const img = front ? o.front : o.back;
  const map = front
    ? (u, v) => pr((u - o.pad) / o.sc - o.w / 2, (v - o.pad) / o.sc - o.h / 2, -d2)
    : (u, v) => pr(o.w / 2 - (u - o.pad) / o.sc, (v - o.pad) / o.sc - o.h / 2, d2);
  meshMap(ctx, img, o.bw, o.bh, map, o.nx, o.ny);
  return pr;
}

// ---------- shared drawing ----------
function softShadow(ctx, x, y, w, h, r, col, a, blur) {
  if (a <= 0.002) return;
  ctx.save(); ctx.filter = `blur(${blur}px)`; ctx.fillStyle = rgba(col, a); rrect(ctx, x, y, w, h, r); ctx.fill(); ctx.restore();
}
function bodyGrad(x, w, h, c0, c1) { const g = x.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, rgba(c0)); g.addColorStop(1, rgba(c1)); return g; }
function rim(x, w, h, r, a) {
  const g = x.createLinearGradient(-w / 2, -h / 2, w / 4, h / 4);
  g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.strokeStyle = g; x.lineWidth = 2; rrect(x, -w / 2 + 1, -h / 2 + 1, w - 2, h - 2, r - 1); x.stroke();
}
function glassGloss(x, w, h, a) {
  const g = x.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
  g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(0.45, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(-w / 2, -h / 2, w, h);
}
function sweep(x, w, h, pos, a = 0.4) {
  if (pos <= -0.15 || pos >= 1.15) return;
  const g = x.createLinearGradient(-w / 2 - h * 0.4, -h / 2, w / 2 + h * 0.4, h / 2);
  const st = [[pos - 0.1, 0], [pos - 0.02, a * 0.7], [pos, a], [pos + 0.04, 0]];
  for (const [o, al] of st) if (o >= 0 && o <= 1) g.addColorStop(o, `rgba(255,255,255,${al})`);
  x.fillStyle = g; x.fillRect(-w / 2, -h / 2, w, h);
}

// ================= PHONE =================
const PW = 386, PH = 768, PR = 60, PD = 30, SW = 360, SH = 742, SR = 48;
const PSC = 2, PPAD = 10 * PSC, PBW = (PW + 20) * PSC, PBH = (PH + 20) * PSC;
const S0 = 7.5; // start scale: the screen covers the frame

function phoneButtons(x) {
  const g = x.createLinearGradient(0, -260, 0, 60);
  g.addColorStop(0, 'rgb(64,74,104)'); g.addColorStop(1, 'rgb(22,26,40)');
  x.fillStyle = g;
  for (const [y0, y1] of [[-232, -196], [-160, -96], [-80, -16]]) { rrect(x, -PW / 2 - 4, y0, 7, y1 - y0, 3); x.fill(); }
  rrect(x, PW / 2 - 3, -170, 7, 96, 3); x.fill();
}
function phoneScreen(x, t) {
  x.fillStyle = C.R; x.fillRect(-SW / 2, -SH / 2, SW, SH);
  if (t < 1.5) {
    const k = E.o(P(t, 0.3, 0.42)), im = clip('dev_sf', Math.max(0, t - 0.25));
    if (im && k > 0) { x.globalAlpha = k; x.drawImage(im, -SW / 2, -SH / 2, SW, SH); x.globalAlpha = 1; }
  } else {
    const im = clip('dev_carry', t - 1.5); if (im) x.drawImage(im, -SW / 2, -SH / 2, SW, SH);
  }
  x.fillStyle = '#050507'; rrect(x, -45, -SH / 2 + 11.5, 90, 24, 12); x.fill(); // island (sits on the carry film's own)
}
function phoneFront(t, shade) {
  const b = buf('dev_pf', PBW, PBH), x = b.x;
  x.setTransform(PSC, 0, 0, PSC, PPAD + (PW / 2) * PSC, PPAD + (PH / 2) * PSC);
  phoneButtons(x);
  x.fillStyle = bodyGrad(x, PW, PH, [44, 52, 78], [12, 14, 22]); rrect(x, -PW / 2, -PH / 2, PW, PH, PR); x.fill();
  x.save(); rrect(x, -SW / 2, -SH / 2, SW, SH, SR); x.clip();
  phoneScreen(x, t);
  glassGloss(x, SW, SH, 0.14);
  sweep(x, SW, SH, lerp(-0.12, 1.12, E.io(P(t, 1.15, 0.7))));
  x.restore();
  rim(x, PW, PH, PR, 0.55);
  if (shade > 0.002) { x.globalAlpha = shade; x.fillStyle = C.K; rrect(x, -PW / 2 - 5, -PH / 2, PW + 10, PH, PR); x.fill(); x.globalAlpha = 1; }
  return b.c;
}
function phoneBack(shade) {
  const b = buf('dev_pb', PBW, PBH), x = b.x;
  x.setTransform(-PSC, 0, 0, PSC, PPAD + (PW / 2) * PSC, PPAD + (PH / 2) * PSC); // buttons mirror on the back
  phoneButtons(x);
  x.setTransform(PSC, 0, 0, PSC, PPAD + (PW / 2) * PSC, PPAD + (PH / 2) * PSC);
  x.fillStyle = bodyGrad(x, PW, PH, [52, 64, 104], [10, 14, 30]); rrect(x, -PW / 2, -PH / 2, PW, PH, PR); x.fill();
  // camera module, top-left as seen from the back
  const mx = -PW / 2 + 22, my = -PH / 2 + 22;
  x.fillStyle = 'rgba(255,255,255,0.08)'; rrect(x, mx, my, 150, 150, 40); x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 1.5; x.stroke();
  for (const [lx, ly] of [[mx + 44, my + 44], [mx + 44, my + 106], [mx + 106, my + 75]]) {
    x.fillStyle = '#07080c'; x.beginPath(); x.arc(lx, ly, 25, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(125,178,255,0.55)'; x.lineWidth = 2; x.beginPath(); x.arc(lx, ly, 17, 0, TAU); x.stroke();
    x.fillStyle = 'rgba(230,240,255,0.7)'; x.beginPath(); x.arc(lx - 6, ly - 6, 4, 0, TAU); x.fill();
  }
  x.fillStyle = C.R; x.fillRect(-15, -15, 30, 30); // the accent square, as the mark on the back
  rim(x, PW, PH, PR, 0.45);
  if (shade > 0.002) { x.globalAlpha = shade; x.fillStyle = C.K; rrect(x, -PW / 2 - 5, -PH / 2, PW + 10, PH, PR); x.fill(); x.globalAlpha = 1; }
  return b.c;
}

function rippleBg(ctx, t, cx, cy, s) {
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 1250);
  g.addColorStop(0, rgba(R_)); g.addColorStop(0.42, rgba(mix(R_, S_, 0.55))); g.addColorStop(0.78, rgba(S_)); g.addColorStop(1, rgba(mix(S_, K_, 0.55)));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rb = buf('dev_rip', W / 2, H / 2), x = rb.x;
  const SPAN = 1600, GAP = 200;
  for (let i = 0; i < SPAN / GAP; i++) {
    const r0 = (t * 70 + i * GAP) % SPAN, env = Math.sin((Math.PI * r0) / SPAN) ** 2, r = ((r0 + 150) * s) / 2;
    x.strokeStyle = rgba(Y_, 0.17 * env); x.lineWidth = 34; x.beginPath(); x.arc(cx / 2, cy / 2, r, 0, TAU); x.stroke();
    x.strokeStyle = rgba(P_, 0.22 * env); x.lineWidth = 1.6; x.beginPath(); x.arc(cx / 2, cy / 2, r + 9, 0, TAU); x.stroke();
  }
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.filter = 'blur(6px)'; ctx.drawImage(rb.c, 0, 0, W, H); ctx.restore();
  const bl = ctx.createRadialGradient(cx, cy, 0, cx, cy, 620);
  bl.addColorStop(0, rgba(Y_, 0.55)); bl.addColorStop(0.5, rgba(Y_, 0.16)); bl.addColorStop(1, rgba(Y_, 0));
  ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = bl; ctx.fillRect(0, 0, W, H); ctx.restore();
}

function vinyl(ctx, t, R) {
  ctx.fillStyle = '#0c0d12'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
  ctx.lineWidth = 1;
  for (let r = R * 0.4; r < R * 0.97; r += 5) { ctx.strokeStyle = `rgba(230,240,255,${0.04 + 0.03 * Math.sin(r * 0.37)})`; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
  // fixed sheen from the top-left key (doesn't spin with the record)
  for (const a0 of [-2.4, 0.74]) {
    const g = ctx.createRadialGradient(0, 0, R * 0.4, 0, 0, R);
    g.addColorStop(0, 'rgba(125,178,255,0)'); g.addColorStop(0.6, 'rgba(125,178,255,0.16)'); g.addColorStop(1, 'rgba(125,178,255,0.05)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, a0 - 0.32, a0 + 0.32); ctx.closePath(); ctx.fill();
  }
  ctx.save(); ctx.rotate(t * TAU * 0.55);
  ctx.fillStyle = C.R; ctx.beginPath(); ctx.arc(0, 0, R * 0.36, 0, TAU); ctx.fill();
  ctx.strokeStyle = C.Y; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, R * 0.33, 0, TAU); ctx.stroke();
  ctx.strokeStyle = C.W; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, R * 0.22, -0.9, 0.5); ctx.stroke(); ctx.lineCap = 'butt';
  ctx.fillStyle = C.W; ctx.beginPath(); ctx.arc(R * 0.22, -R * 0.12, 5, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#0c0d12'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, TAU); ctx.fill();
}

function watch(ctx, t) {
  const bandG = ctx.createLinearGradient(-62, 0, 62, 0);
  bandG.addColorStop(0, 'rgb(24,34,78)'); bandG.addColorStop(1, 'rgb(9,13,30)');
  ctx.fillStyle = bandG;
  rrect(ctx, -64, -280, 128, 200, 34); ctx.fill(); rrect(ctx, -64, 80, 128, 200, 34); ctx.fill();
  ctx.fillStyle = 'rgb(40,48,74)'; rrect(ctx, 96, -46, 14, 38, 6); ctx.fill(); rrect(ctx, 98, 6, 8, 44, 4); ctx.fill();
  ctx.fillStyle = bodyGrad(ctx, 200, 236, [48, 58, 88], [12, 14, 22]); rrect(ctx, -100, -118, 200, 236, 58); ctx.fill();
  ctx.save(); rrect(ctx, -86, -104, 172, 208, 46); ctx.clip();
  ctx.fillStyle = C.R; ctx.fillRect(-86, -104, 172, 208);
  const im = clip('dev_sf', clamp(0.15 + (t - 3.5) * 0.4, 0, 1.45));
  if (im) ctx.drawImage(im, 30, 219, 300, 362, -86, -104, 172, 208);
  glassGloss(ctx, 172, 208, 0.2);
  ctx.restore();
  rim(ctx, 200, 236, 58, 0.5);
}

export function phone(ctx, t) {
  if (t < 0.08) return bg(ctx, C.R);
  const k = sp('land', (t - 0.08) * 0.6), push = E.i(P(t, 5.4, 0.6)), pm = E.io(P(t, 5.4, 0.4));
  const settle = clamp(k) * (1 - pm);
  const s = Math.exp(Math.log(S0) * (1 - k) + Math.log(14) * push);
  const bob = 7 * Math.sin((TAU * (t - 0.9)) / 2.6) * settle;
  const fx = lerp(lerp(0, 70, k), 0, pm), fy = lerp(0, bob, pm);
  const toX = (wx) => CX + (wx - fx) * s, toY = (wy) => CY + (wy - fy) * s;
  const pcx = toX(0), pcy = toY(bob);
  rippleBg(ctx, t, pcx, pcy, s);
  // world-space layer
  ctx.save(); ctx.setTransform(s, 0, 0, s, CX - fx * s, CY - fy * s);
  const vk = sp('land', t - 1.0), vx = lerp(0, 330, vk), vr = 250 * lerp(0.74, 1, vk);
  if (t > 1.0) {
    softShadow(ctx, vx - vr + 26, bob - vr + 40, vr * 2, vr * 2, vr, S_, 0.55 * settle, 30);
    ctx.save(); ctx.translate(vx, bob * 0.6); vinyl(ctx, t, vr); ctx.restore();
  }
  const ry = TAU * sp('card', (t - 2.2) * 0.55) + 4 * DEG * Math.sin((TAU * (t - 0.9)) / 3.2) * settle;
  const cosr = Math.abs(Math.cos(ry)), pw = PW * Math.max(0.15, cosr);
  softShadow(ctx, -pw / 2 + 34, bob - PH / 2 + 52, pw, PH, PR, [4, 10, 40], 0.5 * settle, 34);
  ctx.restore();
  const shade = 0.4 * (1 - cosr);
  slab(ctx, {
    front: phoneFront(t, shade), back: phoneBack(shade), bw: PBW, bh: PBH, pad: PPAD, sc: PSC,
    w: PW, h: PH, r: PR, d: PD, cx: pcx, cy: pcy, s, ry, rx: 0, dark: [10, 12, 20], light: [150, 166, 210], nx: 40, ny: 2,
  });
  // watch joins in front, lower-left
  if (t > 3.5) {
    const wk = sp('pop', t - 3.5), wx = -215, wy = lerp(760, 230, wk) + bob * 1.2;
    ctx.save(); ctx.setTransform(s, 0, 0, s, CX - fx * s, CY - fy * s);
    ctx.translate(wx, wy); ctx.rotate(lerp(22, -7, wk) * DEG);
    softShadow(ctx, -100 + 22, -118 + 34, 200, 236, 58, [4, 10, 40], 0.45 * settle, 22);
    watch(ctx, t);
    ctx.restore();
  }
  const dip = E.io(P(t, 5.6, 0.4));
  if (dip > 0) { ctx.globalAlpha = dip; bg(ctx, C.K); ctx.globalAlpha = 1; }
}

// ================= DESKTOP =================
const DSW = 900, DSH = 486, DB = 18, DD = 24;
const DPAD = 6, DBW = 1010, DBH = 580;
const PANELS = [[0, 302], [302, 598], [598, 900]];
const CLICK = [340, 191]; // the "Shipped" tag on the board, screen-local

function silk(ctx, t, alpha) {
  if (alpha <= 0.002) return;
  const sw = 240, sh = 135, b = buf('dev_silk', sw, sh), img = b.x.createImageData(sw, sh), d = img.data;
  const shadowC = mix(P_, S_, 0.42), mid = mix(P_, W_, 0.2);
  for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) {
    const u = (x / sw) * 1.78, v = y / sh;
    // two crossing fold layers, domain-warped, drifting slowly
    const q = u * 0.95 - v * 1.3 + 0.42 * Math.sin(u * 2.1 + v * 1.3 + t * 0.2) + 0.22 * Math.sin(v * 3.7 - u * 1.1 - t * 0.16);
    const q2 = u * 0.6 + v * 1.1 + 0.3 * Math.sin(u * 1.7 - v * 2.4 + t * 0.13);
    const f = 0.7 * Math.sin(q * 5.6) + 0.3 * Math.sin(q2 * 3.4 + 1.3);
    const bb = clamp(0.5 + 0.5 * f), hi = bb ** 6, shd = (1 - bb) ** 1.6;
    const i = (y * sw + x) * 4;
    for (let c = 0; c < 3; c++) { const base = lerp(mid[c], shadowC[c], shd); d[i + c] = lerp(base, 255, hi * 0.9); }
    d[i + 3] = 255;
  }
  b.x.putImageData(img, 0, 0);
  ctx.save(); ctx.globalAlpha = alpha; ctx.filter = 'blur(6px)'; ctx.drawImage(b.c, -20, -20, W + 40, H + 40); ctx.restore();
}

function windowCuts(x, t, sw, sh) {
  const m = E.io(P(t, 2.25, 0.32)), nc = clip('dev_nc', Math.max(0, (t - 1.74) * 0.55));
  if (t < 1.74 || !nc) return;
  for (let i = 0; i < 3; i++) {
    const t0 = 1.74 + i * 0.1, ow = E.o(P(t, t0, 0.34)), oh = E.o(P(t, t0 + 0.05, 0.34));
    if (ow <= 0) continue;
    const gap = 16 * (1 - m), x0 = (PANELS[i][0] / DSW) * sw + gap, x1 = (PANELS[i][1] / DSW) * sw - gap;
    const y0 = gap, y1 = sh - gap, w = (x1 - x0) * ow, h = (y1 - y0) * lerp(0.16, 1, oh);
    const wx = (x0 + x1) / 2 - w / 2, wy = (y0 + y1) / 2 - h / 2, rr = 10 * (1 - m);
    x.save(); x.shadowColor = 'rgba(11,11,13,0.35)'; x.shadowBlur = 18 * (1 - m); x.shadowOffsetX = 6; x.shadowOffsetY = 10;
    x.fillStyle = C.K; rrect(x, wx, wy, w, h, rr); x.fill(); x.restore();
    x.save(); rrect(x, wx, wy, w, h, rr); x.clip(); x.drawImage(nc, 0, 0, sw, sh); x.restore();
    if (m < 1) { x.strokeStyle = `rgba(255,255,255,${0.9 * (1 - m)})`; x.lineWidth = 2; rrect(x, wx, wy, w, h, rr); x.stroke(); }
  }
}

function desktopFace(t, sw, sh, bz, toRed) {
  const b = buf('dev_dsk', DBW, DBH), x = b.x, bw = sw + 2 * bz, bh = sh + 2 * bz;
  const srad = lerp(0, 12, clamp(sw / DSW)), brad = srad + bz;
  x.setTransform(1, 0, 0, 1, DPAD + bw / 2, DPAD + bh / 2);
  x.fillStyle = bodyGrad(x, bw, bh, [44, 52, 78], [12, 14, 22]); rrect(x, -bw / 2, -bh / 2, bw, bh, brad); x.fill();
  x.save(); rrect(x, -sw / 2, -sh / 2, sw, sh, srad); x.clip();
  x.fillStyle = C.R; x.fillRect(-sw / 2, -sh / 2, sw, sh);
  const fo = E.o(P(t, 0.32, 0.35)), ot = clip('dev_ot', Math.max(0, (t - 0.3) * 0.75));
  if (ot && fo > 0) { x.globalAlpha = fo; cover(x, ot, -sw / 2, -sh / 2, sw, sh); x.globalAlpha = 1; }
  x.translate(-sw / 2, -sh / 2); windowCuts(x, t, sw, sh); x.translate(sw / 2, sh / 2);
  if (toRed > 0) { x.globalAlpha = toRed; x.fillStyle = C.R; x.fillRect(-sw / 2, -sh / 2, sw, sh); x.globalAlpha = 1; }
  glassGloss(x, sw, sh, 0.16 * (1 - toRed));
  x.restore();
  if (bz > 0.5) rim(x, bw, bh, brad, 0.4 * (1 - toRed));
  return { c: b.c, bw: bw + 2 * DPAD, bh: bh + 2 * DPAD, w: bw, h: bh, r: brad };
}

function cursorPath(t, tgt) {
  const a = E.io(P(t, 0.95, 0.65));
  const p0 = [1990, 1010], p1 = [1640, 1060], p2 = [tgt[0] + 280, tgt[1] + 240], p3 = tgt;
  const u = 1 - a, bz = (i) => u * u * u * p0[i] + 3 * u * u * a * p1[i] + 3 * u * a * a * p2[i] + a * a * a * p3[i];
  const away = E.io(P(t, 2.05, 0.8));
  return [bz(0) + 150 * away, bz(1) + 110 * away];
}
function drawCursor(ctx, x, y, sc, a) {
  if (a <= 0.002) return;
  const pts = [[0, 0], [0, 27], [6.5, 20.5], [11, 30], [15.5, 28], [11, 19], [19.5, 19]];
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(1.7 * sc, 1.7 * sc);
  ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath();
  ctx.shadowColor = 'rgba(11,11,13,0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 4;
  ctx.lineJoin = 'round'; ctx.strokeStyle = C.W; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.shadowColor = 'transparent'; ctx.fillStyle = C.K; ctx.fill();
  ctx.restore();
}
function clickRipple(ctx, x, y, t) {
  for (let i = 0; i < 2; i++) {
    const p = P(t, 1.62 + i * 0.09, 0.55); if (p <= 0 || p >= 1) continue;
    ctx.strokeStyle = rgba(i ? Y_ : R_, 0.95 * (1 - p)); ctx.lineWidth = 5 * (1 - p) + 1;
    ctx.beginPath(); ctx.arc(x, y, 8 + 78 * E.o(p), 0, TAU); ctx.stroke();
  }
  const dp = P(t, 1.6, 0.3);
  if (dp > 0 && dp < 1) { ctx.fillStyle = rgba(R_, 0.6 * (1 - dp)); ctx.beginPath(); ctx.arc(x, y, 14, 0, TAU); ctx.fill(); }
}

/** Coin: face #2748F5, small white square mark, top-left highlight. k fades mark+highlight in. */
export function drawCoin(ctx, x, y, w, h, r, k = 1) {
  ctx.save(); rrect(ctx, x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = C.R; ctx.fill();
  if (k > 0) {
    ctx.clip();
    const g = ctx.createRadialGradient(x - 0.38 * w / 2, y - 0.42 * h / 2, 0, x - 0.38 * w / 2, y - 0.42 * h / 2, w * 0.62);
    g.addColorStop(0, `rgba(255,255,255,${0.34 * k})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.globalAlpha = k; ctx.fillStyle = C.W; rrect(ctx, x - 14, y - 14, 28, 28, 5); ctx.fill();
  }
  ctx.restore();
}

export function desktop(ctx, t) {
  bg(ctx, C.K);
  if (t < 0.06) { ctx.fillStyle = C.R; ctx.fillRect(CX - 36, CY - 36, 72, 72); return; }
  const g = sp('pop', t - 0.06), a = E.io(P(t, 0.2, 0.7));
  const c1 = E.io(P(t, 3.5, 0.26)), c2 = E.io(P(t, 3.76, 0.2));
  silk(ctx, t, E.o(P(t, 0.12, 0.5)) * (1 - E.io(P(t, 3.58, 0.36))));
  if (t >= 3.76) { // flat: rounded rect morphs into the coin
    drawCoin(ctx, CX, CY, lerp(300, 140, c2), lerp(162, 140, c2), lerp(12, 70, c2), c2);
    return;
  }
  const amt = a * (1 - c1);
  const bob = -9 * Math.sin((TAU * (t - 0.9)) / 2.4) * amt;
  const ry = (-16 + 2.5 * Math.sin((TAU * (t - 0.6)) / 3.4)) * DEG * amt, rx = -8 * DEG * amt;
  let sw = lerp(72, DSW, g), sh = lerp(72, DSH, g);
  sw = lerp(sw, 300, c1); sh = lerp(sh, 162, c1);
  const bz = DB * clamp(g) * (1 - c1), d = DD * clamp(g) * (1 - c1);
  const cx = CX, cy = lerp(CY - 20, CY, c1) + bob;
  const fc = desktopFace(t, sw, sh, bz, c1);
  const sha = 0.3 * clamp(g) * (1 - c1);
  softShadow(ctx, cx - fc.w * 0.42 + 40, cy + fc.h / 2 + 40 - bob * 0.6, fc.w * 0.84, 54, 27, S_, sha * (1 - 0.3 * bob / 9), 26);
  const pr = slab(ctx, {
    front: fc.c, bw: fc.bw, bh: fc.bh, pad: DPAD, sc: 1, w: fc.w, h: fc.h, r: fc.r, d, cx, cy, s: 1, ry, rx,
    dark: [10, 12, 20], light: [160, 176, 218], nx: 18, ny: 10,
  });
  const tgt = pr(-sw / 2 + CLICK[0] * (sw / DSW), -sh / 2 + CLICK[1] * (sh / DSH), -d / 2);
  if (t > 1.6) clickRipple(ctx, tgt[0], tgt[1], t);
  if (t > 0.95) {
    const [x, y] = cursorPath(t, tgt), press = 1 - 0.16 * Math.sin(Math.PI * P(t, 1.6, 0.16));
    drawCursor(ctx, x, y, press, 1 - E.io(P(t, 3.1, 0.35)));
  }
}
