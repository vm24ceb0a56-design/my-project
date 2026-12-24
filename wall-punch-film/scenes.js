// The shots in order. f counts 30ths of a second; drawings change on twos and threes, movement runs between them.
import { W, H, KX, X, Y, INK, PAPER, GREY, CRIMSON, clamp, mix, seg, smooth, out, rng, fill, brush, star, splash, shards, beam, flare, wind, cloud, split } from './kit.js';
import { POSE, between, fighter } from './figure.js';
const WHITE = '#fbfaf7', WALL = 202, HIT = [24, 109];
const every = (f, n, k = 0) => rng(1000 + Math.floor(f / n) * 7 + k * 131), boil = (f) => Math.floor(f / 3);
const wall = (g, c = INK, w = 3) => { g.fillStyle = c; g.fillRect(X(WALL) - w / 2, 0, w, H); };
const path = (f, keys) => { let i = 0; while (i < keys.length - 2 && f >= keys[i + 1][0]) i++; const [a, p] = keys[i], [b, q, back = 1] = keys[i + 1]; return between(p, q, smooth(clamp((f - a) / (b - a)) ** back)); };

export function windup(g, f) { // 0 to 39: stand, look, lean, wind up
  fill(g, PAPER); const pose = path(f, [[0, POSE.stand], [15, POSE.stand], [18, POSE.look], [20.5, POSE.look], [23, POSE.lean], [24.5, POSE.lean], [27, POSE.reach], [28.5, POSE.reach], [31, POSE.grip], [36, POSE.grip], [38, POSE.coil], [40, POSE.coil]]);
  wall(g); g.fillStyle = 'rgba(11,10,12,.16)'; for (let i = 0, r = rng(5); i < 22; i++) brush(g, X(WALL) + r(4, 300), r(0, H), X(WALL) + r(4, 330), r(0, H), 2, r);
  fighter(g, pose, { body: '#dcdcd6', boil: boil(f), gale: -.22 - .5 * seg(f, 30, 38), t: f / 30 }); g.fillStyle = `rgba(6,5,8,${1 - smooth(seg(f, 1, 16))})`; g.fillRect(0, 0, W, H);
}

export function glint(g, f) { // 39 to 44: a star opens in the fist, bursts, and splits into colour
  const [x, y] = [X(HIT[0]), Y(HIT[1])], r = every(f, 1.5), k = seg(f, 39, 43);
  const draw = (c) => { c.fillStyle = WHITE; if (f < 40) star(c, x, y, 90, 100, .12); else { splash(c, x, y, mix(60, 190, out(k)), mix(160, 640, out(k)), 17, every(f, 1.5), -.35, 1); star(c, x, y, mix(150, 420, k), mix(190, 560, k), .1); if (f >= 41) { shards(c, x, y, 260, 1100, 7, 34, every(f, 1.5, 2), -1.15, .75); } for (let i = 0; i < 9; i++) { const a = r(-1.2, 1), d = r(190, 420); brush(c, x + Math.cos(a) * d, y + Math.sin(a) * d, x + Math.cos(a) * (d + r(30, 80)), y + Math.sin(a) * (d + 30), 22, r, 10); } } };
  if (f < 43) { fill(g, '#000'); draw(g); return; }
  split(g, (c) => { draw(c); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(X(60), Y(70), X(78), Y(0)); c.lineTo(0, 0); c.fill(); c.beginPath(); c.moveTo(X(60), Y(95)); c.quadraticCurveTo(X(150), Y(118), W, Y(140)); c.quadraticCurveTo(X(140), Y(126), X(56), Y(150)); c.lineTo(0, H); c.lineTo(0, Y(60)); c.fill(); }, 26, -14, 9);
}

