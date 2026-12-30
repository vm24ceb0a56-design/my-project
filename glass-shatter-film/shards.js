import * as THREE from './vendor/three.module.js';
import { POINTS, SHARDS, THICK, REST_Z, MOVE, TURN } from './data-shards.js';
import { PANEL } from './data-panel.js';
import { KIND, FOCAL, screen, mix } from './soup.js';
export const BREAK = 2.6333;
const ease = ([start, share, fast, slow], t) => 1 - (1 - start) * (share * Math.exp(-fast * t) + (1 - share) * Math.exp(-slow * t));
const UNIT = [.5, .5, .5, 40, 40, 80];
const ORDER = [2, 1, 20, 18, 19, 3, 4, 5, 6, 8, 7, 12, 13, 11, 9, 10, 17, 16, 15]; // back to front
const CLIP = 1; // the reference cuts the side faces at x 77 and 642
const softplus = (x) => Math.log(1 + Math.exp(x * 5)) / 5;
const LIST = ORDER.map((id) => {
  const s = SHARDS.find((q) => q.id === id), pts = s.v.map((k) => POINTS[k]), c = [0, 1].map((d) => pts.reduce((a, p) => a + p[d], 0) / pts.length);
  const local = pts.map((p) => [p[0] - c[0], p[1] - c[1]]);
  return { ...s, c_: s.c, c, local, tris: THREE.ShapeUtils.triangulateShape(local.map((p) => new THREE.Vector2(...p)), []).flat() };
});
const euler = new THREE.Vector3(), quat = new THREE.Quaternion(), v3 = new THREE.Vector3();

export function drawShards(soup, t) { const past = Math.max(0, t - BREAK), m = ease(MOVE, past), r = ease(TURN, past); for (const s of LIST) drawShard(soup, s, m, r); }

function drawShard(soup, s, m, r) {
  const pose = UNIT.map((u, i) => { const e = i < 3 ? r : m, q = e * (1 - e); return (s.c_[0][i] * e + s.c_[1][i] * q + s.c_[2][i] * q * (1 - 2 * e)) * u; });
  euler.set(pose[0], pose[1], pose[2]); const ang = euler.length(); quat.setFromAxisAngle(ang ? euler.normalize() : euler.set(0, 0, 1), ang);
  const at = (p, z) => { v3.set(p[0], p[1], z).applyQuaternion(quat); return [v3.x + s.c[0] + pose[3], v3.y + s.c[1] + pose[4] + PANEL.cy, v3.z + REST_Z + pose[5]]; };
  const front = s.local.map((p) => at(p, THICK / 2)), back = s.local.map((p) => at(p, -THICK / 2)), [A, B] = faceLight(s.ramp, m);
  for (const i of s.tris) soup.vertex(front[i], s.local[i], A, B, KIND.shard, 1);
  const n = front.length, inside = polygonSign(front.map(screen));
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, side = s.side[i] || [.3, 0, 0, 0, 0], bar = s.notch[i], cuts = bar ? 24 : 4, a = screen(front[i]), b = screen(front[j]), d = screen(back[i]), len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const wide = ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])) / len * inside; // > 0: seen through the face, < 0: beside it
    const plain = (u) => Math.min(1, Math.max(.02, side[0] + side[1] * m + (side[2] + side[3] * m) * (u - .5) + side[4] * ((u - .5) ** 2 - .08)));
    const lum = (u) => plain(u) * (bar ? 1 - bar[3] * Math.exp(-(((u - bar[0] - bar[1] * (m - .8)) / (bar[2] + .01)) ** 4)) : 1);
    for (let k = 0; k < cuts; k++) { const u = k / cuts, w = (k + 1) / cuts; soup.quad(mix(front[i], front[j], u), mix(back[i], back[j], u), mix(front[i], front[j], w), mix(back[i], back[j], w), lum(u), lum(w), 1, CLIP); }
    const mean = plain(.5); // hairline where face and side meet: dark beside a bright side, pale beside a dark one
    if (Math.abs(wide) < 3) soup.line(front[i], front[j], 1.5, .1, .6 * (1 - Math.abs(wide) / 3)); // still a crack
    if (Math.abs(wide) > 3 && mean > .4 && wide < 0) soup.line(front[i], front[j], .9, .2, .6);
    else if (mean < .4 && Math.abs(wide) > 3) soup.line(front[i], front[j], .8, .5, .22);
  }
}
// Light ramp over a face at progress e: dark -> plateau -> bright across a slowly turning direction.
function faceLight(ramp, e) {
  if (!ramp) return [[0, -9, 1, 0], [1, .12, .12, .12]];
  const f = ramp.map((c) => c[0] + c[1] * e + c[2] * 2 * e * (1 - e));
  return [[f[0], f[1], softplus(f[2]) + .03, softplus(f[3])], [softplus(f[4]) + .02, f[5], f[6], f[7]]];
}
const polygonSign = (p) => Math.sign(p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0));
