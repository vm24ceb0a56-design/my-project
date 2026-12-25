// The part every effect shares: a fixed clock, a pointer with memory, springs, and a few drawing helpers.
// The clock ticks 240 times a second whatever the screen does, so an effect looks the same at 30, 60 or 144 fps,
// and in a film the same t always gives the same picture.
export const TICK = 1 / 240;
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, u) => a + (b - a) * u;
export const smooth = (u) => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
export const out = (u) => 1 - (1 - clamp(u)) ** 3;
export const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const turn = (a, b) => { const d = (b - a) % TAU; return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d; };

// A spring for one number: stiff = pull, damp = how soon it stops swinging (1 = no swing).
export const spring = (x = 0) => ({ x, v: 0 });
export function pull(s, to, stiff, damp, e) {
  if (e?.still) { s.x = to; s.v = 0; return s.x; }
  s.v += (stiff * (to - s.x) - 2 * damp * Math.sqrt(stiff) * s.v) * TICK;
  s.x += s.v * TICK;
  return s.x;
}
export const spring2 = (x, y) => ({ x: spring(x), y: spring(y) });
export function pull2(s, x, y, stiff, damp, e) { pull(s.x, x, stiff, damp, e); pull(s.y, y, stiff, damp, e); }
// For anything that stands in for the pointer: aims a little ahead, so at a steady speed it sits exactly under the hand.
export function chase(s, p, stiff, damp, e) { const lead = 2 * damp / Math.sqrt(stiff) * +!e.still; pull2(s, p.x + p.vx * lead, p.y + p.vy * lead, stiff, damp, e); }
export const ease = (from, to, rate) => from + (to - from) * (1 - Math.exp(-rate * TICK));

// Index of the target under the pointer, or -1.
export const hit = (e, x, y, pad = 0) => e.targets.findIndex((q) => x > q.x - pad && x < q.x + q.w + pad && y > q.y - pad && y < q.y + q.h + pad);
export const mid = (q) => [q.x + q.w / 2, q.y + q.h / 2];

// One effect at work. raw = { x, y, down, inside, jump, key }.
export class Run {
  constructor(effect, env, path) { this.effect = effect; this.env = env; this.path = path; this.reset(); }
  reset() {
    this.n = 0;
    this.s = { on: 0 };
    this.p = null;
    for (const q of this.env.targets) Object.assign(q, { tx: 0, ty: 0, s: 1, rot: 0, rx: 0, ry: 0, hot: 0, sel: false });
  }
  tick(raw) {
    const { env: e, s } = this, o = this.p, first = !o;
    const p = this.p ||= { x: raw.x, y: raw.y, vx: 0, vy: 0, speed: 0, t: 0, down: false, seed: 1 };
    p.jump = first || !!raw.jump;
    const dx = p.jump ? 0 : raw.x - p.x, dy = p.jump ? 0 : raw.y - p.y;
    p.x = raw.x; p.y = raw.y; p.t += TICK;
    p.step = Math.hypot(dx, dy);
    p.vx = ease(p.vx, dx / TICK, 30); p.vy = ease(p.vy, dy / TICK, 30);
    p.speed = Math.hypot(p.vx, p.vy);
    p.hit = !!raw.down && !p.down; p.release = !raw.down && p.down;
    p.down = !!raw.down; p.inside = raw.inside !== false; p.key = !!raw.key;
    p.over = p.inside ? hit(e, p.x, p.y) : -1;
    if (first) this.effect.init?.(s, p, e);
    s.on = e.still ? +p.inside : ease(s.on, +p.inside, 11);
    if (s.on < .001 && !p.inside) s.on = 0;
    this.effect.step?.(s, p, e);
    this.n++;
  }
  // Scripted: play the path from the start up to time t. Going backwards starts again, so any order of t is safe.
  at(t) {
    const n = Math.max(1, Math.floor(t / TICK + 1e-6));
    if (n < this.n) this.reset();
    while (this.n < n) this.tick(this.path(this.n * TICK));
    return this;
  }
  hides() { return this.p ? clamp(this.effect.hides?.(this.s, this.p, this.env) ?? 0) : 0; }
  draw(g) {
    if (!this.p) return;
    g.save();
    this.effect.draw?.(g, this.s, this.p, this.env);
    g.restore();
    if (this.env.pointer) arrow(g, this.p.x, this.p.y, this.env.k * (1 - this.hides()) * (this.env.arrowOn ?? 1), this.p.down, this.env);
  }
}

