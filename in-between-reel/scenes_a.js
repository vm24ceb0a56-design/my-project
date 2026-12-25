// Scenes 1–7: hook, "Every frame", carousel, whip pan, palette bands, zoom-through, counter.
import { W, H, CX, CY, C, E, P, sp, bg, zoomAt, rrect, text, rise, measure, cover, lerp, clamp } from './lib.js';

export const ctxData = { thumbs: [], probes: {}, footage: () => null };
/** Footage from the Claude-made clips: frame of clip `name` at local time lt (60 fps), or null. */
export const clip = (name, lt) => ctxData.footage(name, Math.max(0, Math.floor(lt * 60)));

// ---------- 1. Hook: "CUT" in four looks, a hard cut every 0.25 s ----------
export function hookShot0(ctx, t, settled = false) {
  bg(ctx, C.R);
  // frame 0 equals the film's last frame, so the reel loops without a seam
  ctx.save();
  zoomAt(ctx, CX, CY, settled ? 1 : 1 + 0.05 * E.o(clamp(t / 0.25)));
  text(ctx, 'CUT', CX, CY + 200, 560, 'display', C.W, 'center');
  ctx.restore();
}

export function hook(ctx, t) {
  const shot = Math.min(3, Math.floor(t / 0.25)), lt = t - shot * 0.25, push = 1 + 0.035 * (lt / 0.25);
  if (shot === 0) return hookShot0(ctx, t);
  ctx.save();
  // rhythmic montage: footage from the song-finder and ninja-card films between the type cuts
  if (shot === 1 || shot === 3) {
    bg(ctx, C.K); zoomAt(ctx, CX, CY, shot === 1 ? push : 1.04 - 0.04 * (lt / 0.25));
    const im = clip(shot === 1 ? 'hookA' : 'hookB', lt * (ctxData.footScale || 1)); if (im) ctx.drawImage(im, 0, 0, W, H);
  }
  if (shot === 2) { bg(ctx, C.W); zoomAt(ctx, CX, CY, push); text(ctx, 'U', CX, CY + 520, 1460, 'display', C.R, 'center'); }
  ctx.restore();
}

// ---------- 2. "Every frame" ----------
function everyLayout(ctx) {
  const wE = measure(ctx, 'Every', 'display', 190), wSp = 52, wF = measure(ctx, 'frame', 'serif', 236);
  const sq = 72, gap = 46, G = sq + gap + wE + wSp + wF;
  const gx = CX - G / 2, by = CY + 72;
  return { gx, by, sq, gap, wE, wSp, wF, top: by - 190 * 0.98, G };
}

/** Group drawn at hand-off progress k (0 = centred headline, 1 = small header top-left). */
export function everyFrame(ctx, t, k) {
  const L = everyLayout(ctx);
  const s = lerp(1, 0.2, k), tx = lerp(L.gx, 96, k), ty = lerp(L.top, 70, k);
  ctx.save();
  ctx.translate(tx, ty); ctx.scale(s, s); ctx.translate(-L.gx, -L.top);
  // accent square: lands at centre (spring), slides to its slot
  const sqS = sp('snap', t - 1.0), slide = E.io(P(t, 1.15, 0.45));
  const sx = lerp(CX, L.gx + L.sq / 2, slide), sy = L.by - 68;
  if (t >= 1.0) { const z = L.sq * sqS; ctx.fillStyle = C.R; ctx.fillRect(sx - z / 2, sy - z / 2, z, z); }
  const tx0 = L.gx + L.sq + L.gap;
  rise(ctx, 'Every', tx0, L.by, 190, 'display', C.W, t, 1.5, { stag: 0.035 });
  const fx = tx0 + L.wE + L.wSp;
  rise(ctx, 'frame', fx, L.by, 236, 'serif', C.Y, t, 1.66, { stag: 0.04 });
  const u = E.o(P(t, 2.2, 0.55));
  if (u > 0) { ctx.fillStyle = C.Y; ctx.fillRect(fx + 6, L.by + 34, (L.wF - 6) * u, 9); }
  ctx.restore();
}

export function sceneEvery(ctx, t) {
  bg(ctx, C.K);
  everyFrame(ctx, t, E.io(P(t, 2.85, 0.4)));
}

// ---------- 3. Carousel ----------
const CAR = ['car0', 'car1', 'car2', 'car3']; // song-finder and ninja-card footage
const CW = 880, CH = 495, CD = CW + 70;
export function carouselPos(t) {
  let p = lerp(-2.4, 0, E.o(P(t, 3.25, 0.42)));
  p += E.io(P(t, 3.78, 0.26)) + E.io(P(t, 4.24, 0.26));
  return p;
}
export function sceneCarousel(ctx, t) {
  bg(ctx, C.K);
  everyFrame(ctx, t, 1);
  const p = carouselPos(t);
  for (let i = 0; i < CAR.length; i++) {
    const d = i - p, ad = Math.min(1, Math.abs(d));
    const x = CX + d * CD, y = CY + 30, s = lerp(1, 0.86, ad);
    if (x + CW < -100 || x - CW > W + 100) continue;
    const w = CW * s, h = CH * s;
    ctx.save();
    ctx.globalAlpha = lerp(1, 0.38, ad);
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 60; ctx.shadowOffsetX = 18; ctx.shadowOffsetY = 26;
    rrect(ctx, x - w / 2, y - h / 2, w, h, 22 * s); ctx.fillStyle = C.K; ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.clip(); const im = clip(CAR[i], t - 3.25); if (im) ctx.drawImage(im, x - w / 2, y - h / 2, w, h);
    ctx.restore();
  }
}

