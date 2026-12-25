// Effects about a thing on the page: a button, a picture, a word. They only write numbers on the target
// (tx, ty, s, rot, rx, ry, hot, sel); dom.js turns those into CSS, a film draws them itself.
import { TAU, TICK, clamp, mix, ease, smooth, out, hash, spring, spring2, pull, pull2, hit, mid, disc, ring, box, fade } from './engine.js';

const springs = (s, e) => s.t ||= e.targets.map(() => ({ x: spring(), y: spring(), s: spring(1), r: spring(), a: spring(), b: spring() }));

export const magnetic = {
  aims: true, moves: true, reach: 46,
  step(s, p, e) {
    const reach = (e.o.reach || 46) * e.k, power = e.o.power || .34;
    springs(s, e).forEach((c, i) => {
      const q = e.targets[i], [mx, my] = mid(q), dx = p.x - mx, dy = p.y - my;
      const ox = Math.max(0, Math.abs(dx) - q.w / 2), oy = Math.max(0, Math.abs(dy) - q.h / 2), f = p.inside && !p.key ? smooth(1 - Math.hypot(ox, oy) / reach) : 0;
      const free = f === 0;   // lets go with a wobble, holds without one
      q.tx = pull(c.x, dx * power * f, free ? 170 : 260, free ? .28 : .7, e); q.ty = pull(c.y, dy * power * f, free ? 170 : 260, free ? .28 : .7, e);
      q.s = pull(c.s, 1 + (p.key ? .07 * +(p.over === i) : f * .06) - (p.down && p.over === i ? .1 : 0), 300, .5, e); q.hot = ease(q.hot, +(p.over === i), 12);
    });
  },
};

export const snapToButton = {
  aims: true, moves: true,
  init(s, p) { s.r = ['x', 'y', 'w', 'h', 'c'].reduce((o, n) => ({ ...o, [n]: spring(0) }), {}); s.r.x.x = p.x; s.r.y.x = p.y; s.a = 0; },
  step(s, p, e) {
    const i = p.inside ? hit(e, p.x, p.y, p.key ? 0 : 6 * e.k) : -1, q = e.targets[i], d = 13 * e.k * (p.down ? .8 : 1), lead = e.still ? 0 : .033;   // see chase() in engine.js
    if (p.jump && s.on < .05) { s.r.x.x = p.x; s.r.y.x = p.y; }
    if (q && s.i !== i) s.i = i;
    const pad = 5 * e.k, [mx, my] = q ? mid(q) : [p.x, p.y], lx = q ? (p.x - mx) * .1 : 0, ly = q ? (p.y - my) * .12 : 0;
    const to = q ? { x: mx + lx, y: my + ly, w: q.w + pad * 2 - (p.down ? 5 * e.k : 0), h: q.h + pad * 2 - (p.down ? 5 * e.k : 0), c: (q.r ?? 10 * e.k) + pad } : { x: p.x + p.vx * lead, y: p.y + p.vy * lead, w: d, h: d, c: d / 2 };
    for (const n in to) pull(s.r[n], to[n], q ? 330 : n === 'x' || n === 'y' ? 3000 : 380, q ? .68 : .9, e);
    s.a = ease(s.a, +!!q, 12);
    e.targets.forEach((t, j) => { t.hot = ease(t.hot, +(j === i), 12); t.tx = ease(t.tx, j === i ? lx * .8 : 0, 16); t.ty = ease(t.ty, j === i ? ly * .8 : 0, 16); });
  },
  hides: (s) => s.on,
  draw(g, s, p, e) {
    const { x, y, w, h, c } = s.r, W = Math.max(0, w.x) * s.on, H = Math.max(0, h.x) * s.on; if (W < .3 || H < .3) return;
    box(g, x.x - W / 2, y.x - H / 2, W, H, c.x);
    g.fillStyle = fade(e.ink, mix(.42, .1, s.a)); g.fill();
    g.strokeStyle = fade(e.color, s.a); g.lineWidth = 1.8 * e.k; if (s.a > .02) g.stroke();
  },
};

