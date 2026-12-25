// The product page of an invented lamp shop, 1920 x 1080 page units. The pictures were path traced for this film.
import { tilted } from '../scripts/cursors.js';
export const INK = '#14130f', PAPER = '#f1efe2', HOT = '#fb4f1e', SOFT = '#6b685c';
export const FONT = 'Tight, sans-serif';
const clamp = (v) => Math.min(1, Math.max(0, v));
export const PIC = { x: 44, y: 104, w: 1000, h: 932 };
export const SWATCHES = [['Chalk', '#dcd6c6'], ['Moss', '#5b6449'], ['Ember', '#e04416']].map(([name, c], i) => ({ name, c, x: 1100 + i * 88, y: 318, w: 60, h: 60, r: 30 }));
export const CARDS = [{ x: 1100, y: 540, w: 358, h: 238, r: 16 }, { x: 1482, y: 540, w: 358, h: 238, r: 16, label: 'View' }];
export const INFO = { x: 1417, y: 810, w: 30, h: 30, r: 15, label: 'Free returns for 60 days' };
export const BUY = { x: 1100, y: 872, w: 400, h: 104, r: 52 };
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const pics = {};
export async function ready() {
  const names = ['chalk0', 'chalk1', 'chalk2', 'chalk3', 'chalk4', 'chalk5', 'ember', 'under', 'above'];
  const got = await Promise.all(names.map((n) => load(`img/${n}.jpg`))); names.forEach((n, i) => { pics[n] = got[i]; });
  for (const [n, cap] of [['under', 'From the armchair'], ['above', 'From the stairs']]) {
    const c = document.createElement('canvas'); c.width = 840; c.height = 558; const g = c.getContext('2d');
    g.beginPath(); g.roundRect(1, 1, 838, 556, 38); g.clip(); g.drawImage(pics[n], 0, 0, 840, 560);
    const d = g.createLinearGradient(0, 380, 0, 558); d.addColorStop(0, 'rgba(15,10,5,0)'); d.addColorStop(1, 'rgba(15,10,5,.55)'); g.fillStyle = d; g.fillRect(0, 380, 840, 178);
    g.font = `600 36px ${FONT}`; g.fillStyle = PAPER; g.fillText(cap, 38, 512); pics[n + 'Card'] = c;
  }
}
const hold = document.createElement('canvas'); hold.width = 1250; hold.height = 1165; const hg = hold.getContext('2d');

function text(g, s, x, y, size, weight = 500, color = INK, track = 0, align = 'left') { g.font = `${weight} ${size}px ${FONT}`; g.letterSpacing = `${track * size}px`; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = color; g.fillText(s, x, y); g.letterSpacing = '0px'; }
export const print = (g) => ['Spun steel shade, 1.2 mm. Enamel fired twice at 820 \u00b0C.', 'Opal glass globe, 470 lm, 2700 K: the colour of the last', 'ten minutes before sunset. Dims to one candle.'].forEach((s, i) => text(g, s, 1100, 440 + i * 29, 19.5, 480, '#3d3b33'));

// level: 0 lamp off, 1 on. ember: 0..1 how far the new colour has spread.
function picture(g, level, ember, near) {
  const { x, y, w, h } = PIC;
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, 20); g.clip();
  const grow = 1.03 + near, W = w * grow, H = h * grow, X = x - (W - w) * .47, Y = y - (H - h) * .45, a = clamp(level) * 5, i = Math.min(4, Math.floor(a));
  g.drawImage(pics[`chalk${i}`], X, Y, W, H); if (a > i) { const was = g.globalAlpha; g.globalAlpha = was * (a - i); g.drawImage(pics[`chalk${i + 1}`], X, Y, W, H); g.globalAlpha = was; }
  if (ember > 0) {
    if (ember < 1) {      // the colour spreads out of the shade like warm paint, soft at the edge
      const r = 1000 * ember, c = hg.createRadialGradient(590, 420, Math.max(0, r - 260), 590, 420, r + 1);
      hg.globalCompositeOperation = 'source-over'; hg.drawImage(pics.ember, 0, 0, 1250, 1165); c.addColorStop(0, '#000'); c.addColorStop(1, 'transparent');
      hg.globalCompositeOperation = 'destination-in'; hg.fillStyle = c; hg.fillRect(0, 0, 1250, 1165); g.drawImage(hold, X, Y, W, H);
    } else g.drawImage(pics.ember, X, Y, W, H);
  }
  g.restore();
}

