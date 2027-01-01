// Effects that change what is seen under the pointer.
import { TAU, clamp, mix, spring, spring2, pull, chase, disc, ring, fade, hit } from './engine.js';

export const spotlight = {
  init(s, p) { s.c = spring2(p.x, p.y); s.r = spring(0); },
  step(s, p, e) { if (p.jump && s.on < .05) s.c = spring2(p.x, p.y); chase(s.c, p, 380, .85, e); pull(s.r, p.inside ? (p.down ? 1.25 : 1) : 0, 170, .6, e); },
  draw(g, s, p, e) {
    const x = s.c.x.x, y = s.c.y.x, r = (e.o.radius || 29) * e.k * Math.max(0, s.r.x);
    g.fillStyle = fade(e.o.veil || e.paper, e.o.dim ?? .84);
    g.beginPath(); g.rect(0, 0, e.w, e.h); if (r > .1) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU, true); } g.fill('evenodd');
    disc(g, x, y, r, fade(e.color, .15)); ring(g, x, y, r, 1.2 * e.k, fade(e.color, .3));
  },
};

// Paint the page colour with the 'difference' blend: paper turns black, ink turns to paper.
const flipDisc = (g, x, y, r, e) => { if (!e.live) g.globalCompositeOperation = 'difference'; disc(g, x, y, r, e.paper); };
export const invertCircle = {
  blend: 'difference',
  init(s, p) { s.c = spring2(p.x, p.y); s.r = spring(0); },
  step(s, p, e) { if (p.jump && s.on < .05) s.c = spring2(p.x, p.y); chase(s.c, p, 560, .8, e); pull(s.r, p.inside ? (p.down ? .8 : p.over >= 0 ? 1.18 : 1) : 0, 220, .5, e); },
  hides: (s) => s.on,
  draw(g, s, p, e) { flipDisc(g, s.c.x.x, s.c.y.x, (e.o.radius || 21) * e.k * Math.max(0, s.r.x), e); },
};

export const hoverGrow = {
  blend: 'difference', aims: true,
  init(s, p) { s.c = spring2(p.x, p.y); s.r = spring(0); },
  step(s, p, e) {
    if (p.jump && s.on < .05) s.c = spring2(p.x, p.y);
    const near = p.inside ? hit(e, p.x, p.y, 5 * e.k) : -1;
    chase(s.c, p, 640, .85, e); pull(s.r, !p.inside ? 0 : (near >= 0 ? (e.o.radius || 30) : 4.8) * (p.down ? .82 : 1), near >= 0 ? 190 : 260, near >= 0 ? .56 : .8, e);
  },
  hides: (s) => s.on,
  draw(g, s, p, e) { flipDisc(g, s.c.x.x, s.c.y.x, e.k * Math.max(0, s.r.x), e); },
};

// Live: dom.js lays an enlarged copy of the element under the glass. Film: pass `scene(g)` and it is drawn again, larger and sharp.
export const magnifier = {
  init(s, p) { s.c = spring2(p.x, p.y); s.r = spring(0); },
  step(s, p, e) { if (p.jump && s.on < .05) s.c = spring2(p.x, p.y); chase(s.c, p, 520, .9, e); pull(s.r, +p.inside, 200, .62, e); s.lens = [s.c.x.x, s.c.y.x, (e.o.radius || 24) * e.k * Math.max(0, s.r.x), e.o.zoom || 1.9]; },
  hides: (s) => s.on,
  draw(g, s, p, e) {
    const [x, y, r, zoom] = s.lens; if (r < .5) return;
    if (!e.live && e.o.scene) {
      g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = e.paper; g.fillRect(x - r, y - r, r * 2, r * 2);
      g.translate(x, y); g.scale(zoom, zoom); g.translate(-x, -y); e.o.scene(g); g.restore();
    }
    const a = Math.PI / 4, c = Math.cos(a), w = 2 * e.k, z = r / (24 * e.k);
    g.lineCap = 'round'; g.strokeStyle = e.ink; g.lineWidth = 5 * e.k * z; g.beginPath(); g.moveTo(x + c * (r + 3 * e.k), y + c * (r + 3 * e.k)); g.lineTo(x + c * (r + 15 * e.k * z), y + c * (r + 15 * e.k * z)); g.stroke();
    const shine = g.createRadialGradient(x - r * .35, y - r * .45, 0, x, y, r); shine.addColorStop(0, 'rgba(255,255,255,.3)'); shine.addColorStop(.5, 'rgba(255,255,255,0)'); shine.addColorStop(.86, 'rgba(20,16,8,0)'); shine.addColorStop(1, 'rgba(20,16,8,.13)');
    disc(g, x, y, r, shine); ring(g, x, y, r, w, e.ink);
    g.lineCap = 'round'; ring(g, x, y, r - 4 * e.k, 1.3 * e.k, 'rgba(255,255,255,.85)', 3.5, 4.3);
  },
};
