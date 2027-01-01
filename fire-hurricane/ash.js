// Burning paper: flakes torn off the fire, tumbling and flickering on the wind in three depths. Closed form, so any moment can be drawn on its own.
import { BOOM, COLLAPSE, DUR, cl, seg, ss, lerp, axis } from './timeline.js';
const TAU = Math.PI * 2, rnd = (n) => { const x = Math.sin(n * 91.7 + 11.3) * 24634.6345; return x - Math.floor(x); };
// The whirl carries everything round while the fire burns, then runs down; the wind takes over.
const spin = (t) => { const a = Math.min(t, COLLAPSE) - BOOM, b = Math.max(0, t - COLLAPSE); return 1.9 * a + 1.5 * (1 - Math.exp(-b * 1.25)); };
const wind = (t) => .045 * (t - BOOM) + .16 * Math.max(0, t - COLLAPSE) ** 1.5;
// [how many, first born, last born, life, size, spread, depth, softness, brightness]
const LAYERS = [
  { n: 210, from: BOOM + .05, to: 8.5, life: [1.7, 3.2], size: [.0035, .0085], reach: [.35, 1.15], z: [-.85, -.35], soft: .1, dim: .85, seed: 0 },
  { n: 250, from: BOOM + .02, to: 8.5, life: [1.7, 3.4], size: [.006, .024], reach: [.18, .8], z: [-.3, .3], soft: .03, dim: 1, seed: 2000 },
  { n: 34, from: BOOM + .1, to: 8.4, life: [1.7, 3], size: [.018, .042], reach: [.35, .75], z: [.42, .62], soft: .34, dim: 1, seed: 4000 }];
export function drawAsh(B, t) {
  B.begin();
  for (const L of LAYERS) for (let i = 0; i < L.n; i++) { const r = (k) => rnd(L.seed + i * 13 + k), burst = i % 4 === 0; // one in four leaves with the blast itself
    const b = burst ? L.from + .12 * r(1) : lerp(L.from + .3, L.to, (i + r(1)) / L.n), life = lerp(...L.life, r(2)) * (burst ? 1.25 : 1), age = t - b, q = age / life; if (q <= 0 || q >= 1) continue;
    const R = .06 + lerp(...L.reach, r(3)) * (1 - Math.exp(-age * (burst ? 3.2 : 1.1))), a = r(4) * TAU + spin(t) * (.6 + .5 * r(5)) + (burst ? 0 : .3 * q), lift = lerp(.08, .24, r(6)), y0 = burst ? .1 + .5 * r(7) : .03 + .6 * r(7) ** 1.4, w = 1.6 + 2.6 * r(8), ph = r(9) * TAU;
    const c = axis(cl(y0, 0, 1.4), t), x = c[0] * (1 - q) + Math.cos(a) * R + wind(t) * (.5 + r(10)) * Math.min(1, age) + .02 * Math.sin(w * t + ph) + .011 * Math.sin(w * 2.3 * t + ph * 2);
    const y = y0 + lift * age + .018 * Math.sin(w * 1.4 * t + ph * 1.7) - .03 * q * q, z = lerp(...L.z, r(11)) + (L.seed === 2000 ? .12 * Math.sin(a) : 0); if (y < .008) continue;
    const flick = .8 + .42 * Math.sin(t * (9 + 9 * r(12)) + ph) * Math.sin(t * (5 + 4 * r(13)) + ph * 3), heat = flick * (1 - .8 * ss(seg(q, .4, 1))) * (.8 + .4 * r(14)), alpha = Math.min(1, age * 14) * (1 - ss(seg(q, .8, 1))) * (1 - ss(seg(t, DUR - .5, DUR)) * .85);
    const turn = Math.abs(Math.sin(t * w * 1.3 + ph)), size = lerp(...L.size, r(15) ** 2.2) * (1 - .35 * q);
    B.quad([x, y, z], size, ph + t * (w - 2.6) * .9 + .5 * Math.sin(w * t + ph), [heat * L.dim, alpha * (L.soft > .2 ? .75 : 1), L.soft], q, L.seed + i, .22 + .7 * turn); }
  B.end();
}
