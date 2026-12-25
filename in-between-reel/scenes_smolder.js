// SMOLDER smoke (6 s) and ICON ANIMATION + CHROME MARK with metal light trace (4 s).
import { W, H, CX, CY, C, E, P, sp, buf, bg, zoomAt, rrect, font, lerp, clamp } from './lib.js';
import { clip } from './scenes_a.js';

// Two scenes in one module: per-scene lists (local time), and combined lists tagged with the scene name.
export const SMOLDER_BLUR = [[5.6, 6.0, 6]];
export const ICON_BLUR = [[1 / 60, 0.4, 6], [1.78, 2.4, 10], [2.4, 2.75, 6], [3.62, 4.0, 8]];
export const SMOLDER_LABELS = [[0.4, 'SMOLDER']];
export const ICON_LABELS = [[0.05, 'ICON MORPH'], [1.0, 'METAL LIGHT TRACE']];
export const BLUR = [...SMOLDER_BLUR.map((b) => [...b, 'smolder']), ...ICON_BLUR.map((b) => [...b, 'icon'])];
export const LABELS = [...SMOLDER_LABELS.map((l) => [...l, 'smolder']), ...ICON_LABELS.map((l) => [...l, 'icon'])];

// ---------- SMOLDER: smoke struck by light arcs, chrome word revealed (graded smoke-and-slash footage) ----------
// footage/smk_smolder holds 360 frames with the time remap baked in: arcs land at 0.75, 1.6 and 2.4 s,
// the word scans on from ~2.95 s and is whole by ~4.3 s.
const CAPTION = 'SMOKE  \u00b7  SLASH  \u00b7  CHROME';

function caption(ctx, lt) {
  const k = E.o(P(lt, 4.35, 0.6)), out = E.i(P(lt, 5.3, 0.3));
  if (k <= 0 || out >= 1) return;
  const y = 892, a = 0.85 * (1 - out);
  font(ctx, 'mono', 20);
  const tw = ctx.measureText(CAPTION).width;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.beginPath(); ctx.rect(CX - tw / 2 - 10, y - 26, tw + 20, 34); ctx.clip();
  ctx.fillStyle = C.P; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(CAPTION, CX, y + (1 - k) * 30);
  ctx.restore();
  // hairlines grow outward from the caption
  const L = 150 * E.io(P(lt, 4.45, 0.55));
  ctx.save(); ctx.globalAlpha = a * 0.7; ctx.fillStyle = C.Y;
  ctx.fillRect(CX - tw / 2 - 24 - L, y - 7, L, 1.5);
  ctx.fillRect(CX + tw / 2 + 24, y - 7, L, 1.5);
  ctx.restore();
}

export function smolder(ctx, lt) {
  bg(ctx, C.K);
  const fin = E.o(P(lt, 0, 0.45));            // grows out of black
  const push = E.io(P(lt, 5.55, 0.45));        // push-in into the word
  const s = lerp(1.07, 1, fin) * (1 + 0.035 * (lt / 6)) * (1 + 0.08 * push);
  const im = clip('smk_smolder', lt);
  if (im && fin > 0) {
    ctx.save(); ctx.globalAlpha = fin; zoomAt(ctx, CX, CY, s);
    ctx.drawImage(im, 0, 0, W, H);
    ctx.restore();
  }
  caption(ctx, lt);
  const dip = P(lt, 5.65, 0.35) ** 2;          // dip to black lands exactly on 6.0
  if (dip > 0) { ctx.save(); ctx.globalAlpha = dip; bg(ctx, C.K); ctx.restore(); }
}

// ---------- ICON: square → squircle app icon, chrome mark, light trace, one 3D turn, satellites, fill ----------
const ICON = 260, RAD = 0.235, F = 520;          // icon size on screen, corner ratio, face buffer size
const SQ = 0.36, SQR = 0.09, OFF = 0.09, STROKE = 0.052; // mark: two offset rounded squares (icon units)

