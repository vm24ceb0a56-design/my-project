// The discs: three songs of our own with abstract pictures, each drawn once and then only turned.
import { canvas, lin, rad, hash } from './kit.js';
const LINES = ['the kettle hums a minor key', 'and dust comes down like snow', 'I count the lamps along the quay', 'the river does not know', 'hold on, hold on, the tide is slow', 'the lights are going low'];
export const TRACKS = [
  { title: 'Low Ember', artist: 'Halden Vey', hue: ['#3b2a26', '#c89455', '#f1dfbf'], lines: LINES },
  { title: 'Paper Tides', artist: 'Halden Vey', hue: ['#3b2a26', '#c89455', '#f1dfbf'], lines: [...LINES].reverse() },
  { title: 'Night Bus', artist: 'Mira Oake', hue: ['#123a5a', '#64b2c8', '#ecf4e6'], lines: LINES },
];
const R = 138.5, store = new Map();
const path = (g, p, close) => { g.beginPath(); p.forEach((q, i) => (i ? (q.length > 2 ? g.bezierCurveTo(...q) : g.lineTo(...q)) : g.moveTo(...q))); if (close) g.closePath(); };
function ember(g) {
  g.fillStyle = '#17100f'; g.fillRect(-R, -R, R * 2, R * 2);
  // pale plaster wall with cracks
  path(g, [[-140, -140], [-22, -140], [-34, -96, -10, -60, -46, -34], [-70, -18, -96, -22, -140, -6]], 1); g.fillStyle = lin(g, -130, -130, -40, -10, [0, '#b9ab8d'], [.6, '#a99a7c'], [1, '#6e5a46']); g.fill();
  // carved timber
  path(g, [[-26, -142], [10, -142], [4, -100, 16, -70, 2, -44], [-12, -40], [-30, -70, -16, -100, -26, -142]], 1); g.fillStyle = lin(g, -26, 0, 14, 0, [0, '#3a2114'], [.5, '#8a5a35'], [1, '#2a1710']); g.fill();
  for (let i = 0; i < 7; i++) { path(g, [[-20 + i * 4.6, -140], [-26 + i * 5, -110, -8 + i * 3, -80, -14 + i * 3.4, -46]]); g.strokeStyle = 'rgba(28,12,6,.55)'; g.lineWidth = 1.3; g.stroke(); }
  // red hangings
  path(g, [[18, -142], [70, -142], [62, -92], [14, -82]], 1); g.fillStyle = lin(g, 16, 0, 66, 0, [0, '#39100f'], [.3, '#8d3a30'], [.55, '#4d1614'], [.8, '#7b2f28'], [1, '#260b0b']); g.fill();
  // oxblood table with a gilt edge
  path(g, [[-142, -22], [-20, 6], [44, 26], [52, 142], [-142, 142]], 1); g.fillStyle = lin(g, -60, -10, -20, 120, [0, '#6a3a2c'], [.18, '#3f1c17'], [1, '#2a1310']); g.fill();
  path(g, [[-142, -24], [-20, 4], [46, 24]]); g.strokeStyle = '#b98f54'; g.lineWidth = 2.6; g.stroke(); path(g, [[-142, -15], [-20, 13], [46, 33]]); g.strokeStyle = '#7f3328'; g.lineWidth = 7; g.stroke();
  for (let i = 0; i < 6; i++) { path(g, [[-138, 26 + i * 19], [-60, 34 + i * 19, -20, 52 + i * 15, 40, 58 + i * 15]]); g.strokeStyle = `rgba(${i % 2 ? '150,84,54' : '20,8,8'},.4)`; g.lineWidth = 3; g.stroke(); }
  // warm rounded stones
  [[52, 62, 28, '#c49a86'], [28, 78, 18, '#a8765f'], [76, 84, 20, '#8a5a4a'], [-6, -20, 22, '#7a4a3a']].forEach(([x, y, r, c]) => { g.beginPath(); g.ellipse(x, y, r, r * .74, -.5, 0, 7); g.fillStyle = rad(g, x - r * .3, y - r * .4, r * 1.5, [0, c], [1, '#1c0f0d']); g.fill(); });
  // a gold rod with turned beads
  g.save(); g.translate(-92, -98); g.rotate(.24); g.fillStyle = lin(g, 0, -5, 0, 5, [0, '#f5dd9b'], [.45, '#cc9a4c'], [1, '#6f4518']); g.beginPath(); g.moveTo(0, -1); g.lineTo(116, -4.4); g.lineTo(116, 4.4); g.lineTo(0, 1.4); g.closePath(); g.fill();
  [[118, 5, 12], [130, 9, 9], [142, 5, 7], [153, 8, 10], [167, 5, 8], [180, 10, 13], [194, 16, 21]].forEach(([x, w, h]) => { g.beginPath(); g.ellipse(x, 0, w * .62, h, 0, 0, 7); g.fillStyle = lin(g, 0, -h, 0, h, [0, '#ffe9ae'], [.4, '#d0a052'], [1, '#5d3813']); g.fill(); }); g.restore();
  // a loose gold thread
  path(g, [[60, 128], [40, 108, 86, 112, 74, 96], [64, 84, 104, 92, 96, 74], [90, 60, 122, 66, 118, 48]]); g.strokeStyle = '#c69a52'; g.lineWidth = 2.6; g.lineCap = 'round'; g.stroke();
}
function tides(g) {
  g.fillStyle = '#343236'; g.fillRect(-R, -R, R * 2, R * 2);
  const f = (p, a, b) => { path(g, p, 1); g.fillStyle = lin(g, -40, -60, 60, 90, [0, a], [1, b]); g.fill(); };
  f([[-20, -10], [10, -64, 60, -70, 78, -108], [92, -60, 80, -10, 62, 34], [50, 70, 20, 66, -20, -10]], '#8d8b90', '#454349');
  f([[-92, 8], [-70, -34, -20, -30, 6, 4], [40, 50, 20, 104, -26, 142], [-60, 140], [-54, 96, -70, 60, -92, 8]], '#f4f3f5', '#a3a1a6');
  f([[-70, 30], [-44, 10, -20, 24, -10, 54], [-2, 90, -34, 112, -44, 142], [-60, 142], [-50, 100, -52, 60, -70, 30]], '#5b595e', '#2a282c');
  f([[2, 60], [40, 40, 74, 56, 104, 30], [98, 90, 60, 120, 20, 142], [0, 120, -8, 90, 2, 60]], '#d9d8dc', '#67656a');
  for (let i = 0; i < 9; i++) { path(g, [[-30 + i * 9, 70 + i * 5], [0 + i * 9, 58 + i * 6, 30 + i * 8, 70 + i * 4, 62 + i * 6, 48 + i * 5]]); g.strokeStyle = `rgba(255,255,255,${.34 - i * .02})`; g.lineWidth = 1.4; g.stroke(); }
  path(g, [[-96, -60], [-60, -118, -40, -70, -66, -58], [-90, -48, -50, -110, -30, -96], [-10, -80, -40, -40, -16, -70]]); g.strokeStyle = 'rgba(214,212,218,.55)'; g.lineWidth = 1.7; g.lineCap = 'round'; g.stroke();
  path(g, [[14, -72], [40, -60, 70, -64, 94, -84]]); g.strokeStyle = 'rgba(240,240,244,.75)'; g.lineWidth = 3; g.stroke();
}
function bus(g) {
  g.fillStyle = '#0d2438'; g.fillRect(-R, -R, R * 2, R * 2);
  for (let i = 0; i < 26; i++) { const y = -130 + i * 10.4, w = 40 + hash(i) * 190, x = -140 + hash(i + 9) * 150; g.fillStyle = ['#f3a64a', '#e7e2c9', '#3f8fa8', '#d8574a', '#1e5872'][i % 5]; g.globalAlpha = .85; g.beginPath(); g.roundRect(x, y, w, 5.6, 2.8); g.fill(); } g.globalAlpha = 1;
  g.beginPath(); g.arc(40, -30, 46, 0, 7); g.fillStyle = rad(g, 28, -46, 70, [0, '#fbe9b8'], [1, '#e8973f']); g.fill();
}
export function art(i, u) {
  const id = `${i}@${u.toFixed(2)}`; if (store.has(id)) return store.get(id);
  const c = canvas(R * 2 * u, R * 2 * u), g = c.getContext('2d'); g.scale(u, u); g.translate(R, R); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); [ember, tides, bus][i](g);
  // fine grooves
  for (let r = 34; r < R; r += 1.7) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.strokeStyle = `rgba(255,255,255,${.018 + .03 * hash(r)})`; g.lineWidth = .6; g.stroke(); }
  store.set(id, c); return c;
}