export function white(g, f) { // 44 to 57: paper-white impact drawings in ink, one dark breath, then light
  const [x, y] = [X(HIT[0] + 5), Y(HIT[1])]; fill(g, WHITE); g.fillStyle = INK;
  if (f < 45) { for (const [a, b, c, d] of [[70, 62, 132, 0], [72, 104, 245, 24]]) { g.beginPath(); g.moveTo(X(a - 12), Y(b)); g.lineTo(X(c), Y(d)); g.lineTo(X(c + (d ? 0 : 60)), Y(d + (d ? 0 : 0))); g.lineTo(X(a), Y(b + (d ? 0 : 34))); g.closePath(); g.fill(); } g.beginPath(); g.moveTo(X(48), Y(76)); g.lineTo(X(132), 0); g.lineTo(X(245), 0); g.lineTo(X(245), Y(20)); g.lineTo(X(74), Y(104)); g.closePath(); g.fill(); splash(g, x, y, 330, 470, 26, every(f, 2)); g.fillStyle = WHITE; g.beginPath(); g.arc(x, y, 285, 0, 7); g.fill(); g.fillStyle = INK; star(g, x, y, 150, 190, .03); return; }
  const r = every(f, 2);
  if (f < 47) { fighter(g, { ...POSE.strike, b: [[55, 102], [66, 96], [78, 88]] }, { body: WHITE, boil: 3, gale: -.6, line: 9, scarf: INK, t: 1.5 }); shards(g, x, y, 60, 640, 5, 26, r, -.9, .5); brush(g, 0, Y(70), X(48), H, 26, r); brush(g, 0, Y(150), X(84), Y(62), 20, r); return; }
  if (f < 48 || (f >= 49 && f < 50)) { shards(g, x, y, 1300, 2100, 16, 40, r, -.9, .6); return; }
  if (f < 49) { shards(g, x, y, 520, 2100, 20, 46, r, -1.7, 1.2); splash(g, x, y + 40, 90, 330, 21, r); brush(g, X(18), H, X(60), 0, 20, r); return; }
  if (f < 51) { const draw = (c) => { c.fillStyle = WHITE; c.fillRect(0, 0, W, H); c.fillStyle = INK; const q = every(50, 2); splash(c, X(52), Y(104), 84, 230, 22, q); shards(c, X(52), Y(104), 300, 1900, 13, 22, q, -1.9, .8); }; split(g, draw, 22, 12); return; }
  if (f < 53) { shards(g, x, y, 1500, 2200, 12, 26, r, -.8, .5); return; }
  if (f < 54) { split(g, (c) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.fillStyle = INK; c.beginPath(); for (const [a, b] of [[0, 66], [46, 80], [24, 92], [42, 103], [14, 112], [28, 128], [18, 158], [0, 158]]) c.lineTo(X(a), Y(b)); c.fill(); }, 24, 16, 4); g.save(); g.globalCompositeOperation = 'multiply'; for (const [c, o] of [['255,190,150', -9], ['150,220,255', 9]]) { const v = g.createRadialGradient(X(112), Y(127 + o), 0, X(112), Y(127 + o), X(56)); v.addColorStop(0, `rgba(${c},.55)`); v.addColorStop(1, `rgba(${c},0)`); g.fillStyle = v; g.fillRect(0, 0, W, H); } g.restore(); return; }
  if (f < 55) { fill(g, '#ffd9b8'); flare(g, X(10), Y(90), X(120), Y(150), .1, 1); g.save(); g.shadowColor = '#ff2a10'; g.shadowBlur = 60; g.fillStyle = '#fffdf8'; g.beginPath(); g.moveTo(X(46), Y(82)); g.lineTo(X(192), 0); g.lineTo(W + 80, 0); g.lineTo(W + 80, H + 80); g.lineTo(X(70), H + 80); g.closePath(); g.fill(); g.restore(); }
}

