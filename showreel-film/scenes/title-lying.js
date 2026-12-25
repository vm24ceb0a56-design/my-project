// Frames 221-233: the phone lies in the dark; a blue and pink dawn spreads down its screen behind a dark heart.
import { W, H, track, lerp, layer } from '../kit.js';
const hex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
// screen colour down the column x = 420 (960x540 units), read every 12 units from y = 180
const ROWS = Object.entries({
  221: '4462f3 4462f3 4060f3 385df2 315af0 1d4be6 2156f2 2950e9 5e54c5 8e57aa 794897 462f75 251f5d 181648 110f37 0b0e2d 080c27 090a1e 070918 040612',
  224: '4a63f1 4a63f1 4462f3 3d60f2 2d5af1 1e50ea 254fef 7655ca b75cbb b45ab1 7c479f 413581 252060 171547 121038 0d0e2d 0a0b27 090a1e 050716 020410',
  227: '4a63f1 4662f3 4262f5 325cf0 265cf2 2151f1 5c3dc7 b72894 d32086 c42b85 ad3783 8b3574 6b3364 462552 251b40 121131 0a0b29 090a1e 060817 050511',
  230: '4861f2 4060f2 365ef1 275af1 1b51ef 4c40d2 aa2696 d91078 de1a80 ce2a89 b53588 973a81 72356e 4f295c 281b49 16113a 0d0c2b 0b0b23 060817 030511',
  233: '4a64ee 4762e5 2759f0 2e4de6 9330a7 d8137c ea1483 e92a9b e444ae d453b7 bd58b6 8d4da4 543583 2f2466 1c184a 131138 0c0d2b 090921 060817 020410',
}).map(([f, s]) => [+f, s.split(' ').flatMap(hex)]);
const SHIFT = [[221, [9, 26.5]], [222, [7, 20]], [223, [5.5, 16]], [224, [4.5, 13]], [225, [3.4, 10]], [227, [2.2, 6.6]], [230, [.7, 3.5]], [233, [0, 0]], [234, [-.2, -.9]]];
const GLASS = new Path2D('M326 158 C360 158 440 170 512 181 C548 187 562 197 575 215 L775 520 L470 540 L436 540 L332 246 C322 220 316 200 315 184 C314 166 318 158 326 158 Z'), SIDE = new Path2D('M326 157 C308 157 303 166 300 182 C297 197 297 206 303 222 L424 540 L446 540 L330 246 C320 220 314 200 314 184 C314 170 317 162 326 157 Z');
const HEART = new Path2D('M485 361 L458 311 C451 296 461 287 478 287.5 C501 288 522 302 527 319 C548 314 577 330 583 350 C587 363 575 367 555 366 Z');
const RIMS = new Path2D('M317 196 L332 246 L440 548 M578 219 L700 405 L790 540'); let art; export const loadLying = () => { art = layer(); };
export function drawLying(g, f) {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H); const [dx, dy] = track(SHIFT, f), row = track(ROWS, f);
  g.save(); g.scale(4 / 3, 4 / 3); g.translate(dx, dy);
  g.fillStyle = '#050506'; g.fill(GLASS); g.save(); g.clip(GLASS);
  // bands lie across the glass, and run down a little along both of its sides
  const a = art; a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, 1920, 1080);
  const q = a.createLinearGradient(0, (180 - dy) * 2, 0, (180 + 19 * 12 - dy) * 2); for (let i = 0; i < 20; i++) q.addColorStop(i / 19, `rgb(${row.slice(i * 3, i * 3 + 3).map((v) => Math.max(0, Math.round(v))).join(' ')})`);
  a.fillStyle = q; a.setTransform(1, .115, 0, 1, 0, -420 * .115 * 2); a.fillRect(500, -200, 1200, 1500); g.save(); g.filter = 'blur(1.5px)'; g.drawImage(art.c, 0, 0, 960, 540); g.restore();
  // along both rims the same colours start higher and reach further down
  a.setTransform(2, 0, 0, 2, 0, 0); a.clearRect(0, 0, 960, 540); a.filter = 'blur(9px)'; a.strokeStyle = '#000'; a.lineWidth = 17; a.stroke(RIMS); a.filter = 'none'; a.globalCompositeOperation = 'source-in';
  for (const [x, w, lift, c] of [[280, 170, -30, 0], [450, 400, -22, 1]]) { const y0 = 180 - dy + lift + c * 34, q2 = a.createLinearGradient(0, y0, 0, y0 + 19 * 12 + 58); for (let i = 0; i < 20; i++) q2.addColorStop(i / 19, `rgb(${row.slice(i * 3, i * 3 + 3).map((v) => Math.max(0, Math.round(v))).join(' ')})`); a.save(); a.beginPath(); a.rect(x, 0, w, 540); a.clip(); a.fillStyle = q2; a.fillRect(x, 0, w, 540); a.restore(); }
  g.drawImage(art.c, 0, 0, 960, 540);
  const deep = g.createLinearGradient(420, 330, 395, 480); deep.addColorStop(0, 'rgb(0 0 0 / 0)'); deep.addColorStop(1, '#000'); g.fillStyle = deep; g.fillRect(250, 300, 600, 260);
  const glow = track([[221, 0], [224, .3], [228, .85], [234, 1]], f); g.save(); g.filter = 'blur(3px)'; g.strokeStyle = `rgb(${lerp(150, 240, glow)} ${lerp(70, 40, glow)} ${lerp(190, 150, glow)} / ${.4 + .45 * glow})`; g.lineWidth = 3.4; g.stroke(HEART); g.restore(); g.fillStyle = '#010102'; g.fill(HEART);
  g.save(); g.translate(442.5, 188); g.rotate(.165); g.fillStyle = '#010103'; g.beginPath(); g.roundRect(-41.5, -8.6, 83, 17.2, 9); g.fill(); g.restore(); g.restore();
  // black rim of the glass, then the metal side with its keys
  const fade = (c0, c1, y0 = 330, y1 = 500) => { const v = g.createLinearGradient(330, y0, 290 + 30, y1); v.addColorStop(0, c0); v.addColorStop(1, c1); return v; };
  g.lineWidth = 3.4; g.strokeStyle = fade('#08080c', 'rgb(0 0 0 / 1)'); g.stroke(GLASS); g.lineWidth = 1.1; g.strokeStyle = fade('rgb(120 118 128 / .85)', 'rgb(90 90 100 / 0)', 250, 520); g.save(); g.translate(1.5, -2.5); g.stroke(new Path2D('M326 158 C360 158 440 170 512 181 C548 187 562 197 575 215 L775 520')); g.restore();
  g.save(); g.clip(SIDE); const s = g.createLinearGradient(302, 262, 336, 249); [[0, '#4e4f62'], [.16, '#a9a9c8'], [.5, '#c3c3df'], [.8, '#a4a4c4'], [.92, '#33333e'], [1, '#0a0a0d']].forEach(([p, c]) => s.addColorStop(p, c)); g.fillStyle = s;
  for (let y = 150; y < 540; y += 1) { g.save(); g.translate((y - 256) * .379, y - 256); g.fillRect(270, 256, 90, 1.6); g.restore(); }
  g.fillStyle = 'rgb(70 70 84 / .55)'; g.fillRect(296, 155, 40, 14); g.strokeStyle = 'rgb(226 226 246 / .75)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(320, 188); g.lineTo(303, 194); g.stroke();
  g.strokeStyle = 'rgb(44 44 60 / .95)'; g.lineWidth = 1.9; for (const [x, y, n] of [[321, 234, 23], [334, 266, 37], [350, 306, 37]]) { g.beginPath(); g.moveTo(x - 2, y - 1); g.quadraticCurveTo(x + 2, y, x + 3.5, y + 6); g.lineTo(x + n * .37, y + n - 5); g.quadraticCurveTo(x + n * .37 + 1, y + n, x + n * .37 - 3, y + n - 1); g.stroke(); }
  const dark = g.createLinearGradient(0, 330, 0, 500); dark.addColorStop(0, 'rgb(0 0 0 / 0)'); dark.addColorStop(.55, 'rgb(0 0 0 / .62)'); dark.addColorStop(1, '#000'); g.fillStyle = dark; g.fillRect(250, 300, 300, 260); g.restore();
  g.restore();
}