export const viewLabel = {
  aims: true, moves: true,
  init(s, p) { s.c = spring2(p.x, p.y); s.z = spring(0); s.tilt = spring(0); },
  step(s, p, e) {
    const over = p.over >= 0; if (over) s.i = p.over; if (s.z.x < .05) s.c = spring2(p.x, p.y);
    pull2(s.c, p.x, p.y, 420, .72, e); pull(s.z, +over, over ? 300 : 420, over ? .55 : 1, e); pull(s.tilt, clamp(s.c.x.v / (1500 * e.k), -.22, .22), 160, .6, e);
    springs(s, e).forEach((c, i) => { e.targets[i].s = pull(c.s, i === p.over ? 1.035 : 1, 130, .85, e); e.targets[i].hot = ease(e.targets[i].hot, +(i === p.over), 8); });
  },
  hides: (s) => s.z.x * 1.2,
  draw(g, s, p, e) {
    const z = s.z.x; if (z < .02) return;
    const word = e.o.text || e.targets[s.i]?.label || 'View'; g.font = `650 ${12.5 * e.k}px ${e.font}`;
    const w = g.measureText(word).width + 28 * e.k, h = 27 * e.k;
    g.translate(s.c.x.x, s.c.y.x); g.rotate(s.tilt.x); g.scale(z, z);
    g.shadowColor = 'rgba(20,16,8,.3)'; g.shadowBlur = 12 * e.k; g.shadowOffsetY = 4 * e.k; box(g, -w / 2, -h / 2, w, h, h / 2); g.fillStyle = e.o.fill || e.ink; g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = e.paper; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 0, .8 * e.k);
  },
};

export const tooltip = {
  aims: true, moves: true, calm: true,
  init(s) { s.z = spring(0); s.wait = 0; s.i = -1; s.lean = spring(0); },
  step(s, p, e) {
    s.wait = p.over >= 0 ? s.wait + TICK : 0;
    const show = s.wait > (e.still || p.key ? 0 : .14);
    springs(s, e).forEach((c, i) => { if (p.over === i && s.was !== i && e.o.swing !== false && !e.still && e.targets[i].w < 60 * e.k) c.r.v += 7.5; e.targets[i].rot = pull(c.r, 0, 210, .13, e); e.targets[i].hot = ease(e.targets[i].hot, +(p.over === i), 10); });
    if (show) s.i = p.over; s.was = p.over;
    pull(s.z, +show, show ? 340 : 420, show ? .56 : 1, e); pull(s.lean, show ? clamp((p.x - mid(e.targets[s.i])[0]) * .3, -14 * e.k, 14 * e.k) : 0, 200, .8, e);
  },
  draw(g, s, p, e) {
    const q = e.targets[s.i], z = s.z.x; if (!q || z < .02) return;
    g.font = `600 ${12 * e.k}px ${e.font}`;
    const word = e.o.text || q.label || '', w = g.measureText(word).width + 22 * e.k, h = 26 * e.k, tail = 6 * e.k, under = q.y - e.top < h + tail + 6 * e.k;
    const x = q.x + q.w / 2, y = under ? q.y + q.h + 4 * e.k : q.y - 4 * e.k, d = under ? 1 : -1;
    const cx = clamp(x + s.lean.x, e.left + w / 2 + 3 * e.k, Math.max(e.left + w / 2 + 3 * e.k, e.right - w / 2 - 3 * e.k));
    g.translate(x, y); g.scale(z, z); g.translate(-x, -y); g.globalAlpha = clamp(z * 1.5); g.fillStyle = e.ink;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + tail, y + d * (tail + 1)); g.lineTo(x - tail, y + d * (tail + 1)); g.fill();
    box(g, cx - w / 2, under ? y + tail : y - tail - h, w, h, 8 * e.k); g.fill();
    g.fillStyle = e.paper; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, cx, y + d * (tail + h / 2) + .8 * e.k);
  },
};

