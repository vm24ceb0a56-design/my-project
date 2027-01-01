// Effects that leave something behind the pointer.
import { TAU, TICK, clamp, mix, smooth, out, hash, spring, pull, remember, lines, ribbon, disc, everyPx, alive, arrow, tint, fade } from './engine.js';

export const dotTrail = {
  init(s) { s.d = []; },
  step(s, p, e) { everyPx(s, p, 13 * e.k, () => p.inside && s.d.push({ x: p.x, y: p.y, t0: p.t, life: .85 })); alive(s.d, p); },
  draw(g, s, p, e) {
    for (const q of s.d) {
      const u = (p.t - q.t0) / q.life;
      disc(g, q.x, q.y, 4.6 * e.k * out(u * 9) * (1 - smooth(u)), tint(e.color, e.ink, u * 1.6 - .1));
    }
  },
};

export const lineTrail = {
  step(s, p, e) { remember(s, p, { life: .55, gap: 2 * e.k }); },
  draw(g, s, p, e) {
    g.fillStyle = e.ink; g.globalAlpha = s.on;
    for (const l of lines(s, p)) ribbon(g, l, (q) => 3.4 * e.k * (1 - smooth((p.t - q.t) / .55)));
  },
};

export const ghostCopies = {
  init(s) { s.at = []; },
  step(s, p) { if (p.jump) s.at = []; s.at.unshift([p.x, p.y]); if (s.at.length > 110) s.at.pop(); },
  draw(g, s, p, e) {
    for (let i = 6; i > 0; i--) {
      const q = s.at[Math.min(s.at.length - 1, i * 14)];
      const far = q ? clamp(Math.hypot(q[0] - p.x, q[1] - p.y) / (9 * e.k)) : 0;   // copies fold into the pointer when it rests
      if (far) arrow(g, q[0], q[1], e.k * (1 - i * .035), false, e, far * s.on * .62 * (1 - i / 7.5));
    }
  },
};

export const cometTail = {
  init(s) { s.d = []; },
  step(s, p, e) {
    remember(s, p, { life: .62, gap: 2 * e.k });
    everyPx(s, p, 17 * e.k, (n) => p.inside && s.d.push({ x: p.x, y: p.y, vx: p.vx * .12 + (hash(n) - .5) * 46 * e.k, vy: p.vy * .12 + (hash(n + .3) - .5) * 46 * e.k, t0: p.t, life: .45 + hash(n + .7) * .45, r: .8 + hash(n + .5) * 1.3 }));
    alive(s.d, p);
  },
  draw(g, s, p, e) {
    const heat = clamp(p.speed / (260 * e.k));
    g.globalAlpha = s.on;
    for (const l of lines(s, p)) {
      const far = Math.max(12, ...l.map((q) => Math.hypot(q.x - l[0].x, q.y - l[0].y)));
      for (const [w, a] of [[15, .22], [8.5, .95]]) {
        const c = g.createRadialGradient(l[0].x, l[0].y, 0, l[0].x, l[0].y, far);
        c.addColorStop(0, fade(e.color, a)); c.addColorStop(.35, fade(e.color, a * .72)); c.addColorStop(1, fade(e.color, 0));
        g.fillStyle = c; ribbon(g, l, (q) => w * e.k * (1 - (p.t - q.t) / .62) ** 1.25);
      }
    }
    for (const q of s.d) { const a = p.t - q.t0, u = a / q.life; disc(g, q.x + q.vx * a, q.y + q.vy * a, q.r * e.k * (1 - u), fade(e.color, 1 - u * .5)); }
    disc(g, p.x, p.y, (2.6 + 3.2 * heat) * e.k, e.color);
  },
};

