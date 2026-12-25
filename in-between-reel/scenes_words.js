// Element scenes: 3D-SHIFTED WORDS on SILK (words, 4 s) and COIN FLIPS + CIRCULAR ROTATING TEXT (coins, 4 s).
// Pure code, no footage. Deterministic: same lt, same pixels.
import { W, H, CX, CY, C, RGB, E, P, sp, bg, measure, text, lerp, clamp, buf, mixLinear, rgbStr } from './lib.js';

const TAU = Math.PI * 2;
const G = 2600; // gravity, px/s^2
// key light from the top-left and toward the viewer (y down, z into the screen)
const LK = (() => { const v = [-0.45, -0.55, -0.7], m = Math.hypot(...v); return v.map((a) => a / m); })();

// =====================================================================================
// SILK: satin folds, shaded per pixel at quarter resolution, drifting slowly
// =====================================================================================
const SW = 480, SH = 270;
const silkCache = { key: null, c: null };
function drawSilk(t) {
  const key = Math.round(t * 120);
  if (silkCache.key === key) return silkCache.c;
  const S = buf('wrd_silk', SW, SH), img = S.x.createImageData(SW, SH), d = img.data;
  const tt = (key / 120) * 1.8 + 1.0;
  const hgt = (u, v) => {
    const wx = u + 0.55 * Math.sin(1.25 * v + 0.32 * tt + 0.4) + 0.22 * Math.sin(2.6 * v - 0.5 * u + 0.21 * tt);
    const s = wx * 1.1 + v * 0.62 + 0.38 * Math.sin(0.75 * u + 1.5 * v - 0.24 * tt);
    return 0.62 * Math.sin(2.1 * s) + 0.34 * Math.sin(1.05 * s + 1.7 + 0.16 * tt) + 0.1 * Math.sin(3.9 * s + 0.8 * v);
  };
  const Ls = [-0.5, -0.6, 0.62], lm = Math.hypot(...Ls); Ls[0] /= lm; Ls[1] /= lm; Ls[2] /= lm;
  const Hh = [Ls[0], Ls[1], Ls[2] + 1], hm = Math.hypot(...Hh); Hh[0] /= hm; Hh[1] /= hm; Hh[2] /= hm;
  const dl = 0.01, kN = 0.55;
  const K = [9, 12, 26], Sx = RGB.S, R = RGB.R, Y = RGB.Y, Pp = RGB.P;
  for (let py = 0; py < SH; py++) {
    const v = (py / SH) * 3.2;
    for (let px = 0; px < SW; px++) {
      const u = (px / SW) * 5.6;
      const h0 = hgt(u, v), hu = (hgt(u + dl, v) - h0) / dl, hv = (hgt(u, v + dl) - h0) / dl;
      let nx = -kN * hu, ny = -kN * hv, nz = 1; const nm = Math.hypot(nx, ny, nz); nx /= nm; ny /= nm; nz /= nm;
      const dif = Math.max(0, nx * Ls[0] + ny * Ls[1] + nz * Ls[2]);
      const spec = Math.max(0, nx * Hh[0] + ny * Hh[1] + nz * Hh[2]) ** 28;
      // broad illumination: lighter towards the upper right, deep at the lower left, so type stays readable
      const xn = px / SW, yn = py / SH;
      const lit = clamp(0.38 + 0.55 * xn - 0.35 * yn + 0.12 * Math.sin(1.4 * xn * 3.14 + 0.2 * tt));
      const k = clamp(dif * dif * (0.45 + 0.75 * lit));
      let r, g, b;
      if (k < 0.4) { const a = k / 0.4; r = lerp(K[0], Sx[0], a); g = lerp(K[1], Sx[1], a); b = lerp(K[2], Sx[2], a); }
      else { const a = clamp((k - 0.4) / 0.6); r = lerp(Sx[0], R[0], a); g = lerp(Sx[1], R[1], a); b = lerp(Sx[2], R[2], a); }
      const sh = spec * (0.25 + 0.75 * lit);
      r = lerp(r, Y[0], clamp(sh * 1.3)); g = lerp(g, Y[1], clamp(sh * 1.3)); b = lerp(b, Y[2], clamp(sh * 1.3));
      const hi = clamp((sh - 0.55) * 1.6);
      r = lerp(r, Pp[0], hi); g = lerp(g, Pp[1], hi); b = lerp(b, Pp[2], hi);
      // vignette
      const vx = xn - 0.5, vy = yn - 0.5, vg = 1 - 0.55 * clamp((vx * vx + vy * vy) * 2.2);
      const i = (py * SW + px) * 4;
      d[i] = r * vg; d[i + 1] = g * vg; d[i + 2] = b * vg; d[i + 3] = 255;
    }
  }
  S.x.putImageData(img, 0, 0);
  silkCache.key = key; silkCache.c = S.c;
  return S.c;
}

