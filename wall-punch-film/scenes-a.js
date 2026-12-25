// Frames 0 to 93: wind-up, glint, impact frames, the strike in coloured light, the dash.
import { ink, dry, hatch, scribble, rag, blob, glint, air, glow, beam, cut, split, fill, units, rng, mix, clamp, LEFT, RIGHT, GROUND, WALL, BLACK, WHITE, GREY, PAPER, W, H, U } from './ink.js';
import { POSE, poseAt, fighter, hatched } from './body.js';
import { smolder } from './smolder.js';
const PI = Math.PI, line = (g, x0, y0, x1, y1, w) => { g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
export function room(g, c = '#1b1a1c', w = 1.8) { g.strokeStyle = c; line(g, LEFT - 60, GROUND, RIGHT + 60, GROUND, w); line(g, WALL, -40, WALL, GROUND, w * 1.15); }

export function windup(g, k) {
  fill(g, PAPER); room(g); const h = Math.floor(k / 3);
  fighter(g, poseAt([[0, 'stand'], [11, 'stand'], [18, 'look'], [22, 'lean'], [27, 'reach'], [32, 'coil'], [36, 'coil'], [39, 'sink']], k, 3), rng(100 + h), { w: k > 25 ? 4 : 3.3, sway: -.12 - .1 * Math.sin(h) });
  const dark = 1 - [0, 0, .03, .07, .13, .19, .26, .33, .4, .47, .55, .63, .71, .8, .87, .93, .97][k] || 0; if (k < 17) { g.globalAlpha = k ? dark : 1; fill(g, BLACK); g.globalAlpha = 1; }
}

const splat = (g, s = 9) => { // the burst at the fist
  const r = rng(s); glint(g, 42, 335, [[-.846, 292], [.545, 322], [2.5, 170], [3.9, 210]], 66, r, 26);
  for (const p of [[[92, 262], [118, 250], [128, 230], [140, 212]], [[160, 284], [176, 287], [172, 308]], [[142, 338], [164, 352], [188, 374]], [[85, 342], [66, 380], [58, 432]], [[82, 300], [90, 282]], [[4, 436], [14, 450], [60, 449], [78, 438]]]) ink(g, p, 8, r, { ends: [.1, .1] });
};
export function burst(g, k) {
  const r = rng(k * 7); fill(g, BLACK); g.fillStyle = WHITE;
  if (k === 39) return glint(g, 66, 318, [[-1.55, 32], [1.6, 33], [0, 27], [3.12, 33]], 14, r, 7);
  if (k === 40) { glint(g, 80, 320, [[-1.8, 66], [1.22, 72], [-.32, 58], [2.8, 68]], 24, r, 12); for (const [a, b, c, d] of [[100, 296, 120, 288], [148, 278, 158, 268], [124, 338, 124, 362], [104, 402, 114, 390]]) ink(g, [[a, b], [c, d]], 10, r, { ends: [.08, .08] }); return; }
  if (k < 43) return splat(g);
  const art = (q) => { const c = hexOf(q.fillStyle); smolder(q, 'jet4', { x: -20, y: 300, w: 1250, h: 900, color: c, solid: 1, turn: -.2 }); for (const [a, l, w] of [[-1.2, 420, 130], [.16, 700, 60], [.9, 380, 90], [2.7, 400, 120]]) ink(q, [[36, 300], [36 + Math.cos(a) * l * .5, 300 + Math.sin(a) * l * .5], [36 + Math.cos(a) * l, 300 + Math.sin(a) * l]], w, rng(43), { ends: [0, .95], rough: .1 }); rag(q, [[LEFT - 40, 505], [190, 486], [420, 490], [510, 516], [566, 600], [LEFT - 40, 620]], 6, rng(3)); };
  split(g, art, [[-13, -5], [9, 9], [2, -11]], { blur: 3.4 });
  g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(-400, -300, 1700, 1300); // a hair under white: the next frame then does not count as a flash
}
const hexOf = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/** Heavy speed strokes that point at (x, y). */
function rush(g, x, y, r, n, near, far, w, a0 = -1.5, a1 = 1.3) { for (let i = 0; i < n; i++) { const a = mix(a0, a1, (i + r(.1, .9)) / n), p = r(near, near * 1.7), q = p + r(120, far), c = Math.cos(a), s = Math.sin(a); dry(g, x + c * p, y + s * p, x + c * q, y + s * q, w * r(.35, 1.4), r, { tear: .42, thin: .35 }); } }
const cross = (g, r, x, y, arms, w) => { g.fillStyle = BLACK; for (const [dx, dy] of arms) ink(g, [[x, y], [x + dx, y + dy]], w, r, { ends: [0, .95] }); rag(g, blob(x, y, w * .9, w * .8, r), w * .5, r, { gap: 3 }); };

// Strokes, black smolder, then black: it only gets darker from 48 to 53, so there is one flash here and not four.
export function impact(g, k) {
  k = { 49: 48, 51: 50 }[k] ?? k;
  const r = rng(k < 47 ? 451 : k * 13); fill(g, WHITE); g.fillStyle = BLACK;
  if (k === 44) {
    rag(g, [[140, 214], [250, 116], [410, -8], [RIGHT + 40, -60], [RIGHT + 40, 14], [720, 60], [560, 100], [380, 168], [196, 270]], 0, r, { closed: false }); for (let i = 0; i < 9; i++) ink(g, [[r(560, 720), r(66, 110)], [r(505, 545), r(120, 146)]], r(4, 11), r, { ends: [.1, .8] });
    rag(g, [[150, 424], [196, 486], [252, 590], [404, 590], [372, 540], [330, 512], [292, 490], [256, 448], [222, 412], [198, 384]], 13, r, { gap: 6 }); rag(g, [[-16, 420], [-48, 500], [-74, 590], [-112, 590], [-60, 460], [-36, 404]], 14, r);
    for (let i = 0; i < 34; i++) { const a = r(0, 6.28), l = r(8, 38) * (Math.cos(a) > -.2 ? 1 : 1.5); ink(g, [[74 + Math.cos(a) * 112, 316 + Math.sin(a) * 112], [74 + Math.cos(a + .08) * (116 + l), 316 + Math.sin(a + .08) * (116 + l)]], r(9, 24), r, { ends: [0, .9] }); }
    dry(g, 545, 508, RIGHT + 60, 502, 15, r, { tear: .1 }); dry(g, 610, 532, RIGHT + 60, 528, 32, r, { tear: .2 }); dry(g, 530, 566, RIGHT + 60, 560, 24, r, { tear: .2 }); ink(g, [[640, 356], [668, 351], [698, 358]], 2, r);
    g.fillStyle = WHITE; g.beginPath(); g.ellipse(74, 316, 116, 112, 0, 0, 7); g.fill(); g.fillStyle = BLACK; glint(g, 82, 318, [[-1.36, 54], [1.7, 66], [.13, 56], [3.33, 62]], 7, r, 2); return;
  }
  if (k < 47) { hatched(g, POSE.strike, r); cross(g, r, 42, 342, [[-72, -150], [126, 236], [212, -158], [-130, 100]], 12); return; }
  if (k === 52) { smolder(g, 'burst4', { x: 200, y: 330, w: 1500, h: 1000, turn: .3, color: [5, 5, 6], solid: 1 }); return rush(g, 60, 330, r, 16, 330, 520, 40); }
  if (k === 48) { g.save(); g.filter = 'blur(1.4px)'; g.translate(-70, -170); g.scale(1.45, 1.45); hatched(g, POSE.strike, r, { len: 16, w: 2.6 }); g.restore(); cross(g, r, 34, 318, [[130, -330], [-60, -90], [610, 262], [-150, 140]], 11); rush(g, 60, 330, r, 20, 285, 520, 20); rush(g, 40, 330, r, 7, 230, 300, 40, 1.7, 4.4); return; }
  if (k === 50) return split(g, (q) => { const z = rng(505); for (let i = 0; i < 26; i++) { const a = z(0, 6.28), l = z(320, 900); ink(q, [[70 + Math.cos(a) * 110, 300 + Math.sin(a) * 90], [70 + Math.cos(a) * l * .6, 300 + Math.sin(a) * l * .6], [70 + Math.cos(a) * l, 300 + Math.sin(a) * l]], z(4, 22), z, { ends: [.02, .5] }); }
    for (let i = 0; i < 40; i++) { const a = mix(-1.9, 1.2, z()), p = z(420, 640), l = z(120, 330); ink(q, [[70 + Math.cos(a) * p, 300 + Math.sin(a) * p], [70 + Math.cos(a) * (p + l), 300 + Math.sin(a) * (p + l)]], z(2, 9), z, { ends: [.5, .1] }); }
    const c = hexOf(q.fillStyle); smolder(q, 'jet3', { x: 110, y: 340, w: 900, h: 640, color: c, solid: 1, turn: .5 }); rag(q, [[40, 236], [120, 262], [190, 250], [236, 236], [240, 300], [262, 360], [300, 430], [250, 446], [190, 470], [140, 440], [60, 430], [-40, 440], [-60, 330], [-30, 240]], 30, z, { gap: 4 }); }, [[9, -4], [-4, -13], [-14, 9], [0, 0]], { mode: 'ink' });
  if (k === 53) { split(g, (q) => { const z = rng(53); const jag = [[LEFT - 60, 130], [0, 174], [240, 230], [190, 262], [120, 304], [196, 306], [150, 330], [118, 372], [122, 430], [84, 480], [120, 494], [LEFT - 60, 500]]; q.beginPath(); jag.forEach((p) => q.lineTo(...p)); q.fill(); for (let i = 0; i < 9; i++) ink(q, [[40, r(270, 470)], [z(150, 210), z(270, 470)]], z(10, 26), z, { ends: [0, .7] }); q.beginPath(); for (const p of [[LEFT - 60, 560], [0, 530], [366, 480], [190, 548], [60, 600], [LEFT - 60, 620]]) q.lineTo(...p); q.fill(); }, [[-3, -9], [0, 0], [6, 10]], { blur: 5 }); return glow(g, 312, 376, 200, 88, { split: .16, hold: 0, side: .12 }); }
  if (k === 54) { fill(g, BLACK); glow(g, 40, 300, 460, 430, { a: .8, hold: 0, split: .2 }); g.filter = 'blur(9px)'; const p = [[126, 262], [300, 130], [560, -30], [RIGHT + 60, -260], [RIGHT + 60, 505], [440, 512], [240, 502], [214, 430], [110, 392]], sh = (c, y) => { g.fillStyle = c; g.beginPath(); p.forEach(([a, b]) => g.lineTo(a, b + y)); g.fill(); }; sh('#f03418', -20); sh('#1626e8', 20); sh('#29b8f0', 9); sh(WHITE, 0); g.fillStyle = WHITE; g.beginPath(); for (const q of [[30, 492], [150, 530], [280, 600], [-40, 610]]) g.lineTo(...q); g.fill(); g.filter = 'none'; glow(g, 40, 390, 260, 190, { hold: 0, a: .8 }); }
}

// ---- the strike: colour and light lie OVER the outline, never behind a filled body ------------------------------------
const BANDS = { a: [['#c4604f', 240, 262], ['#c8d873', 262, 306], ['#b27cc0', 306, 396], ['#c8705f', 396, GROUND]], b: [['#5cab5f', 226, 262], ['#d4bd62', 262, 308], ['#b780c4', 308, 408], ['#d06f5c', 408, GROUND]], c: [['#62b169', 226, 262], ['#fdf8c4', 262, 288], ['#fffdfe', 288, 346], ['#fbd6fa', 346, 384], ['#f99f98', 384, GROUND]], d: [['#7478e4', 240, 272], ['#9be4f0', 272, 298], ['#fffdf4', 298, 330], ['#fdf7bd', 330, 412], ['#f58078', 412, GROUND]] };
function bands(g, set, right, a) { g.save(); g.filter = 'blur(7px)'; g.globalAlpha = a; for (const [c, y0, y1] of BANDS[set]) { g.fillStyle = c; cut(g, LEFT - 60, y0, right, y1 - y0, 60); } g.restore(); }
/** Soft white after-images of the body, dragged to the left through the colour, and a few translucent shadows. */
function trails(g, pose, r, a) {
  g.save(); g.filter = 'blur(5px)'; for (const [dx, w, k] of [[-168, 26, .34], [-120, 20, .45], [-78, 18, .5], [-40, 13, .55]]) fighter(g, pose, r, { c: WHITE, w, dx: dx + r(-6, 6), a: k * a, miss: .2, head: false }); g.filter = 'blur(2.5px)';
  g.fillStyle = WHITE; for (let i = 0; i < 9; i++) { const x = r(-60, 250); g.globalAlpha = a * r(.2, .6); ink(g, [[x, r(395, 430)], [x + r(-14, 4), 460], [x - r(4, 26), 494]], r(7, 17), r); } for (let i = 0; i < 6; i++) { const y = r() < .6 ? r(262, 300) : r(330, 400); g.globalAlpha = a * r(.25, .7); ink(g, [[LEFT - 40, y + r(-6, 6)], [20, y + r(-5, 5)], [r(130, 270), y]], r(4, 13), r, { ends: [0, .6] }); }
  g.filter = 'blur(1.5px)'; g.fillStyle = '#584a4c'; for (let i = 0; i < 4; i++) { const x = r(20, 250), l = r(90, 190); g.globalAlpha = a * .3; ink(g, [[x, 494 - r(0, 8)], [x - l * .5, 494 - r(10, 40)], [x - l, 494 - r(20, 100)]], r(20, 44), r, { ends: [.4, .5], rough: .06 }); } g.restore();
}
function ghost(g, pose, r, dx, a, w = 6) { g.save(); g.filter = 'blur(1.6px)'; fighter(g, pose, r, { c: WHITE, w, dx, a, sway: -.8 }); g.restore(); }
/** Ink first, then the colour and light on top of it; only a few strokes are inked again, so the body is washed by the light. */
export function strike(g, k) {
  const h = Math.floor(k / 2), r = rng(700 + h), z = rng(900 + k);
  if (k === 57) return smear(g, r);
  fill(g, GREY); air(g, z, k < 61 ? 22 : 17, '#fff', .3);
  const pose = poseAt([[0, 'strike'], [70, 'strike'], [74, 'draw'], [78, 'draw'], [81, 'load']], k, 2), on = clamp((k - 57) / 4), set = k < 69 ? 'a' : k < 76 ? 'b' : k < 79 ? 'c' : 'd', late = k > 78, right = late ? 300 + (k - 79) * 9 : 276 + Math.min(16, k - 58), white = clamp((66 - k) / 7);
  room(g); fighter(g, pose, r, { w: 3.7, sway: -.95 });
  bands(g, set, right, .84 * on); trails(g, pose, r, late ? .5 : .85);
  const fade = clamp((69 - k) / 10) ** 1.7; if (k > 58 && fade) glow(g, 330, 405, 760, 125, { a: .62 * fade, split: .3, hold: 0 });
  if (white) glow(g, 90, 385, 330, 150, { a: .85 * white, split: .14, hold: .2 });
  if (late) { ghost(g, pose, r, 40, .95, 5); ghost(g, pose, r, 20, .3, 12); } else { ghost(g, pose, r, -20, .7, 5); ghost(g, pose, r, 7, .9, 5); }
  if (k > 58) { fighter(g, pose, r, { w: 3.7, sway: -.95, miss: .3 + .3 * white, a: 1 - .35 * white }); }
  if (k > 59 && k < 63) { glow(g, 110, 340, 600, 225, { a: [.5, .34, .16][k - 60], hold: .05, split: .17 }); fighter(g, pose, r, { w: 2.6, a: .3, miss: .45, sway: -.95 }); }
  if (k < 60) { glow(g, 110, 340, k < 59 ? 840 : 600, 225, { a: k < 59 ? .92 : .7, hold: k < 59 ? .22 : .08, split: .17 }); fighter(g, pose, r, { w: 2.6, a: .3, miss: .45, sway: -.95 }); g.save(); g.filter = 'blur(1px)'; g.fillStyle = 'rgba(255,240,226,.86)'; for (let i = 0; i < 9; i++) { const a = r(-2.35, -1.6), p = r(6, 30) + (k - 58) * 74, l = r(50, 130); ink(g, [[136 + Math.cos(a) * p, 244 + Math.sin(a) * p], [136 + Math.cos(a) * (p + l), 244 + Math.sin(a) * (p + l)]], r(7, 17), r, { ends: [.1, .3] }); } g.restore(); }
  if (k > 58 && k < 72) { const q = k - 59, y = [226, 236, 236, 238, 232, 230, 230, 228, 226, 225, 224, 223, 222][q], bh = [110, 88, 76, 66, 52, 40, 32, 25, 19, 14, 11, 8, 6][q]; beam(g, y, bh, { a: [1, 1, .9, .8, .68, .56, .5, .4, .32, .22, .14, .09, .05][q], split: .2, hold: .2 }); if (q === 1 || q === 2) { g.fillStyle = 'rgba(255,255,255,.85)'; scribble(g, 300, 415, 440, 455, 7, 9, 13, r); ink(g, [[455, 405], [490, 402], [524, 410]], 20, r); } if (q === 3) { g.fillStyle = 'rgba(255,255,255,.8)'; ink(g, [[448, 408], [545, 398]], 7, r); } }
}
function smear(g, r) {
  fill(g, '#8a8a88'); g.fillStyle = 'rgba(16,84,92,.72)'; g.filter = 'blur(8px)'; cut(g, LEFT - 60, 398, 278, 94, 80); g.filter = 'blur(2px)'; g.fillStyle = 'rgba(80,80,80,.4)'; ink(g, [[90, 252], [220, 270], [386, 340]], 44, r, { ends: [.3, .9], rough: .03 }); g.filter = 'none';
  g.save(); g.filter = 'blur(3px)'; for (const [dx, a, w] of [[-250, .35, 20], [-190, .5, 16], [-118, .75, 13], [-84, .45, 24], [-46, .9, 9], [-28, .5, 18]]) fighter(g, POSE.strike, r, { c: '#0b0b0c', w, dx, a, miss: .3, head: dx > -60 }); g.fillStyle = '#0b0b0c'; for (let i = 0; i < 12; i++) { g.globalAlpha = r(.2, .6); const y = r(240, 490); ink(g, [[LEFT - 20, y], [r(60, 150), y + r(-4, 4)]], r(4, 14), r, { ends: [0, .7] }); } g.restore(); fighter(g, POSE.strike, r, { c: WHITE, w: 4.4 }); room(g, '#f1f1ee', 2.2);
}

// ---- the dash -----------------------------------------------------------------------------------------------------------
const tmp = new OffscreenCanvas(W, H), tg = tmp.getContext('2d');
/** One drawing shaken sideways in thin slices, so its line turns into a jagged zigzag; a few slices run out as long hairs. */
function torn(g, r, draw, y0, y1, reach, tint) {
  tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, W, H); units(tg); draw(tg);
  if (tint) { tg.globalCompositeOperation = 'source-in'; const v = tg.createLinearGradient(0, y0, 0, y1); tint.forEach((c, i) => v.addColorStop(i / (tint.length - 1), c)); tg.fillStyle = v; tg.fillRect(LEFT - 50, -20, RIGHT - LEFT + 100, 620); tg.globalCompositeOperation = 'source-over'; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); let dx = 0, goal = 0; for (let y = Math.round(y0 * U); y < y1 * U; y += 3) { if (r() < .16) goal = r(-1, 1) * reach * U; dx += (goal - dx) * r(.2, .7); g.drawImage(tmp, 0, y, W, 3, dx + r(-3, 3), y, W, 3); if (r() < .16) for (let i = 1; i < 12; i++) g.drawImage(tmp, 0, y, W, 3 - i * .2, dx + (goal > 0 ? 1 : -1) * i * reach * .22 * U, y, W, 3 - i * .2); } g.restore();
}
const bar = (g, rows, right, tail, a = 1) => { g.save(); g.filter = 'blur(4px)'; g.globalAlpha = a; for (const [c, y0, y1] of rows) { g.fillStyle = c; cut(g, LEFT - 60, y0, right, y1 - y0, tail); } g.restore(); g.globalAlpha = 1; };
/** Soft coloured light laid over a picture. */
function wash(g, c, x, y, rx, ry) { g.save(); g.translate(x, y); g.scale(1, ry / rx); const v = g.createRadialGradient(0, 0, 0, 0, 0, rx); v.addColorStop(0, c); v.addColorStop(.5, c.replace(/[\d.]+\)$/, '.4)')); v.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = v; g.fillRect(-rx, -rx, 2 * rx, 2 * rx); g.restore(); }
export function dash(g, k) {
  const r = rng(k * 31), z = rng(k * 17); fill(g, k < 88 ? GREY : BLACK);
  if (k < 88) { air(g, z, 20, '#fff', .32); room(g); }
  if (k === 83) { bar(g, [['#7fd489', 340, 360], [WHITE, 358, 404], ['#f0806e', 402, 438]], 668, 56); beam(g, 380, 52, { x1: 680, tail: 60, a: .7, split: .16 }); g.fillStyle = 'rgba(50,46,50,.6)'; rag(g, [[160, 416], [230, 442], [340, 508], [250, 498]], 7, r, { lean: 3.6 }); dry(g, -90, 470, 150, 488, 26, r); dry(g, 10, 452, 110, 482, 12, r); }
  if (k === 84) {
    bar(g, [['#7476e0', 262, 310], ['#f49ee2', 308, 332], [WHITE, 330, 346], ['#f6ef9c', 344, 482]], 645, 40); glow(g, 90, 330, 360, 215, { hold: 0, split: -.3 }); glow(g, 70, 400, 260, 130, { hold: 0, split: -.2, a: .8 }); g.save(); g.filter = 'blur(1.5px)'; g.fillStyle = 'rgba(70,64,100,.34)'; ink(g, [[-30, 60], [70, 190], [180, 300]], 26, r, { ends: [.3, .3], rough: .03 }); ink(g, [[300, 436], [430, 452], [580, 494]], 34, r, { ends: [.3, .3], rough: .03 }); g.restore();
    torn(g, r, (q) => fighter(q, POSE.load, rng(4), { w: 10, dx: 24 }), 236, 505, 15, ['#1b2350', '#0c1636', '#0f3a3c', '#0a0d08']); g.save(); g.globalAlpha = .8; glow(g, 170, 370, 130, 120, { hold: 0, split: -.2, a: .75 }); g.restore();
  }
  if (k === 85 || k === 86) { glow(g, 300, 380, 860, 300, { hold: .1, split: -.24, side: .04, pale: .1 }); wash(g, 'rgba(236,150,232,.75)', 300, 215, 640, 120); wash(g, 'rgba(150,226,140,.75)', 300, 540, 760, 90); glow(g, 250, 370, 640, 190, { hold: .1, split: 0 }); g.globalAlpha = k === 85 ? .85 : .6; torn(g, r, (q) => { fighter(q, POSE.strike, rng(5), { w: 14, dx: k === 85 ? -70 : -96, miss: .35 }); }, 236, 500, 34, ['#9c3a52', '#e08a72', '#e2bf74', '#6e6a14', '#4c4a06']); g.globalAlpha = 1; }
  if (k === 87) { beam(g, 372, 150, { hold: .3, split: -.2 }); bar(g, [['#8fe39c', 258, 316], [WHITE, 314, 432], ['#f7ef9a', 428, 462], ['#f0806e', 458, 491]], 590, 26); g.fillStyle = BLACK; for (let i = 0; i < 46; i++) { const x = r() < .55 ? r(360, 520) : r(LEFT, 420), y = r() < .75 ? (r() < .5 ? r(258, 318) : r(414, 490)) : r(310, 420); dry(g, x - r(20, 90), y + r(-3, 6), x + r(20, 90), y - r(0, 6), r(3, 15), r, { tear: .45, thin: .4 }); } ink(g, [[30, 252], [280, 250], [550, 254]], 4, r); ink(g, [[LEFT, 490], [260, 491], [570, 488]], 5, r); g.globalAlpha = .75; g.fillStyle = '#b05a78'; for (let i = 0; i < 6; i++) dry(g, r(120, 300), r(330, 400), r(300, 520), r(330, 400), r(2, 5), r); g.globalAlpha = 1; }
  if (k === 88) { air(g, z, 20, '#fff', .16); beam(g, 384, 84, { x1: 300, tail: 160, split: .1, hold: .5 }); glow(g, 300, 384, 400, 142, { hold: .45, split: .2 }); glow(g, 340, 384, 520, 110, { hold: .1, split: .2, a: .5 }); }
  if (k === 89) { glow(g, 230, 330, 700, 400, { hold: 0, split: .4, a: .85 }); g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 26; i++) { const x = (i % 3) * 110 + 40 + r(-40, 40), y = r() < .5 ? r(222, 262) : r(452, 486); dry(g, x - r(10, 40), y, x + r(10, 40), y + r(-6, 6), r(2, 7), r); } bar(g, [['#f0f0b0', 262, 300], [WHITE, 298, 440], ['#f7a3a0', 438, 458]], 545, 44); glow(g, 230, 370, 420, 110, { hold: .3, a: .8 }); }
  if (k === 90) { const b = (y, h, a = 1) => beam(g, y, h, { split: .16, hold: .55, a }); glow(g, 240, 390, 900, 62, { hold: .5, split: .2 }); b(238, 36, .8); b(278, 56); b(330, 40); b(356, 30, .9); b(388, 46, .85); g.save(); g.filter = 'blur(3px)'; for (const [c, y, h] of [['#f7ef8a', 256, 5], ['#58e0f0', 309, 6], ['#7fe08c', 344, 5], ['#f3e36a', 372, 4], ['rgba(214,140,110,.9)', 410, 14], ['rgba(150,80,60,.6)', 424, 16]]) { g.fillStyle = c; g.fillRect(LEFT - 50, y, 900 + 200, h); } g.restore(); g.save(); g.filter = 'blur(12px)'; g.fillStyle = 'rgba(4,8,60,.92)'; g.beginPath(); g.ellipse(640, 300, 66, 42, 0, 0, 7); g.fill(); g.fillRect(650, 262, 300, 76); g.restore(); g.fillStyle = '#f2473c'; rag(g, blob(622, 266, 13, 26, r), 2, r); }
  if (k === 91 || k === 92) { glow(g, 190, 280, 560, 270, { hold: 0, split: .34, a: k === 91 ? .9 : .7 }); g.fillStyle = 'rgba(255,255,255,.95)'; dry(g, LEFT - 50, 273, 640, 276, 11, r, { tear: .06 }); g.fillStyle = '#e58ea6'; ink(g, [[590, 196], [578, 235], [578, 300], [592, 330]], 9, r); g.fillStyle = '#f9623f'; rag(g, blob(630, 266, 30, 138, r, .04), 0, r); g.fillStyle = '#ffa25a'; rag(g, blob(632, 268, 20, 104, r, .06), 0, r); g.fillStyle = '#ffe2a0'; rag(g, blob(630, 262, 8, 26, r, .12), 0, r); }
}