// The one pointer. The tip is exactly at x, y.
const TIP = [[0, 0], [0, 19.5], [4.7, 15.4], [7.9, 22.6], [11.6, 21], [8.5, 14], [14.6, 13.6]];
export function arrow(g, x, y, k, down, e, alpha = 1) {
  if (k < .02) return;
  const z = k * (down ? .88 : 1);
  g.save(); g.globalAlpha *= alpha; g.translate(x, y); g.scale(z, z);
  g.beginPath(); TIP.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath();
  g.lineJoin = 'round';
  g.fillStyle = e.pointerFill || '#fffdf6'; g.strokeStyle = e.ink; g.lineWidth = 1.7;
  if (alpha === 1) { g.shadowColor = 'rgba(20,16,8,.28)'; g.shadowBlur = 5 * z; g.shadowOffsetY = 2 * z; }
  g.fill(); g.shadowColor = 'transparent'; g.stroke(); g.restore();
}

// Where the pointer has been, newest first. Points are kept by distance, so fast and slow frames store the same line.
export function remember(s, p, { life = Infinity, gap = 2, max = 400, soft = 55 } = {}) {
  const h = s.h ||= [];
  if (p.jump) s.q = { x: p.x, y: p.y };
  s.q.x = ease(s.q.x, p.x, soft); s.q.y = ease(s.q.y, p.y, soft);
  const l = h[0];
  if (!l || p.jump || Math.hypot(s.q.x - l.x, s.q.y - l.y) >= gap) h.unshift({ x: s.q.x, y: s.q.y, t: p.t, cut: p.jump, v: p.speed });
  while (h.length && (h.length > max || p.t - h[h.length - 1].t > life)) h.pop();
  return h;
}
// The stored line with the live tip in front, split where the pointer jumped.
export function lines(s, p) {
  if (!s.h?.length) return [];
  const all = [[{ x: s.q.x, y: s.q.y, t: p.t, v: p.speed }]];
  for (const q of s.h) { all[all.length - 1].push(q); if (q.cut) all.push([]); }
  return all.filter((l) => l.length > 2);
}
// A line of changing width as ONE filled shape: no beads where pieces overlap, even when it is see-through.
export function ribbon(g, pts, width) {
  g.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], ra = Math.max(0, width(a, i / (pts.length - 1), i) / 2);
    if (ra > .05) { g.moveTo(a.x + ra, a.y); g.arc(a.x, a.y, ra, 0, TAU); }
    const b = pts[i + 1]; if (!b) break;
    const rb = Math.max(0, width(b, (i + 1) / (pts.length - 1), i + 1) / 2), d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d;
    g.moveTo(a.x - nx * ra, a.y - ny * ra); g.lineTo(b.x - nx * rb, b.y - ny * rb);
    g.lineTo(b.x + nx * rb, b.y + ny * rb); g.lineTo(a.x + nx * ra, a.y + ny * ra); g.closePath();
  }
  g.fill();
}
export function disc(g, x, y, r, fill) { if (r <= .02) return; g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) g.fillStyle = fill; g.fill(); }
export function ring(g, x, y, r, w, stroke, a = 0, b = TAU) { if (r <= .02) return; g.beginPath(); g.arc(x, y, r, a, b); g.lineWidth = w; g.strokeStyle = stroke; g.stroke(); }
export function box(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); }

// Drop something every `gap` px of travel.
export function everyPx(s, p, gap, fn) {
  if (p.jump) s.run = 0;
  s.run = (s.run || 0) + p.step;
  while (s.run >= gap) { s.run -= gap; fn(p.seed++); }
}
export const alive = (list, p) => { let j = 0; for (const q of list) if (p.t - q.t0 < q.life) list[j++] = q; list.length = j; };

const rgbCache = new Map();
// '#rrggbb' or 'rgb(r,g,b)' to [r, g, b]; mixing colours keeps dots opaque instead of ghostly.
export function rgb(c) {
  if (c[0] !== '#') return c.match(/\d+/g).slice(0, 3).map(Number);
  if (!rgbCache.has(c)) { const n = parseInt(c.slice(1), 16); rgbCache.set(c, [n >> 16, (n >> 8) & 255, n & 255]); }
  return rgbCache.get(c);
}
export const tint = (a, b, u) => { const p = rgb(a), q = rgb(b); u = clamp(u); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], u))).join()})`; };
export const fade = (c, a) => `rgba(${rgb(c).join()},${clamp(a)})`;
