// Seventeen invented shops. Each is one 4:3 board: brand colour, wordmark, and tilted cards of its pages, set out as in the reference.
import { g, use, canvas, clip, lin, rr, hash, SCALE } from './kit.js';
import { PRODUCT, room, vignette, mix, word } from './products.js';
export const BW = 1600, BH = 1200;
const TILT = -15 * Math.PI / 180, R = 30;
// name, wordmark font, weight, size, board, ink on the board, card colour, ink on cards, set colours, mood, claim, second claim, products [kind, colour, colour]
const SHOPS = [
  ['VALMONT TRUNKS', 'Outfit', 600, 50, '#e6dcd2', '#26211d', '#f6f1ec', '#1d1a18', ['#6a6a3a', '#8d7a56'], 'leaves', ['PACK.', 'DRIFT.', 'RETURN.'], 'Which case is made for your next trip?', [['suitcase', '#c08a78', '#222222'], ['suitcase', '#43464c', '#222222'], ['suitcase', '#2f5a3c', '#222222']]],
  ['Rosalba Hair', 'Italiana', 400, 92, '#c9566a', '#f9dfe0', '#fff7f6', '#3a1a20', ['#4d3230', '#7a4a42'], 'window', ['Soft days,', 'long lengths'], 'Made to be brushed, not hidden', [['brush', '#8b4a36', '#2a1713'], ['bottle', '#d98f7a', '#e8c58c'], ['tube', '#f3c9c4', '#b05462'], ['brush', '#33231f', '#111111']]],
  ['Foxed', 'Gloock', 400, 128, '#fbfbf9', '#3c4238', '#ffffff', '#2a2f28', ['#77885f', '#5a4a38'], 'window', ['A shelf', 'worth keeping'], 'New arrivals', [['book', '#36564b', '#e9d9a8'], ['mug', '#c46a4c', '#3b2114'], ['book', '#a34a52', '#f3dcc4'], ['book', '#2d3d5c', '#e4c680']]],
  ['Sirocco', 'Damion', 400, 140, '#bd2320', '#ffe9d8', '#fffaf4', '#5a1210', ['#d8842a', '#a3451c'], 'window', ['Pour the', 'afternoon'], 'Six fruits, one bottle', [['bottle', '#d9481c', '#e7c078'], ['bottle', '#e8a01f', '#b5281f'], ['jar', '#a8241c', '#e9cf9a'], ['bottle', '#93201f', '#e7c078']]],
  ['TENDO', 'ArchivoX', 900, 74, '#e7e9ee', '#17191e', '#fafbfd', '#1a2230', ['#a9c8dc', '#dfe7ee'], 'window', ['Work clothes', 'that breathe'], 'Four blues, nine sizes', [['tee', '#2850b8', '#ffffff'], ['tee', '#6fa3e0', '#ffffff'], ['tee', '#1d2f73', '#ffffff'], ['tee', '#4c86d6', '#ffffff']]],
  ['OSTARA SKIN', 'Italiana', 400, 74, '#54301d', '#a9714d', '#f3e6de', '#3a2013', ['#d9ab8b', '#b98260'], 'window', ['Evening rituals for', 'skin and self'], 'A small lab with a slow method', [['dropper', '#7a3318', '#1c1513'], ['jar', '#6b2f1a', '#1c1513'], ['dropper', '#8d4322', '#241a17'], ['jar', '#8a4527', '#e8d2bd']]],
  ['oumi', 'Outfit', 500, 150, '#0f1a33', '#f5f3ea', '#faf5ea', '#14203c', ['#3f8a3a', '#2f6a35'], 'leaves', ['One leaf.', 'Eight ways.'], 'Try the summer set for 12 a week', [['flask', '#2f7d46', '#d5d9dc'], ['pouch', '#1d2c50', '#e8efe2'], ['jar', '#16213e', '#c9ced6'], ['pouch', '#234a3a', '#f0ead6']]],
  ['CORVELLE', 'Outfit', 700, 74, '#46301f', '#fbf3ea', '#fbf6f1', '#2b1c12', ['#a89a7c', '#c9b79a'], 'window', ['SET BY', 'HAND'], 'Soft bounce, made for you', [['pouch', '#c09a6b', '#f1e3cd'], ['brush', '#2c1d16', '#b08a5e'], ['pouch', '#a47c4f', '#f4e8d6'], ['brush', '#7e5434', '#241812']]],
  ['morae', 'Italiana', 400, 160, '#5b611f', '#ece6cd', '#f7f3ea', '#33351a', ['#b9a184', '#8a7258'], 'window', ['Slow care', 'for wild hair'], 'Accessories', [['tube', '#f5f1e8', '#d8cdb8'], ['brush', '#c9985f', '#5e3f22'], ['jar', '#e6decb', '#6a6e2a'], ['brush', '#b98748', '#3a2a1a']]],
  ['stilla', 'YoungSerif', 400, 118, '#2c4a2e', '#f6efe0', '#f8efe6', '#2a3a2a', ['#5e4a38', '#33281f'], 'window', ['Quiet the', 'long evening.'], 'Whole herbs, no hurry', [['dropper', '#31491f', '#15140f'], ['mug', '#e6dfd2', '#6b4a2c'], ['dropper', '#5f7a35', '#1b1a14'], ['pouch', '#cfd6b8', '#f8f4e6']]],
  ['A U R E N', 'Gloock', 400, 84, '#8f5327', '#f3dcbd', '#f4e7d8', '#4a2811', ['#5a3018', '#2f180c'], 'dust', ['Gold that', 'stays quiet'], 'Our collection', [['flask', '#a8761f', '#e2b64e'], ['dropper', '#b98423', '#d9aa45'], ['flask', '#7a4d18', '#e2b64e'], ['jar', '#c08c33', '#6b3d16']]],
  ['tuk.', 'Outfit', 900, 150, '#3b3b3e', '#f4b21b', '#fffdf8', '#26262a', ['#7c4a2a', '#5e3820'], 'window', ['COCOA, GROWN UP', 'Slow mornings, full cups'], 'THE DAILY SHELF', [['pouch', '#d9452b', '#f7d36a'], ['mug', '#e0a21e', '#3b1d10'], ['pouch', '#1f8a55', '#f9e9b0'], ['pouch', '#2458a8', '#f5d25c']]],
  ['depotto', 'Outfit', 700, 104, '#fdfdfc', '#17171a', '#fbf1df', '#1d1a18', ['#f0e2c8', '#e7d5b4'], 'plain', ['Storage worth', 'standing by'], 'Grow your counter, store by store', [['cabinet', '#2b2c30', '#c9372c'], ['cabinet', '#8f1f1a', '#f1e4cf'], ['jar', '#5a100e', '#d8c9b0'], ['cabinet', '#3a3b40', '#e4b34a']]],
  ['KINTRA', 'Tektur', 500, 100, '#1f86d6', '#071c33', '#ffffff', '#0d2236', ['#8f9aa3', '#c5ccd1'], 'window', ['Train where', 'you stand'], 'Our bestsellers', [['dumbbell', '#23272d', '#1f86d6'], ['flask', '#2a9be8', '#e4e8ec'], ['dumbbell', '#3b4149', '#f2b21c'], ['tee', '#1f6fb8', '#ffffff']]],
  ['OLKEN', 'Poiret', 400, 122, '#08080a', '#f3f3f3', '#f4f4f5', '#121214', ['#6d655c', '#46403a'], 'window', ['Headwear for', 'grey weather'], 'The winter shelf', [['hat', '#8a5a3c', '#000000'], ['hat', '#3a3c42', '#000000'], ['pack', '#26272b', '#4a4c52'], ['hat', '#7d8472', '#000000']]],
  ['FAR HOLLOW', 'Outfit', 800, 78, '#e27a1c', '#33190a', '#fff8ee', '#3a200e', ['#8fae9a', '#6b7f56'], 'window', ['Out past', 'the last road'], 'Carry less, walk further', [['pack', '#e4572a', '#2f4f6f'], ['tee', '#7a8a52', '#ffffff'], ['pack', '#c9a43a', '#5a3a22'], ['flask', '#2f5f5a', '#d9dcd6']]],
  ['verda', 'Gloock', 400, 128, '#6b8f43', '#f7f6e4', '#fbf9ee', '#2c3b1c', ['#a4582f', '#7b3e20'], 'window', ['Green things for', 'dark corners'], 'Pots, soil and patience', [['plant', '#c4693c', '#3f7a35'], ['plant', '#e4dccb', '#4f8f45'], ['jar', '#c98a3a', '#7a4a20'], ['plant', '#33554c', '#6aa04a']]],
];
const bars = (x, y, w, n, s, c, a = .5) => { g.save(); g.globalAlpha *= a; g.fillStyle = c; for (let i = 0; i < n; i++) { let u = x; const end = x + w * (i === n - 1 ? .6 : .88 + .12 * hash(i + w)); for (let k = 0; u < end; k++) { const q = s * (1 + 3.4 * hash(k * 3 + i * 17 + w)); g.fillRect(u, y + i * s * 1.9, Math.min(q, end - u), s * .62); u += q + s * .55; } } g.restore(); };
const say = (t, x, y, s, c, f, w = 600) => { g.font = `${w} ${s}px ${f}`; g.fillStyle = c; g.textAlign = 'left'; g.fillText(t, x, y); };
const wrap = (t, w, s, f, wt) => { g.font = `${wt} ${s}px ${f}`; return t.split(' ').reduce((L, q) => { const u = L.length ? L[L.length - 1] + ' ' + q : q; if (L.length && g.measureText(u).width <= w) L[L.length - 1] = u; else L.push(q); return L; }, []); };
const put = (p, x, y, h, name) => PRODUCT[p[0]](x, y, ['jar', 'mug', 'hat', 'dumbbell'].includes(p[0]) ? h * (p[0] === 'dumbbell' ? .42 : .55) : h, p[1], p[2], name);
function card(x, y, w, h, c, fn) { g.save(); g.shadowColor = 'rgba(0,0,0,.22)'; g.shadowBlur = 26; g.shadowOffsetY = 12; rr(x, y, w, h, R, c); g.restore(); g.save(); g.beginPath(); g.roundRect(x, y, w, h, R); g.clip(); g.translate(x, y); fn(w, h); g.restore(); }

