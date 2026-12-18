// Shared drawing helpers: easing, rounded rects, frosted glass, type.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const easeOut = (x) => 1 - (1 - x) ** 3;
export const easeInOut = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const expoOut = (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
// zero velocity, acceleration, jerk and snap at both ends
export const smooth9 = (x) => x ** 5 * (126 - 420 * x + 540 * x ** 2 - 315 * x ** 3 + 70 * x ** 4);
export const backOut = (x, s = 1.6) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;

// deterministic pseudo-random, so every render of a frame is identical
export function rand(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export const FONT = 'Inter, "Inter Display", Helvetica, Arial, sans-serif';
export const font = (weight, size) => `${weight} ${size}px ${FONT}`;

export function rr(ctx, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, k);
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

/**
 * Frosted glass panel. `src` is the backdrop already drawn in the same
 * coordinate space; it is blurred inside the panel so the glass reads as real.
 */
export function glass(ctx, src, x, y, w, h, r, o = {}) {
  const { blur = 28, tint = 'rgba(255,255,255,0.10)', tint2 = 'rgba(255,255,255,0.02)',
    rim = 0.55, shadow = 0.45, sat = 1.5, glow = null } = o;
  ctx.save();
  if (shadow) {
    ctx.shadowColor = glow || `rgba(0,0,0,${shadow})`;
    ctx.shadowBlur = glow ? 90 : 60;
    ctx.shadowOffsetY = glow ? 0 : 24;
    rr(ctx, x, y, w, h, r);
    ctx.fillStyle = 'rgba(0,0,0,0.01)';
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  rr(ctx, x, y, w, h, r);
  ctx.clip();
  if (src) {
    ctx.filter = `blur(${blur}px) saturate(${sat})`;
    ctx.drawImage(src, 0, 0);
    ctx.filter = 'none';
  }
  const g = ctx.createLinearGradient(x, y, x + w * 0.6, y + h);
  g.addColorStop(0, tint);
  g.addColorStop(1, tint2);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  // diagonal sheen
  const s = ctx.createLinearGradient(x, y, x + w, y + h);
  s.addColorStop(0, 'rgba(255,255,255,0.16)');
  s.addColorStop(0.35, 'rgba(255,255,255,0.03)');
  s.addColorStop(0.36, 'rgba(255,255,255,0)');
  s.addColorStop(1, 'rgba(255,255,255,0.05)');
  ctx.fillStyle = s;
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  // rim light: bright top-left, fading round the edge
  ctx.save();
  rr(ctx, x + 1, y + 1, w - 2, h - 2, r);
  const e = ctx.createLinearGradient(x, y, x + w, y + h);
  e.addColorStop(0, `rgba(255,255,255,${rim})`);
  e.addColorStop(0.5, `rgba(255,255,255,${rim * 0.12})`);
  e.addColorStop(1, `rgba(255,255,255,${rim * 0.45})`);
  ctx.strokeStyle = e;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, { weight = 500, size = 40, color = '#fff', align = 'left',
  base = 'alphabetic', track = 0, alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = font(weight, size);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  if (track) ctx.letterSpacing = `${track}px`;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function glowDot(ctx, x, y, r, color, a = 1) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = a;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}