// Bands of colour the fighter leaves behind, and pale copies of the figure inside them.
const BANDS = [['#e6e49b', '#c987d6', '#d98f8c'], ['#8fd694', '#e6e07e', '#cf82dc', '#d77f7f'], ['#93dba0', '#f3f1ea', '#cf9be4', '#ee9a94'], ['#8b8cf0', '#a9f3f5', '#f3ee8e', '#ef9b93']];
function smear(g, f, pose, x1, set, top, k = 1) {
  const b = BANDS[set], h = (158 - top) / b.length, r = every(f, 3, 4), drift = (f % 3) * 5; g.save(); g.globalAlpha = .96 * k;
  b.forEach((c, i) => { const v = g.createLinearGradient(0, 0, X(x1), 0); v.addColorStop(0, c); v.addColorStop(.82, c); v.addColorStop(1, c + '00'); g.fillStyle = v; g.fillRect(-X(12), Y(top + i * h), X(x1 + 12), Y(h) + 1); g.fillStyle = 'rgba(255,255,255,.28)'; for (let n = 0; n < 3; n++) brush(g, r(-90, 60), Y(top + (i + r(.2, .9)) * h), X(x1 * r(.5, .92)), Y(top + (i + r(.2, .9)) * h), r(8, 26), r); }); g.restore();
  g.save(); g.globalCompositeOperation = 'soft-light'; for (let i = 5; i > 0; i--) { g.save(); g.translate(-X(9.5) * i - drift, 0); fighter(g, pose, { body: 'rgba(255,255,255,.25)', ink: '#ffffff', boil: boil(f) + i, gale: -.95, line: 7, t: f / 30 - i * .04, scarf: '#fff', alpha: .3 * k }); g.restore(); } g.restore();
}

export function strike(g, f) { // 57 to 83: the punch hangs in the air, colour streams off the fighter, second wind-up
  const gust = every(f, 2, 1); fill(g, f < 58 ? '#8a8a89' : GREY); wall(g, f < 58 ? '#f4f3ee' : INK);
  if (f < 58) { for (let i = 6; i >= 0; i--) { g.save(); g.translate(-X(7) * i, 0); fighter(g, POSE.strike, { body: i ? '#6c6c6c' : '#8a8a89', ink: i % 2 ? '#e8e8e4' : INK, boil: i, gale: -.9, alpha: i ? .5 : 1, t: 1.9, scarf: i ? '#4b4b4d' : CRIMSON }); g.restore(); } g.fillStyle = 'rgba(20,19,22,.4)'; brush(g, X(70), Y(97), X(130), Y(114), 60, gust); return; }
  wind(g, 12, gust, .3); const k = seg(f, 58, 70), one = path(f, [[57, POSE.strike], [76, POSE.strike], [79.5, POSE.draw], [84, POSE.draw]]), push = X(mix(-3, 5, smooth(seg(f, 58, 77))));
  const set = f < 70 ? 0 : f < 77 ? 1 : f < 79.5 ? 2 : 3; if (f > 60) { g.save(); g.translate(push, 0); smear(g, f, one, set === 3 ? 92 : mix(66, 80, k), set, set ? 78 : 88, seg(f, 60, 65)); g.restore(); }
  if (set === 3) for (const s of [2, 1]) { g.save(); g.translate(X(9 * s), 0); fighter(g, one, { body: '#ffffff', ink: '#ffffff', boil: s, gale: -1, line: 6, alpha: .5, t: f / 30, scarf: '#ffffff' }); g.restore(); }
  g.save(); g.translate(push, 0); fighter(g, one, { body: set === 3 ? '#f5f2dc' : '#d7d3d6', boil: boil(f), gale: -.98, t: f / 30 }); g.restore();
  const fade = 1 - out(seg(f, 58, 70)); beam(g, { y: Y(mix(77, 74.5, k)), h: mix(300, 14, out(seg(f, 58, 69))), split: .14, soft: .7, alpha: clamp(1.1 - k * .8) * (f < 71 ? 1 : 1 - seg(f, 71, 74)) }); if (fade > 0) flare(g, X(mix(130, 170, k)), Y(118), X(150), Y(46) * mix(1.1, .7, k), .16, .95 * fade);
  if (f < 63) { g.fillStyle = `rgba(255,255,255,${.85 * (1 - seg(f, 59, 63))})`; const r = every(f, 1, 3); for (let i = 0; i < 8; i++) { const y = Y(r(4, 62)); brush(g, X(r(0, 26)), y, X(r(34, 58)), y + Y(r(14, 34)), r(16, 40), r); } brush(g, X(112), Y(140), X(172), Y(128 + r(0, 6)), 46, r); }
}

