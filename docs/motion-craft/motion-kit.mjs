// motion-kit: small, deterministic helpers for code-rendered video (Canvas 2D, fixed fps).
// Our own code, written for this repo. Every function is pure: same input, same frame.
// Pair with the guides in this folder; each section names the guide it belongs to.

// ---------- frames and time (01-timing-and-easing.md) ----------

export const FPS = { film: 24, video: 30, smooth: 60 };

/** Seconds -> whole frames at a frame rate (rounded, never 0 for a positive duration). */
export const frames = (seconds, fps = 60) => (seconds > 0 ? Math.max(1, Math.round(seconds * fps)) : 0);

/** Whole frames -> seconds. */
export const seconds = (frameCount, fps = 60) => frameCount / fps;

/** Clamp to [lo, hi]. */
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** Progress 0..1 of a segment that starts at t0 and lasts dur (both seconds). */
export const progress = (t, t0, dur) => (dur <= 0 ? (t >= t0 ? 1 : 0) : clamp((t - t0) / dur));

export const lerp = (a, b, k) => a + (b - a) * k;

/** Map v from [a0,a1] to [b0,b1], clamped. */
export const remap = (v, a0, a1, b0, b1) => lerp(b0, b1, clamp((v - a0) / (a1 - a0)));

// ---------- easing (01-timing-and-easing.md) ----------
// Polynomial family: in = slow start, out = slow end (lands softly), inOut = both.

export const linear = (k) => k;
export const inQuad = (k) => k * k;
export const outQuad = (k) => 1 - (1 - k) * (1 - k);
export const inOutQuad = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
export const inCubic = (k) => k ** 3;
export const outCubic = (k) => 1 - (1 - k) ** 3;
export const inOutCubic = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
export const outQuart = (k) => 1 - (1 - k) ** 4;
export const outQuint = (k) => 1 - (1 - k) ** 5;
export const outExpo = (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k));
export const inOutSine = (k) => -(Math.cos(Math.PI * k) - 1) / 2;

/** Overshoot then settle. s = 1.70158 gives about 10% overshoot. */
export const outBack = (k, s = 1.70158) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;

/** Pulls back first (anticipation), then goes. */
export const inBack = (k, s = 1.70158) => (s + 1) * k ** 3 - s * k * k;

/**
 * CSS-style cubic-bezier(x1, y1, x2, y2) easing. x1 and x2 must be in [0,1].
 * Solves x(u) = k with Newton steps, falling back to bisection, then returns y(u).
 */
export function cubicBezier(x1, y1, x2, y2) {
  if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) throw new RangeError('cubicBezier: x1 and x2 must be in [0, 1]');
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (u) => ((ax * u + bx) * u + cx) * u;
  const sy = (u) => ((ay * u + by) * u + cy) * u;
  const dx = (u) => (3 * ax * u + 2 * bx) * u + cx;
  const solve = (k) => {
    let u = k;
    for (let i = 0; i < 8; i++) {
      const err = sx(u) - k, d = dx(u);
      if (Math.abs(err) < 1e-7) return u;
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    let lo = 0, hi = 1; u = k;
    for (let i = 0; i < 40; i++) {
      const x = sx(u);
      if (Math.abs(x - k) < 1e-7) break;
      if (x < k) lo = u; else hi = u;
      u = (lo + hi) / 2;
    }
    return u;
  };
  return (k) => (k <= 0 ? 0 : k >= 1 ? 1 : sy(solve(k)));
}

/** Named curves from open design systems (values in 01-timing-and-easing.md, sources in resources.md). */
export const CURVES = {
  cssEase: cubicBezier(0.25, 0.1, 0.25, 1),
  m3Standard: cubicBezier(0.2, 0, 0, 1),
  m3EmphasizedDecelerate: cubicBezier(0.05, 0.7, 0.1, 1),
  m3EmphasizedAccelerate: cubicBezier(0.3, 0, 0.8, 0.15),
  carbonProductiveStandard: cubicBezier(0.2, 0, 0.38, 0.9),
  carbonExpressiveStandard: cubicBezier(0.4, 0.14, 0.3, 1),
  carbonExpressiveEntrance: cubicBezier(0, 0, 0.3, 1),
  carbonExpressiveExit: cubicBezier(0.4, 0.14, 1, 1),
};

