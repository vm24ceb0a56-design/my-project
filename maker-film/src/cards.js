// Frames 64-117: five part cards jostle on a line. Every edge, label and arc follows the measured table; cards then give way to letters.
import { g, W, H, RED, key, cl, lerp, fill, rect, line, sq, save, clip, letter, label } from './kit.js';
import { A } from './assets.js';
import { CARDS, SAG, ERGO } from './data.js';
const NAMES = ['Keycap', 'Stem', 'Spring', 'Housing', 'Contact'], LX = { E: 428, R: 591, G: 752.5, O: 921.5 }, BORN = { E: 105, R: 105, G: 110, O: 114 };
const COL = [0, 1, 2, 3, 4, 5].map((i) => CARDS.map((c, n) => [64 + n, c[i]]));
const EDGE = [0, 1, 2, 3, 4].map((i) => [0, 1].map((e) => CARDS.map((c, n) => c[6 + i] && [64 + n, c[6 + i][e]]).filter(Boolean)));
const present = (i, f) => { const n = Math.min(CARDS.length - 1, Math.floor(f + 1e-4) - 64); return CARDS[n][6 + i] !== null; };
export function cardBox(i, f) { return { x: key(f, COL[i]), x1: key(f, COL[i + 1]), y: key(f, EDGE[i][0]), y1: key(f, EDGE[i][1]) }; }
function cardPicture(i, b) { // like CSS cover: the crop keeps its part centred whatever the card's shape
  const p = A.cards[i], w = b.x1 - b.x, h = b.y1 - b.y, s = Math.max(w / p.w, h / p.h); clip(b.x, b.y, w, h, () => { rect(b.x, b.y, w, h, '#000'); g.drawImage(p.img, b.x + w / 2 - p.cx * s, i === 0 ? b.y - p.top * s : b.y + h / 2 - p.cy * s, p.img.width * s, p.img.height * s); });
}
export function cards(f) {
  fill(RED); const list = [0, 1, 2, 3, 4].filter((i) => present(i, f)), B = list.map((i) => ({ i, ...cardBox(i, f) }));
  let top = Math.min(...B.map((b) => b.y)), bot = Math.max(...B.map((b) => b.y1));
  if (f >= 111.5) { const ys = ['G', 'O'].filter((c) => f >= BORN[c]).map((c) => key(f, ERGO[c])); ys.forEach((y) => { top = Math.min(top, y - 9); bot = Math.max(bot, y + 141); }); }
  if (f >= 111) { top = key(f, [[111, 217], [112, 282], [113, 300], [114, 303], [115, 288], [116, 246], [117, 230]]); bot = key(f, [[111, 482], [113, 488], [114, 492], [115, 478], [116, 520], [117, 514]]); }
  const x0 = key(f, COL[0]), x1 = key(f, COL[5]);
  save(() => { g.setLineDash([10.6, 6.7]); const c = 'rgba(255,232,224,.8)'; line(x0, 0, x0, H, c, 1.1); line(x1, 0, x1, H, c, 1.1); line(0, top, W, top, c, 1.1); line(0, bot, W, bot, c, 1.1); });
  const hs = key(f, [[70, 17], [79, 13.4], [117, 11.8]]); // handles shrink as the row settles
  for (const b of B) { cardPicture(b.i, b); g.strokeStyle = 'rgba(255,214,208,.9)'; g.lineWidth = 1.2; g.strokeRect(b.x, b.y, b.x1 - b.x, b.y1 - b.y); }
  for (const b of B) { // names bob between 13 and 35 px above their card, one turn every 14 frames, each card a fifth of a turn ahead
    [[b.x, b.y], [b.x1, b.y], [b.x1, b.y1], ...(b.i ? [[b.x, b.y1]] : [])].forEach(([x, y]) => sq(x, y, hs));
    const h = b.y1 - b.y, size = cl(h * .0885, 14, 23.4); label(NAMES[b.i], b.x - 1.5, b.y - 24 - 11 * Math.cos((f - 67.6 + 2.9 * b.i) * .4504), size, '#fff', 600);
  }
  for (const [ch, t0] of Object.entries(BORN)) if (f >= t0) letter(ch, LX[ch], key(f, ERGO[ch]), 131.5, '#fff');
  const k = B[0], px = k.x, py = k.y1; g.strokeStyle = 'rgba(255,238,232,.92)'; g.lineWidth = 1.15;
  for (const b of B.slice(1)) { const x = b.x + 39.5, y = b.y1 + 6.5, s = key(f, SAG[b.i - 1]); g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo((px + x) / 2, (py + y) / 2 + s, x, y); g.stroke(); }
  const pin = (x, y) => { sq(x, y, hs * .98 + 1.2); sq(x, y, 5.2, '#0c0606'); }; for (const b of B.slice(1)) pin(b.x + 39.5, b.y1 + 6.5); pin(px, py);
}
