// Which picture and which overlay belongs to each shot (frames 124-686).
import { layer, track } from './kit.js';
import { drawPlate, plate } from './plates.js';
import { snap } from './glitch.js';
import * as a from './over_a.js';
import * as b from './over_b.js';
import { front } from './over_c.js';
const OVER = { side: a.side, mech: a.mech, top: a.top, dial: a.dial, tool: a.tool, dock: a.dock, pull: b.pull, arms: b.arms, lens: b.lens };
// how far the outgoing arm sits from its plate in the film (measured)
const SHIFT = [[520, [-296, 124]], [522, [-270, 114]], [524, [-246, 104]], [526, [-224, 94]], [528, [-206, 87]], [530, [-184, 78]]];
const STRETCH = 1.5, TILT = -.397; // the film's band is longer between module and lens: stretch it along its own axis
/** The outgoing arm at its place in the film; its own background fills what the shift uncovers. */
async function oldArm(g, f) {
  const p = await plate('arm_a', f); if (!p) return drawPlate(g, 'arm_a', f);
  const [dx, dy] = track(SHIFT, f), ex = 425 + 1.5 * (f - 520), ey = 336 - .7 * (f - 520), c = Math.cos(TILT), s = Math.sin(TILT), far = 1600;
  const half = (side) => { g.beginPath(); for (const [u, v] of [[0, -far], [side * far, -far], [side * far, far], [0, far]]) g.lineTo(ex + u * c - v * s, ey + u * s + v * c); g.closePath(); g.clip(); };
  g.drawImage(p, 24, 24, 8, 8, 0, 0, 1280, 720); g.save(); g.translate(dx, dy); g.save(); half(1); g.translate(ex, ey); g.rotate(TILT); g.scale(STRETCH, 1); g.rotate(-TILT); g.translate(-ex, -ey); g.drawImage(p, 0, 0, 1280, 720); g.restore();
  g.save(); half(-1); g.drawImage(p, 0, 0, 1280, 720); g.restore(); g.restore();
}
// From 529 on, the left side is the new view itself, running late in 80 px tiles: least next to the module, most at the edge.
const LAG = [[529, [-180, 79]], [530, [-165, 72]], [531, [-149, 64]], [532, [-136, 55]], [533, [-123, 48]], [535, [-85, 34]], [538, [-38, 15]], [540, [-24, 9]], [542, [-13, 5]], [545, [-5, 2]], [549, [0, 0]]];
const SHARE = [1, .92, .74, .24], TILE = 80;
async function lateTiles(g, f) {
  const p = await plate('arm_b', f), [dx, dy] = track(LAG, f); if (!p) return;
  SHARE.forEach((share, col) => {
    if (col === 3 && f < 532) return;
    for (let row = 0; row < 9; row++) {
      const k = share * (f < 533 ? 1 : 1 - .12 * ((row + col) % 2)); g.save(); g.beginPath(); g.rect(col * TILE, row * TILE, TILE, TILE); g.clip();
      g.drawImage(p, 24, 24, 8, 8, 0, 0, 1280, 720); g.drawImage(p, dx * k, dy * k, 1280, 720); g.restore();
    }
  });
}
const old = layer(); // full-size copy of the outgoing arm
export async function overlay(g, shot, f) {
  if (shot === 'swap') {
    if (f < 529) await oldArm(g, f); else { await drawPlate(g, 'arm_b', f); await lateTiles(g, f); }
    old.drawImage(g.canvas, 0, 0); const before = snap(g, 'a'); if (f < 529) await drawPlate(g, 'arm_b', f);
    return b.swap(g, f, before, snap(g, 'b'), old.c);
  }
  await drawPlate(g, shot, f);
  if (shot === 'front') return front(g, f, () => drawPlate(g, shot, f));
  OVER[shot]?.(g, f);
}
