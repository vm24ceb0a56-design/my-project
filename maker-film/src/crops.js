// The blue details shown in the Surface_ frames: thick lit rim, bare steel, rim with its nose pad, temple tip, temple edge.
import { canvas, hash } from './kit.js';
import { toCanvas, cloud } from './filters.js';
const BASE = '#041d63', MID = '#0a5fd8';
const scaled = (img) => { const c = toCanvas(img), q = c.getContext('2d'); q.scale(c.width / 1280, c.width / 1280); return [c, q]; };
const stroke = (q, d, w, col, blur = 0) => { q.filter = blur ? `blur(${blur}px)` : 'none'; q.strokeStyle = col; q.lineWidth = w; q.stroke(new Path2D(d)); q.filter = 'none'; };
const specks = (q, n, seed, at, r = 1.6) => { for (let i = 0; i < n; i++) { const [x, y, a] = at(hash(i, seed), hash(i, seed + 1)); q.fillStyle = `rgba(${120 + 130 * hash(i, seed + 2)},${190 + 60 * hash(i, seed + 2)},255,${a * (.3 + .7 * hash(i, seed + 3))})`; q.beginPath(); q.ellipse(x, y, r * (.4 + 1.6 * hash(i, seed + 4) ** 3), r * (.4 + .8 * hash(i, seed + 5) ** 2), hash(i, seed + 6) * 3, 0, 7); q.fill(); } };
// macro picture in blue, with the upper edge of the frame as a broad white band and dust flying off it (1280x720 units)
export function rimmed(img) {
  const [c, q] = scaled(img), edge = (x) => 72 + x * .468;
  specks(q, 1500, 41, (u, v) => { const x = 270 + u * 260, d = 3 - Math.log(1 - v * .97) * 24; return [x, edge(x) - 6 - d, Math.min(1, 1.2 - d / 90)]; }, 1.5);
  specks(q, 34, 51, (u, v) => { const x = 330 + u * 150; return [x, edge(x) - 22 - v * 70, 1]; }, 3.2);
  stroke(q, 'M250 190L540 326', 17, 'rgba(84,170,255,.55)', 3); stroke(q, 'M250 189L540 325', 9.5, '#eef8ff', .8); stroke(q, 'M250 203L540 339', 2.2, 'rgba(150,212,255,.9)', .5); return c;
}
export function bareSteel(img) { // the temple fills the crop but for one dark corner
  const [c, q] = scaled(img), g = q.createLinearGradient(960, 180, 1060, 360); [[0, '#5fb2ff'], [.18, '#e6f5ff'], [.38, '#f6fcff'], [.55, '#a4d6ff'], [.75, '#c4e6ff'], [1, '#4c9ef8']].forEach(([k, v]) => g.addColorStop(k, v));
  q.save(); q.clip(new Path2D('M900 232L960 196L1190 128V262L1000 348H900Z')); q.fillStyle = g; q.fillRect(880, 120, 330, 240); q.filter = 'blur(1.4px)';
  for (let i = 0; i < 60; i++) { const x = 890 + 240 * hash(i, 61), y = 180 + 170 * hash(i, 62), l = 40 + 120 * hash(i, 63); q.strokeStyle = hash(i, 64) < .5 ? 'rgba(255,255,255,.35)' : 'rgba(60,140,240,.28)'; q.lineWidth = 1 + 5 * hash(i, 65); q.beginPath(); q.moveTo(x, y); q.lineTo(x + l, y - l * .40); q.stroke(); }
  q.filter = 'none'; stroke(q, 'M946 258C985 258 1010 296 1100 291', 4, 'rgba(22,86,190,.85)', .7); stroke(q, 'M918 289C980 296 1040 292 1100 290', 3, 'rgba(40,110,214,.7)', .8); q.restore(); return c;
}
const sheet = (w, h, draw) => { const c = canvas(w * 2, h * 2), q = c.getContext('2d'); q.scale(2, 2); q.fillStyle = BASE; q.fillRect(0, 0, w, h); q.lineCap = 'round'; draw(q); return grain(c); };
function grain(c) { const q = c.getContext('2d'), d = q.getImageData(0, 0, c.width, c.height), p = d.data; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const i = (y * c.width + x) * 4, k = .93 + .14 * cloud(x * .02, y * .02) + .05 * (hash(x >> 1, y >> 1) - .5); p[i] *= k; p[i + 1] *= k; p[i + 2] *= Math.min(1.03, k); } q.putImageData(d, 0, 0); return c; }
export const rimCrop = () => sheet(175, 257, (q) => { // curved rim between two lenses, hinge of the nose pad at the lower right
  const lens = (d) => { q.fillStyle = MID; q.fill(new Path2D(d)); };
  lens('M0 33C34 47 58 70 67 108C75 146 70 205 65 257H0Z'); lens('M6 0C42 18 70 36 92 58C112 80 140 88 175 92V0Z');
  stroke(q, 'M0 33C34 47 58 70 67 108C75 146 70 205 65 257', 4, 'rgba(70,160,255,.6)', 2); stroke(q, 'M0 33C34 47 58 70 67 108C75 146 70 205 65 257', 1.9, '#a9d8ff', .4); stroke(q, 'M6 2C42 20 70 38 92 60C112 82 140 90 175 93', 5, 'rgba(90,176,255,.7)', 2); stroke(q, 'M6 2C42 20 70 38 92 60C112 82 140 90 175 93', 2.8, '#eaf6ff', .5);
  specks(q, 90, 71, (u, v) => [112 + 60 * u, 82 - 34 * v * (.4 + u), .8], 1.3); specks(q, 26, 81, (u, v) => [6 + 56 * u, 60 + 190 * v, .7], 1.5);
  q.fillStyle = '#0c4fbe'; q.fill(new Path2D('M146 148L156 148L150 214L136 214Z')); q.fillStyle = '#1b74ea'; q.fill(new Path2D('M160 152L175 156V214L156 210Z')); q.fillStyle = '#0a3f9e'; q.fill(new Path2D('M128 214L156 210L150 257H122Z'));
  q.fillStyle = '#9fd4ff'; q.fill(new Path2D('M175 190L160 226L148 257H175Z')); q.fillStyle = '#eff9ff'; q.fill(new Path2D('M175 204L166 232L172 257H175Z')); stroke(q, 'M134 206C140 214 146 206 150 214C156 220 166 214 173 206', 5.5, '#f2faff', .6); stroke(q, 'M136 208L132 220', 3.5, '#d8eeff', .5); specks(q, 14, 91, (u, v) => [130 + 14 * u, 222 + 32 * v, .9], 2.6);
});
export function tipCrop() { // blunt end of a temple, its reflection just below
  return sheet(263, 154, (q) => {
    q.fillStyle = MID; q.fillRect(0, 0, 263, 154); q.fillStyle = 'rgba(4,34,112,.5)'; q.filter = 'blur(7px)'; q.fill(new Path2D('M108 104L170 104L162 124L128 134L100 150L86 146Z')); q.filter = 'blur(2.6px)';
    const g = q.createLinearGradient(40, 90, 150, 20); g.addColorStop(0, '#04206c'); g.addColorStop(1, '#0a3a9c'); q.fillStyle = g; q.fill(new Path2D('M18 0C50 36 84 72 108 98C116 108 116 118 122 122C136 120 154 122 166 112C170 96 180 84 183 66C186 46 172 40 156 34C130 22 112 10 98 -4Z')); q.filter = 'none'; stroke(q, 'M100 0C120 16 140 28 160 36', 2, 'rgba(60,140,240,.5)', 1.4);
  });
}
export const templeCrop = () => sheet(248, 133, (q) => { // the edge of a temple, about twenty degrees up
  q.fillStyle = '#0a4fc0'; q.fillRect(0, 0, 248, 133); const g = q.createLinearGradient(100, 40, 118, 92); g.addColorStop(0, '#2a86f2'); g.addColorStop(1, '#0a5ad2'); q.fillStyle = g; q.fill(new Path2D('M0 96L248 10V40L60 118L0 133Z')); stroke(q, 'M60 118L248 41', 2, 'rgba(4,34,110,.8)', .7);
  stroke(q, 'M0 97L248 10', 9, 'rgba(100,184,255,.55)', 2.4); stroke(q, 'M0 96L248 9', 4.2, '#f4fbff', .5); stroke(q, 'M6 112L60 118M4 124L36 108', 1.2, 'rgba(120,190,255,.7)', .4);
});
