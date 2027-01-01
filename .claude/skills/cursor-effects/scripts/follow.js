// Effects that travel with the pointer.
import { TAU, TICK, clamp, mix, ease, turn, spring, spring2, pull, pull2, disc, ring, fade, hit } from './engine.js';

// Squash and stretch: long along the way it moves, thin across, same area.
function stretched(g, x, y, r, vx, vy, amount, paint) {
  const v = Math.hypot(vx, vy), z = 1 + Math.min(.75, v * amount);
  g.save(); g.translate(x, y); g.rotate(Math.atan2(vy, vx)); g.beginPath(); g.ellipse(0, 0, r * z, r / z, 0, 0, TAU); paint(); g.restore();
}

export const lagRing = {
  init(s, p) { s.c = spring2(p.x, p.y); s.r = spring(0); },
  step(s, p, e) { if (p.jump && s.on < .05) s.c = spring2(p.x, p.y); pull2(s.c, p.x, p.y, 210, .72, e); pull(s.r, (p.down ? .72 : 1) * +p.inside, 260, .6, e); },
  draw(g, s, p, e) {
    g.globalAlpha = s.on; g.strokeStyle = e.ink; g.lineWidth = 1.8 * e.k;
    stretched(g, s.c.x.x, s.c.y.x, 16 * e.k * Math.max(0, s.r.x), s.c.x.v, s.c.y.v, .00042 / e.k, () => g.stroke());
  },
};

export const dotRing = {
  init(s, p) { s.c = spring2(p.x, p.y); s.r = spring(0); },
  step(s, p, e) { if (p.jump && s.on < .05) s.c = spring2(p.x, p.y); pull2(s.c, p.x, p.y, 520, .85, e); pull(s.r, p.inside ? (p.down ? .62 : p.over >= 0 ? 1.5 : 1) : 0, 320, .5, e); },
  hides: (s) => s.on,
  draw(g, s, p, e) {
    g.globalAlpha = s.on;
    ring(g, s.c.x.x, s.c.y.x, 15.5 * e.k * Math.max(0, s.r.x), 1.9 * e.k, e.ink);
    if (p.over >= 0) disc(g, s.c.x.x, s.c.y.x, 15.5 * e.k * Math.max(0, s.r.x), fade(e.color, .14));
    disc(g, p.x, p.y, 3.6 * e.k * s.on, e.color);
  },
};

export const elasticBlob = {
  init(s, p) { s.c = spring2(p.x, p.y); s.r = spring(0); },
  step(s, p, e) { if (p.jump && s.on < .05) s.c = spring2(p.x, p.y); pull2(s.c, p.x, p.y, 330, .42, e); pull(s.r, p.inside ? (p.down ? .75 : 1) : 0, 300, .4, e); },
  hides: (s) => s.on,
  draw(g, s, p, e) {
    const dx = p.x - s.c.x.x, dy = p.y - s.c.y.x, d = Math.hypot(dx, dy) || 1, r = 12.5 * e.k * Math.max(0, s.r.x);
    // Always reaches the pointer: the far side follows the spring, the near side holds on to the dot.
    const long = r + Math.min(d, 30 * e.k) * .5, cx = p.x - dx / d * (long - r), cy = p.y - dy / d * (long - r);
    g.fillStyle = e.color; g.save(); g.translate(cx, cy); g.rotate(Math.atan2(dy, dx)); g.beginPath(); g.ellipse(0, 0, long, r * r / long * .4 + r * .6, 0, 0, TAU); g.fill(); g.restore();
    disc(g, p.x, p.y, 2.9 * e.k * s.on, e.ink);
  },
};

