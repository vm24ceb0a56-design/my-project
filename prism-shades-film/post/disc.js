// A small turned steel disc seen at any tilt, with the film's own mark: two bent bars that face each other.
import { layer } from './kit.js';
const FACE = 200, faces = {};
/** The mark, centred on 0,0 for a disc of radius 1. */
export function mark(g) { for (const s of [1, -1]) { g.beginPath(); g.moveTo(s * .16, -.68); g.lineTo(s * .16, -.2); g.quadraticCurveTo(s * .16, -.0, s * .36, .0 + s * .1); g.lineTo(s * .7, s * .1 + .16); g.lineWidth = .2; g.lineCap = 'butt'; g.lineJoin = 'round'; g.stroke(); } }
function face(kind) {
  if (faces[kind]) return faces[kind]; const g = layer(FACE * 2, FACE * 2); g.translate(FACE, FACE); g.scale(FACE, FACE); const violet = kind === 'violet', q = g.createConicGradient(.4, 0, 0);
  (violet ? ['#e9b6df', '#b06cb0', '#f3cfe8', '#8f5f96', '#e9b6df'] : ['#8f9094', '#55565a', '#77787c', '#4c4d51', '#98999d', '#5c5d61', '#8f9094']).forEach((c, i, l) => q.addColorStop(i / (l.length - 1), c));
  g.fillStyle = '#d8d8dc'; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.fillStyle = q; g.beginPath(); g.arc(0, 0, .9, 0, 7); g.fill();
  if (violet) { g.fillStyle = '#55304f'; g.beginPath(); g.arc(0, 0, .2, 0, 7); g.fill(); g.strokeStyle = 'rgba(60,30,60,.7)'; g.lineWidth = .07; g.beginPath(); g.arc(0, 0, .58, .3, 2.1); g.stroke(); g.beginPath(); g.arc(0, 0, .58, 3.4, 5.2); g.stroke(); } else { g.strokeStyle = 'rgba(214,214,218,.95)'; g.rotate(.6); g.scale(.8, .8); mark(g); }
  return (faces[kind] = g.c);
}
/** ratio: how open the ellipse is; angle: direction the front face looks to; depth: rim thickness when seen edge-on. */
export function drawDisc(g, x, y, r, ratio, angle, depth, kind = 'steel') {
  const d = depth * Math.sqrt(Math.max(0, 1 - ratio * ratio)); g.save(); g.translate(x, y); g.rotate(angle);
  const q = g.createLinearGradient(0, -r, 0, r); [[0, '#c9cace'], [.12, '#1a1a1c'], [.3, '#e8e8ec'], [.42, '#2a2a2d'], [.62, '#0e0e10'], [.78, '#b9babf'], [.9, '#222'], [1, '#d8d8dc']].forEach(([p, c]) => q.addColorStop(p, c));
  g.fillStyle = q; g.beginPath(); g.ellipse(-d / 2, 0, r * ratio, r, 0, Math.PI / 2, Math.PI * 1.5); g.lineTo(d / 2, -r); g.ellipse(d / 2, 0, r * ratio, r, 0, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill();
  g.fillStyle = 'rgba(235,235,240,.8)'; g.fillRect(-.9, -r * .96, 1.6, r * 1.92);
  g.translate(d / 2, 0); g.scale(ratio * r / FACE, r / FACE); g.rotate(-angle); g.drawImage(face(kind), -FACE, -FACE); g.restore();
}