export function dash(g, f) { // 83 to 91: the fighter turns into light and crosses the frame
  const r = every(f, 1), gust = every(f, 2, 1); fill(g, f < 88 ? GREY : '#000'); if (f < 88) { wall(g); wind(g, 12, gust, .3); }
  if (f < 84) { beam(g, { x0: 0, x1: X(226), y: Y(132), h: Y(34), split: .3, soft: .4, tail: 260 }); return; }
  if (f < 85) { const v = g.createLinearGradient(X(60), 0, X(222), 0); v.addColorStop(0, '#f4ef9400'); v.addColorStop(.3, '#f4ef94'); v.addColorStop(.92, '#f4ef94'); v.addColorStop(1, '#f4ef9400'); g.fillStyle = v; g.fillRect(X(60), Y(114), X(170), Y(50)); g.fillStyle = '#7b7bee'; g.fillRect(X(70), Y(90), X(140), Y(18)); g.fillStyle = '#e59be6'; g.fillRect(X(70), Y(107), X(138), Y(8)); flare(g, X(20), Y(92), X(76), Y(56), .12, .9); g.fillStyle = 'rgba(30,28,32,.45)'; brush(g, 0, Y(24), X(84), Y(112), 80, r);
    const src = new OffscreenCanvas(W, H), s = src.getContext('2d'); s.translate(X(26), 0); fighter(s, POSE.look, { body: '#b4f3dc', boil: 2, gale: -1, line: 8, t: 2 }); for (let y = 0; y < H; y += 14) g.drawImage(src, 0, y, W, 14, r(-1, 1) ** 3 * 150, y, W, 14); return; }
  if (f < 87) { flare(g, X(122), Y(122), X(230), Y(90), .16, 1); beam(g, { y: Y(130), h: Y(90), split: .1, soft: .8 }); g.fillStyle = 'rgba(232,170,120,.55)'; const q = every(f, 2); for (let i = 0; i < 16; i++) { const y = Y(q(84, 158)); brush(g, -20, y, X(q(10, 46)), y + q(-6, 6), q(10, 34), q); } return; }
  if (f < 88) { g.fillStyle = '#93d79a'; g.fillRect(0, Y(88), X(196), Y(20)); g.fillStyle = '#fbfaf2'; g.fillRect(0, Y(107), X(199), Y(34)); g.fillStyle = '#ecea9a'; g.fillRect(0, Y(139), X(192), Y(20)); beam(g, { x0: X(188), x1: W, y: Y(116), h: Y(26), split: .2 }); g.fillStyle = INK; for (let i = 0; i < 34; i++) { const x = r(0, 178), y = r(86, 156); brush(g, X(x), Y(y), X(x + r(8, 36)), Y(y + r(-1, 1)), r(10, 36), r); } return; }
  if (f < 89) { flare(g, X(100), Y(130), X(130), Y(44), .24); flare(g, X(100), Y(134), X(80), Y(22), 0); return; }
  if (f < 90) { flare(g, X(98), Y(96), X(200), Y(130), .16, .9); g.save(); g.shadowColor = '#fff6c8'; g.shadowBlur = 70; g.fillStyle = '#fffef6'; g.fillRect(-90, Y(88), X(200), Y(56)); g.restore(); g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 9; i++) brush(g, X(r(50, 130)), Y(r(78, 90)), X(r(140, 190)), Y(r(78, 90)), 22, r, 14); return; }
  for (const [y, h] of [[84, 22], [112, 34], [138, 20]]) beam(g, { x1: X(mix(206, 236, r())), y: Y(y), h: Y(h), split: .16, soft: .35, tail: 160 }); g.fillStyle = CRIMSON; g.beginPath(); g.ellipse(X(209), Y(90), X(5), Y(9), 0, 0, 7); g.fill();
}

const oval = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(X(x), Y(y), X(rx), Y(ry), .02, 0, 7); g.fill(); };
function ring(g, x, h, w, r) { g.fillStyle = CRIMSON; g.beginPath(); const n = 18, a = [], b = []; for (let i = 0; i <= n; i++) { const p = i / n * 2 - 1, bow = (1 - p * p) * w * 1.1; a.push([X(x - bow - w * .15) + r(-3, 3), Y(80 + p * h)]); b.push([X(x - bow * .25 + w * .35) + r(-3, 3), Y(80 + p * h * .97)]); } for (const q of [...a, ...b.reverse()]) g.lineTo(...q); g.closePath(); g.fill(); }