export const tiltCard = {
  aims: true, moves: true,
  step(s, p, e) {
    const max = e.o.angle || .3;
    springs(s, e).forEach((c, i) => {
      const q = e.targets[i], [mx, my] = mid(q), on = p.over === i && !p.key;
      q.ry = pull(c.a, on ? (p.x - mx) / q.w * 2 * max : 0, on ? 150 : 90, on ? .75 : .34, e); q.rx = pull(c.b, on ? -(p.y - my) / q.h * 2 * max : 0, on ? 150 : 90, on ? .75 : .34, e);
      q.s = pull(c.s, on ? (p.down ? 1 : 1.05) : 1, 160, .7, e); q.hot = ease(q.hot, +on, 7);
      if (on) { q.gx = (p.x - q.x) / q.w; q.gy = (p.y - q.y) / q.h; }   // where the shine sits, 0..1
    });
  },
};

export const clickRipple = {
  calm: true, touch: true,
  init(s) { s.d = []; },
  step(s, p) { if (p.hit && p.inside) s.d.push({ x: p.x, y: p.y, t0: p.t, life: .95 }); alive(s.d, p); },
  draw(g, s, p, e) {
    for (const q of s.d) for (const [late, far, c] of e.still ? [[0, .5, e.color]] : [[0, 1, e.color], [.13, .7, e.ink]]) {
      const u = clamp((p.t - q.t0 - late) / (q.life - late)); if (!u) continue;
      const r = (3 + 37 * far * out(e.still ? .4 : u)) * e.k; disc(g, q.x, q.y, r, fade(c, .13 * (1 - u))); ring(g, q.x, q.y, r, 2.6 * e.k * (1 - smooth(u)), c);
    }
  },
};
const alive = (d, p) => { for (let i = d.length; i--;) if (p.t - d[i].t0 > d[i].life) d.splice(i, 1); };

export const clickBurst = {
  touch: true,
  init(s) { s.d = []; },
  step(s, p) { if (p.hit && p.inside) s.d.push({ x: p.x, y: p.y, t0: p.t, life: .7, n: p.seed++ }); alive(s.d, p); },
  draw(g, s, p, e) {
    g.lineCap = 'round';
    for (const q of s.d) for (let i = 0; i < 12; i++) {
      const u = (p.t - q.t0) / q.life, a = i / 12 * TAU + hash(q.n) * .5, far = (i % 2 ? 24 : 33) * e.k, r1 = 7 * e.k + far * out(u * 1.25), r0 = 7 * e.k + far * out(u * 1.25 - .22), c = Math.cos(a), z = Math.sin(a);
      if (i % 2) { disc(g, q.x + c * r1, q.y + z * r1, 2.5 * e.k * (1 - smooth(u)), e.ink); continue; }
      g.strokeStyle = e.color; g.lineWidth = 2.8 * e.k * (1 - smooth((u - .35) / .65)); if (g.lineWidth < .05 || u >= 1) continue;
      g.beginPath(); g.moveTo(q.x + c * r0, q.y + z * r0); g.lineTo(q.x + c * r1, q.y + z * r1); g.stroke();
    }
  },
};

