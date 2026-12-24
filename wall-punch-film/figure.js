// The fighter: joints on the 245 x 158 grid, drawn as limbs with an ink outline. Original character: round head, tuft, long scarf.
import { X, Y, KX, INK, CRIMSON, mix, brush, rng } from './kit.js';
// head, neck, hip, back arm (shoulder elbow hand), front arm, back leg (hip knee foot), front leg
const P = (head, neck, hip, a, b, c, d) => ({ head, neck, hip, a, b, c, d });
export const POSE = {
  stand: P([76, 66], [75, 78], [74, 112], [[65, 83], [58, 101], [55, 117]], [[86, 83], [92, 101], [93, 117]], [[69, 113], [65, 136], [60, 164]], [[80, 113], [87, 136], [92, 164]]),
  look: P([82, 66], [79, 78], [76, 112], [[71, 83], [65, 101], [66, 118]], [[87, 83], [92, 101], [96, 116]], [[71, 113], [66, 136], [60, 164]], [[81, 113], [88, 136], [92, 164]]),
  lean: P([93, 69], [87, 80], [75, 113], [[80, 85], [73, 103], [73, 120]], [[91, 86], [92, 104], [97, 119]], [[71, 114], [64, 137], [55, 164]], [[80, 114], [89, 137], [93, 164]]),
  reach: P([103, 77], [92, 86], [71, 111], [[82, 88], [70, 103], [80, 113]], [[92, 92], [96, 107], [109, 116]], [[67, 113], [62, 137], [56, 164]], [[76, 113], [90, 135], [96, 164]]),
  grip: P([105, 79], [93, 87], [70, 113], [[80, 89], [63, 103], [72, 115]], [[93, 93], [101, 108], [86, 110]], [[67, 115], [58, 138], [48, 164]], [[76, 115], [89, 136], [96, 164]]),
  coil: P([90, 89], [77, 93], [56, 113], [[68, 94], [44, 97], [58, 110]], [[78, 98], [92, 110], [72, 113]], [[52, 115], [38, 138], [18, 164]], [[60, 115], [84, 133], [98, 164]]),
  strike: P([53, 88], [48, 99], [42, 126], [[40, 102], [22, 108], [30, 119]], [[55, 102], [76, 103], [97, 101]], [[37, 127], [18, 141], [2, 164]], [[48, 127], [71, 137], [84, 164]]),
  draw: P([80, 90], [73, 100], [62, 126], [[66, 102], [46, 102], [26, 106]], [[78, 103], [90, 112], [79, 119]], [[57, 127], [38, 142], [22, 164]], [[67, 127], [92, 138], [96, 164]]),
  buried: P([210, 93], [203, 102], [184, 116], [[196, 102], [179, 92], [166, 100]], [[205, 105], [221, 106], [238, 104]], [[180, 118], [170, 139], [152, 164]], [[189, 118], [207, 137], [207, 164]]),
  pull: P([224, 84], [216, 94], [203, 118], [[209, 96], [192, 99], [196, 114]], [[218, 98], [222, 113], [211, 121]], [[199, 119], [190, 140], [180, 164]], [[207, 119], [214, 140], [214, 164]]),
  rise: P([222, 74], [217, 85], [209, 117], [[211, 89], [204, 106], [205, 122]], [[222, 90], [226, 106], [222, 121]], [[205, 118], [198, 140], [190, 164]], [[213, 118], [219, 140], [221, 164]]),
  after: P([209, 72], [207, 84], [205, 117], [[198, 88], [194, 106], [194, 122]], [[215, 89], [220, 106], [217, 122]], [[201, 118], [196, 140], [188, 164]], [[209, 118], [214, 140], [215, 164]]),
};
const blend = (a, b, k) => Array.isArray(a) ? a.map((v, i) => blend(v, b[i], k)) : mix(a, b, k);
export const between = (p, q, k) => Object.fromEntries(Object.keys(p).map((n) => [n, blend(p[n], q[n], k)]));

function limb(g, pts, w0, w1, ink, body, line) { // outline first, then the body colour, so parts of one limb melt together
  const q = pts.map(([x, y]) => [X(x), Y(y)]);
  for (const [c, grow] of [[ink, line], [body, 0]]) { g.fillStyle = g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < q.length - 1; i++) { const n = 8; for (let k = 0; k < n; k++) { const a = (i + k / n) / (q.length - 1), b = k / n, e = (k + 1) / n; g.lineWidth = mix(w0, w1, a) + grow * 2 * (.75 + .5 * Math.sin(a * 5 + i)); g.beginPath(); g.moveTo(mix(q[i][0], q[i + 1][0], b), mix(q[i][1], q[i + 1][1], b)); g.lineTo(mix(q[i][0], q[i + 1][0], e), mix(q[i][1], q[i + 1][1], e)); g.stroke(); } } }
}