// ---------- 4. "wants to" / "become" ----------
export function sceneBecome(ctx, t) {
  bg(ctx, C.W);
  const dk = clamp((t - 6.0) / (2 / 60)); // two-frame cross-dissolve
  if (dk < 1) {
    ctx.save(); ctx.globalAlpha = 1 - dk;
    zoomAt(ctx, CX, CY, 1 + 0.02 * clamp((t - 5.0) / 1.0));
    text(ctx, 'wants to', CX, CY + 90, 250, 'display', C.K, 'center');
    ctx.restore();
  }
  if (dk > 0) {
    ctx.save(); ctx.globalAlpha = dk;
    zoomAt(ctx, CX, CY, 1 + 0.12 * (1 - sp('snap', t - 6.0)));
    text(ctx, 'become', CX, CY + 110, 330, 'serif', C.R, 'center');
    ctx.restore();
  }
}

/** Whip pan from the carousel to "wants to": spring landing, both frames on screen. */
export function whipPan(ctx, t) {
  const s = sp('land', t - 4.75);
  bg(ctx, C.W); // the spring overshoots 2.8 %: keep the uncovered edge white
  ctx.save(); ctx.translate(-W * s, 0); sceneCarousel(ctx, t); ctx.restore();
  ctx.save(); ctx.translate(W * (1 - s), 0); sceneBecome(ctx, t); ctx.restore();
}

// ---------- 5. Palette bands ----------
const BANDS = [
  { col: C.S, ink: C.W, name: 'SAPPHIRE 2', hex: '#0D2C8E' },
  { col: C.R, ink: C.W, name: 'CLIP BLUE', hex: '#2748F5' },
  { col: C.Y, ink: C.K, name: 'SAPPHIRE 5', hex: '#7DB2FF' },
  { col: C.P, ink: C.K, name: 'SAPPHIRE 6', hex: '#E6F0FF' },
];
function bandGeom(k, t) {
  const xl = k * 480 - (k > 0 ? 140 : 0), xr = (k + 1) * 480 + (k < 3 ? 2 : 0);
  const t0 = 7.0 + (3 - k) * 0.07;
  const inK = E.o(P(t, t0, 0.58));
  let dx = -(xr + 320) * (1 - inK);
  let sh = 240 * (1 - sp('snap', t - t0));
  const t1 = 8.5 + k * 0.06, out = E.i(P(t, t1, 0.42));
  dx -= (xr + 420) * out; sh -= 200 * out;
  return { xl, xr, dx, sh, live: t >= t0 };
}
export function palette(ctx, t, under) {
  under(ctx, t);
  for (let k = 3; k >= 0; k--) {
    const b = BANDS[k], g = bandGeom(k, t);
    if (!g.live) continue;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(g.xl + g.dx + g.sh, -2); ctx.lineTo(g.xr + g.dx + g.sh, -2);
    ctx.lineTo(g.xr + g.dx - g.sh, H + 2); ctx.lineTo(g.xl + g.dx - g.sh, H + 2); ctx.closePath();
    ctx.fillStyle = b.col; ctx.fill(); ctx.clip();
    const lx = k * 480 + g.dx + 96, lt = 7.72 + k * 0.06;
    rise(ctx, `0${k + 1}`, lx, 54 + 250, 150, 'display', b.ink, t, lt, { stag: 0.05 });
    rise(ctx, b.name, lx, H - 236, 24, 'mono', b.ink, t, lt + 0.12, { stag: 0.012, dur: 0.45 });
    rise(ctx, b.hex, lx, H - 200, 24, 'mono', b.ink, t, lt + 0.18, { stag: 0.012, dur: 0.45, alpha: 0.7 });
    if (k === 3) {
      rise(ctx, 'GLOW PALETTES', lx, H - 320, 20, 'mono', C.K, t, lt + 0.3, { stag: 0.01, dur: 0.45, alpha: 0.6 });
      rise(ctx, 'ROYAL SAPPHIRE', lx, H - 292, 20, 'mono', C.K, t, lt + 0.34, { stag: 0.01, dur: 0.45, alpha: 0.6 });
    }
    ctx.restore();
  }
}

