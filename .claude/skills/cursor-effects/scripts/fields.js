// Whole backgrounds that notice the pointer.
import { TICK, clamp, mix, ease, turn, spring2, pull2, disc, tint } from './engine.js';

// An even grid that fills the element. Its size is read again when the element changes size.
function grid(s, e, gap, make) {
  const key = `${e.w | 0}x${e.h | 0}`; if (s.key === key) return s.g;
  const [t = 0, , b = 0] = e.o.inset || [], h = e.h - t - b, nx = Math.max(1, Math.round(e.w / gap) - 0), ny = Math.max(1, Math.round(h / gap));
  s.key = key; s.g = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) s.g.push(make((i + .5) * e.w / nx, t + (j + .5) * h / ny));
  return s.g;
}

export const repelDots = {
  field: true,
  step(s, p, e) {
    const reach = (e.o.reach || 48) * e.k;
    for (const q of grid(s, e, (e.o.gap || 17) * e.k, (x, y) => ({ x, y, c: spring2(x, y) }))) {
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, f = clamp(1 - d / reach), push = p.inside ? f * f * (3 - 2 * f) * (p.down ? 44 : 27) * e.k : 0;
      pull2(q.c, q.x + dx / d * push, q.y + dy / d * push, 190, .42, e);
    }
  },
  draw(g, s, p, e) { for (const q of s.g || []) { const off = Math.hypot(q.c.x.x - q.x, q.c.y.x - q.y) / (17 * e.k); disc(g, q.c.x.x, q.c.y.x, (1.8 + clamp(off) * 1) * e.k, tint(tint(e.ink, e.paper, .42), e.color, off * 1.1)); } },
};

export const gridBulge = {
  field: true,
  step(s, p, e) {
    const reach = (e.o.reach || 52) * e.k;
    for (const q of grid(s, e, (e.o.gap || 17) * e.k, (x, y) => ({ x, y, z: 0 }))) {
      const f = p.inside ? clamp(1 - Math.hypot(q.x - p.x, q.y - p.y) / reach) : 0, to = f * f * (3 - 2 * f) * (p.down ? 1.35 : 1);
      q.z = ease(q.z, to, to > q.z ? 16 : 4.2);   // up fast, down slowly, so a wake follows the pointer
    }
  },
  draw(g, s, p, e) { for (const q of s.g || []) disc(g, q.x, q.y, (1.5 + q.z * 5.2) * e.k, tint(tint(e.ink, e.paper, .58), e.color, q.z * 1.7)); },
};

export const compassField = {
  field: true,
  step(s, p, e) {
    for (const q of grid(s, e, (e.o.gap || 21) * e.k, (x, y) => ({ x, y, a: 0, v: 0, z: 0 }))) {
      const near = clamp(1 - Math.hypot(p.x - q.x, p.y - q.y) / (56 * e.k)), to = p.inside ? Math.atan2(p.y - q.y, p.x - q.x) : 0;
      let d = turn(q.a, to); if (Math.abs(d) > Math.PI / 2) d -= Math.sign(d) * Math.PI;   // a needle has no front: take the short way round
      if (e.still) d = 0;
      q.v += (d * 130 - q.v * 13) * TICK; q.a += q.v * TICK; q.z = ease(q.z, p.inside ? near : 0, 9);
    }
  },
  draw(g, s, p, e) {
    g.lineCap = 'round';
    for (const q of s.g || []) { const l = (5 + q.z * 1.8) * e.k; g.strokeStyle = tint(tint(e.ink, e.paper, .18), e.color, q.z * 1.9); g.lineWidth = (1.5 + q.z * .7) * e.k; g.beginPath(); g.moveTo(q.x - Math.cos(q.a) * l, q.y - Math.sin(q.a) * l); g.lineTo(q.x + Math.cos(q.a) * l, q.y + Math.sin(q.a) * l); g.stroke(); }
  },
};
