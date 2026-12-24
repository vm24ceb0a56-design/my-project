// Pictures used on the board: the night scene, the two windows, the pieces. All original drawings.
import { W, H, pic, lin, rad, rr, disc, seq, line, txt, tw, sans, at, hash, grain, curve, cl } from './kit.js';
import { ICON } from './icons.js';
const poly = (g, p, c) => { seq(g, p, 1); g.fillStyle = c; g.fill(); };
// a relay station on a ridge under a lit cloud, 716 x 680
export function night(g) {
  g.fillStyle = '#030405'; g.fillRect(0, 0, 716, 680);
  g.fillStyle = rad(g, 270, 215, 330, [0, 'rgba(120,160,190,.75)'], [.35, 'rgba(70,108,140,.6)'], [.7, 'rgba(18,30,44,.4)'], [1, 'rgba(3,4,5,0)']); g.fillRect(0, 0, 716, 680);
  g.save(); g.lineWidth = 3; g.strokeStyle = 'rgba(150,180,200,.4)'; g.filter = 'blur(3px)'; disc(g, 270, 190, 142); g.stroke();
  for (let i = 0; i < 150; i++) { const a = hash(i) * 6.28, r = Math.sqrt(hash(i + 50)) * 175, x = 270 + Math.cos(a) * r * 1.18, y = 212 + Math.sin(a) * r * .95, s = 18 + hash(i + 90) * 46, d = Math.min(1, r / 175); g.filter = `blur(${8 + hash(i + 7) * 12}px)`; g.fillStyle = d < .55 ? `rgba(240,249,253,${.2 + .24 * (1 - d)})` : `rgba(130,172,204,${.15})`; g.beginPath(); g.ellipse(x, y, s * 1.35, s * .6, hash(i + 3) - .5, 0, 7); g.fill(); }
  for (let i = 0; i < 46; i++) { const x = 90 + hash(i + 200) * 390, y = 120 + hash(i + 240) * 210; g.filter = 'blur(12px)'; g.fillStyle = 'rgba(8,16,24,.2)'; g.beginPath(); g.ellipse(x, y, 40 + hash(i) * 50, 8 + hash(i + 9) * 12, hash(i + 2) - .6, 0, 7); g.fill(); }
  g.filter = 'none'; g.globalCompositeOperation = 'screen'; g.fillStyle = rad(g, 272, 216, 215, [0, 'rgba(255,255,250,.95)'], [.26, 'rgba(236,244,244,.8)'], [.5, 'rgba(130,166,186,.42)'], [.78, 'rgba(40,66,88,.16)'], [1, 'rgba(0,0,0,0)']); g.fillRect(0, 0, 716, 460); g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 110; i++) { const a = hash(i + 700) * 6.28, r = 95 + hash(i + 750) * 95, x = 272 + Math.cos(a) * r * 1.25, y = 216 + Math.sin(a) * r * .86, s = 8 + hash(i + 790) * 24; g.filter = `blur(${4 + hash(i + 7) * 6}px)`; g.fillStyle = hash(i + 810) > .5 ? 'rgba(196,216,226,.17)' : 'rgba(6,14,22,.3)'; g.beginPath(); g.ellipse(x, y, s * 1.5, s * .7, hash(i + 860) * 3, 0, 7); g.fill(); } // torn cloud edge
  g.restore();
  // ground: rock and gravel catching the light
  poly(g, [[0, 500], [160, 470], [360, 452], [520, 420], [716, 440], [716, 680], [0, 680]], '#070707');
  for (let i = 0; i < 1500; i++) { const y = 455 + hash(i) ** .8 * 225, x = hash(i + 4000) * 716, k = Math.max(0, 1 - Math.hypot((x - 520) / 260, (y - 560) / 130)), v = 26 + k * 150 * hash(i + 77); g.fillStyle = `rgba(${v},${v * .98},${v * .86},.55)`; g.beginPath(); g.ellipse(x, y, 1.5 + hash(i + 5) * 6, 1 + hash(i + 6) * 2.4, -.3, 0, 7); g.fill(); }
  g.save(); g.filter = 'blur(10px)'; poly(g, [[210, 590], [330, 520], [470, 462], [560, 470], [430, 540], [300, 610]], 'rgba(205,202,188,.6)'); g.restore();
  // long low sheds, left to right, with a row of warm lamps
  poly(g, [[118, 540], [120, 470], [150, 462], [152, 420], [196, 412], [204, 392], [330, 380], [352, 400], [362, 470], [372, 510], [190, 566]], '#07090c'); poly(g, [[160, 424], [196, 416], [198, 442], [162, 448]], '#41606f'); g.save(); g.globalAlpha = .5; line(g, [[204, 393], [330, 381], [351, 400]], '#8fb0c2', 3); line(g, [[120, 470], [150, 462]], '#7d9bac', 3); g.restore();
  poly(g, [[214, 520], [222, 388], [232, 366], [244, 366], [240, 388], [236, 520]], '#0f1418'); line(g, [[224, 390], [218, 510]], '#9fc0cf', 3);
  poly(g, [[362, 480], [420, 470], [430, 486], [560, 470], [640, 460], [640, 480], [440, 512], [372, 508]], '#0a0b0c'); for (let i = 0; i < 3; i++) { disc(g, 470 + i * 44, 512 - i * 5, 19, '#050505'); g.lineWidth = 3; g.strokeStyle = '#2f3234'; disc(g, 470 + i * 44, 512 - i * 5, 11); g.stroke(); }
  const lamp = (x, y, r, c, a = .9) => { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, x, y, r * 5, [0, c], [.25, c.replace('1)', '.45)')], [1, c.replace('1)', '0)')]); g.globalAlpha = a; g.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); disc(g, x, y, r, '#ffd9b8'); g.restore(); };
  for (let i = 0; i < 13; i++) lamp(196 + i * 14, 553 - i * 5.2, 2, 'rgba(255,84,38,1)'); for (const [x, y] of [[372, 456], [380, 470], [448, 470], [466, 462], [560, 452], [600, 444], [640, 420], [132, 486], [128, 508]]) lamp(x, y, 2.2, 'rgba(230,40,30,1)');
  lamp(478, 520, 5, 'rgba(190,150,215,1)', 1); g.save(); g.filter = 'blur(14px)'; g.fillStyle = 'rgba(150,105,165,.4)'; g.beginPath(); g.ellipse(510, 552, 56, 26, .3, 0, 7); g.fill(); g.restore();
  // tall hut, tank, and the lit lattice sail
  poly(g, [[446, 470], [446, 330], [470, 312], [656, 330], [690, 350], [690, 462], [560, 480]], '#050607'); for (let i = 0; i < 9; i++) line(g, [[444 + i * 6, 352 - i * 2.4], [442 + i * 6, 402 - i * 2]], '#777c7a', 2.4); line(g, [[440, 330], [494, 306]], '#8c9290', 2);
  g.fillStyle = '#16191a'; g.beginPath(); g.ellipse(452, 424, 24, 34, .1, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#5c625f'; g.stroke();
  line(g, [[500, 314], [690, 340]], '#6c716e', 1.6); for (let i = 0; i < 12; i++) line(g, [[506 + i * 16, 296 + i * 2.2], [504 + i * 16, 316 + i * 2.2]], '#5c625f', 1.4); line(g, [[506, 296], [690, 321]], '#8b908d', 1.6);
  poly(g, [[560, 96], [518, 300], [566, 306]], '#0b0d0e'); line(g, [[520, 306], [562, 92], [650, 268]], '#d7dad5', 3.4); g.save(); seq(g, [[600, 186], [648, 266], [660, 330], [566, 312], [560, 250]], 1); g.clip(); g.fillStyle = '#8f9490'; g.fillRect(540, 170, 130, 170); for (let i = 0; i < 44; i++) line(g, [[540, 186 + i * 4], [670, 174 + i * 4]], i % 2 ? '#c9ccc5' : '#3a3f40', 1.8); g.restore();
  poly(g, [[600, 18], [612, 26], [608, 74], [590, 86], [592, 40]], '#23383f'); for (let i = 0; i < 16; i++) disc(g, 594 + hash(i) * 14, 34 + hash(i + 20) * 44, 1.3, '#56808a');
  grain(g, 716, 680, .1, 31, 1);
}
const lights = (g, x, y, r = 6.4, d = 20) => ['#e2656a', '#e3b04f', '#86bd52'].forEach((c, i) => { disc(g, x + i * d, y, r, c); g.lineWidth = .7; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke(); });
const pill = (g, x, y, w, h) => { g.save(); g.shadowColor = 'rgba(0,0,0,.16)'; g.shadowBlur = 5; g.shadowOffsetY = 1; rr(g, x, y, w, h, h / 2); g.fillStyle = '#f5f5f3'; g.fill(); g.restore(); };
export function folder(g, x, y, s, badge = 1) { at(g, x, y, s, 0, () => { // 90 x 72, centred
  g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 7; g.shadowOffsetY = 3; g.beginPath(); g.moveTo(-45, -30); g.quadraticCurveTo(-45, -36, -39, -36); g.lineTo(-16, -36); g.lineTo(-10, -30); g.lineTo(39, -30); g.quadraticCurveTo(45, -30, 45, -24); g.lineTo(45, 36); g.lineTo(-45, 36); g.fillStyle = '#4b93b4'; g.fill(); g.restore();
  rr(g, -41, -26, 82, 20, 3); g.fillStyle = '#eef4f6'; g.fill(); rr(g, -45, -20, 90, 57, 5); g.fillStyle = lin(g, 0, -20, 0, 37, [0, '#7fbfda'], [1, '#5aa2c2']); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-42, -19.5, 84, 1.2);
  if (badge) { disc(g, 36, 30, 13, '#1d4a22'); g.save(); g.translate(36, 30); g.scale(.85, .85); ICON.check(g, '#fff'); g.restore(); } }); }