export function disc(g, f) { // 91 to 109: time almost stops: a burning disc on the wall, shock rings hanging in front of it
  fill(g, '#050406'); const k = seg(f, 92, 108), slow = mix(0, 1, k), r = every(f, 3, 6), grow = 1 + .16 * slow;
  if (f < 93.4) { flare(g, X(70), Y(92), X(230), Y(105), .2, 1 - seg(f, 92, 93.4) * .8); flare(g, X(80), Y(92), X(150), Y(40), 0, 1 - seg(f, 92, 93.4)); g.fillStyle = '#fff'; brush(g, -400, Y(92), X(216), Y(92), 26, r); }
  const y = f < 93 ? 91 : 86; oval(g, 215 + slow * 3, y, 14.5 * grow, mix(47, 62, out(k)) * (f < 93 ? .98 : 1.1), '#e8231c'); oval(g, 215.6 + slow * 3, y, 10.4 * grow, 50 * grow, '#f07a35'); oval(g, 216.5 + slow * 3, y, mix(2, 6, k), mix(10, 27, k), '#f8b53c'); oval(g, 217 + slow * 3, y, mix(1, 3, k), mix(4, 17, k), '#fff6da');
  if (f < 93) { ring(g, 199, 18, 4, r); return; }
  if (f < 105) { ring(g, mix(152, 113, k), mix(30, 78, out(seg(f, 93, 96))), mix(4, 11, k), r); ring(g, mix(128, 62, out(k)), mix(16, 47, k), mix(3, 9, k), r); ring(g, mix(92, 10, out(k)), mix(6, 17, k), mix(2, 5, k), r); ring(g, mix(190, 176, k), mix(6, 20, k), mix(2, 5, k), r); g.fillStyle = WHITE; brush(g, X(mix(60, -20, k)), Y(85), X(mix(130, 170, k)), Y(85), mix(8, 24, k), r); brush(g, X(150), Y(85), X(217), Y(85), mix(5, 16, k), r); return; }
  if (f < 108) { const q = rng(77), s = (f - 105) * 5; g.fillStyle = CRIMSON; for (const [x0, x1, y0, y1] of [[-6, 62, 50, 104], [48, 112, 0, 158], [114, 172, 62, 104]]) for (let yy = y0; yy < y1; yy += 3.4) g.fillRect(X(x0 + q(-8, 4)) - s, Y(yy), X(x1 - x0 + q(-5, 9)), Y(3.6)); g.fillStyle = WHITE; for (const [a, b, h] of [[34, 62, 26], [100, 122, 20], [160, 232, 62]]) for (let i = 0; i < 6; i++) brush(g, X(a + q(-4, 8)), Y(83) + q(-h, h), X(b + q(-6, 6)), Y(83) + q(-h, h) * .5, h * .62, q); return; }
  oval(g, 252, 78, 60, 150, '#e8231c'); oval(g, 256, 78, 50, 142, '#f28a34'); oval(g, 262, 78, 40, 132, '#f6bb42'); g.fillStyle = WHITE; g.beginPath(); g.moveTo(0, Y(46)); g.quadraticCurveTo(X(150), Y(60), W, Y(82)); g.lineTo(W, Y(104)); g.quadraticCurveTo(X(120), Y(100), 0, Y(116)); g.fill(); const q = rng(41); for (let i = 0; i < 9; i++) { const u = q(-1, 1); brush(g, X(q(-20, 120)), Y(83 + u * 62), W + 60, Y(88 + u * 22), q(10, 26), q); } g.fillStyle = CRIMSON; for (let i = 0; i < 16; i++) { const yy = 64 + i * 2.6; brush(g, -60, Y(yy), X(q(60, 96)), Y(yy + 1), 34, q); } brush(g, X(70), Y(84), X(196), Y(82), 40, q); brush(g, X(168), Y(80), X(206), Y(84), 130, q);
}

