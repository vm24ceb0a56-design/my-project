// The specimen sheet drawn on canvas: 36 cells of 252 x 141.75, exactly the shape of the film frame.
import { film, idle, LIST, tilted } from '../scripts/cursors.js';
import { INK, PAPER, HOT, FONT, shine } from './page.js';
export const CW = 252, CH = 141.75, GX = 352, GY = 114, HERO = 21;
export const cellAt = (i) => [GX + (i % 6) * CW, GY + Math.floor(i / 6) * CH];
const CX = CW / 2, CY = 65, K = .9;
const word = (g, s, x, y, size, weight = 650, color = INK, align = 'center') => { g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y); };
const rect = (w, h, r = 6, label = '') => ({ x: CX - w / 2, y: CY - h / 2, w, h, r, label });
const fine = (g) => ['The small print that', 'nobody ever reads, until', 'it matters.'].forEach((s, i) => word(g, s, 76, CY - 14 + i * 14, 9.4, 480, '#3d3b33', 'left'));
const BELL = 'M17 1a3 3 0 0 1 3 3v.9c5 1.3 8 5.5 8 10.6V22l4 6v2H2v-2l4-6v-6.5C6 10.4 9 6.2 14 4.9V4a3 3 0 0 1 3-3zM12.5 33h9a4.5 4.5 0 0 1-9 0z';
let cardPic;
function makeCard() {
  const c = document.createElement('canvas'); c.width = 432; c.height = 280; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 330, 280);
  l.addColorStop(0, '#34322c'); l.addColorStop(.65, '#0d0c0a'); g.fillStyle = l; g.beginPath(); g.roundRect(1, 1, 430, 278, 38); g.fill(); g.fillStyle = HOT; g.beginPath(); g.arc(376, 56, 25, 0, 7); g.fill();
  g.letterSpacing = '4px'; word(g, 'CARD', 42, 232, 42, 650, PAPER, 'left'); return c;
}
function letters(s, size) {
  const g = document.createElement('canvas').getContext('2d'); g.font = `650 ${size}px ${FONT}`; const all = g.measureText(s).width, x0 = CX - all / 2;
  return [...s].map((_, i) => ({ x: x0 + g.measureText(s.slice(0, i)).width, y: CY - size * .66, w: g.measureText(s.slice(0, i + 1)).width - g.measureText(s.slice(0, i)).width, h: size * 1.3 }));
}
// name: [targets, draw(g, targets), extra options]
const SETS = {
  spotlight: () => [[rect(76, 30)], (g) => word(g, 'hello', CX, CY, 33, 740), { radius: 27 }],
  invertCircle: () => [[rect(92, 30)], (g) => word(g, 'invert', CX, CY, 34, 740)],
  magnifier: () => [[rect(100, 40)], fine, { scene: fine }],
  hoverGrow: () => [[rect(74, 18)], (g) => word(g, 'Read more', CX, CY, 14.5), { radius: 26 }],
  snapToButton: () => [[rect(50, 24, 7)], (g, [q]) => word(g, 'Snap', CX + q.tx, CY + q.ty, 14.5)],
  viewLabel: () => [[rect(84, 62, 7, 'View')], (g, [q]) => {
    g.save(); g.translate(CX, CY); g.scale(q.s, q.s); g.beginPath(); g.roundRect(-42, -31, 84, 62, 7); g.fillStyle = '#cfcbbc'; g.fill(); g.clip(); g.fillStyle = HOT; g.beginPath(); g.arc(24, -17, 6, 0, 7); g.fill();
    g.fillStyle = '#8f8b7d'; g.beginPath(); g.moveTo(-42, 31); g.lineTo(-14, -4); g.lineTo(4, 14); g.lineTo(18, 3); g.lineTo(42, 23); g.lineTo(42, 31); g.fill(); g.restore();
  }],
  tooltip: () => [[{ ...rect(27, 30, 0, '3 new messages'), y: CY - 9 }], (g, [q]) => { g.save(); g.translate(CX, q.y); g.rotate(q.rot); g.scale(.79, .79); g.translate(-17, 0); g.fillStyle = INK; g.fill(new Path2D(BELL)); g.restore(); }],
  dragSelect: () => [Array.from({ length: 15 }, (_, i) => ({ x: CX - 47 + (i % 5) * 22, y: CY - 26 + Math.floor(i / 5) * 21, w: 6.5, h: 6.5 })), (g, qs) => { for (const q of qs) { g.fillStyle = q.sel ? HOT : '#a7a393'; g.beginPath(); g.arc(q.x + 3.25, q.y + 3.25, 3.25 * q.s, 0, 7); g.fill(); } }],
  textSelect: () => [[rect(85, 22)], (g) => word(g, 'Select me', CX, CY, 18), { letters: letters('Select me', 18), beam: 13 }],
  tiltCard: () => [[rect(108, 70, 9)], (g, [q]) => {
    tilted(g, shine(cardPic ||= makeCard(), q.gx ?? .5, q.gy ?? .5, .34 * q.hot), q.x, q.y, q.w, q.h, q, 8, 6);
  }],
};
const FIELD = { inset: [22, 0, 30], gap: 17.5 }, MORE = { repelDots: FIELD, gridBulge: FIELD, compassField: { ...FIELD, gap: 21 }, crosshair: { unit: 1 } };

export function makeSheet() {
  return LIST.map(([name, label], i) => {
    if (i === HERO) return { name, label };
    const [targets = [], draw, extra] = SETS[name]?.() || [];
    return { name, label, draw, fx: film(name, { w: CW, h: CH, size: K, font: FONT, ink: INK, paper: PAPER, color: HOT, pointer: true, targets, path: idle(name, i * .37), ...MORE[name], ...extra }) };
  });
}
// show: 0..1 for the number and name of the hero cell, which is still a web page at the start.
export function drawCell(g, cell, i, t, show = 1) {
  const [x, y] = cellAt(i);
  g.save(); g.translate(x, y);
  if (cell.fx) { g.save(); g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); cell.fx.at(t); cell.draw?.(g, cell.fx.targets); cell.fx.draw(g, t); g.restore(); }
  g.globalAlpha = show; word(g, String(i + 1).padStart(2, '0'), 12, 15.5, 10, 500, '#7d7a6c', 'left'); word(g, cell.label, 12, CH - 15, 13, 620, INK, 'left'); g.restore();
}
export function drawLines(g, zoom) {
  g.strokeStyle = '#d6d3c3'; g.lineWidth = 1.1 / zoom ** .72; g.beginPath();
  for (let i = 0; i <= 6; i++) { g.moveTo(GX + i * CW, GY); g.lineTo(GX + i * CW, GY + 6 * CH); g.moveTo(GX, GY + i * CH); g.lineTo(GX + 6 * CW, GY + i * CH); } g.stroke();
}
export function drawTitle(g) {
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.fillStyle = INK; g.font = `700 106px ${FONT}`; g.letterSpacing = '-5.3px'; g.fillText('Point', 51, 192); g.fillText('taken', 51, 284); const w = g.measureText('taken').width; g.letterSpacing = '0px';
  g.fillStyle = HOT; g.beginPath(); g.arc(51 + w + 13, 275, 9.5, 0, 7); g.fill();
  ['Thirty-six things', 'one pointer can do.'].forEach((s, i) => { g.font = `500 23px ${FONT}`; g.fillStyle = '#6b685c'; g.fillText(s, 56, 342 + i * 30); });
  g.font = `500 16px ${FONT}`; g.fillText('One pointer, two inks,', 56, GY + 6 * CH - 24); g.fillText('no dependencies.', 56, GY + 6 * CH - 2);
}