export const holdToFill = {
  aims: true, calm: true, touch: true, moves: true,
  init(s, p) { s.f = 0; s.c = spring2(p.x, p.y); s.z = spring(0); s.d = []; },
  step(s, p, e) {
    const holds = p.down && p.inside && (!e.targets.length || p.over >= 0); if (p.jump) s.fresh = false; if (p.hit && holds) s.fresh = true; if (!holds) s.fresh = false;
    if (s.z.x < .05 || p.jump) s.c = spring2(p.x, p.y);
    if (holds && s.fresh && !s.done) s.f = Math.min(1, s.f + TICK / (e.o.time || 1.1)); else if (!holds) { s.f = ease(s.f, 0, s.done ? 9 : 5); if (s.f < .02) { s.f = 0; s.done = false; } }
    if (s.f >= 1 && !s.done) { s.done = true; s.d.push({ x: p.x, y: p.y, t0: p.t, life: .8 }); e.emit?.('cursor:hold', { target: e.targets[p.over] }); }
    pull2(s.c, p.x, p.y, 600, .9, e); pull(s.z, !p.inside ? 0 : holds ? .92 : 1, 300, .5, e); alive(s.d, p);
    e.targets.forEach((q, i) => { q.hot = i === p.over || s.f ? s.f : 0; q.s = 1 - .05 * (i === p.over && holds ? smooth(s.f * 3) : 0); });
  },
  draw(g, s, p, e) {
    const x = s.c.x.x + (p.key ? 0 : 5 * e.k), y = s.c.y.x + (p.key ? 0 : 9 * e.k), r = (e.o.radius || 20) * e.k * Math.max(0, s.z.x);
    if (s.on > .01) { ring(g, x, y, r, 3.6 * e.k, fade(e.ink, .16 * s.on)); g.lineCap = 'round'; if (s.f > .004) ring(g, x, y, r, (3.6 + smooth(s.f) * 1.2) * e.k, e.color, -TAU / 4, -TAU / 4 + TAU * s.f); }
    if (s.done) disc(g, x, y, r, fade(e.color, .2 * s.f));
    for (const q of s.d) { const u = (p.t - q.t0) / q.life; ring(g, x, y, r + 22 * e.k * out(u), 3 * e.k * (1 - smooth(u)), e.color); }
  },
};

export const dragSelect = {
  aims: true, calm: true,
  init(s) { s.a = 0; },
  step(s, p, e) {
    if (p.jump) s.from = null;            // a drag never carries over from one hand to another
    if (p.hit && p.inside) { s.from = [p.x, p.y]; s.a = 1; e.targets.forEach((q) => { q.sel = false; }); }
    if (s.from && p.down) {
      s.to = [p.x, p.y]; const [x0, x1] = [s.from[0], p.x].sort((a, b) => a - b), [y0, y1] = [s.from[1], p.y].sort((a, b) => a - b);
      s.box = [x0, y0, x1 - x0, y1 - y0]; for (const q of e.targets) q.sel = q.x < x1 && q.x + q.w > x0 && q.y < y1 && q.y + q.h > y0;
    } else if (p.release && s.from) { e.emit?.('cursor:select', { targets: e.targets.filter((q) => q.sel) }); s.from = null; }
    if (!p.down) s.a = ease(s.a, 0, 9);
    e.targets.forEach((q, i) => { const c = springs(s, e)[i]; q.hot = ease(q.hot, +q.sel, 16); q.s = pull(c.s, q.sel ? 1.5 : 1, 320, .42, e); });
  },
  draw(g, s, p, e) { if (!s.box || s.a < .01) return; box(g, ...s.box, 3 * e.k); g.fillStyle = fade(e.color, .11 * s.a); g.fill(); g.strokeStyle = fade(e.color, s.a); g.lineWidth = 1.3 * e.k; g.stroke(); },
};