/** Point at arc-length fraction u (0..1, clockwise from the top edge's left end) on a rounded square. */
function rrPoint(cx, cy, s, r, u) {
  const e = s - 2 * r, q = (Math.PI * r) / 2, per = 4 * e + 4 * q;
  let d = (((u % 1) + 1) % 1) * per;
  const h = s / 2;
  const corners = [[cx + h - r, cy - h + r, -Math.PI / 2], [cx + h - r, cy + h - r, 0], [cx - h + r, cy + h - r, Math.PI / 2], [cx - h + r, cy - h + r, Math.PI]];
  const starts = [[cx - h + r, cy - h, 1, 0], [cx + h, cy - h + r, 0, 1], [cx + h - r, cy + h, -1, 0], [cx - h, cy + h - r, 0, -1]];
  for (let i = 0; i < 4; i++) {
    if (d <= e) { const [x, y, dx, dy] = starts[i]; return [x + dx * d, y + dy * d]; }
    d -= e;
    if (d <= q) { const [ox, oy, a0] = corners[i], a = a0 + d / r; return [ox + Math.cos(a) * r, oy + Math.sin(a) * r]; }
    d -= q;
  }
  return [cx - h + r, cy - h];
}

function rrPath(x, cx, cy, s, r) { rrect(x, cx - s / 2, cy - s / 2, s, s, r); }

/** The chrome mark in face-buffer pixels; draw = 0..1 draw-on, fillK = overlap fill pop, sheen = band position. */
function mark(x, draw, fillK, sheen) {
  const s = SQ * F, r = SQR * F, o = OFF * F, c = F / 2, lw = STROKE * F;
  const per = 4 * (s - 2 * r) + 2 * Math.PI * r;
  // polished metal: white with a cool band that slides with the light trace
  const g = x.createLinearGradient(c - s, c - s, c + s, c + s);
  const b = clamp(sheen, 0.12, 0.88);
  g.addColorStop(0, '#ffffff'); g.addColorStop(b - 0.12, C.P); g.addColorStop(b, '#ffffff');
  g.addColorStop(Math.min(1, b + 0.14), C.Y); g.addColorStop(1, C.P);
  x.save();
  x.lineWidth = lw; x.strokeStyle = g; x.lineCap = draw < 1 ? 'butt' : 'round';
  x.shadowColor = 'rgba(13,44,142,0.55)'; x.shadowBlur = 10; x.shadowOffsetX = 4; x.shadowOffsetY = 6;
  for (const [dx, dy] of [[-o, -o], [o, o]]) {
    if (draw <= 0.004) continue;
    x.setLineDash([per * draw, per * 2]); x.lineDashOffset = 0;
    rrPath(x, c + dx, c + dy, s, r); x.stroke();
  }
  x.setLineDash([]);
  if (fillK > 0) {
    const fs = (s - 2 * o) * fillK;
    x.fillStyle = g; rrPath(x, c, c, fs, 0.03 * F * fillK); x.fill();
  }
  x.restore();
}

/** Light gliding on the mark's two outlines: bright head, short tail, additive. */
function trace(x, p) {
  if (p <= 0 || p >= 1) return;
  const s = SQ * F, r = SQR * F, o = OFF * F, c = F / 2;
  const env = Math.sin(Math.PI * p) ** 0.5, tail = 0.3 * env, N = 32;
  x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
  [[-o, -o, 0], [o, o, 0.5]].forEach(([dx, dy, u0]) => {
    const head = u0 + E.io(p) * 1.0;
    for (let i = 0; i < N; i++) {
      const a = head - tail * (1 - i / N), b = head - tail * (1 - (i + 1) / N), k = (i + 1) / N;
      const [x0, y0] = rrPoint(c + dx, c + dy, s, r, a), [x1, y1] = rrPoint(c + dx, c + dy, s, r, b);
      x.strokeStyle = `rgba(125,178,255,${(0.4 * k * env).toFixed(3)})`; x.lineWidth = 44 * k;
      x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
      x.strokeStyle = `rgba(255,255,255,${(0.95 * k * env).toFixed(3)})`; x.lineWidth = 11 * k;
      x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
    }
    const [hx, hy] = rrPoint(c + dx, c + dy, s, r, head);
    const gl = x.createRadialGradient(hx, hy, 0, hx, hy, 80);
    gl.addColorStop(0, `rgba(255,255,255,${(0.95 * env).toFixed(3)})`); gl.addColorStop(0.3, `rgba(125,178,255,${(0.5 * env).toFixed(3)})`); gl.addColorStop(1, 'rgba(39,72,245,0)');
    x.fillStyle = gl; x.fillRect(hx - 80, hy - 80, 160, 160);
  });
  x.restore();
}