// The skin between two drops. It narrows as they part and is gone at `reach`.
function skin(g, x1, y1, r1, x2, y2, r2, reach) {
  const d = Math.hypot(x2 - x1, y2 - y1), v = .56 * (1 - d / reach);
  if (d >= reach || d <= Math.abs(r1 - r2) + .01 || r1 < .1 || r2 < .1) return;
  const close = d < r1 + r2, u1 = close ? Math.acos(clamp((r1 * r1 + d * d - r2 * r2) / (2 * r1 * d), -1)) : 0, u2 = close ? Math.acos(clamp((r2 * r2 + d * d - r1 * r1) / (2 * r2 * d), -1)) : 0;
  const a = Math.atan2(y2 - y1, x2 - x1), m = Math.acos(clamp((r1 - r2) / d, -1)), at = (x, y, r, q) => [x + Math.cos(q) * r, y + Math.sin(q) * r];
  const A = a + u1 + (m - u1) * v, B = a - u1 - (m - u1) * v, C = a + Math.PI - u2 - (Math.PI - u2 - m) * v, D = a - Math.PI + u2 + (Math.PI - u2 - m) * v;
  const p1 = at(x1, y1, r1, A), p2 = at(x1, y1, r1, B), p3 = at(x2, y2, r2, C), p4 = at(x2, y2, r2, D);
  const h = Math.min(v * 2.4, Math.hypot(p1[0] - p3[0], p1[1] - p3[1]) / (r1 + r2)) * Math.min(1, d * 2 / (r1 + r2)), H = Math.PI / 2;
  g.beginPath(); g.moveTo(...p1); g.bezierCurveTo(...at(...p1, r1 * h, A - H), ...at(...p3, r2 * h, C + H), ...p3);
  g.lineTo(...p4); g.bezierCurveTo(...at(...p4, r2 * h, D - H), ...at(...p2, r1 * h, B + H), ...p2); g.closePath(); g.fill();
}
export const gooeyFollow = {
  init(s, p) { s.a = spring2(p.x, p.y); s.b = spring2(p.x, p.y); },
  step(s, p, e) { if (p.jump && s.on < .05) { s.a = spring2(p.x, p.y); s.b = spring2(p.x, p.y); } pull2(s.a, p.x + 5 * e.k, p.y + 8 * e.k, 150, .8, e); pull2(s.b, s.a.x.x, s.a.y.x, 95, .7, e); },
  draw(g, s, p, e) {
    const k = e.k * s.on, a = [s.a.x.x, s.a.y.x, 11 * k], b = [s.b.x.x, s.b.y.x, 6.5 * k], c = [p.x + 3 * e.k, p.y + 4 * e.k, 5.5 * k];
    g.fillStyle = e.color; for (const q of [a, b, c]) disc(g, ...q);
    skin(g, ...a, ...c, 62 * e.k); skin(g, ...a, ...b, 50 * e.k);
  },
};

// Beads on a string: each is dragged by the one before it, never pushed.
export const followChain = {
  init(s, p) { s.b = Array.from({ length: 9 }, (_, i) => ({ x: p.x, y: p.y + i * .01, vx: 0, vy: 0 })); },
  step(s, p, e) {
    if (p.jump && s.on < .05) this.init(s, p);
    let a = { x: p.x, y: p.y };
    s.b.forEach((b, i) => {
      b.vy += 210 * e.k * TICK; b.vx *= 1 - 9 * TICK; b.vy *= 1 - 9 * TICK;
      let x = b.x + b.vx * TICK, y = b.y + b.vy * TICK;
      const len = (i ? 11 - i * .45 : 13) * e.k, dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy) || 1;
      if (d > len) { x = a.x + dx / d * len; y = a.y + dy / d * len; }
      b.vx = (x - b.x) / TICK; b.vy = (y - b.y) / TICK; b.x = x; b.y = y; a = b;
    });
  },
  draw(g, s, p, e) { s.b.forEach((b, i) => disc(g, b.x, b.y, (4.6 - i * .38) * e.k * s.on, i ? e.ink : e.color)); },
};

export const orbitDots = {
  init(s, p) { s.c = spring2(p.x, p.y); s.a = 0; s.wide = spring(1); },
  step(s, p, e) { if (p.jump && s.on < .05) s.c = spring2(p.x, p.y); pull2(s.c, p.x, p.y, 700, .8, e); s.a += (2.9 + Math.min(5, p.speed / (90 * e.k))) * TICK; pull(s.wide, p.down ? .6 : 1 + Math.min(.45, p.speed / (900 * e.k)), 160, .55, e); },
  draw(g, s, p, e) {
    const cx = s.c.x.x + 5 * e.k, cy = s.c.y.x + 9 * e.k;
    for (let i = 0; i < 3; i++) for (let j = 5; j >= 0; j--) {
      const a = s.a + i * TAU / 3 - j * .11, r = 21 * e.k * s.wide.x * s.on, depth = .8 + .2 * Math.sin(a);
      disc(g, cx + Math.cos(a) * r, cy + Math.sin(a) * r * .82, (j ? 2.3 - j * .3 : 3.3) * depth * e.k * s.on, j ? fade(e.color, .34 - j * .05) : e.color);
    }
  },
};