// e.letters() gives one box per letter; e.picked() gives the browser's own selection when a real person drags.
export const textSelect = {
  aims: true, calm: true,
  init(s) { s.a = 0; s.bars = []; },
  step(s, p, e) {
    const l = e.letters?.() || [], near = () => { let b = 0, d = 1e9; l.forEach((q, i) => { const m = Math.abs(p.y - q.y - q.h / 2) * 4 + Math.abs(p.x - q.x); if (m < d) { d = m; b = i; } }); return b + (l[b] && p.x > l[b].x + l[b].w / 2 ? 1 : 0); };
    if (p.hit && p.inside && l.length) { s.i0 = s.i1 = near(); s.a = 1; s.fresh = true; }
    if (p.down && s.fresh) s.i1 = near(); if (p.release) s.fresh = false;
    const rows = e.picked?.() || rowsOf(l.slice(Math.min(s.i0, s.i1), Math.max(s.i0, s.i1)));
    s.live = rows.length > 0 && (p.down || !!e.picked?.() || !(s.clear > 1.1)); s.clear = p.down ? 0 : (s.clear || 0) + TICK;
    s.a = ease(s.a, +s.live, s.live ? 30 : 6);
    rows.forEach((r, i) => { const b = s.bars[i] ||= { x: spring(r.x), w: spring(0), y: r.y, h: r.h }; b.y = r.y; b.h = r.h; pull(b.x, r.x, 700, 1, e); pull(b.w, r.w, 700, 1, e); });
    if (rows.length || s.a < .02) s.bars.length = rows.length;
  },
  hides: (s) => s.on,
  draw(g, s, p, e) {
    g.save(); g.globalAlpha *= s.a; g.globalCompositeOperation = e.live ? 'source-over' : 'multiply'; g.fillStyle = fade(e.color, e.live ? .36 : .5);
    for (const b of s.bars) { box(g, b.x.x - e.k, b.y, Math.max(0, b.w.x + 2 * e.k), b.h, 3 * e.k); g.fill(); } g.restore();
    const h = (e.o.beam || 13) * e.k * (p.down ? .92 : 1), c = 4 * e.k; g.globalAlpha = s.on; g.strokeStyle = e.ink; g.lineWidth = 1.8 * e.k; g.lineCap = 'round';
    g.beginPath(); g.moveTo(p.x - c, p.y - h); g.quadraticCurveTo(p.x, p.y - h, p.x, p.y - h + c * .8); g.quadraticCurveTo(p.x, p.y - h, p.x + c, p.y - h);
    g.moveTo(p.x, p.y - h + c * .5); g.lineTo(p.x, p.y + h - c * .5); g.moveTo(p.x - c, p.y + h); g.quadraticCurveTo(p.x, p.y + h, p.x, p.y + h - c * .8); g.quadraticCurveTo(p.x, p.y + h, p.x + c, p.y + h); g.stroke();
  },
};
export function rowsOf(l) {
  const rows = [];
  for (const q of l) { const r = rows[rows.length - 1]; if (r && Math.abs(r.y - q.y) < q.h / 2) r.w = Math.max(r.w, q.x + q.w - r.x); else rows.push({ x: q.x, y: q.y, w: q.w, h: q.h }); }
  return rows;
}

// A cord from a pin to the pointer. Slack hangs, tight goes thin, letting go twangs.
export const rubberBand = {
  init(s, p) { s.m = spring2(p.x, p.y); s.end = spring2(p.x, p.y); },
  step(s, p, e) {
    const [ax, ay] = s.pin = e.o.pin ? e.o.pin(e) : [e.w * .16, e.h * .22];
    if (p.inside) pull2(s.end, p.x, p.y, 1400, 1, e); else pull2(s.end, ax, ay, 170, .3, e);
    const d = Math.hypot(s.end.x.x - ax, s.end.y.x - ay), slack = clamp(1 - d / (130 * e.k));
    pull2(s.m, (ax + s.end.x.x) / 2, (ay + s.end.y.x) / 2 + 46 * slack * e.k, 420, .13, e); s.d = d;
  },
  draw(g, s, p, e) {
    const [ax, ay] = s.pin, w = mix(3.4, 1.5, clamp(s.d / (170 * e.k))) * e.k;
    g.strokeStyle = e.ink; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax, ay);
    g.quadraticCurveTo(2 * s.m.x.x - (ax + s.end.x.x) / 2, 2 * s.m.y.x - (ay + s.end.y.x) / 2, s.end.x.x, s.end.y.x); g.stroke();
    disc(g, ax, ay, (5 + clamp(s.d / (200 * e.k)) * 1.2) * e.k, e.color); disc(g, s.end.x.x, s.end.y.x, 2.4 * e.k, e.ink);
  },
};