// The word rides the line you draw, and turns itself round so it always reads left to right.
export const wordTrail = {
  init(s) { s.dir = spring(1); s.want = 1; },
  step(s, p, e) {
    remember(s, p, { gap: 2 * e.k, max: 260 });
    if (Math.abs(p.vx) > 60 * e.k) s.want = p.vx > 0 ? 1 : 0;
    pull(s.dir, s.want, 90, .95, e);
  },
  draw(g, s, p, e) {
    const l = lines(s, p)[0]; if (!l) return;
    const word = [...(e.o.text || 'hello there')], gap = (e.o.gap || 11.5) * e.k, n = word.length, start = 15 * e.k;
    g.font = `650 ${15 * e.k}px ${e.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = e.ink;
    const slots = word.map((_, i) => start + mix(i, n - 1 - i, clamp(s.dir.x)) * gap);
    word.forEach((ch, i) => {
      let left = slots[i], a = l[0], b = l[1], j = 1;
      for (; j < l.length; j++) { b = l[j]; const d = Math.hypot(b.x - a.x, b.y - a.y); if (left <= d) { left /= d || 1; break; } left -= d; a = b; }
      if (j >= l.length) return;
      const near = l[Math.max(0, j - 7)], away = l[Math.min(l.length - 1, j + 7)];
      let r = Math.atan2(near.y - away.y, near.x - away.x); if (Math.cos(r) < 0) r += Math.PI;
      const swap = 1 - .75 * Math.sin(Math.PI * clamp(s.dir.x)) ** 2;
      g.save(); g.globalAlpha = s.on * swap; g.translate(mix(a.x, b.x, left), mix(a.y, b.y, left)); g.rotate(r * .75);
      g.fillText(ch, 0, Math.sin(p.t * 3 + i * .8) * 1.1 * e.k); g.restore();
    });
  },
};

function star(g, x, y, r, a) {
  g.beginPath();
  for (let i = 0; i < 4; i++) {
    const p = a + i * TAU / 4, q = p + TAU / 8, n = p + TAU / 4;
    if (!i) g.moveTo(x + Math.cos(p) * r, y + Math.sin(p) * r);
    g.quadraticCurveTo(x + Math.cos(q) * r * .1, y + Math.sin(q) * r * .1, x + Math.cos(n) * r, y + Math.sin(n) * r);
  }
  g.fill();
}
export const sparkles = {
  init(s) { s.d = []; },
  step(s, p, e) {
    everyPx(s, p, 10 * e.k, (n) => p.inside && s.d.push({
      x: p.x + (hash(n) - .5) * 26 * e.k, y: p.y + (hash(n + .2) - .5) * 26 * e.k, vx: (hash(n + .4) - .5) * 30 * e.k, vy: (hash(n + .6) * 34 - 6) * e.k,
      t0: p.t, life: .6 + hash(n + .8) * .75, r: (3 + hash(n + .1) ** 2 * 8) * e.k, c: hash(n + .9) < .6, n,
    }));
    alive(s.d, p);
  },
  draw(g, s, p, e) {
    for (const q of s.d) {
      const a = p.t - q.t0, u = a / q.life, twinkle = .72 + .28 * Math.sin(a * 21 + q.n);
      g.fillStyle = q.c ? e.color : e.ink;
      star(g, q.x + q.vx * a, q.y + q.vy * a, q.r * Math.sin(Math.PI * Math.sqrt(u)) * twinkle, hash(q.n) * .5 + a * .7);
    }
  },
};

export const confetti = {
  init(s) { s.d = []; },
  step(s, p, e) {
    const pop = (n, power) => {
      const a = -Math.PI / 2 + (hash(n) - .5) * 2.5, v = (60 + hash(n + .2) * 120) * power * e.k;
      s.d.push({ x: p.x, y: p.y, vx: Math.cos(a) * v + p.vx * .2, vy: Math.sin(a) * v + p.vy * .12, t0: p.t, life: 1.1 + hash(n + .5) * .6, n, w: (3.6 + hash(n + .6) * 3) * e.k, h: (5 + hash(n + .7) * 4) * e.k });
    };
    everyPx(s, p, 12 * e.k, (n) => p.inside && pop(n, 1));
    if (p.hit) for (let i = 0; i < 16; i++) pop(p.seed++, 1.7);
    for (const q of s.d) { q.vx *= 1 - 2.2 * TICK; q.vy += (380 * e.k - q.vy * 2.4) * TICK; q.x += q.vx * TICK; q.y += q.vy * TICK; }
    alive(s.d, p);
  },
  draw(g, s, p, e) {
    const set = [e.color, e.ink, tint(e.color, e.paper, .5), tint(e.ink, e.paper, .62)];
    for (const q of s.d) {
      const a = p.t - q.t0, u = a / q.life, flip = Math.cos(a * (7 + hash(q.n + .1) * 8) + q.n), z = Math.min(1, a * 14) * (1 - smooth((u - .7) / .3));
      g.save(); g.translate(q.x + Math.sin(a * 5 + q.n) * 4 * e.k, q.y); g.rotate(q.n + a * (hash(q.n + .3) - .5) * 9); g.scale(z, z * (Math.abs(flip) * .92 + .08));
      const c = set[q.n % 4]; g.fillStyle = flip < 0 ? (c[0] === '#' ? tint(c, e.ink, .25) : c) : c;   // the back of the paper is darker
      g.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); g.restore();
    }
  },
};

// A flat nib of separate hairs. Slow and wet: they merge. Fast or old: they thin out and gaps open.
const HAIRS = 9;
export const inkBrush = {
  step(s, p, e) { remember(s, p, { life: 1.7, gap: 2.4 * e.k, soft: 28, max: 320 }); const h = s.h[0]; if (h && h.w === undefined) h.w = s.w = mix(s.w ?? 1, clamp(1.25 - p.speed / (620 * e.k), .35, 1.1), .16); },
  draw(g, s, p, e) {
    g.fillStyle = e.o.ink || e.ink; g.globalAlpha = s.on;
    const nx = Math.cos(-.75), ny = Math.sin(-.75);
    for (const l of lines(s, p)) for (let i = 0; i < HAIRS; i++) {
      const o = (i / (HAIRS - 1) - .5) * 13 * e.k, strand = l.map((q) => { const w = q.w ?? s.w; return { x: q.x + nx * o * w, y: q.y + ny * o * w, t: q.t, w }; });
      const dry = 1.05 + hash(i + 4) * .6;
      ribbon(g, strand, (q, u, j) => {
        const age = (p.t - q.t) / dry, wet = clamp(1.15 - age) * clamp(j / 5 + .35);
        const grain = .8 + .4 * Math.sin((q.x + q.y) * .11 / e.k + i * 2.4) * (1.3 - q.w);
        return 3.1 * e.k * q.w * grain * smooth(wet * 1.25);
      });
    }
  },
};

export const pixelTrail = {
  init(s) { s.c = new Map(); },
  step(s, p, e) {
    const z = (e.o.cell || 11) * e.k;
    if (p.inside && (p.step || p.jump)) s.c.set(`${Math.floor(p.x / z)},${Math.floor(p.y / z)}`, p.t);
    for (const [k, t] of s.c) if (p.t - t > .95) s.c.delete(k);
  },
  draw(g, s, p, e) {
    const z = (e.o.cell || 11) * e.k;
    for (const [k, t] of s.c) {
      const [a, b] = k.split(',').map(Number), level = Math.ceil((1 - (p.t - t) / .95) * 5) / 5;   // five steps, like a screen refreshing
      g.fillStyle = fade(e.color, level * .95); g.fillRect(a * z + .6 * e.k, b * z + .6 * e.k, z - 1.2 * e.k, z - 1.2 * e.k);
    }
  },
};