export const headingArrow = {
  init(s) { s.want = -.8; s.a = spring(-.8); s.r = spring(0); },
  step(s, p, e) {
    if (p.speed > 22 * e.k) s.want = Math.atan2(p.vy, p.vx);
    pull(s.a, s.a.x + turn(s.a.x, s.want), 260, .62, e); pull(s.r, p.inside ? (p.down ? .8 : 1) : 0, 280, .55, e);
  },
  hides: (s) => s.on,
  draw(g, s, p, e) {
    const z = e.k * Math.max(0, s.r.x), long = 1 + Math.min(.28, p.speed / (2600 * e.k));
    g.translate(p.x, p.y); g.rotate(s.a.x); g.scale(z * long, z / long);
    g.beginPath(); g.moveTo(3, 0); g.lineTo(-19, 9.6); g.lineTo(-13.5, 0); g.lineTo(-19, -9.6); g.closePath();   // the tip is the hot spot
    g.fillStyle = g.strokeStyle = e.color; g.lineJoin = 'round'; g.lineWidth = 2; g.fill(); g.stroke();
  },
};

export const crosshair = {
  init(s) { s.side = spring(1); s.up = spring(1); },
  step(s, p, e) { pull(s.side, p.x > e.w - 78 * e.k ? -1 : 1, 200, .9, e); pull(s.up, p.y < 26 * e.k ? -1 : 1, 200, .9, e); },
  hides: (s) => s.on,
  draw(g, s, p, e) {
    const { x, y } = p, o = s.on, gap = 8 * e.k;
    g.strokeStyle = fade(e.ink, .34 * o); g.lineWidth = e.k; g.beginPath();   // the lines draw themselves outwards from the pointer
    g.moveTo(x - gap, y); g.lineTo(mix(x - gap, 0, o), y); g.moveTo(x + gap, y); g.lineTo(mix(x + gap, e.w, o), y);
    g.moveTo(x, y - gap); g.lineTo(x, mix(y - gap, 0, o)); g.moveTo(x, y + gap); g.lineTo(x, mix(y + gap, e.h, o)); g.stroke();
    ring(g, x, y, 7 * e.k * o * (p.down ? .75 : 1), 1.8 * e.k, e.ink); disc(g, x, y, 2.4 * e.k * o, e.color);
    const f = e.o.format || ((a, b) => `${String(Math.round(a)).padStart(3, '0')}, ${String(Math.round(b)).padStart(3, '0')}`);
    g.font = `500 ${10.5 * e.k}px ${e.font}`; g.fontVariantNumeric = 'tabular-nums'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fade(e.ink, .78 * o);
    g.fillText(f(p.x / (e.o.unit || 1), p.y / (e.o.unit || 1)), x + s.side.x * 40 * e.k, y - s.up.x * 13 * e.k);
  },
};

export const textRing = {
  init(s, p) { s.c = spring2(p.x, p.y); s.a = 0; s.fast = 0; },
  step(s, p, e) { if (p.jump && s.on < .05) s.c = spring2(p.x, p.y); pull2(s.c, p.x, p.y, 420, .8, e); s.fast = ease(s.fast, Math.min(3.4, p.speed / (110 * e.k)), 5); s.a += (.75 + s.fast) * TICK; },
  draw(g, s, p, e) {
    const word = e.o.text || 'HELLO \u00b7 HELLO \u00b7 HELLO \u00b7 ', z = e.k * s.on, r = (e.o.radius || 25) * z, cx = s.c.x.x + 5 * e.k, cy = s.c.y.x + 9 * e.k;
    g.fillStyle = e.ink; g.font = `650 ${Math.max(.1, 9.2 * z)}px ${e.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = s.on;
    const chars = [...word], wide = chars.map((c) => g.measureText(c).width + .8 * z), all = wide.reduce((a, b) => a + b, 0) || 1;
    let at = 0;
    chars.forEach((c, i) => { const a = s.a + (at + wide[i] / 2) / all * TAU; at += wide[i]; g.save(); g.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.rotate(a + Math.PI / 2); g.fillText(c, 0, 0); g.restore(); });
  },
};