// ---------- 6. "the next / one." + zoom-through into the red o ----------
function nextLayout(ctx) {
  const w2 = measure(ctx, 'one.', 'display', 400);
  return { x2: CX - w2 / 2, b1: 420, b2: 800 };
}
function drawNext(ctx, t) {
  const L = nextLayout(ctx);
  rise(ctx, 'the next', CX, L.b1, 190, 'serif', C.W, t, 9.0, { stag: 0.03, align: 'center' });
  rise(ctx, 'one.', L.x2, L.b2, 400, 'display', (i) => (i === 0 ? C.R : C.Y), t, 9.25, { stag: 0.05 });
}
export function sceneNext(ctx, t) {
  bg(ctx, C.K);
  const L = nextLayout(ctx), pr = ctxData.probes.o;
  const px = L.x2 + pr.x, py = L.b2 - pr.y;
  const p = P(t, 10.55, 0.58);
  if (p >= 1) { bg(ctx, C.R); return; }
  const s = Math.exp(Math.log(48) * E.i(p)), m = E.io(p);
  ctx.save();
  ctx.translate(lerp(px, CX, m), lerp(py, CY, m)); ctx.scale(s, s); ctx.translate(-px, -py);
  drawNext(ctx, t);
  ctx.restore();
}

// ---------- 7. Implode into the accent square, counter with a splitting grid ----------
export const ACC = { x: 168 + 36, y: 330 };
const COUNTS = [2, 4, 16, 64, 256, 514], COLS = [2, 2, 4, 8, 16, 23], STEP = [11.75, 12.25, 12.75, 13.25, 13.75, 14.25];
const REG = { x: 1020, y: 130, w: 780, h: 780 };
function cellPos(L, i) {
  const cols = COLS[L], rows = Math.ceil(COUNTS[L] / cols), cell = REG.w / cols;
  const oy = REG.y + (REG.h - rows * cell) / 2, row = Math.floor(i / cols);
  const inRow = row === rows - 1 ? COUNTS[L] - row * cols : cols, ox = ((cols - inRow) * cell) / 2;
  return { x: REG.x + ox + (i % cols + 0.5) * cell, y: oy + (Math.floor(i / cols) + 0.5) * cell, s: cell * 0.72 };
}
export function implode(ctx, t) {
  bg(ctx, C.W);
  const k = E.io(P(t, 11.15, 0.42));
  const w = lerp(W + 4, 72, k), h = lerp(H + 4, 72, k);
  ctx.fillStyle = C.R; rrect(ctx, CX - w / 2, CY - h / 2, w, h, lerp(0, 8, k)); ctx.fill();
}
/** ripple: radius of the mosaic front (or -1), used to swell cells near it. */
export function counter(ctx, t, ripple = -1) {
  bg(ctx, C.W);
  const m = E.io(P(t, 11.6, 0.4));
  const ax = lerp(CX, ACC.x, m), ay = lerp(CY, ACC.y, m);
  ctx.fillStyle = C.R; rrect(ctx, ax - 36, ay - 36, 72, 72, 8); ctx.fill();
  // number: rises, then cross-dissolves at each step
  let L = -1; for (let j = 0; j < STEP.length; j++) if (t >= STEP[j]) L = j;
  if (L >= 0) {
    const fade = clamp((t - STEP[L]) / 0.1);
    if (L > 0 && fade < 1) { ctx.globalAlpha = 1 - fade; text(ctx, String(COUNTS[L - 1]), 168, 660, 320, 'display', C.K); ctx.globalAlpha = 1; }
    const dy = 30 * (1 - E.o(P(t, STEP[L], 0.35)));
    if (L === 0) rise(ctx, '2', 168, 660, 320, 'display', C.K, t, STEP[0], { stag: 0 });
    else { ctx.globalAlpha = fade; text(ctx, String(COUNTS[L]), 168, 660 + dy, 320, 'display', C.K); ctx.globalAlpha = 1; }
    rise(ctx, 'TRANSITIONS STUDIED', 172, 726, 26, 'mono', C.K, t, 11.95, { stag: 0.012, dur: 0.45 });
    rise(ctx, 'ACROSS 23 REELS', 172, 764, 26, 'mono', C.K, t, 12.1, { stag: 0.012, dur: 0.45, alpha: 0.5 });
  }
  if (L < 0) return;
  ctx.fillStyle = C.K;
  const n = COUNTS[L];
  for (let i = 0; i < n; i++) {
    const to = cellPos(L, i);
    let x = to.x, y = to.y, s = to.s;
    if (L === 0) s *= sp('pop', t - STEP[0] - i * 0.06);
    else {
      const j = Math.floor((i * COUNTS[L - 1]) / n), from = cellPos(L - 1, j);
      const k = E.o(P(t, STEP[L] + 0.1 * (i / n), 0.34));
      x = lerp(from.x, to.x, k); y = lerp(from.y, to.y, k); s = lerp(from.s, to.s, k);
    }
    if (ripple >= 0) { const d = Math.hypot(x - ACC.x, y - ACC.y) - ripple; s *= 1 + 0.9 * Math.exp(-(d * d) / (2 * 70 * 70)); }
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
  }
}