// A break in stone: straight runs, sharp corners, few branches, thick at the root.
function crack(g, x, y, a, len, w, r, depth = 0) { let px = x, py = y, side = r() > .5 ? 1 : -1; const n = depth ? 3 : 5; for (let i = 0; i < n; i++) { const q = a + side * r(.25, .75), l = len / n * r(.6, 1.5), qx = px + Math.cos(q) * l, qy = py + Math.sin(q) * l, w0 = w * (1 - i / n), w1 = w * (1 - (i + 1) / n), nx = -Math.sin(q), ny = Math.cos(q); side = -side; g.beginPath(); g.moveTo(px + nx * w0, py + ny * w0); g.lineTo(qx + nx * w1, qy + ny * w1); g.lineTo(qx - nx * w1, qy - ny * w1); g.lineTo(px - nx * w0, py - ny * w0); g.closePath(); g.fill(); if (!depth && i > 0 && r() > .5) crack(g, qx, qy, a - side * r(.7, 1.3), len * .32, w1 * .8, r, 1); px = qx; py = qy; } }

export function dent(g, f) { // 109 to 133: silence; the wall bends as a black ring, then it gives way
  const r = every(f, 3, 8); fill(g, WHITE); g.fillStyle = g.strokeStyle = INK; g.lineCap = 'round';
  if (f < 110) { g.fillStyle = '#e8231c'; g.beginPath(); g.moveTo(X(224), 0); g.lineTo(W, 0); g.lineTo(W, Y(20)); g.closePath(); g.fill(); return; }
  if (f < 125) { const k = out(seg(f, 110, 117)), x = mix(209, 240, k), ry = mix(24, 92, k), rx = mix(6, 30, k), th = mix(6, 3.4, k) * (1 - .4 * seg(f, 117, 124)), jag = seg(f, 119, 125); g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * 6.2832, q = 1 + (jag ? r(-.09, .09) * jag : 0); g.lineTo(X(x + Math.cos(a) * rx * q), Y(80 + Math.sin(a) * ry * q)); } g.closePath(); g.fill(); g.fillStyle = WHITE; g.beginPath(); g.ellipse(X(x + th * .55), Y(80), X(rx - th), Y(ry - th * 1.6), 0, 0, 7); g.fill(); g.fillStyle = INK;
    if (f > 113) { const c = seg(f, 113, 125), q = rng(19); brush(g, X(217), Y(84), X(219), Y(98), 30, q); g.lineCap = 'round'; for (let i = 0; i < 13; i++) crack(g, X(228), Y(85), i / 13 * 6.28 + q(-.2, .2), 40 + 620 * c * q(.5, 1), 3 + 8 * c, q); if (f > 117) { g.lineWidth = 7; g.beginPath(); g.ellipse(X(230), Y(88), X(7), Y(26), 0, 0, 7); g.stroke(); } } return; }
  if (f < 129) { const big = f >= 127, q = every(f, 2, 9), n = big ? 15 : 7; for (let i = 0; i < n; i++) { const y = big ? q(0, 158) : q(92, 112); brush(g, X(q(big ? 60 : 100, big ? 150 : 170)), Y(y + 5), W + 40, Y(y + q(-6, 2)), q(8, big ? 24 : 20), q); } for (let i = 0; i < 12; i++) crack(g, X(q(228, 240)), Y(q(0, 158)), q(1, 5), 300, 9, q); return; }
  if (f < 130) { const q = rng(23); g.beginPath(); g.moveTo(X(196), 0); for (let i = 0; i <= 34; i++) g.lineTo(X(190 + Math.sin(i * .55) * 13 + q(-7, 7)), H * i / 34); for (let i = 34; i >= 0; i--) g.lineTo(X(226 + Math.sin(i * .8) * 14 + q(-7, 7)), H * i / 34); g.fill(); g.fillStyle = WHITE; for (let i = 0; i < 6; i++) splash(g, X(q(200, 222)), Y(12 + i * 27), 30, 80, 13, q); return; }
  if (f < 131) { const q = rng(29); g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, Y(30)); g.lineTo(X(108), Y(18)); for (let i = 0; i < 17; i++) g.lineTo(X((i % 2 ? 106 : 128) + 18 * Math.sin(i / 16 * 3.14) + q(-6, 6)), Y(20 + i * 8.4)); g.lineTo(0, H); g.fill(); return; }
  const k = seg(f, 131, 133); fill(g, INK); g.fillStyle = WHITE; g.beginPath(); g.moveTo(0, Y(mix(106, 109, k))); g.quadraticCurveTo(X(mix(142, 160, k)), Y(104), X(mix(166, 205, k)), 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(X(mix(126, 190, k)), H); g.quadraticCurveTo(X(mix(118, 150, k)), Y(113), 0, Y(mix(111, 110, k))); g.fill();
}

