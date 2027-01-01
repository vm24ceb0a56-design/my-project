// Draws the seventeen shop boards: brand colour, wordmark, and tilted cards. Eight arrangements, all keeping the reference's slant and gaps.
import { g, use, canvas, lin, rr, hash, SCALE } from './kit.js';
import { mix } from './products.js';
import { SHOPS } from './shops.js';
import { CARD, say } from './cards.js';
export const BW = 1600, BH = 1200;
const TILT = -15 * Math.PI / 180, R = 28;
// [card, x, y, width, height, extra] in shares of the board's width, along the slant; 0,0 is the corner of the main page
const LAYOUT = {
  A: [['quote', .233, -.21, .34, .186], ['badge', .597, -.21, .30, .186], ['close', -.40, 0, .376, .285, 1], ['hero', 0, 0, .54, .285], ['picture', .564, 0, .42, .285, 3], ['story', -.31, .309, .54, .29, 2], ['row', .254, .309, .56, .32]],
  B: [['view', .20, -.264, .40, .24, 1], ['quote', .624, -.21, .40, .19], ['picture', -.374, 0, .35, .37, 1], ['split', 0, 0, .60, .37], ['badge', .624, 0, .40, .173], ['close', .624, .197, .40, .173, 2], ['duo', .06, .394, .44, .33, 0], ['close', -.27, .394, .306, .30, 3], ['list', .524, .394, .44, .33]],
  C: [['duo', .215, -.335, .46, .31, 2], ['close', -.33, 0, .306, .285, 0], ['hero', 0, 0, .54, .285], ['close', .564, 0, .36, .285, 1], ['quote', -.29, .309, .30, .20], ['view', -.29, .533, .30, .2, 2], ['duo', .034, .309, .45, .33, 1], ['story', .508, .309, .50, .30, 3]],
  D: [['picture', .22, -.25, .30, .226, 2], ['story', .544, -.25, .48, .226, 1], ['view', -.44, 0, .416, .18, 1], ['close', -.44, .204, .416, .196, 1], ['hero', 0, 0, .52, .40], ['close', .544, 0, .36, .40, 2], ['row', .10, .424, .60, .33], ['quote', -.26, .424, .336, .18], ['badge', .724, .424, .30, .2]],
  E: [['join', .24, -.23, .30, .206], ['view', .564, -.23, .46, .206, 2], ['close', -.40, 0, .376, .33, 2], ['split', 0, 0, .58, .33], ['quote', .604, 0, .40, .33], ['round', -.26, .354, .50, .30], ['duo', .264, .354, .46, .34, 1], ['picture', .748, .354, .30, .3, 1]],
  F: [['view', .22, -.28, .42, .256, 2], ['close', .664, -.28, .36, .256, 3], ['picture', -.40, 0, .376, .39, 1], ['hero', 0, 0, .58, .34], ['strip', 0, .345, .58, .045], ['close', .604, 0, .36, .39, 2], ['duo', .22, .414, .46, .34, 0], ['view', -.11, .414, .306, .30, 1], ['story', .704, .414, .5, .30, 3]],
  G: [['view', .22, -.24, .36, .216, 1], ['picture', .604, -.24, .4, .216, 2], ['close', -.38, 0, .356, .34, 1], ['hero', 0, 0, .56, .34], ['join', .584, 0, .32, .19], ['badge', .584, .214, .32, .19], ['duo', .20, .364, .46, .36, 0], ['picture', -.16, .364, .336, .30, 1], ['close', .684, .428, .32, .29, 3]],
  H: [['badge', .24, -.20, .30, .176], ['close', .564, -.24, .40, .216, 1], ['close', -.36, 0, .336, .34, 2], ['split', 0, 0, .60, .36], ['picture', .624, 0, .36, .36, 1], ['round', -.20, .384, .46, .30], ['list', .284, .384, .36, .34, 1], ['duo', .668, .384, .46, .33, 1]],
};
const PLAIN = ['close', 'picture', 'view', 'badge', 'hero'];
function card(c, i, [kind, x, y, w, h, k]) {
  const U = BW; x *= U; y *= U; w *= U; h *= U;
  g.save(); g.shadowColor = 'rgba(0,0,0,.24)'; g.shadowBlur = 26; g.shadowOffsetY = 12; rr(x, y, w, h, R, PLAIN.includes(kind) ? c.set[1] : c.paper); g.restore();
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, R); g.clip(); g.translate(x, y); CARD[kind](c, i, w, h, k); g.restore();
}
function board(c, i) {
  g.fillStyle = lin(0, 0, BW, BH, [0, c.board], [1, mix(c.board, -.07)]); g.fillRect(0, 0, BW, BH);
  g.save(); g.translate(.158 * BW, .208 * BW); g.rotate(TILT); LAYOUT[c.layout].forEach((q) => card(c, i, q)); g.restore();
  const [f, wt, size] = c.logo; say(c.name, .055 * BW, .1 * BW, size, c.ink, f, wt);
  for (let k = 0; k < 9000; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.045)'; g.fillRect(hash(k) * BW, hash(k + .5) * BH, 2, 2); } // fine grain
}
export const BOARD = []; // [full picture, small copy for the wall]
export function drawStores(back) {
  SHOPS.forEach((c, i) => {
    const big = canvas(BW, BH); use(big.getContext('2d')); board(c, i);
    const half = canvas(BW / 2, BH / 2), h = half.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(big, 0, 0, BW / 2, BH / 2);
    const s = canvas(Math.round(334 * SCALE), Math.round(250.5 * SCALE)), q = s.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(half, 0, 0, s.width, s.height); BOARD.push([big, s]);
  });
  use(back);
}
