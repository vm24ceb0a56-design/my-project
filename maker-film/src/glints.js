// What is left of the clear housing in the cut-out switch: broken light on an invisible shell, a ribbed pink column behind it.
// Everything is placed in millimetres on the shell's two visible faces and projected with the bake's own camera.
import { canvas, hash, lerp } from './kit.js';
import { toCanvas } from './filters.js';
const RAD = Math.PI / 180;
// same camera as `cut` in bake/scenes.cpp: 39 degrees round, 25 up, 150 mm away, rolled -.02
export function camera(w, h, fov, atZ, az = 39, el = 25, roll = -.02) {
  const a = az * RAD, e = el * RAD, R = 150, eye = [Math.cos(a) * Math.cos(e) * R, Math.sin(a) * Math.cos(e) * R, Math.sin(e) * R + atZ], F = [-Math.cos(a) * Math.cos(e), -Math.sin(a) * Math.cos(e), -Math.sin(e)];
  let r = [-Math.sin(a), Math.cos(a), 0], u = [-Math.cos(a) * Math.sin(e), -Math.sin(a) * Math.sin(e), Math.cos(e)]; const c = Math.cos(roll), s = Math.sin(roll); [r, u] = [r.map((v, i) => v * c + u[i] * s), u.map((v, i) => v * c - r[i] * s)];
  const k = Math.tan(fov * RAD / 2) * 2 / h, dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  return (x, y, z) => { const d = [x - eye[0], y - eye[1], z - eye[2]], t = dot(d, F); return [w / 2 + dot(d, r) / t / k, h / 2 - dot(d, u) / t / k]; };
}
// left face: v runs along y; right face: v runs along x. z is height
const onLeft = (v, z) => [lerp(6.9, 4.0, (z - 1) / 5.3), v, z], onRight = (v, z) => [v, lerp(6.9, 3.6, (z - 1) / 5.3), z];
const onColumn = (v, z) => onLeft(v + (6.3 - z) * .36, z); // stands upright instead of leaning with the face
const L = 'L', R = 'R', C = 'C', PINK = [214, 142, 130], ASH = [112, 104, 102], ROSE = [168, 100, 92], CLAY = [104, 88, 80], DIM = [70, 64, 63];
// [face, colour at the top, colour at the foot, corners v,z ...]
const PIECES = [
  [L, PINK, ROSE, -3.0, 6.1, -1.3, 6.1, -1.25, 5.2, -2.6, 5.2], [L, DIM, ASH, -2.5, 4.6, -1.9, 4.4, -1.6, 3.4, -.9, 3.2, -1.0, 2.6, -3.1, 2.9, -3.0, 3.4, -2.6, 3.5],
  [C, PINK, CLAY, -.9, 6.1, .8, 6.1, .8, 1.3, -.3, 1.4, -.8, 2.6], [C, PINK, CLAY, 1.0, 6.0, 3.0, 5.5, 2.5, 2.0, 1.05, 1.3],
  [L, ASH, DIM, -5.6, 2.5, -5.2, 2.55, -5.3, 2.2, -5.7, 2.2], [L, ASH, DIM, -5.0, 3.2, -4.5, 3.1, -4.6, 2.9], [L, CLAY, DIM, -3.9, 1.9, -1.6, 1.75, -1.6, 1.5, -3.8, 1.55], [L, ROSE, CLAY, -1.2, 1.35, 1.5, 1.2, 1.4, 1.0, -1.0, 1.1],
  [L, ASH, DIM, 1.9, 1.3, 3.6, 1.2, 3.5, 1.0, 1.9, 1.05], [L, ASH, DIM, 4.3, 1.55, 5.0, 1.75, 5.1, 1.35, 4.5, 1.2], [L, ROSE, ASH, 5.6, 1.5, 6.1, 1.55, 6.0, 1.1], [L, ASH, DIM, -5.6, 1.35, -4.4, 1.3, -4.4, 1.1, -5.5, 1.1],
  [R, PINK, ROSE, 4.0, 5.6, 3.5, 5.7, 4.6, 2.4, 5.0, 2.3], [R, PINK, ROSE, 3.0, 5.6, 2.5, 5.5, 2.5, 3.4, 3.0, 4.4], [R, ROSE, ASH, 3.4, 3.2, 3.1, 3.2, 3.4, 1.7, 3.7, 1.7],
  [R, PINK, ROSE, 2.1, 5.2, -1.4, 5.9, -1.8, 5.5, 1.6, 4.6], [R, ASH, DIM, 1.5, 4.4, -2.0, 5.1, -2.2, 3.9, 1.3, 3.0], [R, ROSE, CLAY, 1.6, 4.4, 1.3, 4.4, 1.2, 2.7, 1.5, 2.6], [R, CLAY, DIM, 2.4, 1.9, -1.9, 2.0, -1.9, 1.6, 2.3, 1.5],
  [R, PINK, ASH, -3.0, 6.2, -3.7, 6.25, -4.2, 4.6, -3.9, 4.6], [R, PINK, ROSE, -1.9, 6.3, -2.7, 6.3, -2.6, 5.9, -2.0, 5.9], [R, ASH, DIM, -4.3, 4.2, -4.6, 4.2, -4.9, 2.6, -4.5, 2.5], [R, ASH, DIM, -5.2, 2.2, -5.9, 2.2, -5.7, 1.9],
  [R, DIM, ASH, -3.0, 1.5, -4.6, 1.5, -4.5, 1.2, -3.1, 1.2], [R, DIM, DIM, 4.6, 1.5, 3.2, 1.6, 3.4, 1.3, 4.5, 1.2],
];
const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export function glints(img, { fov, atZ, top = 9, az = 39, roll = -.02 }) { // `top`: nothing is drawn above this height (hidden by the cap)
  const c = toCanvas(img), w = c.width, h = c.height, P = camera(w, h, fov, atZ, az, 25, roll), at = (face, v, z) => P(...({ L: onLeft, R: onRight, C: onColumn })[face](v, z)), k = w / 900;
  const lay = canvas(w, h), q = lay.getContext('2d'); q.lineJoin = 'round';
  PIECES.forEach(([face, a, b, ...p], n) => {
    const pts = []; for (let i = 0; i < p.length; i += 2) pts.push(at(face, p[i], Math.min(top, p[i + 1])));
    const ys = pts.map((t) => t[1]), g = q.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys)); g.addColorStop(0, rgb(a, .95)); g.addColorStop(.32, rgb(a.map((v, i) => (v + b[i]) / 2), .95)); g.addColorStop(1, rgb(b, .9));
    q.fillStyle = g; q.beginPath(); // edges chewed a little so no piece is a clean polygon
    pts.forEach((t, i) => { const u = pts[(i + 1) % pts.length]; for (let s = 0; s < 1; s += .125) { const j = (hash(n * 40 + i * 8 + s * 8, 5) - .5) * 4.5 * k; q.lineTo(lerp(t[0], u[0], s) + j, lerp(t[1], u[1], s) + j * .7); } }); q.closePath(); q.fill();
    q.strokeStyle = rgb(a.map((v) => Math.min(255, v + 34)), .35); q.lineWidth = 1.1 * k; q.stroke();
  });
  // ribs of the coil showing through the column
  for (let i = 0; i < 9; i++) for (const [x0, x1] of [[-.55, .75], [1.05, 2.8]]) { const z = 4.7 - i * .36, A = at(C, x0, z), B = at(C, x1, z), M = at(C, (x0 + x1) / 2, z - .20); q.lineWidth = 1.7 * k; q.strokeStyle = 'rgba(24,14,12,.75)'; q.beginPath(); q.moveTo(...A); q.quadraticCurveTo(...M, ...B); q.stroke(); q.lineWidth = 1 * k; q.strokeStyle = `rgba(226,196,184,${.25 + .35 * hash(i, 3)})`; q.beginPath(); q.moveTo(A[0], A[1] + 2.6 * k); q.quadraticCurveTo(M[0], M[1] + 2.6 * k, B[0], B[1] + 2.6 * k); q.stroke(); }
  for (const v of [1.75]) { const A = at(C, v, 5.6), B = at(C, v, 1.6); q.strokeStyle = 'rgba(10,6,6,.55)'; q.lineWidth = 1.6 * k; q.beginPath(); q.moveTo(...A); q.lineTo(...B); q.stroke(); }
  // black gashes along the faces, then crumbs of light near the foot
  q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 70; i++) { const f = hash(i, 11) < .45 ? L : R, v = -5 + 10 * hash(i, 12), z = 1.2 + 5 * hash(i, 13), A = at(f, v, z), B = at(f, v + (hash(i, 14) - .3) * 2.4, z + (hash(i, 15) - .5) * .5); q.lineWidth = (1 + 4 * hash(i, 16) ** 2) * k; q.strokeStyle = '#000'; q.beginPath(); q.moveTo(...A); q.lineTo(...B); q.stroke(); }
  q.globalCompositeOperation = 'source-over'; for (let i = 0; i < 90; i++) { const f = hash(i, 21) < .5 ? L : R, z = 1.05 + 1.9 * hash(i, 22) ** 2, A = at(f, -6.4 + 12.8 * hash(i, 23), z), s = (1.2 + 6 * hash(i, 24) ** 3) * k; q.fillStyle = rgb(hash(i, 25) < .4 ? ROSE : ASH, .35 + .5 * hash(i, 26)); q.beginPath(); q.ellipse(A[0], A[1], s * 1.7, s * .7, f === L ? .3 : -.45, 0, 7); q.fill(); }
  const o = c.getContext('2d'); o.filter = `blur(${.5 * k}px)`; o.globalCompositeOperation = 'source-atop'; o.drawImage(lay, 0, 0); return c;
}
// the cap is open on top: soft holes left and right of a black well
export function openCap(c) {
  const w = c.width, h = c.height, q = c.getContext('2d'), blob = (p, r) => { q.filter = `blur(${r * w}px)`; q.beginPath(); p.forEach(([x, y]) => q.lineTo(x * w, y * h)); q.closePath(); q.fill(); };
  q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#000'; blob(CAP.well, .008); q.globalCompositeOperation = 'destination-out'; blob(CAP.left, .007); blob(CAP.right, .009); q.filter = 'none'; q.globalCompositeOperation = 'source-over'; return c;
}
const CAP = { well: [[.265, .225], [.45, .165], [.70, .205], [.545, .275], [.42, .27]], left: [[.255, .224], [.43, .162], [.50, .172], [.44, .225], [.36, .266]], right: [[.60, .188], [.70, .205], [.63, .238]] };