/** body: fill colour; ink: line colour; boil: a number that changes a few times a second and redraws the lines; gale -1..1 blows the scarf */
export function fighter(g, pose, { body, trousers = '#26232b', ink = INK, boil = 0, gale = -.3, line = 5, scarf = CRIMSON, t = 0, alpha = 1 } = {}) {
  const r = rng(91 + boil), j = (p) => [p[0] + r(-.35, .35), p[1] + r(-.35, .35)], u = KX; g.save(); g.globalAlpha = alpha;
  const plain = ink !== INK || body === '#ffffff', legs = plain ? body : trousers, band = plain ? ink : scarf, [n, h] = [j(pose.neck), j(pose.hip)];
  const arm = (p, w) => { const q = p.map(j), [e, k] = [q[1], q[2]], d = Math.hypot(k[0] - e[0], k[1] - e[1]) || 1, ux = (k[0] - e[0]) / d, uy = (k[1] - e[1]) / d; limb(g, [q[0], q[1], [k[0] + ux * 1.5, k[1] + uy * 1.5]], w * u, 5.2 * u, ink, body, line); g.strokeStyle = band; g.lineCap = 'butt'; for (const o of [3.2, 5.4]) { g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(X(k[0] - ux * o - uy * 2.4), Y(k[1] - uy * o + ux * 2.6)); g.lineTo(X(k[0] - ux * o + uy * 2.4), Y(k[1] - uy * o - ux * 2.6)); g.stroke(); } g.fillStyle = ink; brush(g, X(k[0]), Y(k[1]) - 10, X(k[0] + ux * 4), Y(k[1] + uy * 4), 5, r); };
  arm(pose.a, 6.4); limb(g, pose.c.map(j), 9.5 * u, 5.4 * u, ink, legs, line); limb(g, pose.d.map(j), 9.5 * u, 5.4 * u, ink, legs, line);
  // tunic: wide at the shoulders, tied at the waist, a short skirt over the hips that moves with the wind
  const ax = h[0] - n[0], ay = h[1] - n[1], al = Math.hypot(ax, ay) || 1, vx = ax / al, vy = ay / al, at = (d, o) => [X(n[0] + vx * d - vy * o), Y(n[1] + vy * d + vx * o)], sway = gale * 3.4;
  g.beginPath(); g.moveTo(...at(1, -5)); g.quadraticCurveTo(...at(2, -11), ...at(8, -10.5)); g.quadraticCurveTo(...at(al * .6, -8), ...at(al - 6, -6.4)); g.lineTo(...at(al + 6, -9.5 - sway)); g.quadraticCurveTo(...at(al + 3.5, -sway), ...at(al + 6.5, 9 - sway)); g.lineTo(...at(al - 6, 6.4)); g.quadraticCurveTo(...at(al * .6, 8), ...at(8, 10.5)); g.quadraticCurveTo(...at(2, 11), ...at(1, 5)); g.closePath(); g.fillStyle = body; g.strokeStyle = ink; g.lineWidth = line * 2; g.lineJoin = 'round'; g.stroke(); g.fill();
  g.lineCap = 'butt'; g.strokeStyle = band; g.lineWidth = 3.4 * u; g.beginPath(); g.moveTo(...at(al - 6, -6.8)); g.lineTo(...at(al - 6, 6.8)); g.stroke(); g.lineCap = 'round';
  g.fillStyle = ink; brush(g, ...at(6, -3), ...at(al * .62, 2), 5, r, 8); brush(g, ...at(al * .3, 6), ...at(al * .6, 3), 4, r, 4);
  arm(pose.b, 6.8);
  const [hx, hy] = j(pose.head), tilt = Math.atan2(X(hx - n[0]), -Y(hy - n[1])); g.save(); g.translate(X(hx), Y(hy)); g.rotate(tilt);
  g.fillStyle = ink; g.beginPath(); g.ellipse(0, 0, 8.2 * u + line, 9.6 * u + line * .8, 0, 0, 7); g.fill(); g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, 8.2 * u, 9.6 * u, 0, 0, 7); g.fill();
  g.fillStyle = ink; g.beginPath(); g.moveTo(7.6 * u, -4.4 * u); for (const [px, py] of [[8.5, -10], [4, -9.4], [3 + gale * 4, -16], [-1, -11], [-4 + gale * 6, -16.5], [-5, -10.5], [-11 + gale * 6, -13], [-8, -6.5], [-13 + gale * 4, -6], [-8.4, -1]]) g.lineTo(px * u + r(-3, 3), py * u + r(-3, 3)); g.quadraticCurveTo(-4 * u, -6 * u, 7.6 * u, -4.4 * u); g.closePath(); g.fill(); brush(g, 2 * u, -1 * u, 7.6 * u, -2.2 * u, 6, r); g.restore();
  // scarf: a wrap at the neck and two tails that follow the wind
  g.fillStyle = scarf; g.beginPath(); g.ellipse(X(n[0]), Y(n[1] - 1), 8.4 * u, 3.8 * u, tilt, 0, 7); g.fill();
  for (const [len, dy, ph] of [[40, 5, 0], [31, 11, 1.7]]) { const up = [], dn = []; for (let i = 0; i <= 16; i++) { const p = i / 16, wave = Math.sin(p * 5 - t * 13 + ph) * p * 5 * Math.abs(gale) ** .5, x = n[0] - 5 + gale * len * p, y = n[1] + (1 - Math.abs(gale)) * len * .7 * p + dy * p * .5 + wave, w = (3.4 - 1.2 * p) * (1 - p ** 8 * .6); up.push([X(x), Y(y - w)]); dn.push([X(x), Y(y + w)]); } g.beginPath(); for (const q of [...up, ...dn.reverse()]) g.lineTo(...q); g.closePath(); g.fill(); g.strokeStyle = ink; g.lineWidth = line * .55; g.stroke(); }
  g.restore();
}