// =====================================================================================
// 3D planes: a texture mapped through rotation + perspective, drawn as a fine grid of affine cells
// =====================================================================================
const F = 1600; // focal length, px
const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const mul = (A, B) => {
  const o = new Array(9);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c];
  return o;
};
const app = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
const proj = (p) => { const k = F / Math.max(60, F + p[2]); return [CX + p[0] * k, CY + p[1] * k]; };

/** map(u,v) -> world point (u,v in display px of the texture). Draws img (texture at scale ts) into ctx. */
function drawPlane(ctx, img, ts, map, nx = 28, ny = 6) {
  const w = img.width / ts, h = img.height / ts, pts = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pts.push(proj(map((i / nx) * w, (j / ny) * h)));
  const cw = img.width / nx, ch = img.height / ny, e = 0.6;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const a = pts[j * (nx + 1) + i], b = pts[j * (nx + 1) + i + 1], c = pts[(j + 1) * (nx + 1) + i], d = pts[(j + 1) * (nx + 1) + i + 1];
      const ux = (b[0] - a[0] + d[0] - c[0]) / 2, uy = (b[1] - a[1] + d[1] - c[1]) / 2;
      const vx = (c[0] - a[0] + d[0] - b[0]) / 2, vy = (c[1] - a[1] + d[1] - b[1]) / 2;
      const mx = (a[0] + b[0] + c[0] + d[0]) / 4, my = (a[1] + b[1] + c[1] + d[1]) / 4;
      if (ux * vy - uy * vx <= 0.01) continue; // back face or edge-on
      ctx.setTransform(ux / cw, uy / cw, vx / ch, vy / ch, mx - (ux + vx) / 2, my - (uy + vy) / 2);
      const sx = Math.max(0, i * cw - e), sy = Math.max(0, j * ch - e);
      const sw = Math.min(img.width, (i + 1) * cw + e) - sx, sh = Math.min(img.height, (j + 1) * ch + e) - sy;
      ctx.drawImage(img, sx, sy, sw, sh, sx - i * cw, sy - j * ch, sw, sh);
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// =====================================================================================
// 1. words: "wants to become" in 3D on silk, falls away into the accent square
// =====================================================================================
const TS = 1.6; // texture supersampling
const WORDS = [
  { s: 'wants', fam: 'display', size: 168, col: C.W },
  { s: 'to', fam: 'display', size: 168, col: C.Y },
  { s: 'become', fam: 'serif', size: 236, col: C.W },
];
const GAP = 54, BASE = 62; // word gap, baseline y (world, relative to centre)
let wordTex = null;
function wordLayout() {
  const probe = buf('wrd_probe', 8, 8).x;
  let x = 0;
  const L = WORDS.map((wd, i) => {
    const w = measure(probe, wd.s, wd.fam, wd.size), pad = Math.round(wd.size * 0.3);
    const asc = wd.size * 0.95, desc = wd.size * 0.3;
    const tw = Math.ceil((w + 2 * pad) * TS), th = Math.ceil((asc + desc + 2 * pad) * TS);
    const b = buf(`wrd_tex${i}`, tw, th);
    b.x.scale(TS, TS); text(b.x, wd.s, pad, pad + asc, wd.size, wd.fam, wd.col); b.x.setTransform(1, 0, 0, 1, 0, 0);
    const o = { ...wd, w, pad, asc, img: b.c, tw: tw / TS, th: th / TS, x0: x };
    x += w + GAP;
    return o;
  });
  const total = x - GAP;
  L.forEach((o) => { o.x0 -= total / 2; });
  return L;
}

/** Per-word local motion: rotation matrix about a pivot, translation and alpha. */
function wordPose(i, t) {
  if (i === 0) { // drops in tilted back about its baseline, springs upright
    const s = sp('card', t - 0.25), d = sp('land', t - 0.25);
    return { R: rotX(lerp(-1.45, 0, s)), T: [0, lerp(-250, 0, d), lerp(320, 0, d)], a: clamp((t - 0.25) / 0.12), pv: 'base' };
  }
  if (i === 1) { // slides in from depth
    const s = sp('land', t - 0.62);
    return { R: rotY(lerp(0.55, 0, s)), T: [lerp(140, 0, s), 0, lerp(2400, 0, s)], a: clamp((t - 0.62) / 0.16), pv: 'mid' };
  }
  const s = sp('card', t - 0.95); // swings in like a door about its left edge
  return { R: rotY(lerp(-1.5, 0, s)), T: [0, 0, 0], a: clamp((t - 0.95) / 0.08), pv: 'left' };
}

export function words(ctx, lt) {
  const t = clamp(lt, 0, 4);
  if (!wordTex) wordTex = wordLayout();
  bg(ctx, C.K);
  // silk, up from black and back to black
  const sa = E.o(P(t, 0, 0.35)) * (1 - E.io(P(t, 3.42, 0.4)));
  if (sa > 0.001) {
    const s = drawSilk(t);
    ctx.save(); ctx.globalAlpha = sa; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(s, 0, 0, W, H); ctx.restore();
  }
  // plane shift: the whole line tilts as one plane, words separate in depth (parallax), gentle orbit throughout
  const sh = E.io(P(t, 1.75, 1.5));
  const orbit = 0.05 * Math.sin(1.1 * t + 0.6) - 0.05 * Math.sin(0.6);
  const RP = mul(rotY(orbit - 0.27 * sh), rotX(0.15 * sh));
  const depth = [-90, 0, 90], spread = [-20, 20, 95]; // depth parallax; spread keeps the gaps open
  const L = buf('wrd_layer');
  for (let i = 0; i < 3; i++) {
    const o = wordTex[i], pose = wordPose(i, t);
    // exit: fall away into depth, tilting back, staggered
    const ex = E.i(P(t, 3.3 + i * 0.04, 0.5));
    const alpha = pose.a * (1 - E.i(P(t, 3.3 + i * 0.04 + 0.1, 0.34)));
    if (alpha <= 0.002) continue;
    const Rw = ex > 0 ? mul(rotX(-0.9 * ex), pose.R) : pose.R;
    const Tw = [pose.T[0], pose.T[1] + 150 * ex, pose.T[2] + 3200 * ex];
    // pivot in texture px, and its world anchor
    const pvx = pose.pv === 'left' ? o.pad : o.pad + o.w / 2;
    const pvy = pose.pv === 'base' ? o.pad + o.asc : o.pad + o.asc * 0.62;
    const ax = o.x0 + pvx - o.pad, ay = BASE - o.asc + (pvy - o.pad);
    const az = depth[i] * sh;
    const px = 150 * sh + spread[i] * sh, pz = 110 * sh; // recentre the turned plane
    const map = (u, v) => {
      const q = app(Rw, [u - pvx, v - pvy, 0]);
      const w = app(RP, [ax + q[0] + Tw[0], ay + q[1] + Tw[1], az + q[2] + Tw[2]]);
      return [w[0] + px, w[1], w[2] + pz];
    };
    const lx = L.x; lx.clearRect(0, 0, W, H);
    drawPlane(lx, o.img, TS, map, 30, 7);
    // lighting: faces turning away from the top-left key darken a little
    const n = app(RP, app(Rw, [0, 0, -1]));
    const lam = n[0] * LK[0] + n[1] * LK[1] + n[2] * LK[2], base = -LK[2];
    const dark = clamp((base - lam) / base) * 0.6;
    if (dark > 0.003) {
      lx.globalCompositeOperation = 'source-atop'; lx.globalAlpha = dark; lx.fillStyle = C.S; lx.fillRect(0, 0, W, H);
      lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = `rgba(4,8,30,${(0.5 * sa).toFixed(3)})`; ctx.shadowBlur = 26; ctx.shadowOffsetX = 14; ctx.shadowOffsetY = 20;
    ctx.drawImage(L.c, 0, 0);
    ctx.restore();
  }
  // accent square: springs up in the centre, in front of the words falling away behind it; exactly 72 px by the end
  if (t >= 3.55) {
    const z = 72 * lerp(sp('snap', t - 3.55), 1, E.io(P(t, 3.8, 0.2)));
    ctx.fillStyle = C.R; ctx.fillRect(CX - z / 2, CY - z / 2, z, z);
  }
}

// =====================================================================================
// 2. coins: toss, split into five, bounce into a row, hero coin with circular rotating text
// =====================================================================================
const RIM = 0.14; // coin thickness / radius
/**
 * One coin, flipping about its horizontal axis by theta (0 = front face to camera).
 * o: { face, mark (0..1), hl (0..1) }. Exported so neighbouring scenes can draw the identical coin.
 */
export function drawCoin(ctx, x, y, r, theta = 0, o = {}) {
  const face = o.face || C.R, mark = o.mark ?? 1, hl = o.hl ?? 1;
  const c = Math.cos(theta), s = Math.sin(theta), th = r * RIM;
  const ry = r * Math.abs(c);
  const yf = y - (th / 2) * s, yb = y + (th / 2) * s; // front / back face centres
  const front = c >= 0, yv = front ? yf : yb, yh = front ? yb : yf;
  // rim (metal): the band between the two face ellipses
  if (Math.abs(s) > 0.002) {
    const g = ctx.createLinearGradient(x - r, 0, x + r, 0);
    g.addColorStop(0, C.S); g.addColorStop(0.22, C.Y); g.addColorStop(0.4, C.P); g.addColorStop(0.62, C.R); g.addColorStop(1, C.S);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, yh, r, Math.max(0.01, ry), 0, 0, TAU); ctx.fill();
    ctx.fillRect(x - r, Math.min(yh, yv), 2 * r, Math.abs(yv - yh));
  }
  if (ry < 0.4) return;
  // visible face
  ctx.save();
  ctx.translate(x, yv); ctx.scale(1, front ? Math.abs(c) : -Math.abs(c));
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = front ? face : C.P; ctx.fill();
  const m = r * 0.36;
  if (front) {
    if (mark > 0.001) { ctx.globalAlpha = mark; ctx.fillStyle = C.W; ctx.beginPath(); ctx.roundRect(-m / 2, -m / 2, m, m, m * 0.16); ctx.fill(); ctx.globalAlpha = 1; }
  } else {
    ctx.fillStyle = C.R; ctx.beginPath(); ctx.roundRect(-m / 2, -m / 2, m, m, m * 0.16); ctx.fill();
  }
  // top-left highlight
  if (hl > 0.001) {
    const g = ctx.createRadialGradient(-r * 0.38, -r * 0.42, 0, -r * 0.38, -r * 0.42, r * 1.25);
    g.addColorStop(0, `rgba(255,255,255,${(0.3 * hl).toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${(0.18 * hl).toFixed(3)})`; ctx.lineWidth = Math.max(1, r * 0.03);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.965, Math.PI * 0.95, Math.PI * 1.55); ctx.stroke();
  }
  // lighting by the visible face's normal (tilting up toward the key brightens, away darkens)
  const ny = front ? -s : s;
  const lit = ny * LK[1] - Math.abs(c) * LK[2]; // dot(n, L) with n = (0, ny, -|c|)
  const k = (lit + LK[2]) / -LK[2];
  if (Math.abs(k) > 0.003) {
    ctx.globalAlpha = Math.min(0.45, Math.abs(k) * (k > 0 ? 0.35 : 0.5));
    ctx.fillStyle = k > 0 ? C.W : C.K; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// ---- physics (all closed form) ----
const FLOOR = 640, E_REST = 0.32, FRICTION = 0.45;
/** Bounces after landing at time T with downward speed v and horizontal speed vx; returns pos at dt after T. */
function bounce(dt, v, vx) {
  let x = 0, vk = v * E_REST, vxk = vx * FRICTION;
  while (vk > 60) {
    const d = (2 * vk) / G;
    if (dt < d) return { x: x + vxk * dt, y: FLOOR - (vk * dt - (G * dt * dt) / 2) };
    x += vxk * d; dt -= d; vk *= E_REST; vxk *= FRICTION;
  }
  return { x, y: FLOOR };
}
function bounceDrift(v, vx) { let x = 0, vk = v * E_REST, vxk = vx * FRICTION; while (vk > 60) { x += vxk * (2 * vk) / G; vk *= E_REST; vxk *= FRICTION; } return x; }
/** Spin with settle wobble after landing at 2*pi*n. */
const wob = (dt, w) => (w / 34) * Math.exp(-8 * dt) * Math.sin(34 * dt);

// main coin: tossed straight up from the centre, lands in the middle of the row
const T0 = 0.12, V0 = 1250;
const T_LAND0 = T0 + (V0 + Math.sqrt(V0 * V0 + 2 * G * (FLOOR - CY))) / G;
const W0 = (TAU * 3) / (T_LAND0 - T0);
const mainTheta = (t) => (t < T0 ? 0 : t < T_LAND0 ? W0 * (t - T0) : TAU * 3 + wob(t - T_LAND0, W0));
function mainPos(t) {
  if (t < T0) return { x: CX, y: CY };
  if (t < T_LAND0) { const d = t - T0; return { x: CX, y: CY - V0 * d + (G * d * d) / 2 }; }
  return { x: CX, y: bounce(t - T_LAND0, -V0 + G * (T_LAND0 - T0), 0).y };
}
// split: four coins leave the main coin near its peak and land in the row
const T_SPLIT = 0.58;
const KIDS = [
  { x: CX - 460, T: 1.16 }, { x: CX - 230, T: 1.08 }, { x: CX + 230, T: 1.12 }, { x: CX + 460, T: 1.22 },
].map((k, i) => {
  const p = mainPos(T_SPLIT), D = k.T - T_SPLIT;
  const vy = (FLOOR - p.y - (G * D * D) / 2) / D, vimp = vy + G * D;
  let vx = (k.x - p.x) / D;
  // land short by the drift of the bounces so the coin comes to rest exactly on its slot
  for (let it = 0; it < 4; it++) vx = (k.x - bounceDrift(vimp, vx) - p.x) / D;
  const th0 = mainTheta(T_SPLIT), n = Math.round((th0 + (i % 2 ? 19 : 15) * D) / TAU);
  return { ...k, p, D, vy, vx, vimp, th0, n, w: (n * TAU - th0) / D, xl: p.x + vx * D };
});
const T_LEAVE = 1.9;
function kidState(k, j, t) {
  let x, y, th;
  if (t < k.T) { const d = t - T_SPLIT; x = k.p.x + k.vx * d; y = k.p.y + k.vy * d + (G * d * d) / 2; th = k.th0 + k.w * d; }
  else { const b = bounce(t - k.T, k.vimp, k.vx); x = k.xl + b.x; y = b.y; th = k.n * TAU + wob(t - k.T, k.w); }
  const tl = T_LEAVE + 0.05 * j;
  if (t > tl) { // kicked out of frame, spinning
    const d = t - tl, dir = k.x < CX ? -1 : 1;
    x += dir * (620 + 90 * (j % 2)) * d; y += -700 * d + (G * d * d) / 2; th += (14 + 3 * j) * d * dir;
  }
  return { x, y, th };
}

const RING_TXT = 'IN BETWEEN · EVERY FRAME · ';
function ring(ctx, x, y, R, t, a) {
  if (a <= 0.002) return;
  const reps = 3, str = RING_TXT.repeat(reps), N = str.length, step = TAU / N;
  const rot = 0.55 * (t - 2.05) - Math.PI / 2;
  ctx.save();
  ctx.font = '500 30px Mono'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const hiStart = RING_TXT.indexOf('EVERY'), hiEnd = hiStart + 'EVERY FRAME'.length;
  for (let i = 0; i < N; i++) {
    const ch = str[i]; if (ch === ' ') continue;
    const k = E.o(P(t, 2.05 + i * 0.0075, 0.32)); if (k <= 0) continue;
    const ang = rot + i * step, li = i % RING_TXT.length;
    const rr = R + 26 * (1 - k);
    ctx.save();
    ctx.translate(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); ctx.rotate(ang + Math.PI / 2);
    ctx.globalAlpha = a * k;
    ctx.fillStyle = li >= hiStart && li < hiEnd ? C.Y : C.W;
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  }
  // hairline ring inside the type, drawn on
  const d = E.io(P(t, 2.0, 0.7));
  if (d > 0) {
    ctx.globalAlpha = 0.45 * a; ctx.strokeStyle = C.Y; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, R - 30, rot, rot + TAU * d); ctx.stroke();
  }
  ctx.restore();
}

/** Reflection of the coins on a glossy floor (fades in once they are low, out as they leave). */
function reflect(ctx, list, a) {
  if (a <= 0.002) return;
  const R = buf('wrd_refl');
  const fy = FLOOR + 70 + 4;
  R.x.save(); R.x.translate(0, 2 * fy); R.x.scale(1, -1);
  for (const c of list) drawCoin(R.x, c.x, c.y, c.r, c.th, { hl: 0 });
  R.x.restore();
  R.x.globalCompositeOperation = 'destination-in';
  const g = R.x.createLinearGradient(0, fy, 0, fy + 150);
  g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  R.x.fillStyle = g; R.x.fillRect(0, fy, W, 150);
  R.x.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(R.c, 0, 0); ctx.restore();
}

export function coins(ctx, lt) {
  const t = clamp(lt, 0, 4);
  const fill = E.io(P(t, 3.5, 0.45));
  if (fill >= 1) { bg(ctx, C.Y); return; }
  bg(ctx, C.K);
  // split flash: a thin ring opens where the coin splits
  const fd = t - T_SPLIT;
  if (fd > 0 && fd < 0.6) {
    const p = mainPos(T_SPLIT);
    ctx.save(); ctx.strokeStyle = C.Y; ctx.globalAlpha = 0.7 * (1 - E.o(fd / 0.6)); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, 70 + 260 * E.o(fd / 0.6), 0, TAU); ctx.stroke(); ctx.restore();
  }
  // hero coin
  const grow = sp('card', t - T_LEAVE);
  const mp = mainPos(t);
  let hx = mp.x, hy = lerp(mp.y, CY, grow), hr = lerp(70, 170, grow), hth = mainTheta(t);
  if (t > T_LEAVE) {
    hth = TAU * 3 + wob(t - T_LAND0, W0) + TAU * E.io(P(t, T_LEAVE, 0.62)); // one big flip as it grows
    hth += 0.16 * Math.sin(2.4 * (t - 2.52)) * E.io(P(t, 2.52, 0.3)) * (1 - E.io(P(t, 3.3, 0.4)));
  }
  if (fill > 0) { hr = lerp(170, 1130, fill); hx = CX; hy = CY; }
  const list = [];
  if (t >= T_SPLIT) KIDS.forEach((k, j) => { const s = kidState(k, j, t); if (s.y < H + 120 && s.x > -120 && s.x < W + 120) list.push({ ...s, r: 70 }); });
  const refA = E.io(P(t, 0.7, 0.4)) * (1 - E.io(P(t, T_LEAVE, 0.35)));
  reflect(ctx, [...list.map((c) => ({ ...c, th: c.th })), { x: mp.x, y: mp.y, r: 70, th: mainTheta(t) }], refA);
  for (const c of list) drawCoin(ctx, c.x, c.y, c.r, c.th);
  // circular rotating text around the hero coin
  ring(ctx, hx, hy, hr + 64 + (fill > 0 ? (hr - 170) * 0.9 : 0), t, (t > 2.0 ? 1 : 0) * (1 - E.o(P(t, 3.5, 0.22))));
  const face = fill > 0 ? rgbStr(mixLinear(RGB.R, RGB.Y, E.io(P(t, 3.5, 0.4)))) : C.R;
  drawCoin(ctx, hx, hy, hr, hth, { face, mark: 1 - E.o(P(t, 3.5, 0.22)), hl: 1 - E.io(P(t, 3.5, 0.35)) });
}

// motion blur windows and labels per scene (local time); main.js offsets them by the scene's start
export const WORDS_BLUR = [[0.25, 0.7, 8], [0.7, 1.05, 8], [1.05, 1.5, 8], [3.3, 3.9, 8]];
export const COINS_BLUR = [[0.12, 1.9, 8], [1.9, 2.65, 6], [3.5, 3.95, 6]];
export const BLUR = []; BLUR.words = WORDS_BLUR; BLUR.coins = COINS_BLUR;
export const WORDS_LABELS = [[0, 'SILK'], [0.25, '3D-SHIFTED WORDS'], [3.55, 'ACCENT SQUARE']];
export const COINS_LABELS = [[0, 'COIN FLIPS'], [1.9, 'CIRCULAR TEXT']];
export const LABELS = { words: WORDS_LABELS, coins: COINS_LABELS };
