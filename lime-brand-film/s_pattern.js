// Frames 847-920: two chains of the mark slide in, then the camera pulls back to the whole wall of brand pieces.
import { g, W, H, WARM, key, keys, full, box, group, clip, poly, plate, fillPoly, rr, cl, seg, smooth } from './kit.js';
import { CHAIN } from './brand.js';
import { quads, homography, map } from './warp.js';
import { TILE_LIST, TW, TH, patternPaper } from './tiles.js';
import * as T from './times.js';
const L = -35, R = 1345, TOP = -224, MID = 361, BOT = 946; // the coloured part of the pattern tile, in units of frame 886
const chain = (x, y, c) => group(() => { g.translate(x, y); poly(CHAIN); g.fillStyle = c; g.fill(); });
const DARK = '#050002';

function chains(f) {
  box(WARM, L - 20, TOP - 20, R - L + 40, BOT - TOP + 40);
  clip(() => { g.beginPath(); g.rect(L - 20, TOP - 20, R - L + 40, MID - TOP + 20); }, () => chain(key(f, T.CHAIN_TOP) + 22, MID - 93 - 411, DARK));
  clip(() => { g.beginPath(); g.rect(L - 20, MID, R - L + 40, BOT - MID + 20); }, () => {
    const x = key(f, T.LOW_BLACK), s = 60, q = g.createLinearGradient(x, 400, x + s, 400 + s * .42); // slanted black front
    q.addColorStop(0, 'rgb(5 0 2 / 0)'); q.addColorStop(.5, 'rgb(5 0 2 / .5)'); q.addColorStop(1, DARK); g.fillStyle = q; g.fillRect(L - 20, MID, R - L + 40, BOT - MID + 20); chain(key(f, T.CHAIN_LOW), MID + 87, WARM);
  });
}
export function pattern(f) { chains(f); }

// flat wall units <-> frame 886 units
const U = (u) => R + (u - TW) * 1.767, V = (v) => MID + (v - TH / 2) * 1.625;
const patternTile = () => plate('tile-pattern', TW, TH, 1.6, () => { rr(0, 0, TW, TH, 34); g.clip(); patternPaper(); g.transform(1 / 1.767, 0, 0, 1 / 1.625, TW - R / 1.767, TH / 2 - MID / 1.625); clip(() => { g.beginPath(); g.rect(L, TOP - 30, R - L + 30, BOT - TOP + 60); }, () => chains(900)); });
export function wall(frame) {
  const f = frame + .45 * smooth(seg(frame, 892.5, 895.5)) * (1 - smooth(seg(frame, 899, 904))); // the filmed pull-back peaks slightly early
  full('#060103');
  const q = keys(f, T.CAM_WALL), [u0, v0, u1, v1] = T.WALL_RECT, h = homography([[q[0], q[1]], [q[2], q[3]], [q[4], q[5]], [q[6], q[7]]]);
  const P = (u, v) => map(h, (u - u0) / (u1 - u0), (v - v0) / (v1 - v0));
  const flat = f < 898.4, list = [];
  for (const [col, row, draw, id] of TILE_LIST) {
    const x = col * (TW + 67.4), y = (row - 2) * (TH + 68), c = [P(x, y), P(x + TW, y), P(x + TW, y + TH), P(x, y + TH)];
    if (Math.max(...c.map((p) => p[0])) < -30 || Math.min(...c.map((p) => p[0])) > W + 30 || Math.max(...c.map((p) => p[1])) < -30 || Math.min(...c.map((p) => p[1])) > H + 30) continue;
    if (id === 'pattern') { if (!flat) list.push([patternTile(), c]); continue; }
    list.push([plate(`tile-${id}`, TW, TH, 1.4, () => { rr(0, 0, TW, TH, 34); g.clip(); draw(); }), c]);
  }
  if (list.length) quads(list);
  if (flat) { // close up the pattern tile is drawn as shapes, so its edges stay sharp
    const a = P(0, 0), b = P(TW, 0), c = P(0, TH), sx = (b[0] - a[0]) / (U(TW) - U(0)), sy = (c[1] - a[1]) / (V(TH) - V(0));
    group(() => { g.transform(sx, 0, 0, sy, a[0] - U(0) * sx, a[1] - V(0) * sy); rr(U(0), V(0), U(TW) - U(0), V(TH) - V(0), 58); g.clip(); box('#fdfcff', U(0), V(0), L - U(0) + 1, V(TH) - V(0)); clip(() => { g.beginPath(); g.rect(L, TOP, R - L + 30, BOT - TOP); }, () => chains(f)); });
  }
}
