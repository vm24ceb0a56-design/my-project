// Scenes 8–15: wall, card flip, ripple reveal, glitch, still, parallax rows, end title, loop.
import { W, H, CX, CY, C, RGB, E, P, sp, bg, zoomAt, rrect, text, rise, measure, cover, lerp, clamp, rng, buf, typeOn, mixLinear, rgbStr } from './lib.js';
import { ctxData, hookShot0, clip } from './scenes_a.js';

// ---------- 8. Tilted wall of clip stills ----------
const TW = 420, TH = 236, PX = 440, PY = 256, ROT = -9 * Math.PI / 180;
const WALL_STEPS = [15.5, 16.0, 16.5, 17.0, 17.5];
export function wallOffset(t) {
  let x = -38 * (t - 14.65);
  for (const s of WALL_STEPS) x -= PX * E.io(P(t, s, 0.22));
  return x;
}
const CAPTION = '23 reels  ·  514 transitions  ·  one new reel';
export function wall(ctx, t) {
  bg(ctx, C.K);
  const ox = wallOffset(t), oy = 0.18 * ox;
  const sc = t >= 18.0;
  ctx.save();
  ctx.translate(CX, CY); ctx.rotate(ROT);
  const c0 = Math.floor(-ox / PX) - 6, c1 = c0 + 12;
  for (let r = -4; r <= 4; r++) {
    for (let c = c0; c <= c1; c++) {
      const x = c * PX + ox + (r & 1 ? PX / 2 : 0), y = r * PY + oy;
      const idx = (((c * 5 + r * 11) % 42) + 42) % 42;
      let dx = 0, dy = 0, s = 1, a = 1, rot = 0;
      if (sc) {
        // screen-space direction from the frame centre
        const sxp = x * Math.cos(ROT) - y * Math.sin(ROT), syp = x * Math.sin(ROT) + y * Math.cos(ROT);
        const d = Math.hypot(sxp, syp) + 1, delay = 0.14 * clamp(d / 1300);
        const e = E.i(P(t, 18.0 + delay, 0.42));
        dx = (x / d) * e * 1100; dy = (y / d) * e * 1100; s = 1 - e; a = 1 - e * e; rot = e * 0.4 * (idx % 2 ? 1 : -1);
        if (s <= 0.001) continue;
      }
      ctx.save();
      ctx.translate(x + dx, y + dy); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a;
      rrect(ctx, -TW / 2, -TH / 2, TW, TH, 14); ctx.save(); ctx.clip();
      cover(ctx, ctxData.thumbs[idx], -TW / 2, -TH / 2, TW, TH);
      ctx.restore(); ctx.restore();
    }
  }
  ctx.restore();
  // vignette for the caption
  const g = ctx.createLinearGradient(0, H - 420, 0, H);
  g.addColorStop(0, 'rgba(11,11,13,0)'); g.addColorStop(1, 'rgba(11,11,13,0.85)');
  ctx.fillStyle = g; ctx.fillRect(0, H - 420, W, 420);
  // caption pill (above the subtitle band)
  const pa = sp('pop', t - 15.6) * (1 - E.i(P(t, 18.0, 0.25)));
  if (pa > 0.001) {
    ctx.save(); ctx.globalAlpha = clamp(pa); zoomAt(ctx, CX, 852, pa);
    rrect(ctx, CX - 430, 852 - 44, 860, 76, 38); ctx.fillStyle = C.K; ctx.fill();
    ctx.fillStyle = C.R; ctx.fillRect(CX - 390, 852 - 16 + 4, 16, 16);
    typeOn(ctx, CAPTION, CX + 16, 852 + 9, 26, C.W, t, 15.78, 26);
    ctx.restore();
  }
}