// ---------- springs (02-springs-and-physics.md) ----------

/** Damping ratio of a mass-spring-damper. 1 = critical (no overshoot), <1 bounces, >1 sluggish. */
export const dampingRatio = ({ stiffness, damping, mass = 1 }) => damping / (2 * Math.sqrt(stiffness * mass));

/**
 * Closed-form spring from 0 to 1, starting at rest. Returns position at time t (seconds).
 * Exact, so it is identical at any frame rate and needs no simulation state.
 */
export function spring({ stiffness = 170, damping = 26, mass = 1, velocity = 0 } = {}) {
  const w0 = Math.sqrt(stiffness / mass);
  const z = damping / (2 * Math.sqrt(stiffness * mass));
  const v0 = -velocity; // displacement form: x = 1 - y, x(0) = 1, x'(0) = -velocity
  return (t) => {
    if (t <= 0) return 0;
    let x;
    if (z < 1) {
      const wd = w0 * Math.sqrt(1 - z * z);
      x = Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0 + v0) / wd) * Math.sin(wd * t));
    } else if (z === 1) {
      x = Math.exp(-w0 * t) * (1 + (w0 + v0) * t);
    } else {
      const r = w0 * Math.sqrt(z * z - 1), r1 = -z * w0 + r, r2 = -z * w0 - r;
      const c2 = (v0 - r1) / (r2 - r1), c1 = 1 - c2;
      x = c1 * Math.exp(r1 * t) + c2 * Math.exp(r2 * t);
    }
    return 1 - x;
  };
}

/** First time after which the spring stays within `eps` of 1 (seconds), sampled at fps. */
export function settleTime(cfg, { eps = 0.001, fps = 240, max = 10 } = {}) {
  const f = spring(cfg);
  let last = 0;
  for (let i = 0; i <= max * fps; i++) { const t = i / fps; if (Math.abs(1 - f(t)) > eps) last = t; }
  return last;
}

/** Peak overshoot above 1, as a fraction (0.1 = 10%). */
export function overshoot(cfg, { fps = 240, max = 10 } = {}) {
  const f = spring(cfg);
  let peak = 0;
  for (let i = 0; i <= max * fps; i++) peak = Math.max(peak, f(i / fps));
  return Math.max(0, peak - 1);
}

/** Spring presets (tension = stiffness, friction = damping, mass 1). Source: react-spring docs (MIT). */
export const SPRINGS = {
  default: { stiffness: 170, damping: 26 },
  gentle: { stiffness: 120, damping: 14 },
  wobbly: { stiffness: 180, damping: 12 },
  stiff: { stiffness: 210, damping: 20 },
  slow: { stiffness: 280, damping: 60 },
};

// ---------- staggers (01 and 05) ----------

/** Seeded PRNG (mulberry32), so random staggers render the same every time. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Start-time offsets (seconds) for n items. from: 'start' | 'end' | 'center' | 'edges' | 'random'.
 * step is the gap between neighbours.
 */
export function stagger(n, step, { from = 'start', seed = 1 } = {}) {
  const mid = (n - 1) / 2;
  if (from === 'random') {
    const r = rng(seed), order = [...Array(n).keys()].map((i) => [r(), i]).sort((a, b) => a[0] - b[0]);
    const out = new Array(n);
    order.forEach(([, i], rank) => { out[i] = rank * step; });
    return out;
  }
  return [...Array(n).keys()].map((i) => {
    if (from === 'end') return (n - 1 - i) * step;
    if (from === 'center') return Math.abs(i - mid) * step;
    if (from === 'edges') return (mid - Math.abs(i - mid)) * step;
    return i * step;
  });
}

/** Total time a staggered group takes: one item's duration plus the spread of offsets. */
export const staggerTotal = (offsets, dur) => dur + Math.max(0, ...offsets);

// ---------- type (06-type-scale-and-rhythm.md) ----------