function board(i) {
  const [name, fam, wt, size, bg, ink, paper, text, set, mood, claim, second, P] = SHOPS[i], short = name.split(' ')[0].replaceAll('.', ''), serif = ['Gloock', 'Italiana', 'YoungSerif', 'Damion', 'Poiret'].includes(fam) ? 'Gloock' : 'Outfit', sw = serif === 'Gloock' ? 400 : 700, U = BW;
  g.fillStyle = lin(0, 0, BW, BH, [0, bg], [1, mix(bg, -.07)]); g.fillRect(0, 0, BW, BH);
  g.save(); g.translate(.158 * U, .208 * U); g.rotate(TILT);
  const H1 = .285 * U, GAP = .024 * U, photo = (p, s, md, k) => (w, h) => { room(w, h, set[s], set[1 - s], i * 7 + k, md); put(p, w * .5, h * .93, h * .9, short); vignette(w, h, .3); };
  // row above: two cards cut by the top edge
  card(.233 * U, -H1 - GAP - .02 * U, .54 * U, H1 + .02 * U, paper, (w, h) => { for (let k = 0; k < 4; k++) { const x = w * (.04 + k * .24); g.save(); clip(x, 0, w * .215, h * .8, () => { g.translate(x, 0); photo(P[(k + 1) % P.length], k % 2, 'window', k)(w * .215, h * .8); }, 8); g.restore(); bars(x, h * .86, w * .15, 2, 9, text, .6); } });
  // left: tall close-up of a product
  card(-.565 * U, 0, .541 * U, H1, set[1], (w, h) => { g.save(); g.translate(w * .5, 0); room(w * .5, h, set[0], set[1], i + 3, 'window'); put(P[1 % P.length], w * .3, h * 1.18, h * 1.25, short); vignette(w * .5, h); g.restore(); });
  // the big page: header line, picture, claim, button
  card(0, 0, .54 * U, H1, paper, (w, h) => {
    const top = h * .1, low = i % 3 === 0 ? h : h * .8; g.fillStyle = i % 2 ? paper : mix(text, -.2); g.fillRect(0, 0, w, top); const c = i % 2 ? text : '#ffffff';
    word(name, w * .5, top * .66, top * .42, c, serif, sw); bars(w * .05, top * .4, w * .2, 1, 9, c, .7); bars(w * .82, top * .4, w * .13, 1, 9, c, .7);
    clip(0, top, w, low - top, () => { g.translate(0, top); const q = low - top; room(w, q, set[0], set[1], i * 5, mood);
      if (mood === 'dust') put(P[0], w * .5, q * 1.12, q * 1.12, short); else { put(P[1 % P.length], w * .8, q * .8, q * .5, short); put(P[2 % P.length], w * .53, q * .82, q * .52, short); put(P[0], w * .66, q * .93, q * .85, short); }
      vignette(w, q, .45); const light = mood === 'plain' ? text : '#ffffff'; claim.forEach((t, k) => say(t, w * .055, q * .36 + k * q * .125, q * .115, light, serif, sw)); const y = q * .36 + claim.length * q * .125; bars(w * .055, y - q * .04, w * .26, 2, 10, light, .8);
      rr(w * .055, y + q * .05, w * .14, q * .1, 8, ink === '#f4b21b' ? ink : bg === '#fdfdfc' ? '#c9372c' : paper); bars(w * .08, y + q * .085, w * .1, 1, 11, ink === '#f4b21b' ? '#222222' : bg === '#fdfdfc' ? '#ffffff' : text, .9); });
    if (low < h) { say(second, w * .3, low + h * .085, h * .055, text, serif, sw); bars(w * .33, low + h * .12, w * .34, 1, 9, text, .45); }
  });
  // right: a product on set, cut by the edge
  card(.564 * U, 0, .54 * U, H1, set[0], (w, h) => { room(w * .66, h, set[1], set[0], i + 9, mood === 'dust' ? 'dust' : 'window'); put(P[P.length - 1], w * .3, h * 1.02, h * .95, short); put(P[0], w * .5, h * .96, h * .6, short); vignette(w * .66, h); });
  // row below: story card and the product row
  const y2 = H1 + GAP; card(-.31 * U, y2, .54 * U, .29 * U, paper, (w, h) => { g.save(); g.translate(w * .12, 0); photo(P[0], 1, 'window', 5)(w * .36, h); g.restore(); wrap(second, w * .4, h * .088, serif, sw).forEach((t, k, all) => say(t, w * .54, h * (.41 - (all.length - 1 - k) * .1), h * .088, text, serif, sw)); bars(w * .54, h * .5, w * .38, 4, 11, text, .45); rr(w * .54, h * .75, w * .2, h * .1, 8, text); bars(w * .57, h * .785, w * .13, 1, 11, paper, .9); });
  card(.254 * U, y2, .56 * U, .32 * U, paper, (w, h) => { g.textAlign = 'center'; word(second, w * .5, h * .14, h * .082, text, serif, sw); bars(w * .3, h * .18, w * .4, 1, 9, text, .45);
    for (let k = 0; k < 4; k++) { const x = w * (.035 + k * .238); clip(x, h * .27, w * .22, h * .46, () => { g.translate(x, h * .27); g.fillStyle = lin(0, 0, w * .2, h * .46, [0, mix(set[1], .72)], [1, mix(set[1], .45)]); g.fillRect(0, 0, w * .22, h * .46); put(P[k % P.length], w * .105, h * .43, h * .38, short); }, 10); bars(x, h * .77, w * .17, 2, 10, text, .7); rr(x, h * .86, w * .2, h * .065, 5, text); } });
  g.restore();
  say(name, .055 * U, .1 * U, size, ink, fam, wt);
  for (let k = 0; k < 5000; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; g.fillRect(hash(k) * BW, hash(k + .5) * BH, 2, 2); } // fine paper grain
}
export const BOARD = []; // [full picture, small copy for the wall]
export function drawStores(back) {
  SHOPS.forEach((_, i) => {
    const c = canvas(BW, BH); use(c.getContext('2d')); board(i);
    const half = canvas(BW / 2, BH / 2), h = half.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(c, 0, 0, BW / 2, BH / 2);
    const s = canvas(Math.round(334 * SCALE), Math.round(250.5 * SCALE)), q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(half, 0, 0, s.width, s.height); BOARD.push([c, s]);
  });
  use(back);
}