/** Icon face (front or back) into a buffer. m = gradient amount (0 flat clip blue). */
function iconFace(lt, m, back) {
  const b = buf(back ? 'smk_back' : 'smk_face', F, F), x = b.x;
  rrect(x, 0, 0, F, F, RAD * F); x.clip();
  x.fillStyle = C.R; x.fillRect(0, 0, F, F);
  if (m > 0) {
    x.globalAlpha = m;
    const g = x.createLinearGradient(0, 0, F, F);
    if (back) { g.addColorStop(0, C.R); g.addColorStop(1, C.S); } else { g.addColorStop(0, C.Y); g.addColorStop(0.48, C.R); g.addColorStop(1, C.S); }
    x.fillStyle = g; x.fillRect(0, 0, F, F);
    const hl = x.createRadialGradient(F * 0.22, F * 0.16, 0, F * 0.22, F * 0.16, F * 0.75);
    hl.addColorStop(0, 'rgba(255,255,255,0.32)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = hl; x.fillRect(0, 0, F, F);
    // bevel: light on the top-left rim fading to deep blue on the bottom-right rim
    const rim = x.createLinearGradient(0, 0, F, F);
    rim.addColorStop(0, 'rgba(230,240,255,0.6)'); rim.addColorStop(0.45, 'rgba(230,240,255,0)');
    rim.addColorStop(0.6, 'rgba(13,44,142,0)'); rim.addColorStop(1, 'rgba(13,44,142,0.75)');
    x.lineWidth = 8; x.strokeStyle = rim; rrect(x, 4, 4, F - 8, F - 8, RAD * F - 4); x.stroke();
    x.globalAlpha = 1;
  }
  if (back) {
    // engraved concentric rings on the back plate
    x.strokeStyle = 'rgba(230,240,255,0.16)'; x.lineWidth = 2;
    for (let i = 1; i <= 7; i++) { x.beginPath(); x.arc(F / 2, F / 2, i * 30, 0, Math.PI * 2); x.stroke(); }
  } else {
    const tp = P(lt, 1.0, 0.75);
    mark(x, E.io(P(lt, 0.38, 0.55)), sp('pop', lt - 0.84), tp > 0 ? lerp(0.12, 0.88, E.io(tp)) : 0.12);
    trace(x, tp);
  }
  return b.c;
}

/** Icon of width w, height h, corner radius r turned by theta about its vertical axis, at (cx, cy). */
function drawIcon3D(ctx, lt, w, h, theta, m) {
  const f = 1800, T = 26 * (w / ICON), cosT = Math.cos(theta), sinT = Math.sin(theta);
  const front = cosT >= 0;
  const zf = front ? -T / 2 : T / 2;
  const proj = (u, z) => { const X = u * w * cosT + z * sinT, Z = -u * w * sinT + z * cosT; const k = f / (f + Z); return { x: CX + X * k, k }; };
  // shadow (key light top-left) and blue bloom
  const pl = proj(-0.5, zf), pr = proj(0.5, zf), pw = Math.abs(pr.x - pl.x);
  ctx.save();
  ctx.filter = 'blur(30px)'; ctx.fillStyle = 'rgba(0,0,0,0.75)';
  rrect(ctx, Math.min(pl.x, pr.x) + 22, CY - h / 2 + 30, pw, h, RAD * h); ctx.fill();
  ctx.restore();
  const bl = ctx.createRadialGradient(CX, CY, 0, CX, CY, w * 1.25);
  bl.addColorStop(0, `rgba(39,72,245,${(0.32 * m).toFixed(3)})`); bl.addColorStop(1, 'rgba(39,72,245,0)');
  ctx.fillStyle = bl; ctx.fillRect(CX - w * 1.3, CY - w * 1.3, w * 2.6, w * 2.6);
  // thickness: stacked deep-blue silhouettes between the back and front planes (rounded edges stay true)
  const strips = (img, z, n) => {
    for (let i = 0; i < n; i++) {
      const u0 = -0.5 + i / n, u1 = u0 + 1 / n;
      const a = proj(u0, z), b = proj(u1, z), km = (a.k + b.k) / 2;
      const x0 = Math.min(a.x, b.x), dw = Math.abs(b.x - a.x) + 0.6, dh = h * km;
      ctx.drawImage(img, (i / n) * img.width, 0, img.width / n, img.height, x0, CY - dh / 2, dw, dh);
    }
  };
  if (Math.abs(sinT) > 0.02) {
    const sil = buf('smk_sil', 130, 130);
    sil.x.fillStyle = C.S; rrect(sil.x, 0, 0, 130, 130, RAD * 130); sil.x.fill();
    const L = 9;
    for (let j = 0; j < L; j++) strips(sil.c, -zf + (2 * zf * j) / L, 48); // far plane toward the face
  }
  const img = iconFace(lt, m, !front);
  // turning away from the key light darkens the face
  const shade = 0.3 * (1 - Math.abs(cosT));
  strips(img, zf, 180);
  if (shade > 0.002) {
    ctx.save(); ctx.globalAlpha = shade; ctx.fillStyle = C.K;
    ctx.beginPath(); ctx.moveTo(pl.x, CY - h * pl.k / 2 + RAD * h * pl.k * 0.3); ctx.lineTo(pr.x, CY - h * pr.k / 2 + RAD * h * pr.k * 0.3);
    ctx.lineTo(pr.x, CY + h * pr.k / 2 - RAD * h * pr.k * 0.3); ctx.lineTo(pl.x, CY + h * pl.k / 2 - RAD * h * pl.k * 0.3); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// small satellite icons that pop out from behind the main icon and back
const SATS = [
  { x: -400, y: -160, s: 122, fill: C.P, glyph: 'dots' },
  { x: 420, y: -190, s: 104, fill: C.S, glyph: 'ring' },
  { x: -370, y: 210, s: 100, fill: C.W, glyph: 'bars' },
  { x: 395, y: 190, s: 126, fill: C.Y, glyph: 'plus' },
];
function satellite(ctx, sat, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / sat.s, s / sat.s);
  const z = sat.s, r = z * RAD;
  ctx.save(); ctx.filter = 'blur(12px)'; ctx.fillStyle = 'rgba(0,0,0,0.6)'; rrect(ctx, -z / 2 + 8, -z / 2 + 12, z, z, r); ctx.fill(); ctx.restore();
  ctx.fillStyle = sat.fill; rrect(ctx, -z / 2, -z / 2, z, z, r); ctx.fill();
  const hl = ctx.createLinearGradient(-z / 2, -z / 2, z / 2, z / 2);
  hl.addColorStop(0, 'rgba(255,255,255,0.35)'); hl.addColorStop(0.5, 'rgba(255,255,255,0)');
  ctx.fillStyle = hl; ctx.fill();
  const ink = sat.fill === C.S ? C.W : C.R;
  ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = z * 0.08; ctx.lineCap = 'round';
  if (sat.glyph === 'dots') { for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(d * z * 0.13, 0, z * 0.09, 0, Math.PI * 2); ctx.fill(); } }
  if (sat.glyph === 'ring') { ctx.beginPath(); ctx.arc(0, 0, z * 0.2, 0, Math.PI * 2); ctx.stroke(); }
  if (sat.glyph === 'bars') { for (let i = -1; i <= 1; i++) { const bh = z * (0.22 + 0.1 * (i === 0)); ctx.fillRect(i * z * 0.16 - z * 0.04, -bh / 2, z * 0.08, bh); } }
  if (sat.glyph === 'plus') { ctx.beginPath(); ctx.moveTo(-z * 0.18, 0); ctx.lineTo(z * 0.18, 0); ctx.moveTo(0, -z * 0.18); ctx.lineTo(0, z * 0.18); ctx.stroke(); }
  ctx.restore();
}

export function icon(ctx, lt) {
  bg(ctx, C.K);
  const g = sp('card', lt);                      // square → icon, with overshoot
  const m = E.o(P(lt, 0.08, 0.5));               // flat blue → gradient face
  const fill = E.io(P(lt, 3.55, 0.45));          // icon grows into the frame
  let w = lerp(72, ICON, g), h = w;
  if (fill > 0) { w = lerp(ICON, W * 1.04, fill); h = lerp(ICON, H * 1.06, fill); }
  // satellites (behind the main icon)
  SATS.forEach((sat, i) => {
    const k = sp('pop', lt - (2.32 + i * 0.08)), out = E.i(P(lt, 3.04 + i * 0.07, 0.24));
    if (k <= 0 || out >= 1) return;
    const bob = 7 * Math.sin((lt - 2.3) * 2.4 + i * 1.7);
    satellite(ctx, sat, CX + sat.x * k * (1 - 0.35 * out), CY + sat.y * k * (1 - 0.35 * out) + bob, sat.s * k * (1 - out));
  });
  if (lt === 0 || g <= 0) { ctx.fillStyle = C.R; ctx.fillRect(CX - 36, CY - 36, 72, 72); return; }
  if (fill > 0) {
    // corners flatten, gradient and mark give way to flat clip blue
    const r = RAD * ICON * (1 - fill) * lerp(1, 2.2, fill) * (1 - fill);
    const fade = 1 - E.o(clamp(fill * 1.6));
    if (fade > 0.002) { // shadow and bloom carry on from the held pose and fade as the icon fills the frame
      ctx.save(); ctx.filter = 'blur(30px)'; ctx.fillStyle = `rgba(0,0,0,${(0.75 * fade).toFixed(3)})`; rrect(ctx, CX - w / 2 + 22, CY - h / 2 + 30, w, h, r); ctx.fill(); ctx.restore();
      const bl = ctx.createRadialGradient(CX, CY, 0, CX, CY, w * 1.25);
      bl.addColorStop(0, `rgba(39,72,245,${(0.32 * m * fade).toFixed(3)})`); bl.addColorStop(1, 'rgba(39,72,245,0)');
      ctx.fillStyle = bl; ctx.fillRect(0, 0, W, H);
    }
    ctx.save();
    rrect(ctx, CX - w / 2, CY - h / 2, w, h, r); ctx.clip();
    const img = iconFace(lt, m, false);
    ctx.drawImage(img, CX - w / 2, CY - h / 2, w, h);
    ctx.globalAlpha = E.o(clamp(fill * 1.6)); ctx.fillStyle = C.R; ctx.fillRect(0, 0, W, H);
    ctx.restore();
    return;
  }
  // morph: corners round as it grows; one 3D turn about the vertical axis with a spring settle
  const theta = lt >= 1.78 ? 2 * Math.PI * sp('card', (lt - 1.78) * 0.56) : 0; // spring slowed to a ~0.5 s turn
  const cornerK = clamp(g * 1.15);
  if (theta === 0 && cornerK < 1) {
    // still morphing out of the square: draw flat with growing corner radius
    const img = iconFace(lt, m, false);
    ctx.save(); ctx.filter = 'blur(30px)'; ctx.fillStyle = `rgba(0,0,0,${(0.75 * g).toFixed(3)})`; rrect(ctx, CX - w / 2 + 22 * g, CY - h / 2 + 30 * g, w, h, RAD * w * cornerK); ctx.fill(); ctx.restore();
    ctx.save(); rrect(ctx, CX - w / 2, CY - h / 2, w, h, RAD * w * cornerK); ctx.clip();
    ctx.drawImage(img, CX - w / 2, CY - h / 2, w, h);
    ctx.restore();
    return;
  }
  drawIcon3D(ctx, lt, w, h, theta, m);
}