export const RATIOS = {
  minorSecond: 1.067, majorSecond: 1.125, minorThird: 1.2, majorThird: 1.25,
  perfectFourth: 1.333, augmentedFourth: 1.414, perfectFifth: 1.5, golden: 1.618,
};

/** Size at step `step` of a modular scale (step 0 = base). */
export const scaleStep = (base, ratio, step) => base * ratio ** step;

/** Rounded sizes from step `lo` to `hi` inclusive. */
export const typeScale = (base, ratio, lo = -2, hi = 6) =>
  Array.from({ length: hi - lo + 1 }, (_, i) => Math.round(scaleStep(base, ratio, lo + i)));

/** Snap a line height to the baseline unit so every line lands on the grid. */
export const snapLeading = (fontSize, lineHeightRatio, baseline) =>
  Math.max(baseline, Math.round((fontSize * lineHeightRatio) / baseline) * baseline);

/** Seconds a line of on-screen text should stay readable (characters per second plus a floor). */
export const readTime = (text, { cps = 15, min = 1.2 } = {}) => Math.max(min, text.length / cps);

// ---------- grids and safe areas (07-grids-and-safe-zones.md) ----------

/**
 * Modular grid inside a frame. Margins are fractions of width/height.
 * Returns column x positions/widths, row y positions/heights and field rectangles.
 */
export function grid({ width, height, cols, rows, marginX = 0.05, marginY = 0.05, gutter = 24 }) {
  const mx = Math.round(width * marginX), my = Math.round(height * marginY);
  const cw = (width - 2 * mx - (cols - 1) * gutter) / cols;
  const rh = (height - 2 * my - (rows - 1) * gutter) / rows;
  const colX = Array.from({ length: cols }, (_, i) => mx + i * (cw + gutter));
  const rowY = Array.from({ length: rows }, (_, i) => my + i * (rh + gutter));
  /** Rectangle spanning columns c0..c1 and rows r0..r1 (inclusive, 0-based). */
  const field = (c0, r0, c1 = c0, r1 = r0) => ({
    x: colX[c0], y: rowY[r0], w: colX[c1] + cw - colX[c0], h: rowY[r1] + rh - rowY[r0],
  });
  return { marginX: mx, marginY: my, colWidth: cw, rowHeight: rh, colX, rowY, field };
}

/** EBU R 95 safe areas: action safe 3.5%, graphics safe 5% of width and height on each edge. */
export function safeArea(width, height, kind = 'graphics') {
  const f = kind === 'action' ? 0.035 : 0.05;
  const x = Math.round(width * f), y = Math.round(height * f);
  return { x, y, w: width - 2 * x, h: height - 2 * y };
}

// ---------- colour and compositing (04-compositing-and-colour.md) ----------

/** sRGB-encoded 0..1 -> linear light 0..1 (IEC 61966-2-1 transfer function). */
export const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** Linear light 0..1 -> sRGB-encoded 0..1. */
export const toSRGB = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

/** Mix two sRGB colours [r,g,b] (0..255) in linear light. Avoids the dark band of a gamma-space mix. */
export function mixLinear(a, b, k) {
  return a.map((v, i) => Math.round(255 * toSRGB(lerp(toLinear(v / 255), toLinear(b[i] / 255), k))));
}

/**
 * Porter-Duff "over" on premultiplied RGBA (all 0..1): out = src + dst * (1 - srcA).
 * Premultiply first with premultiply(); undo for display with unpremultiply().
 */
export const over = (src, dst) => src.map((s, i) => s + dst[i] * (1 - src[3]));
export const premultiply = ([r, g, b, a]) => [r * a, g * a, b * a, a];
export const unpremultiply = ([r, g, b, a]) => (a === 0 ? [0, 0, 0, 0] : [r / a, g / a, b / a, a]);

/** Shutter-angle motion blur: sub-frame times for one output frame (180 deg = half the frame interval). */
export function shutterSamples(t, { fps = 60, angle = 180, samples = 8 } = {}) {
  const open = (angle / 360) / fps;
  return Array.from({ length: samples }, (_, i) => t + (samples === 1 ? 0 : (i / (samples - 1) - 0.5) * open));
}