// The shine is painted on the picture before it leans, so it leans with it.
const lit = document.createElement('canvas'), lg = lit.getContext('2d');
export function shine(img, u, v, power) {
  const w = lit.width = img.width, h = lit.height = img.height, c = lg.createRadialGradient(u * w, v * h, 0, u * w, v * h, w * .6);
  c.addColorStop(0, `rgba(255,248,235,${power})`); c.addColorStop(1, 'rgba(255,248,235,0)');
  lg.drawImage(img, 0, 0); lg.globalCompositeOperation = 'source-atop'; lg.fillStyle = c; lg.fillRect(0, 0, w, h); return lit;
}
function card(g, q, img) {
  const up = q.hot || 0;
  g.save(); g.shadowColor = `rgba(40,26,10,${.16 + .2 * up})`; g.shadowBlur = (14 + 34 * up) * (g.zoom || 1); g.shadowOffsetY = (5 + 18 * up) * (g.zoom || 1); g.shadowOffsetX = -(q.ry || 0) * 60 * (g.zoom || 1);
  g.fillStyle = '#8d8475'; g.beginPath(); g.roundRect(q.x + 7, q.y + 7, q.w - 14, q.h - 14, 14); g.fill(); g.restore();
  tilted(g, up > .01 ? shine(img, q.gx ?? .5, q.gy ?? .5, .2 * up) : img, q.x, q.y, q.w, q.h, q);
}

// Everything but the button. st: { level, ember, near, swatches, cards, info, bag }
export function drawPage(g, st) {
  text(g, 'Veldra', 44, 66, 34, 720, INK, -.045);
  ['Lamps', 'Rooms', 'Repairs', 'Journal'].forEach((s, i) => text(g, s, 1100 + [0, 88, 180, 280][i], 64, 20, 500, i ? SOFT : INK, -.005));
  text(g, `Bag (${st.bag})`, 1840, 64, 20, 550, INK, 0, 'right');
  picture(g, st.level, st.ember, st.near);
  text(g, 'Table lamps', 1100, 140, 19, 500, SOFT);
  text(g, 'Dusk', 1091, 262, 156, 660, INK, -.055); text(g, '$240', 1840, 262, 44, 560, INK, -.03, 'right');
  st.swatches.forEach((q, i) => {
    const s = SWATCHES[i], cx = q.x + 30 + q.tx, cy = q.y + 30 + q.ty, c = g.createRadialGradient(cx - 9, cy - 12, 2, cx, cy, 31);
    c.addColorStop(0, '#ffffff66'); c.addColorStop(.6, '#ffffff00'); c.addColorStop(1, '#00000026');
    g.beginPath(); g.arc(cx, cy, 25, 0, 7); g.fillStyle = s.c; g.fill(); g.fillStyle = c; g.fill();
  });
  const pickX = 1130 + 176 * st.ember2;      // the thin line under the chosen shade slides along
  g.fillStyle = INK; g.beginPath(); g.roundRect(pickX - 11, 388, 22, 3.5, 2); g.fill();
  const n = st.ember2; g.save(); g.globalAlpha *= 1 - clamp(n * 2); text(g, 'Chalk', 1380, 355, 21, 550); g.restore(); g.save(); g.globalAlpha *= clamp(n * 2 - 1); text(g, 'Ember', 1380, 355, 21, 550); g.restore();
  print(g);
  card(g, st.cards[0], pics.underCard); card(g, st.cards[1], pics.aboveCard);
  text(g, 'Ships Tuesday, already assembled', 1100, 832, 20, 500, '#3d3b33');
  const q = st.info, cx = q.x + 15, cy = q.y + 15; g.save(); g.translate(cx, cy); g.rotate(q.rot); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 11.5, 0, 7); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, -5.2, 1.7, 0, 7); g.fill(); g.beginPath(); g.roundRect(-1.4, -1.8, 2.8, 8.4, 1.4); g.fill(); g.restore();
  text(g, 'Save for later', 1590, 932, 21, 550, SOFT);
}
// The one thing that stays when the page turns into a cell of the sheet.
export function drawBuy(g, q, done) {
  g.save(); g.translate(q.x + q.w / 2 + q.tx, q.y + q.h / 2 + q.ty); g.scale(q.s, q.s);
  const c = g.createLinearGradient(0, -52, 0, 52); c.addColorStop(0, '#35322a'); c.addColorStop(1, INK);
  g.save(); g.shadowColor = `rgba(40,26,10,${.2 + .16 * q.hot})`; g.shadowBlur = (20 + 14 * q.hot) * (g.zoom || 1); g.shadowOffsetY = 10 * (g.zoom || 1); g.beginPath(); g.roundRect(-200, -52, 400, 104, 52); g.fillStyle = c; g.fill(); g.restore();
  g.beginPath(); g.roundRect(-199, -51, 398, 102, 51); const e = g.createLinearGradient(0, -52, 0, 20); e.addColorStop(0, 'rgba(255,250,235,.34)'); e.addColorStop(1, 'rgba(255,250,235,0)'); g.strokeStyle = e; g.lineWidth = 2; g.stroke();
  // Label inside moves a little further than the button: depth without a shadow.
  g.translate(q.tx * .28, q.ty * .28); g.beginPath(); g.rect(-190, -30, 380, 60); g.clip();
  const u = done, up = u * u * (3 - 2 * u) * 60;
  g.globalAlpha = 1 - u; text(g, 'Add to bag', 0, 13 - up, 38, 600, PAPER, -.02, 'center'); g.globalAlpha = u; text(g, 'In your bag', 14, 13 + 60 - up, 38, 600, PAPER, -.02, 'center');
  g.strokeStyle = HOT; g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-116, 60 - up); g.lineTo(-107, 69 - up); g.lineTo(-91, 50 - up); g.stroke(); g.restore();
}
