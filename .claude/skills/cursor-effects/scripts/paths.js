// Scripted pointers: a path is (t) => ({ x, y, down, inside }), in pixels of the element.
import { TAU, smooth } from './engine.js';

// Moves that overlap melt into one curve: no corners, no dead stops. Each stop: { t: leaves at, d: takes, x, y }.
export function moves(start, stops, clicks = []) {
  return (t) => {
    let { x, y } = start, a = start;
    for (const q of stops) { const u = smooth((t - q.t) / (q.d || .8)); x += (q.x - a.x) * u; y += (q.y - a.y) * u; const w = u * (1 - u) * 4 * (q.bend || 0); x += -(q.y - a.y) * w; y += (q.x - a.x) * w; a = q; }
    return { x, y, down: clicks.some(([from, len = .12]) => t >= from && t < from + len) };
  };
}
const loop = (T, path) => (t) => path(((t % T) + T) % T);
const drift = (q, t, k) => ({ ...q, x: q.x + Math.sin(t * 1.9) * 1.6 * k, y: q.y + Math.cos(t * 2.3) * 1.2 * k });

// The built-in idle dance of every effect. w, h: size of the stage; mid = [x, y] of the main target.
export function idle(name, seed = 0) {
  let made, key;
  return (t, e) => {
    const now = `${e.w | 0},${e.h | 0},${e.targets.length}`; if (key !== now) { key = now; made = make(name, e); }
    return drift(made(t + seed), t, e.k);
  };
}
function make(name, e) {
  const { w, h } = e, q = e.targets[0], cx = q ? q.x + q.w / 2 : w / 2, cy = q ? q.y + q.h / 2 : h * .47, P = (x, y) => ({ x: w * x, y: h * y });
  const wander = (T, ax = .3, ay = .2, my = .45) => (t) => ({ x: w * (.5 + ax * Math.sin(t * TAU / T)), y: h * (my + ay * Math.sin(t * 2 * TAU / T + .5) + .05 * Math.cos(t * TAU / T)), down: false });
  const away = P(.16, .74);
  switch (name) {
    case 'magnetic': return loop(4.6, moves(away, [{ t: .2, d: 1, x: cx - q.w * .3, y: cy + q.h * .3, bend: -.12 }, { t: 1.1, d: 1, x: cx + q.w * .32, y: cy - 2 }, { t: 1.9, d: .8, x: cx + q.w * .1, y: cy + 3 }, { t: 3, d: 1.2, ...away, bend: -.15 }], [[2.65, .14]]));
    case 'snapToButton': return loop(4.4, moves(away, [{ t: .3, d: .9, x: cx - 6, y: cy + 3, bend: -.1 }, { t: 1.3, d: 1.1, x: cx + q.w * .3, y: cy - 3 }, { t: 2.8, d: 1.1, ...away, bend: .14 }], [[2.2, .14]]));
    case 'hoverGrow': return loop(4.2, moves(P(.1, .7), [{ t: .2, d: 1, x: cx - q.w * .25, y: cy + 3, bend: -.1 }, { t: 1.2, d: 1.1, x: cx + q.w * .3, y: cy }, { t: 2.6, d: 1.3, ...P(.1, .7), bend: .16 }]));
    case 'viewLabel': return loop(4.4, moves(away, [{ t: .2, d: 1, x: cx - q.w * .2, y: cy + q.h * .1, bend: -.12 }, { t: 1.1, d: 1.4, x: cx + q.w * .22, y: cy - q.h * .1 }, { t: 2.9, d: 1.2, ...away, bend: .16 }]));
    case 'tooltip': return loop(3.8, moves(away, [{ t: .2, d: .9, x: cx - 3, y: cy + 5, bend: -.1 }, { t: 1.2, d: 1, x: cx + 5, y: cy + 3 }, { t: 2.4, d: 1.1, ...P(.84, .66), bend: .1 }, { t: 3, d: .8, ...away }]));
    case 'tiltCard': return (t) => ({ x: cx + q.w * .4 * Math.cos(t * TAU / 3.8), y: cy + q.h * .36 * Math.sin(t * TAU / 3.8 + .4), down: false });
    case 'clickRipple': case 'clickBurst': return loop(3.9, moves(P(.27, .6), [{ t: .55, d: .8, ...P(.7, .34), bend: -.1 }, { t: 1.8, d: .8, ...P(.56, .64), bend: .12 }, { t: 3, d: .8, ...P(.27, .6), bend: .1 }], [[.35], [1.45], [2.7]]));
    case 'holdToFill': return loop(3.6, moves(P(.36, .56), [{ t: 1.9, d: 1, ...P(.62, .4), bend: .12 }, { t: 2.6, d: 1, ...P(.36, .56), bend: .12 }], [[.35, 1.5]]));
    case 'dragSelect': { const l = e.targets, a = l[0], z = l[l.length - 1], s = z.x + z.w - a.x; return loop(4.2, moves({ x: a.x - 12, y: a.y - 10 }, [{ t: .4, d: 1.6, x: a.x + s * .82, y: z.y + z.h + 9 }, { t: 2.9, d: 1.1, x: a.x - 12, y: a.y - 10, bend: .16 }], [[.3, 2]])); }
    case 'textSelect': return loop(4.4, moves({ x: q.x - 1, y: cy + 2 }, [{ t: .5, d: 1.3, x: q.x + q.w + 1, y: cy + 3 }, { t: 2.5, d: .7, x: cx, y: cy + 20 }, { t: 3.2, d: .9, x: q.x - 1, y: cy + 2 }], [[.35, 1.6]]));
    case 'magnifier': return (t) => ({ x: cx + q.w * .4 * Math.sin(t * TAU / 5), y: cy + 7 * Math.sin(t * 2 * TAU / 5), down: false });
    case 'spotlight': case 'invertCircle': return (t) => ({ x: cx + (q ? q.w * .55 : w * .3) * Math.sin(t * TAU / 4.4), y: cy + 6 * Math.sin(t * 2 * TAU / 4.4 + .6), down: false });
    case 'rubberBand': return (t) => ({ x: w * (.56 + .28 * Math.sin(t * TAU / 3.6)), y: h * (.5 + .22 * Math.sin(t * 2 * TAU / 3.6)), down: false });
    case 'crosshair': return wander(6.4, .28, .16, .5);
    case 'lagRing': case 'dotRing': case 'orbitDots': case 'textRing': case 'headingArrow': return wander(4.4, .27, .17);
    case 'repelDots': case 'gridBulge': case 'compassField': return wander(5.2, .32, .2);
    default: return wander(3.7);
  }
}