export const PW = 800, PH = 816, IW = 520, IH = 1010;
export function pictureWindow(g, scene) {
  rr(g, 1, 1, PW - 2, PH - 2, 20); g.fillStyle = '#f3f3f2'; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(0,0,0,.25)'; g.stroke(); lights(g, 38, 32, 8, 31);
  const i = (n, x, s, c, a) => at(g, x, 32, s, 0, () => ICON[n](g, c, a)); i('side', 176, 1, '#333'); i('down', 206, 1, '#444'); txt(g, 'made by two', 240, 38, sans(600, 17), '#1b1b1b');
  pill(g, 438, 13, 96, 38); i('find', 456, 1, '#222', 1); i('find', 486, 1, '#aaa'); i('find', 517, 1, '#222', 2); pill(g, 542, 13, 74, 38); i('pencil', 562, .9, '#999'); i('down', 596, 1, '#999'); pill(g, 622, 13, 78, 38); i('frame', 641, .9, '#222'); i('rotate', 681, .9, '#222'); pill(g, 712, 13, 42, 38); i('more', 733, .8, '#222'); pill(g, 757, 13, 38, 38); i('find', 776, .9, '#999');
  g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, 64, PW, 1); g.drawImage(scene, 42, 92, 716, 680);
}
export function infoWindow(g) {
  rr(g, 1, 1, IW - 2, IH - 2, 26); g.fillStyle = '#f3f3f3'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(0,0,0,.28)'; g.stroke(); lights(g, 28, 26, 8, 22);
  folder(g, 102, 26, .2, 0); txt(g, 'atlas Info', 116, 32, sans(600, 17), '#1a1a1a'); const rule = (y) => { g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, y, IW, 1.3); }; rule(52);
  folder(g, 33, 86, .42); txt(g, 'atlas', 62, 82, sans(700, 17), '#111'); txt(g, 'Modified: Today, 9:24 PM', 62, 103, sans(400, 15), '#555'); txt(g, '212.6 MB', 494, 89, sans(600, 21), '#111', { align: 'right' }); txt(g, 'Add Tags...', 14, 142, sans(400, 15), '#666');
  g.lineWidth = 1.6; g.strokeStyle = 'rgba(0,0,0,.17)'; g.strokeRect(10, 122, 500, 74); rule(212);
  const T = (s, x, y, w = 500, c = '#1c1c1c') => txt(g, s, x, y, sans(w, 15.5), c); T('General:', 20, 240, 600); ['Kind: Folder', 'Size: 212,604,118 bytes (212.6 MB) for 47 items', 'Where: Shelf \u25b8 In progress', 'Created: Tuesday, 3 March at 5:12 PM', 'Modified: Today at 9:24 PM'].forEach((s, i) => T(s, 34, 272 + i * 23));
  ['Shared folder', 'Locked'].forEach((s, i) => { rr(g, 58, 392 + i * 28, 13, 13, 3); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#bbb'; g.stroke(); T(s, 80, 404 + i * 28); }); rule(446); ['More Info:', 'Name & Extension:', 'Comments:', 'Preview:'].forEach((s, i) => T(s, 20, 474 + i * 27, 600));
  folder(g, 262, 656, 1.6); rule(766); T('Sharing & Permissions:', 20, 746, 600); T('You can read and write', 34, 792); T('Name', 44, 830, 600); T('Privilege', 290, 830, 600); [['juno (Me)', 'Read & Write'], ['guests', 'Read only'], ['everyone', 'Read only']].forEach(([a, b], i) => { disc(g, 52, 855 + i * 26, 5, '#222'); T(a, 70, 861 + i * 26); T(b, 290, 861 + i * 26); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(34, 868 + i * 26, 440, 1); });
  rule(950); T('+', 24, 984, 600); T('\u2212', 48, 984, 400, '#aaa'); rr(g, 478, 970, 14, 12, 2); g.fillStyle = '#8b7a50'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#8b7a50'; g.beginPath(); g.arc(485, 970, 4.4, 3.14, 6.28); g.stroke();
}
const GREY = '#a2a5a0', LITE = '#eceeea';
// pieces drawn 100 units wide, centred
export const PIECE = {
  lamp: (g) => { disc(g, 0, 0, 50, GREY); g.fillStyle = LITE; rr(g, -11, -29, 22, 11, 3); g.fill(); seq(g, [[-11, -15], [11, -15], [6, -5], [6, 28], [-6, 28], [-6, -5]], 1); g.fill(); disc(g, 0, 3, 3, GREY); },
  keypad: (g) => { disc(g, 0, 0, 50, GREY); g.fillStyle = LITE; rr(g, -20, -30, 40, 60, 8); g.fill(); g.fillStyle = GREY; rr(g, -14, -24, 28, 13, 3); g.fill(); for (let y = 0; y < 3; y++) for (let x = -1; x < 2; x++) disc(g, x * 10, -3 + y * 11, 3.6, GREY); },
  camera: (g) => { disc(g, 0, 0, 50, GREY); g.fillStyle = LITE; rr(g, -28, -17, 56, 37, 8); g.fill(); rr(g, -12, -25, 24, 12, 4); g.fill(); disc(g, 0, 2, 11, GREY); disc(g, 0, 2, 6, LITE); disc(g, 20, -10, 2.5, GREY); },
  timer: (g) => { disc(g, 0, 0, 50, GREY); g.lineWidth = 9; g.strokeStyle = LITE; g.globalAlpha = .55; disc(g, 0, 0, 24); g.stroke(); g.globalAlpha = 1; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 24, -1.57, 2.4); g.stroke(); line(g, [[0, 0], [9, -9]], LITE, 5); },
  volume: (g) => { g.save(); rr(g, -26, -50, 52, 100, 26); g.fillStyle = '#eef0ec'; g.fill(); g.clip(); g.fillStyle = GREY; g.fillRect(-30, -52, 60, 53); g.restore(); g.fillStyle = '#7fb4c8'; seq(g, [[-13, 22], [-7, 22], [1, 15], [1, 37], [-7, 30], [-13, 30]], 1); g.fill(); g.strokeStyle = '#7fb4c8'; g.lineWidth = 2.6; for (const r of [6, 11]) { g.beginPath(); g.arc(3, 26, r, -.8, .8); g.stroke(); } },
  toggles: (g) => { rr(g, -50, -30, 100, 60, 14); g.fillStyle = GREY; g.fill(); [['#4c94dc', -24, -14], ['#7dbb58', 24, -14], ['#c4c6c2', -24, 14], ['#4c94dc', 24, 14]].forEach(([c, x, y], i) => { g.beginPath(); g.ellipse(x, y, 20, 12, 0, 0, 7); g.fillStyle = c; g.fill(); at(g, x, y, .5, 0, () => [ICON.wifi, ICON.dots, ICON.heart, ICON.turn][i](g, '#f4f6f4')); }); },
  gadgets: (g) => { rr(g, -50, -62, 100, 124, 20); g.fillStyle = GREY; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.3)'; g.stroke(); at(g, 0, -18, 1, 0, () => { g.fillStyle = LITE; rr(g, -17, -14, 13, 32, 3); g.fill(); rr(g, 1, -6, 16, 24, 3); g.fill(); line(g, [[-20, 20], [20, -20]], GREY, 5); line(g, [[-22, 18], [18, -22]], LITE, 3); }); txt(g, 'No gadgets', 0, 26, sans(600, 13.5), LITE, { align: 'center' }); txt(g, 'nearby', 0, 42, sans(600, 13.5), LITE, { align: 'center' }); },
  music: (g, scene) => { rr(g, -50, -42, 100, 84, 13); g.fillStyle = lin(g, 0, -42, 0, 42, [0, '#878a86'], [1, '#a1a49f']); g.fill(); g.lineWidth = .8; g.strokeStyle = 'rgba(255,255,255,.35)'; g.stroke(); g.save(); rr(g, -43, -34, 30, 30, 7); g.clip(); g.fillStyle = '#000'; g.fillRect(-43, -34, 30, 30); g.drawImage(scene, 0, 0, scene.width, scene.height, -43, -34, 32, 30); g.restore(); g.lineWidth = 1.6; g.strokeStyle = LITE; for (const r of [3, 5, 7]) { g.beginPath(); g.arc(28, -20, r, 2.6, 6.8); g.stroke(); } poly(g, [[28, -19], [32, -13], [24, -13]], LITE); txt(g, 'Bit by bit (two of us)', -40, 7, sans(700, 7.9), '#fff'); txt(g, 'Playing far away', -40, 17, sans(500, 7.6), '#d6d8d4'); for (const x of [-3.6, 3.6]) { g.fillStyle = LITE; rr(g, x - 1.9, 22, 3.8, 13, 1); g.fill(); } for (const k of [-1, 1]) for (const o of [0, 7]) poly(g, [[k * (22 + o), 23.5], [k * (29.5 + o), 28.5], [k * (22 + o), 33.5]].map(([x, y]) => (k < 0 ? [x - 0, y] : [x, y])), LITE); },
};