const GLINTS = [[133, 206, 105, 96, 26, 60], [133.5, 50, 48, 24, 10, 22], [134, 34, 46, 24, 20, 40], [134.6, 170, 104, 34, 18, 28], [135.2, 150, 72, 24, 18, 32], [135.6, 50, 44, 12, 7, 20], [137, 190, 132, 36, 18, 40], [138, 78, 112, 24, 20, 30], [138.6, 24, 128, 20, 8, 28], [139.2, 196, 42, 38, 26, 40], [139.8, 96, 128, 12, 7, 17], [140.2, 102, 66, 36, 34, 42], [140.8, 206, 30, 18, 8, 34], [141.4, 103, 66, 7, 7, 14]];
export function sparks(g, f) { // 133 to 147: sparks in the dark, rubble at the edge
  fill(g, '#050406'); const r = every(f, 2, 3), gone = seg(f, 141, 143.4); g.fillStyle = WHITE;
  if (f < 144) { const q = rng(61), s = 1 + .5 * seg(f, 133, 143); for (let i = 0; i < 7; i++) { g.beginPath(); for (let n = 0; n < 9; n++) { const a = n / 9 * 6.28; g.lineTo(X(240 + q(-5, 5) - seg(f, 133, 140) * 3) + Math.cos(a) * q(40, 92) * s, Y(8 + i * 25) + Math.sin(a) * q(50, 100) * s); } g.closePath(); g.fill(); g.lineWidth = 9; g.strokeStyle = '#050406'; g.stroke(); }
    for (const [at, x, y, rx, a, ry] of GLINTS) { const k = seg(f, at, at + 2.6), size = Math.sin(clamp(k * .9 + .1) * Math.PI) ** .6; if (k > 0 && k < 1) star(g, X(x), Y(y), X(Math.max(rx, a)) * size, Y(ry) * size, .06); }
    const n = 26 * (1 - gone); for (let i = 0; i < n; i++) { const a = r(0, 6.28), d = r(.7, 1.1), x = 118 + Math.cos(a) * 58 * d, y = 80 + Math.sin(a) * 62 * d; brush(g, X(x), Y(y), X(x + r(-4, 5)), Y(y + r(3, 9)), r(10, 34), r, r(-12, 12)); }
    return; }
  const q = every(f, 1.5, 5); for (let i = 0; i < 13; i++) { const y = q(20, 74); g.fillStyle = `rgba(255,253,248,${q(.3, .9)})`; brush(g, f < 145 ? -300 : X(q(20, 96)), Y(f < 145 ? 30 + y * .5 : y), X(f < 145 ? q(150, 240) : q(120, 165)), Y(f < 145 ? 52 + y * .2 : y + 16), q(8, 26), q); } for (let i = 0; i < 7; i++) brush(g, -200, Y(158 - i * 1.4), X(q(120, 210)), Y(112 + i * 2 + q(-6, 6)), q(14, 46), q);
}

export function blast(g, f) { // 147 to 149: it goes off
  const r = every(f, 1, 4), draw = (c, ink) => { c.fillStyle = ink; splash(c, X(212), Y(92), 90, 760, 34, rng(9)); splash(c, X(212), Y(96), 170, 330, 40, rng(10)); shards(c, X(212), Y(94), 200, 2100, 24, 60, rng(12), 2.6, 5.2); };
  if (f < 148) { fill(g, '#fffdf6'); g.save(); g.shadowColor = '#e08a00'; g.shadowBlur = 55; const q = rng(14); g.fillStyle = '#0c0702'; for (const [x, s] of [[132, -1], [166, 1]]) { splash(g, X(x + s * 9), Y(116), 60, 300, 26, q); brush(g, X(x), -500, X(x), Y(150), 34, q); } brush(g, -500, Y(133), X(136), Y(133), 22, q); brush(g, X(162), Y(133), W + 500, Y(133), 22, q); splash(g, X(196), Y(55), 50, 190, 22, q); brush(g, X(196), -100, X(196), Y(130), 16, q); brush(g, X(150), Y(56), W + 300, Y(58), 14, q); g.restore(); return; }
  fill(g, '#060507'); draw(g, WHITE); void r;
}