/** Ripple from the accent square: grid swells at the front, mosaic band, wall inside. */
export function mosaicReveal(ctx, t, counterFn, acc) {
  const p = P(t, 14.65, 0.78), rMax = Math.hypot(W - acc.x, H - acc.y) + 40;
  const r = E.io(p) * rMax, bw = 240 * E.o(P(t, 14.65, 0.3)) * (1 - E.io(p));
  counterFn(ctx, t, r + bw);
  const B = buf('B'); wall(B.x, t);
  const small = buf('mos', Math.ceil(W / 30), Math.ceil(H / 30));
  small.x.drawImage(B.c, 0, 0, small.c.width, small.c.height);
  ctx.save();
  ctx.beginPath(); ctx.arc(acc.x, acc.y, r + bw, 0, Math.PI * 2); ctx.clip();
  ctx.imageSmoothingEnabled = false; ctx.drawImage(small.c, 0, 0, W, H); ctx.imageSmoothingEnabled = true;
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.arc(acc.x, acc.y, Math.max(0, r), 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(B.c, 0, 0);
  ctx.restore();
  // bright leading ring
  const ra = 1 - E.i(P(t, 14.65, 0.78));
  ctx.strokeStyle = C.Y; ctx.globalAlpha = 0.9 * ra; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(acc.x, acc.y, r + bw, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
}

// ---------- 9. Square → card, radial white bloom, two 3D flips, card → field ----------
const CARD = { w: 760, h: 460 };
function face(i) {
  const b = buf(`face${i}`, CARD.w, CARD.h), x = b.x;
  if (i === 0) {
    x.fillStyle = C.R; x.fillRect(0, 0, CARD.w, CARD.h);
    text(x, 'one side', CARD.w / 2, CARD.h / 2 + 52, 150, 'serif', C.W, 'center');
    text(x, 'SIDE A', 36, 56, 20, 'mono', C.W);
  } else if (i === 1) {
    cover(x, ctxData.thumbs[33], 0, 0, CARD.w, CARD.h);
    x.fillStyle = 'rgba(17,19,20,0.75)'; rrect(x, 26, 26, 118, 42, 21); x.fill();
    text(x, 'SIDE B', 44, 54, 20, 'mono', C.W);
  } else {
    x.fillStyle = C.Y; x.fillRect(0, 0, CARD.w, CARD.h);
    text(x, 'THE OTHER.', CARD.w / 2, CARD.h / 2 + 36, 100, 'display', C.K, 'center');
    text(x, 'SIDE C', 36, 56, 20, 'mono', C.K);
  }
  return b.c;
}
let faces = null;
function drawCard3D(ctx, img, w, h, phi, cx, cy) {
  const f = 2200, N = 140, cosP = Math.cos(phi), sinP = Math.sin(phi);
  const proj = (u) => { const X = u * w * cosP, Z = -u * w * sinP; const k = f / (f + Z); return { x: cx + X * k, k }; };
  // soft shadow, light from the top-left: falls bottom-right, width follows the turn
  const pl = proj(-0.5), pr = proj(0.5), pw = Math.abs(pr.x - pl.x);
  ctx.save();
  ctx.filter = 'blur(28px)'; ctx.fillStyle = 'rgba(17,19,20,0.32)';
  ctx.fillRect(Math.min(pl.x, pr.x) + 34, cy - h / 2 + 46, pw, h);
  ctx.restore();
  for (let i = 0; i < N; i++) {
    const u0 = -0.5 + i / N, u1 = u0 + 1 / N;
    const a = proj(u0), b = proj(u1), km = (a.k + b.k) / 2;
    const sx = (i / N) * img.width, sw = img.width / N;
    const x0 = Math.min(a.x, b.x), dw = Math.abs(b.x - a.x) + 0.7, dh = h * km;
    ctx.drawImage(img, sx, 0, sw, img.height, x0, cy - dh / 2, dw, dh);
  }
}
export function flip(ctx, t) {
  if (!faces) faces = [face(0), face(1), face(2)];
  bg(ctx, C.K);
  const bloom = E.io(P(t, 18.6, 0.7)) * 1400;
  if (bloom > 0) { ctx.fillStyle = C.W; ctx.beginPath(); ctx.arc(CX, CY, bloom, 0, Math.PI * 2); ctx.fill(); }
  if (t < 18.6) { const z = 72 * sp('snap', t - 18.2); ctx.fillStyle = C.R; ctx.fillRect(CX - z / 2, CY - z / 2, z, z); return; }
  const g = sp('pop', t - 18.6);
  let w = lerp(72, CARD.w, g), h = lerp(72, CARD.h, g);
  const fill = E.io(P(t, 20.7, 0.5));
  if (fill > 0) { w = lerp(CARD.w, W * 1.02, fill); h = lerp(CARD.h, H * 1.02, fill); }
  const theta = Math.PI * (sp('card', t - 19.2) * (t >= 19.2) + sp('card', t - 20.15) * (t >= 20.15));
  const fi = clamp(Math.floor((theta + Math.PI / 2) / Math.PI), 0, 2);
  const phi = theta - fi * Math.PI;
  if (t < 19.2 && g < 0.98) { // still growing out of the square: plain red with soft shadow
    ctx.save(); ctx.filter = 'blur(28px)'; ctx.fillStyle = 'rgba(17,19,20,0.32)'; ctx.fillRect(CX - w / 2 + 34, CY - h / 2 + 46, w, h); ctx.restore();
    ctx.save(); rrect(ctx, CX - w / 2, CY - h / 2, w, h, lerp(8, 26, g)); ctx.clip();
    ctx.globalAlpha = 1; ctx.drawImage(faces[0], CX - w / 2, CY - h / 2, w, h);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 1 - clamp((g - 0.75) / 0.25); ctx.fillStyle = C.R; rrect(ctx, CX - w / 2, CY - h / 2, w, h, lerp(8, 26, g)); ctx.fill(); ctx.restore();
    return;
  }
  if (fill > 0) {
    ctx.save(); ctx.filter = 'blur(28px)'; ctx.fillStyle = `rgba(17,19,20,${(0.32 * (1 - fill)).toFixed(3)})`; ctx.fillRect(CX - w / 2 + 34, CY - h / 2 + 46, w, h); ctx.restore();
    ctx.save(); rrect(ctx, CX - w / 2, CY - h / 2, w, h, 26 * (1 - fill)); ctx.fillStyle = C.Y; ctx.fill(); ctx.clip();
    ctx.globalAlpha = 1 - clamp(fill * 2.2); zoomAt(ctx, CX, CY, w / CARD.w); ctx.drawImage(faces[2], CX - CARD.w / 2, CY - CARD.h / 2); ctx.restore();
    return;
  }
  // rounded corners on the turning card: draw into a rounded face buffer
  const fb = buf('faceR', CARD.w, CARD.h);
  rrect(fb.x, 0, 0, CARD.w, CARD.h, 26); fb.x.clip();
  if (fi === 1) { // side B plays the blue square film (the 1,500+ counter)
    const im = clip('face1', Math.min(t - 18.6, 1.58)); if (im) fb.x.drawImage(im, 0, 0, CARD.w, CARD.h);
    fb.x.fillStyle = 'rgba(11,11,13,0.75)'; rrect(fb.x, 26, 26, 118, 42, 21); fb.x.fill(); text(fb.x, 'SIDE B', 44, 54, 20, 'mono', C.W);
  } else fb.x.drawImage(faces[fi], 0, 0);
  // turning away from the top-left key light darkens the face (clipped to the rounded card)
  const shade = 0.22 * (1 - Math.abs(Math.cos(phi)));
  if (shade > 0.002) { fb.x.globalAlpha = shade; fb.x.fillStyle = C.K; fb.x.fillRect(0, 0, CARD.w, CARD.h); fb.x.globalAlpha = 1; }
  drawCard3D(ctx, fb.c, w, h, phi, CX, CY);
}

// ---------- 10. Dot, rings, circle reveal onto "Nothing" ----------
function nothing(ctx, t) { bg(ctx, C.K); rise(ctx, 'Nothing', CX, CY + 105, 300, 'display', C.W, t, 21.75, { stag: 0.035, align: 'center' }); }
export function rippleReveal(ctx, t) {
  bg(ctx, C.Y);
  ctx.strokeStyle = C.K;
  for (let i = 0; i < 4; i++) {
    const dt = t - (21.42 + i * 0.09); if (dt <= 0) continue;
    const r = 1300 * (1 - Math.exp(-3.2 * dt)), a = Math.exp(-2.6 * dt);
    ctx.globalAlpha = 0.85 * a; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(CX, CY, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const d = 36 * sp('snap', t - 21.15); ctx.fillStyle = C.K; ctx.beginPath(); ctx.arc(CX, CY, d / 2, 0, Math.PI * 2); ctx.fill();
  const rh = E.io(P(t, 21.55, 0.6)) * 1150;
  if (rh > 0) { ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, rh, 0, Math.PI * 2); ctx.clip(); nothing(ctx, t); ctx.restore(); }
}

// ---------- 11. Glitch slices "Nothing" → "stays", two-frame invert ----------
function stays(ctx, t, inv = false) { bg(ctx, inv ? C.W : C.K); text(ctx, 'stays', CX, CY + 120, 380, 'serif', inv ? C.K : C.Y, 'center'); }
export function glitch(ctx, t) {
  const t0 = 22.55, d = 0.2, p = P(t, t0, d);
  if (p <= 0) return nothing(ctx, t);
  if (t >= 23.45 && t < 23.45 + 2 / 60) return stays(ctx, t, true);
  if (p >= 1) return stays(ctx, t);
  const A = buf('A'); nothing(A.x, t);
  const B = buf('B'); stays(B.x, t);
  bg(ctx, C.K);
  const r = rng(1000 + Math.floor(t * 30)); // new slice pattern every 2 frames, never per-frame jitter
  const env = Math.sin(Math.PI * p);
  let y = 0;
  while (y < H) {
    const h = Math.round(10 + r() * 80), src = r() < p ? B.c : A.c, dx = (r() - 0.5) * 2 * 300 * env;
    ctx.drawImage(src, 0, y, W, h, dx, y, W, h);
    if (r() < 0.22 * env) { const sx = Math.floor(r() * W); ctx.drawImage(src, sx, y, 3, h, sx + dx, y, 520 * env, h); }
    y += h;
  }
}

// ---------- 12. "still." then defocus and dissolve to black ----------
export function still(ctx, t) {
  const S = buf('A'); const x = S.x;
  bg(x, C.W);
  text(x, 'still.', CX, CY + 130, 360, 'display', C.K, 'center');
  text(x, '(this one holds still)', CX, CY + 222, 26, 'mono', C.K, 'center');
  const bl = 44 * E.i(P(t, 24.3, 0.45));
  bg(ctx, C.W);
  ctx.save(); if (bl > 0.2) ctx.filter = `blur(${bl.toFixed(2)}px)`; ctx.drawImage(S.c, 0, 0); ctx.restore();
  const dk = E.io(P(t, 24.58, 0.17));
  if (dk > 0) { ctx.globalAlpha = dk; bg(ctx, C.K); ctx.globalAlpha = 1; }
}

// ---------- 13. Square mask reveal, parallax rows, pull-back into the accent ----------
const ROWS = [
  { y: 150, size: 120, fill: C.K, speed: 70, dir: 1 },
  { y: 330, size: 200, stroke: C.W, speed: 120, dir: -1 },
  { y: 470, size: 120, fill: C.W, speed: 70, dir: 1 },
  { y: 700, size: 270, fill: C.K, speed: 170, dir: -1 },
  { y: 850, size: 120, stroke: C.K, speed: 70, dir: 1 },
  { y: 1030, size: 200, fill: C.W, speed: 120, dir: -1 },
];
const ROW_TXT = 'IN BETWEEN · ';
function rows(ctx, t) {
  bg(ctx, C.R);
  ROWS.forEach((r, i) => {
    const seg = measure(ctx, ROW_TXT, 'display', r.size);
    const shift = -r.dir * W * 1.25 * (1 - E.o(P(t, 24.95 + i * 0.05, 0.8)));
    const off = r.dir * r.speed * (t - 24.95) - (i * 173) % seg;
    let x = ((off % seg) + seg) % seg - seg + shift;
    font(ctx, r.size);
    for (; x < W + seg + shift; x += seg) {
      if (x + seg < 0) continue;
      if (r.stroke) { ctx.strokeStyle = r.stroke; ctx.lineWidth = 3; ctx.strokeText(ROW_TXT, x, r.y); }
      else { ctx.fillStyle = r.fill; ctx.fillText(ROW_TXT, x, r.y); }
    }
  });
  function font(c, s) { c.font = `${s}px Archivo`; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; }
}
export function rowsScene(ctx, t) {
  bg(ctx, C.K);
  const k = E.o(P(t, 24.8, 0.55)), side = k * 2300, rot = (1 - k) * 0.3;
  const back = E.io(P(t, 27.35, 0.4));
  if (back > 0) {
    const w = lerp(W, 72, back), h = lerp(H, 72, back);
    const B = buf('B'); rows(B.x, t);
    ctx.save(); rrect(ctx, CX - w / 2, CY - h / 2, w, h, lerp(0, 8, back)); ctx.clip();
    const s = h / H; ctx.translate(CX, CY); ctx.scale(Math.max(s, w / W), Math.max(s, w / W)); ctx.drawImage(B.c, -CX, -CY);
    ctx.restore();
    if (back > 0.82) { ctx.globalAlpha = (back - 0.82) / 0.18; ctx.fillStyle = C.R; ctx.fillRect(CX - w / 2, CY - h / 2, w, h); ctx.globalAlpha = 1; }
    return;
  }
  if (side <= 0) return;
  ctx.save(); ctx.translate(CX, CY); ctx.rotate(rot); ctx.beginPath(); ctx.rect(-side / 2, -side / 2, side, side); ctx.restore();
  ctx.save(); ctx.clip(); rows(ctx, t); ctx.restore();
}

// ---------- 14. End title ----------
function endLayout(ctx) {
  const wI = measure(ctx, 'IN', 'display', 280), wB = measure(ctx, 'between', 'serif', 330), g = 56, sq = 72;
  const G = wI + g + sq + g + wB, x0 = CX - G / 2;
  return { x0, wI, g, sq, xb: x0 + wI + g + sq + g, sqx: x0 + wI + g + sq / 2, by: CY + 60 };
}
export function endTitle(ctx, t) {
  bg(ctx, C.K);
  const L = endLayout(ctx), ex = 31.1;
  const go = E.io(P(t, 27.85, 0.45)), back = E.io(P(t, 31.55, 0.3));
  const sx = lerp(lerp(CX, L.sqx, go), CX, back), sy = lerp(lerp(CY, L.by - 101, go), CY, back);
  ctx.fillStyle = C.R; ctx.fillRect(sx - 36, sy - 36, 72, 72);
  rise(ctx, 'IN', L.x0, L.by, 280, 'display', C.W, t, 28.0, { stag: 0.05, exit: ex });
  rise(ctx, 'between', L.xb, L.by, 330, 'serif', C.Y, t, 28.15, { stag: 0.04, exit: ex + 0.05 });
  rise(ctx, 'A REEL ABOUT THE FRAMES BETWEEN FRAMES', CX, CY + 200, 26, 'mono', C.W, t, 28.8, { stag: 0.012, dur: 0.45, align: 'center', exit: ex + 0.1, exitStag: 0.004, alpha: 0.8 });
  rise(ctx, '514 TRANSITIONS  ·  23 REELS  ·  PALETTE: ROYAL SAPPHIRE + CLIP BLUE', CX, CY + 246, 18, 'mono', C.W, t, 29.2, { stag: 0.008, dur: 0.45, align: 'center', exit: ex + 0.08, exitStag: 0.002, exitDur: 0.35, alpha: 0.5 });
}

// ---------- 15. Colour fill and pull-out of the "U" (loop match to frame 0) ----------
export function loop(ctx, t) {
  const p = P(t, 31.85, 0.45);
  if (t < 32.3) {
    bg(ctx, C.K);
    const side = lerp(72, 2300, E.i(p));
    ctx.fillStyle = C.R;
    rrect(ctx, CX - side / 2, CY - side / 2, side, side, lerp(4, 0, p)); ctx.fill();
    return;
  }
  const q = P(t, 32.3, 0.75), pr = ctxData.probes.U;
  const px = CX - measure(ctx, 'CUT', 'display', 560) / 2 + measure(ctx, 'C', 'display', 560) + pr.x, py = CY + 200 - pr.y;
  const s = Math.exp(Math.log(90) * (1 - E.o(q))), m = E.io(q);
  ctx.save();
  ctx.translate(lerp(CX, px, m), lerp(CY, py, m)); ctx.scale(s, s); ctx.translate(-px, -py);
  hookShot0(ctx, t, true);
  ctx.restore();
}
