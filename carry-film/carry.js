// Shared-element transitions on Canvas 2D. No dependencies, no state: every function draws one moment from the numbers it gets.
// Timing and curves were measured frame by frame (see NOTES.md). p = 0 to 1 is progress along `glide`.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, p) => a + (b - a) * p;
export const smooth = (x) => { const c = clamp(x); return c * c * (3 - 2 * c); };

/** CSS cubic-bezier as a function of time. */
export function bezier(x1, y1, x2, y2) {
  const at = (a, b, u) => 3 * a * u * (1 - u) ** 2 + 3 * b * u * u * (1 - u) + u ** 3;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1;
    for (let i = 0; i < 34; i++) { const u = (lo + hi) / 2; if (at(x1, x2, u) < x) lo = u; else hi = u; }
    return at(y1, y2, (lo + hi) / 2);
  };
}
/** The one curve that carries things: soft start, fast middle, soft landing. */
export const glide = bezier(.65, 0, .35, 1);
/** For things that arrive from nowhere (lines of text): fast first, long settle. */
export const settle = bezier(.16, 1, .3, 1);
/** Progress of a move that starts at `start` and lasts `length` (same unit as `now`). */
export const during = (now, start, length, ease = glide) => ease(clamp((now - start) / length));

export const mixRect = (a, b, p) => ({ x: mix(a.x, b.x, p), y: mix(a.y, b.y, p), w: mix(a.w, b.w, p), h: mix(a.h, b.h, p), r: mix(a.r || 0, b.r || 0, p) });
/** Mix two colours given as [r, g, b]. */
export const blend = (a, b, p) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], p))).join(',')})`;
export function box(g, { x, y, w, h, r = 0 }) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }

/** Fade a finished picture as ONE piece, so white text on a black button does not turn grey on the way. */
const sheets = [];
let depth = 0;
export function asOne(g, alpha, paint) {
  if (alpha <= 0) return;
  if (alpha >= 1) return paint(g);
  const { width, height } = g.canvas, c = sheets[depth] ||= document.createElement('canvas');
  c.width = width; c.height = height;
  const q = c.getContext('2d'); q.setTransform(g.getTransform());
  depth++; paint(q); depth--;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= alpha; g.drawImage(c, 0, 0); g.restore();
}

/**
 * Card to page (p 0 to 1) and back (p 1 to 0). The same rectangle, picture and title travel; nothing is swapped.
 * Everything that is NOT carried keeps out of the way: the old page is gone by p = .455, the new one starts at p = .56.
 *   from, to   rectangles { x, y, w, h, r } of the picture on the list and on the page
 *   oldPage    parts of the list:  [{ fade: [.06, .455], shrink: true, paint(g) }]
 *   newPage    parts of the page:  [{ fade: [.563, .945], paint(g) }]  give the lower parts a later start
 *   picture(g, rect, p)      the carried picture, drawn into rect
 *   title(g, p)              the carried title (move and size it with mix)
 *   over(g)                  optional: things that sit on the picture on the page (a back button); cut to the picture
 */
export function carryCard(g, p, { from, to, oldPage, newPage, picture, title, over, lift = 30, recede = .08 }) {
  const rect = mixRect(from, to, p), part = ([a, b]) => clamp((p - a) / (b - a));
  for (const { fade, shrink, paint } of oldPage) {
    const gone = part(fade), s = shrink ? 1 - recede * gone : 1, cx = from.x + from.w / 2, cy = from.y + from.h / 2;
    asOne(g, 1 - gone, (c) => { c.save(); c.translate(cx * (1 - s), cy * (1 - s)); c.scale(s, s); paint(c); c.restore(); });
  }
  for (const { fade, paint } of newPage) asOne(g, part(fade), (c) => { c.save(); c.translate(0, lift * (1 - part(fade))); paint(c); c.restore(); });
  g.save(); box(g, rect); g.clip(); picture(g, rect, p);
  if (over) asOne(g, part([.563, .945]), over);
  g.restore();
  title(g, p);
}

/** Echo: when a card lands back in its place, its outline lets go and fades. q = 0 to 1 over about 16 frames. */
export function echo(g, rect, q, color, reach = 12.5) {
  if (q <= 0 || q >= 1) return;
  const gap = reach * (1 - (1 - q) ** 2);
  g.save(); g.globalAlpha *= .55 * (1 - q); g.strokeStyle = color; g.lineWidth = 1.5;
  box(g, { x: rect.x - gap, y: rect.y - gap, w: rect.w + 2 * gap, h: rect.h + 2 * gap, r: rect.r + gap }); g.stroke(); g.restore();
}

/**
 * A menu that is the button, grown. The corner nearest the screen edge stays put.
 *   button, panel   rectangles { x, y, w, h, r }
 *   paper, fill     [r, g, b] of the button's ground and of the open panel
 *   items           [paint(g)] each drawn at its final place; they slide in one after another
 *   mark(g, p)      the button's sign, which turns into the close sign
 */
export function growMenu(g, p, { button, panel, paper, fill, edge, items, mark, slide = 24 }) {
  if (p <= 0) return;
  const rect = mixRect(button, panel, p), solid = clamp(p / .2 + .02);
  // The patch is never see-through: it takes the colour of the paper and darkens as it grows.
  g.save();
  g.shadowColor = `rgba(8,8,11,${.42 * p})`; g.shadowBlur = 60 * p; g.shadowOffsetY = 30 * p;
  box(g, rect); g.fillStyle = blend(paper, fill, solid); g.fill(); g.shadowColor = 'transparent';
  if (edge) { g.strokeStyle = edge; g.lineWidth = 1; g.stroke(); }
  g.save(); box(g, rect); g.clip();
  const shift = rect.x - panel.x;
  items.forEach((paint, i) => {
    const a = clamp((p - .39 - .075 * i) / .12);
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a; g.translate(shift + slide * (1 - a), 0); paint(g); g.restore();
  });
  g.restore(); g.restore();
  mark(g, p, solid);
}

/** A move from a to b along a shallow arc. bend = height of the control point as a share of the distance. */
export function arc(a, b, k, bend = .16) {
  const cx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bend, cy = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bend, j = 1 - k;
  return [a[0] * j * j + 2 * cx * j * k + b[0] * k * k, a[1] * j * j + 2 * cy * j * k + b[1] * k * k];
}

/** Natural cubic spline through points: position, direction and curvature are continuous, so no kink can appear. */
export function curve(points, steps = 24) {
  const n = points.length, d = [0];
  for (let i = 1; i < n; i++) d.push(d[i - 1] + Math.sqrt(Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])));
  const solve = (v) => {
    const m = Array(n).fill(0), u = Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) {
      const s = (d[i] - d[i - 1]) / (d[i + 1] - d[i - 1]), q = s * m[i - 1] + 2;
      m[i] = (s - 1) / q;
      const w = (v[i + 1] - v[i]) / (d[i + 1] - d[i]) - (v[i] - v[i - 1]) / (d[i] - d[i - 1]);
      u[i] = (6 * w / (d[i + 1] - d[i - 1]) - s * u[i - 1]) / q;
    }
    for (let i = n - 2; i >= 0; i--) m[i] = m[i] * m[i + 1] + u[i];
    return (i, k) => {
      const h = d[i + 1] - d[i], a = 1 - k, b = k;
      return a * v[i] + b * v[i + 1] + ((a ** 3 - a) * m[i] + (b ** 3 - b) * m[i + 1]) * h * h / 6;
    };
  };
  const fx = solve(points.map((p) => p[0])), fy = solve(points.map((p) => p[1])), out = [];
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < steps; j++) out.push([fx(i, j / steps), fy(i, j / steps)]);
  return [...out, points[n - 1]];
}

/** Measured line: draw a share of it, or ask where its tip is. */
export function track(points) {
  const at = [0];
  for (let i = 1; i < points.length; i++) at.push(at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const length = at[at.length - 1];
  const find = (k) => {
    const s = clamp(k) * length; let lo = 0, hi = at.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (at[m] <= s) lo = m; else hi = m; }
    const q = (s - at[lo]) / (at[hi] - at[lo] || 1);
    return { i: lo, x: mix(points[lo][0], points[hi][0], q), y: mix(points[lo][1], points[hi][1], q) };
  };
  return {
    length, points,
    tip: (k) => { const { x, y } = find(k); return [x, y]; },
    draw(g, k) {
      if (k <= 0) return;
      const end = find(k);
      g.beginPath(); g.moveTo(...points[0]);
      for (let i = 1; i <= end.i; i++) g.lineTo(...points[i]);
      g.lineTo(end.x, end.y); g.stroke();
    },
  };
}

/** Ring thrown out by a tap. x = frames (1/30 s) since the finger went down; slow = 1 normal, 3.6 in slow motion. */
export function ripple(g, [x, y], frames, color, slow = 1) {
  const q = frames / slow;
  if (q <= 0 || q >= 13) return;
  g.save(); g.globalAlpha *= .6 * (1 - q / 13) ** 1.15; g.strokeStyle = color; g.lineWidth = 1.8;
  g.beginPath(); g.arc(x, y, 49 - 35 * Math.exp(-q / 2.7), 0, Math.PI * 2); g.stroke(); g.restore();
}