export function settle(g, f) { // 149 to the end: dust, wind, rubble in the air, and the fighter stands up
  const k = seg(f, 149, 182), r = every(f, 3, 2), gust = every(f, 2, 1); fill(g, GREY); g.fillStyle = 'rgba(11,10,12,.2)'; g.beginPath(); g.moveTo(X(214), 0); g.lineTo(W, Y(26)); g.lineTo(W, 0); g.fill(); g.fillStyle = INK; const q = rng(33); for (let i = 0; i < 9; i++) crack(g, X(243), Y(103), 2.1 + i * .32 + q(-.1, .1), q(260, 760), 6, q);
  const age = (f - 149) / 30, tone = ['#8d8d8e', '#828185', '#949495', '#88888a']; const d = rng(87);
  for (let i = 0; i < 30; i++) { const born = d(0, .22), x0 = d(150, 236), y0 = d(20, 150), a = d(-2.9, 2.9), v = d(50, 210), life = Math.max(0, age - born * .2), go = 1 - Math.exp(-life * 2.4), x = x0 - Math.abs(Math.cos(a)) * v * go, y = y0 + Math.sin(a) * 46 * go - (y0 - 150) * .55 * go, s = X(d(12, 26)) * (.5 + go * .9), fade = clamp(1.25 - life / d(.45, 1.35)); if (fade > 0) { g.globalAlpha = Math.min(1, fade * 2.2) * .9; cloud(g, X(x), Y(y), s, rng(300 + i), tone[i % 4]); } } g.globalAlpha = 1;
  const low = rng(71); for (let i = 0; i < 8; i++) cloud(g, X(-6 + i * 11 + age * 5 * low(.4, 1)), Y(mix(122, 158, clamp(i / 6)) - 6 * k + 14 * (1 - k)), X(low(13, 21)), rng(500 + i), i % 2 ? '#8b8b8c' : '#959595');
  wind(g, f < 172 ? 14 : 9, gust, .34, '226,220,216', 0, H, 4); for (let i = 0; i < mix(11, 4, k); i++) { const y = Y(gust(76, 122)); g.fillStyle = `rgba(200,188,187,${mix(.75, .5, k)})`; brush(g, X(gust(-10, 90)), y + 20, X(gust(150, 260)), y - 10, gust(10, 34), gust); }
  g.lineWidth = 4; g.strokeStyle = INK; const b = rng(44); for (let i = 0; i < 26; i++) { const vx = b(-150, -10), vy = b(-70, 20), x = 236 + vx * age * .7, y = b(50, 120) + vy * age + 62 * age * age, s = b(5, 22), a = b(0, 6) + age * b(-6, 6); if (y > 170) continue; g.save(); g.translate(X(x), Y(y)); g.rotate(a); g.fillStyle = '#8b8a8d'; g.beginPath(); for (let n = 0; n < 5; n++) g.lineTo(Math.cos(n * 1.256) * s * b(.7, 1.3), Math.sin(n * 1.256) * s * b(.7, 1.3)); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  const pose = path(f, [[149, POSE.buried], [163, POSE.buried], [168.5, POSE.pull], [171.5, POSE.pull], [176, POSE.rise], [177, POSE.rise], [182, POSE.after], [220, POSE.after]]); fighter(g, pose, { body: '#8f8d92', boil: boil(f), gale: -.97 + .3 * seg(f, 170, 198), t: f / 30 });
  if (f < 154) { g.globalAlpha = 1 - seg(f, 150, 154); for (let i = 0; i < 7; i++) cloud(g, X(r(120, 240)), Y(r(20, 140)), X(r(18, 34)), rng(700 + i), tone[i % 4]); g.fillStyle = '#5d5c62'; for (let i = 0; i < 8; i++) brush(g, -60, Y(r(80, 140)), X(r(60, 140)), Y(r(70, 120)), 50, r); g.globalAlpha = 1; }
}
