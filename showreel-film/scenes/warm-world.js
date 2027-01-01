// The garden as one large painting, in the units of the close shot (x -350..1653, y -203..923). The wide shot shows all of it.
import { layer, hash, lerp, picture, seg, smooth } from '../kit.js';
import { hex, css } from './warm-ui.js';
import { bush, fern, shrub, grass, stone, branch, leaf } from './warm-plants.js';
export const WX = -350, WY = -203, WW = 2003, WH = 1126; const Q = 1.5;
// Light on the wall and the floor, measured: rows every 75, columns every 77 units.
const LIGHT = `8b908a 959992 aaaca1 babbae bebfb1 a0a59c 8b9691 87928f 9ba29e b1b6b0 c5c7bf d5d6ca dcddd0 b9bcb3 8e9996 879390 a1a7a0 b2b2a7 a6aa9d 9b9f95 8a9088 868c84 8b8f86 8b8f86 7f847c 747a74
8e938d 8e938d 9da19a b5b6ab c5c6b9 c8c9bc aeb3aa 929d98 8c9794 9ca49f b0b5ae c8cac1 dfdfd3 dedfd3 a7afa8 748585 6b7c7e 7c8886 869089 939a93 8a9188 868c84 8b8f86 8b8f86 7f847c 747a74
818883 969b95 a2a7a1 b0b3ac c4c5ba d1d2c5 d2d3c6 b4b9ae 98a19c 929d99 959e98 b1b6b0 cfd2ca dee0d7 c0c6be 9ba7a3 738486 607375 6b7a78 8a938c 8a938b 868c84 8b8f86 8b8f86 7f847c 747a74
6b7573 898f8b a0a59f adb2ac b1b5af c3c3bb d3d3c8 d0d1c4 b6b9ad a0a69f 8d9893 98a29c aeb7b1 cdd2ca e0e2d5 daddd0 b2b9b0 798a86 5f7573 7e8985 8f978f 98a098 a3a89e a3a89e 959a90 868c84
616f6e 717e7c 8a928e a7aca6 a9afaa b1b4b0 d2d2ca e1e1d4 d9d9cb c3c5b9 a2a9a2 929d99 92a09b a7b5af c9cfc6 e1e3d7 dadcd0 adb6ad 728a86 667776 7f8984 9ca29a a8aca2 a8aca2 989d93 868c84
586868 687877 6f7d7c 909a95 a0a69f a8aba5 b4b5ab d0d0c2 dfdfd0 d7d8c9 c1c4b7 a3a9a2 8f9d99 8a9b97 a5b1ac c1c7bf d2d5cc b6bdb6 81928d 6a7a78 7a8782 929a92 a4a89e a4a89e 959a90 868c84
556666 617170 667776 788584 8b938d 979b93 9a9d92 b4b5a8 cbccbd d5d6c8 cfd0c2 bec0b4 9aa29c 8b9895 8a9b98 889794 9ca7a4 b2bbb5 98a39d 8d998f 87938c 949c94 a4a89e a4a89e 959a90 868c84
53615f 5a6968 5e6f6e 61706d 737d78 7f867e 7d8379 8c9085 b0b2a5 c8cabd c8c9bc c3c3b6 a3a59f 8f9693 83938f 7f8e8b 8f9c98 939a93 9da89d a6b0a1 97a095 9aa097 a4a89e a4a89e 959a90 868c84
46544f 4d5a55 505e59 58645f 666f69 6d746c 6c7268 7a7e73 989a8d a9ab9f b3b5a7 bbbcad bdbeb0 a7aca2 9aa499 919c93 88938b 8f978f 99a597 b4b8aa a9aca2 a3a69c a4a89e a4a89e 959a90 868c84
3a4640 3f4b45 445049 4a564f 525c54 5a6158 5b6056 676a5e 86887a 989a8c a9ab9c b6b8a8 c0bfac c6c8b5 aeb2a0 98a08f 8f978a 8b9287 98a094 a5a99c a9aca2 a3a69c a4a89e 989c92 868b81 747a70
28302a 2c342e 333b34 3a423a 40483e 474d42 4a4f43 54574a 6a6c5d 787a6a 86887a 90927f 989886 9c9c88 8c8f7c 7a806e 6f7564 6a7062 6c7264 767b6d 7c8073 7c8073 767b6d 6a7062 5b6155 4d5348
161914 171b16 1c211a 22281f 2c3125 373a2b 3e4130 4a4b35 4a4b35 4a4b35 4d4d34 4b4931 4c4c33 4b4c36 4c4f3a 434939 3f453a 3b4039 323831 2f3227 26281d 1e221d 292c22 2c2f24 3f402b 4a492e
232623 292c28 30322d 373934 3f413b 494b44 51524b 58594e 5d5c4f 605f52 5b594b 5d5a4d 595649 555246 545145 565347 545246 515144 4f4f43 504e40 4a4838 444234 3c3a2e 34322a 34322a 2a2922
2e302c 31322e 353631 3a3b36 40413b 494a44 53544c 5c5c50 646256 676557 615f51 696657 646153 5a574b 555246 545044 534f43 534f43 545043 565141 504c3c 4a4636 423f30 3a372a 332f26 2c2920
42423d 464640 474740 4a4943 4f4d46 55534b 605e54 6f6d61 7b796b 7f7c6d 7f7b6b 888475 868172 7a7566 6c6758 666153 635e50 625c4e 645c4e 69604e 645b48 5b523a 544b36 4c4432 443d30 3d3826`;
const FLOOR = 878, R1 = [[1465, 900], [1462, 850], [1500, 795], [1560, 755], [1640, 742], [1720, 745], [1770, 775], [1785, 810], [1760, 850], [1720, 900], [1660, 935], [1540, 930]], R2 = [[1700, 900], [1710, 850], [1760, 822], [1830, 818], [1890, 850], [1905, 900], [1890, 950], [1800, 958], [1715, 945]];
const soft = (g, px, draw) => { const t = layer(g.c.width / 2, g.c.height / 2); t.scale(Q / 2, Q / 2); draw(t); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${px * Q}px)`; g.drawImage(t.c, 0, 0, g.c.width, g.c.height); g.restore(); };
// Plaster grain from the garden picture with its own light and shadows divided out (mid grey = no change).
function plaster(img) {
  const w = 1920, h = 500, a = layer(w, h), b = layer(w, h); a.drawImage(img, 0, 0); a.drawImage(img, 1000, 0, 260, h, 1660, 0, 260, h); b.filter = 'blur(11px)'; b.drawImage(a.c, 0, 0); const A = a.getImageData(0, 0, w, h), B = b.getImageData(0, 0, w, h).data, D = A.data;
  for (let i = 0; i < D.length; i += 4) { const v = (D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11) / (B[i] * .3 + B[i + 1] * .59 + B[i + 2] * .11 + 1); D[i] = D[i + 1] = D[i + 2] = 128 * Math.min(1.5, Math.max(.45, 1 + (v - 1) * .9)); }
  a.putImageData(A, 0, 0); return a.c;
}
function wall(g, img) {
  const m = layer(26, 15); LIGHT.split('\n').forEach((r, j) => r.split(' ').forEach((c, i) => { const v = hex(`#${c}`); m.fillStyle = css(j < 11 ? v.map((q) => Math.min(244, 168 + (q - 168) * 1.22 + 7)) : v); m.fillRect(i, j, 1, 1); }));
  let t = m; for (const k of [2, 4, 8, 16]) { const u = layer(26 * k, 15 * k); u.imageSmoothingQuality = 'high'; u.drawImage(t.c, 0, 0, u.c.width, u.c.height); t = u; } // enlarged in steps: soft, with no blocks
  g.imageSmoothingQuality = 'high'; g.drawImage(t.c, 0, 0, WW, WH);
  g.save(); g.beginPath(); g.rect(0, 0, WW, FLOOR); g.clip();
  soft(g, 9, (t) => { for (let i = 0; i < 620; i++) { const top = i < 420, x = top ? 1050 + 440 * hash(i, 1) : 1090 + 310 * hash(i, 1), y = top ? 20 + 260 * hash(i, 2) + (x - 1050) * .25 : 440 + 120 * hash(i, 2); if (hash(Math.floor(x / 60), Math.floor(y / 45)) < .38) continue; leaf(t, x, y, 32, 12, hash(i, 3) * 6.28, 'rgba(70,92,98,.26)'); } }); // shadows of leaves outside the picture
  soft(g, 5, (t) => { for (let i = 0; i < 240; i++) { const u = hash(i, 6), x = 640 + 190 * u, y = 500 + 190 * hash(i, 7) + (x - 640) * .5; leaf(t, x, y, 30, 7, .7 + hash(i, 8) * .5, 'rgba(84,96,96,.4)'); } }); // the bush's shadow
  g.globalCompositeOperation = 'hard-light'; const p = plaster(img); for (const [sx, x] of [[1, 0], [-1, 3328]]) for (const [sy, y] of [[1, -20], [-1, 846]]) { g.save(); g.translate(x, y); g.scale(sx, sy); g.drawImage(p, 0, 0, 1664, 433); g.restore(); } g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(70,130,125,.1)'; g.fillRect(970, 0, 415, FLOOR); g.fillStyle = 'rgba(40,110,108,.16)'; g.fillRect(1385, 0, 106, FLOOR);
  for (const x of [835, 1385, 1491]) { g.fillStyle = `rgba(30,36,34,${x === 835 ? .4 : .2})`; for (let y = 0; y < FLOOR; y += 7) g.fillRect(x + (hash(y, x) - .5) * 1.8, y, x === 835 ? .8 + 1.5 * hash(y, 4) : .9, 7); }
  for (let i = 0; i < 120; i++) { const near = i < 60, x = near ? 760 + 190 * hash(i, 11) : WW * hash(i, 11), y = 500 * hash(i, 12) ** 1.4, L = 30 + 170 * hash(i, 13); g.strokeStyle = `rgba(38,46,44,${.04 + .11 * hash(i, 14)})`; g.lineWidth = .6 + 1.5 * hash(i, 15); g.beginPath(); g.moveTo(x, y); for (let k = 1; k <= 6; k++) g.lineTo(x + (hash(i * 7 + k, 16) - .5) * 3, y + L * k / 6); g.stroke(); }
  for (let i = 0; i < 900; i++) { const c = hash(i, 24) < .3, x = c ? 780 + 320 * hash(i, 21) : WW * hash(i, 21), y = 700 * hash(i, 22), r = .4 + 2.2 * hash(i, 23) ** 4; g.fillStyle = `rgba(28,33,31,${.25 + .5 * hash(i, 25)})`; g.beginPath(); g.ellipse(x, y, r, r * (.7 + .9 * hash(i, 26)), 0, 0, 7); g.fill(); }
  for (const [cx, cy, r, n] of [[640, 312, 18, 70], [782, 290, 15, 60], [805, 176, 14, 70], [1030, 430, 26, 110], [1245, 412, 7, 24]]) for (let i = 0; i < n; i++) { const a = hash(i, cx) * 6.28, q = r * hash(i, cy) ** .6; g.fillStyle = `rgba(48,54,52,${.15 + .4 * hash(i, 31)})`; g.beginPath(); g.ellipse(cx + Math.cos(a) * q * .8, cy + Math.sin(a) * q * 1.25, .6 + 2 * hash(i, 32), .5 + 1.4 * hash(i, 33), a, 0, 7); g.fill(); }
  g.restore();
}
function floor(g) {
  g.save(); g.beginPath(); g.rect(0, FLOOR - 4, WW, WH); g.clip(); for (let i = 0; i < 2600; i++) { const y = FLOOR + (WH - FLOOR) * hash(i, 41), L = 30 + 260 * hash(i, 42); g.fillStyle = hash(i, 43) > .5 ? `rgba(190,184,164,${.045 * hash(i, 44)})` : `rgba(10,10,6,${.085 * hash(i, 44)})`; g.fillRect(WW * hash(i, 45) - 80, y, L, .8 + 2.6 * hash(i, 46)); }
  const e = g.createLinearGradient(0, FLOOR - 4, 0, FLOOR + 26); e.addColorStop(0, 'rgba(200,200,186,0)'); e.addColorStop(.22, 'rgba(200,200,186,.5)'); e.addColorStop(1, 'rgba(200,200,186,0)'); g.fillStyle = e; g.globalAlpha = .7; g.fillRect(0, FLOOR - 4, WW, 30); g.globalAlpha = 1;
  g.strokeStyle = 'rgba(18,17,12,.55)'; for (let k = 0; k < 3; k++) { g.lineWidth = 1 + k; g.globalAlpha = 1 - k * .3; g.beginPath(); for (let i = 0; i <= 24; i++) g[i ? 'lineTo' : 'moveTo'](790 - i * .5 + (hash(i, 51) - .5) * 5 + k * 2, FLOOR + i * 10.5); g.stroke(); } g.restore();
}
function plants(g, img) {
  const under = g; g = layer(under.c.width, under.c.height); g.scale(Q, Q);
  const G = ['#0a0d08', '#12180e', '#1f2816', '#333c20', '#5a6036', '#a09e6c'], D = ['#080b06', '#0f150a', '#19210e', '#283014', '#454b22'], L = ['#141d13', '#273523', '#3f5338', '#6f8460'], Y = ['#0c0e07', '#191b0d', '#2e2c14', '#4b4522', '#857a42'];
  const dusk = g.createLinearGradient(0, 700, 0, FLOOR); dusk.addColorStop(0, 'rgba(12,16,9,0)'); dusk.addColorStop(1, 'rgba(12,16,9,.93)'); g.fillStyle = dusk; g.fillRect(0, 700, WW, FLOOR - 700);
  for (let i = 0; i < 9; i++) shrub(g, 190 + i * 21, 862, 120 + 60 * hash(i, 3), 5, 13, ['#070b07', '#121a11', '#223020', '#34452f'], 60 + i); // dark growth at the far left
  bush(g, 492, 560, 196, 160, 9500, 11, G, 3, [490, 812]); grass(g, 500, 620, 860, 120, 90, ['#3a3c22', '#77744a', '#a8a47a'], 71);
  fern(g, 700, 830, 215, 21, 2.9, D, 7); shrub(g, 880, 850, 225, 9, 25, ['#090c06', '#131a0c', '#222b13', '#3c4522', '#80864c'], 12);
  grass(g, 950, 1110, 862, 130, 130, ['#33361a', '#6b6c3a', '#a3a16c'], 73); fern(g, 1185, 815, 185, 13, 2.5, L, 21, -.05); grass(g, 1310, 1400, 800, 130, 50, ['#4a4a38', '#8a8468', '#b4ab8c'], 75);
  branch(g, [[1284, 778, 17], [1312, 700, 15], [1350, 606, 14], [1398, 540, 14], [1442, 494, 13], [1466, 436, 11], [1494, 374, 10], [1552, 318, 10], [1588, 262, 9], [1628, 214, 8], [1690, 150, 7], [1760, 60, 6]]);
  stone(g, img, R2, [1384, 684, 165, 92], .45); stone(g, img, R1, [1408, 698, 298, 176], .72); stone(g, img, R2, [1300, 752, 120, 60], .7); stone(g, img, R1, [1100, 768, 325, 104], .3);
  fern(g, 1770, 850, 130, 9, 2.6, ['#1a2114', '#38422c', '#626b50'], 31); grass(g, 520, 1100, 882, 40, 1500, Y, 81); grass(g, 0, 520, 882, 46, 1500, ['#0b0f08', '#1a2010', '#333818', '#5a5628'], 82); grass(g, 1000, 1760, 882, 34, 1100, ['#0c0f08', '#191f10', '#2c3318', '#565a2e'], 83);
  under.save(); under.setTransform(1, 0, 0, 1, 0, 0); under.filter = 'blur(1px)'; under.drawImage(g.c, 0, 0); under.restore(); g = under;
  soft(g, 4.5, (t) => { fern(t, 40, 850, 270, 14, 2.4, ['#0a1406', '#16290c', '#2a4716', '#436326'], 91); fern(t, 150, 860, 160, 9, 2.4, ['#0a1207', '#16240d', '#233816'], 93); }); // out of focus, close to the lens
}
// Leaves hanging in front of the lens at the right, and the pale bokeh below them.
function front() {
  const g = layer(Math.round(WW * .75), Math.round(WH * .75)), T = ['#1f2719', '#323c24', '#454f2c', '#5b6435', '#7b8146']; g.scale(.75, .75); g.filter = 'blur(4.6px)'; const s = layer(g.c.width, g.c.height); s.scale(.75, .75);
  const clumps = [[1760, 70, 230, 120, 330], [1880, 200, 200, 150, 300], [1700, 190, 130, 90, 120], [1840, 380, 170, 120, 260], [1720, 430, 130, 70, 150], [1600, 520, 95, 60, 95], [1540, 565, 45, 30, 40], [1910, 560, 130, 120, 190], [1940, 720, 100, 90, 120]];
  clumps.forEach(([cx, cy, rx, ry, n], j) => { for (let i = 0; i < n; i++) { const a = hash(i, j + 101) * 6.28, q = Math.sqrt(hash(i, j + 121)), x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q; if (hash(Math.floor(x / 34), Math.floor(y / 30) + j) < .22) continue; const dark = j > 6 ? .35 : 1; leaf(s, x, y, 26 + 26 * hash(i, 131), 9 + 5 * hash(i, 132), 1.2 + (hash(i, 133) - .5) * 2.6, css(hex(T[Math.floor(hash(i, 134) * 4.99 * dark)]), .92)); } });
  g.drawImage(s.c, 0, 0, WW, WH); g.filter = 'blur(11px)'; const b = layer(g.c.width, g.c.height); b.scale(.75, .75);
  for (let i = 0; i < 46; i++) { const x = 1540 + 460 * hash(i, 141), y = lerp(860, 1090, hash(i, 142)) + (x < 1640 ? 0 : -30); b.fillStyle = css(hex(['#5b5520', '#6f6a2c', '#847c3c', '#3a3a1a'][i % 4]), .75); b.beginPath(); b.ellipse(x, y, 16 + 22 * hash(i, 143), 14 + 26 * hash(i, 144), hash(i, 145) * 3, 0, 7); b.fill(); }
  b.fillStyle = '#c5bd78'; b.beginPath(); b.arc(1722, 1042, 27, 0, 7); b.fill(); b.beginPath(); b.fillStyle = '#a49a55'; b.arc(1945, 860, 26, 0, 7); b.fill(); g.drawImage(b.c, 0, 0, WW, WH); g.filter = 'none'; return g.c;
}
export async function paintWorld() {
  const img = await picture('img/garden.png'), g = layer(Math.round(WW * Q), Math.round(WH * Q)); g.scale(Q, Q); wall(g, img); floor(g); plants(g, img); return { back: g.c, front: front() };
}
// A drifting leaf, out of focus. turn: radians; flat 0..1 = seen from the side.
const cache = new Map();
export function drift(g, x, y, size, turn, flat, tone, blur) {
  const id = `${tone}${blur}`; let c = cache.get(id); if (!c) { const t = layer(160, 160); t.filter = `blur(${blur * 2.4}px)`; const s = layer(160, 160); leaf(s, 30, 80, 100, 62, 0, tone); s.save(); s.globalAlpha = .12; leaf(s, 34, 76, 88, 26, 0, '#a9b56a'); s.restore(); t.drawImage(s.c, 0, 0); cache.set(id, c = t.c); }
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(size / 100, size / 100 * lerp(1, .4, flat)); g.drawImage(c, -80, -80); g.restore();
}
