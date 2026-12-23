// 656-796 card mesh in perspective; 856-978 bento, palette and type cards; 979-1156 rock banner, phone and icon cross.
import { g, W, H, SANS, MONO, canvas, on, key, key2, seg, lerp, oCub, io, smooth, iCub, hash, fill, txt, para, rr, poly, line, lin, rad, alpha, at, symbol, lockup, cl, width } from './kit.js';
import { warp } from './three3d.js';
import { navbar, tower } from './glass.js';
import { phoneScreen } from './screens.js';

// ---- mesh: flat art in "plane" units (the resting layout at frame 745), seen through a measured corner quad ----
const CARD = [800, 534, 313, 312], PC = canvas(3840, 2160), T590 = 1920 / 590, T220 = 1920 / 220;
const quadKeys = [[656, 87, 45, 129, 47, 133, 84, 88, 84, T220], [660, 204, 95, 366, 103, 388, 252, 210, 252, T590], [665, 72 - 1, 25, 143, 28, 151, 91, 73, 91, T220], [672, 66.5, 27, 143, 31, 156, 104, 67.5, 104, T220], [677, 178, 73, 387, 83, 419, 279, 182, 279, T590], [690, 189, 82, 379, 90, 406, 267, 193, 267, T590], [700, 75.5, 34.5, 142, 36, 146, 97, 76.5, 98, T220], [712, 218, 97, 368, 96, 370, 246, 219, 248, T590], [728, 83.6, 38, 136, 38, 136, 91, 83.6, 91, T220], [731, 84.5, 38, 135, 38, 135, 89, 84.5, 89, T220], [735, 88, 45, 131, 45, 131, 88, 88, 88, T220], [739, 90, 55.5, 130, 55.5, 130, 95.5, 90, 95.5, T220], [745, 246, 164, 342, 164, 342, 260, 246, 260, T590], [755, 92.6, 65.6, 127.4, 65.6, 127.4, 100.4, 92.6, 100.4, T220], [770, 250, 177, 338, 177, 338, 265, 250, 265, T590], [783, 250, 177, 338, 177, 338, 265, 250, 265, T590], [797, 247.6, 178, 341.6, 178, 341.6, 272, 247.6, 272, T590]].map(([f, ...q]) => { const k = q.pop(); return [f, ...q.map((v) => v * k)]; });
const chip = (x, y, w, h, a, dim, fn) => alpha(a, () => { g.save(); g.shadowColor = `rgba(70,56,84,${dim ? .1 : .22})`; g.shadowBlur = 26; g.shadowOffsetX = 9; g.shadowOffsetY = 11; g.fillStyle = dim ? '#f6f3f8' : '#fff'; g.fillRect(x, y, w, h); g.restore(); fn(); });
function meshArt(f) {
  const L = [['Sensing', 335, 547], ['Planning', 423, 647], ['Decisions', 335, 755]], Rr = [['Open by design', 1291, 547, 1], ['Signal Studio', 1200, 647, 0], ['One shared bus', 1291, 757, 1]];
  const win = seg(f, 752, 765);
  if (win > 0) alpha(win, () => { g.save(); g.shadowColor = 'rgba(60,46,74,.3)'; g.shadowBlur = 90; g.shadowOffsetY = 46; g.fillStyle = '#fbf9fc'; g.fillRect(101, 26, 1717, 940); g.restore(); for (const x of [178, 1741]) line(x, 98, x, 966, '#eeeaf1', 2); g.save(); g.translate(101, 26); navbar(1717, 72); g.restore(); });
  alpha(seg(f, 766, 786), () => { txt('One loop', 958, 192, `500 17px ${MONO}`, '#8a8492', 'center'); txt('The circuits you build,', 958, 262, `500 57px ${SANS}`, '#17141b', 'center'); txt('as one living mesh.', 958, 328, `500 57px ${SANS}`, '#17141b', 'center'); });
  alpha(seg(f, 768, 790) * .55, () => { txt('Sensors feed the plan, the plan drives the pins, and the', 958, 388, `400 21px ${SANS}`, '#5b5563', 'center'); txt('pins tell the sensors what to watch next.', 958, 418, `400 21px ${SANS}`, '#5b5563', 'center'); });
  const wire = (pts, k) => { if (k <= 0) return; let tot = 0; const l = pts.slice(1).map((p, i) => { const d = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); tot += d; return d; }); let left = tot * k; g.strokeStyle = 'rgba(158,96,190,.7)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(...pts[0]); for (let i = 0; i < l.length && left > 0; i++) { const t = Math.min(1, left / l[i]); g.lineTo(lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)); left -= l[i]; } g.stroke(); };
  wire([[628, 590], [764, 590], [764, 682], [800, 682]], io(seg(f, 671, 692))); wire([[716, 690], [800, 690]], io(seg(f, 690, 700))); wire([[628, 795], [764, 795], [764, 698], [800, 698]], io(seg(f, 712, 728))); wire([[1113, 684], [1200, 684]], io(seg(f, 722, 732))); wire([[1113, 694], [1200, 694]], io(seg(f, 726, 736)));
  L.forEach(([s, x, y], i) => { const a = seg(f, 658 + i * 4, 676 + i * 5), dx = (1 - oCub(a)) * -46; chip(x + dx, y, 293, 80, a, false, () => { g.fillStyle = '#1d1a21'; g.fillRect(x + dx + 34, y + 33, 14, 14); txt(s, x + dx + 66, y + 48, `500 24px ${SANS}`, '#1d1a21'); }); });
  Rr.forEach(([s, x, y, dim], i) => { const a = seg(f, 673 + i * 5, 694 + i * 5), dx = (1 - oCub(a)) * 46; chip(x + dx, y, dim ? 306 : 240, 82, a, dim, () => { if (!dim) { g.strokeStyle = '#1d1a21'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + dx + 32, y + 42); g.lineTo(x + dx + 40, y + 50); g.lineTo(x + dx + 55, y + 32); g.stroke(); } txt(s, x + dx + (dim ? 34 : 72), y + 50, `500 ${dim ? 27 : 24}px ${SANS}`, dim ? '#a7a0b0' : '#1d1a21'); }); });
  g.save(); g.shadowColor = 'rgba(70,56,84,.3)'; g.shadowBlur = 46; g.shadowOffsetX = 12; g.shadowOffsetY = 16; g.fillStyle = '#fff'; g.fillRect(...CARD); g.restore(); symbol(956, 690, 112, '#1d1a21');
}
export function mesh(f) {
  fill('#f0edf1'); alpha(seg(f, 729, 752), () => { g.fillStyle = lin(0, 0, 0, H, [0, '#f1eef3'], [1, '#fbfafc']); g.fillRect(0, 0, W, H); for (const p of [112, 1808]) line(p, 0, p, H, '#ebe7ee', 1.5); for (const p of [76, 1004]) line(0, p, W, p, '#ebe7ee', 1.5); });
  const q = key2(f, quadKeys), quad = [0, 2, 4, 6].map((i) => [q[i], q[i + 1]]);
  if (f >= 712) { const s = (q[2] - q[0]) / CARD[2]; g.save(); if (f < 728) { const k = 1 - seg(f, 712, 728); g.transform(1, k * -.004, 0, 1, 0, 0); } g.translate(q[0], q[1]); g.scale(s, s); g.translate(-CARD[0], -CARD[1]); meshArt(f); g.restore(); return; }
  on(PC.getContext('2d'), () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 3840, 2160); g.setTransform(2, 0, 0, 2, 0, 0); meshArt(f); });
  g.drawImage(warp(PC, quad, CARD.map((v) => v * 2)), 0, 0);
}

// ---- bento ----
const bell = (x) => { const s = x < .43 ? .135 : .17, z = (x - .43) / s; return Math.exp(-z * z / 2); };
function chart(x, y, w, h, f) {
  const p = -key(f, [[856, 0], [862, 60], [870, 150], [878, 196], [886, 214]]), base = y + 912, X = (k) => x + p + k * 1240 - 24, Y = (k) => base - bell(k) * 690;
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 26; i++) for (let j = 0; j < 20; j++) g.fillRect(x + 20 + i * 54 + p * .3, y + 24 + j * 54, 3, 3);
  const path = (a, b) => { g.beginPath(); for (let i = 0; i <= 90; i++) { const k = lerp(a, b, i / 90); i ? g.lineTo(X(k), Y(k)) : g.moveTo(X(k), Y(k)); } };
  g.save(); path(.21, .74); g.lineTo(X(.74), base); g.lineTo(X(.21), base); g.closePath(); g.fillStyle = 'rgba(120,76,160,.22)'; g.fill(); g.clip(); for (let i = -40; i < 70; i++) line(x + p + i * 27, base, x + p + i * 27 + 700, base - 700, 'rgba(158,110,204,.5)', 2); g.restore();
  path(0, 1); g.strokeStyle = 'rgba(160,104,214,.75)'; g.lineWidth = 3.5; g.stroke(); line(x, base, x + w, base, 'rgba(255,255,255,.35)', 2);
  const k = oCub(seg(f, 850, 879)); path(0, Math.max(.02, k)); g.save(); g.shadowColor = '#6a3cff'; g.shadowBlur = 26; g.strokeStyle = '#8a4dff'; g.lineWidth = 7; g.stroke(); g.restore();
  line(X(.43), Y(.43), X(.485), base + 12, '#e9e4ef', 4); for (const [a, b] of [[.15, .22], [.7, .775]]) line(X(a), y + 142, X(b), base + 20, 'rgba(255,255,255,.4)', 2.5); g.strokeStyle = '#a678d8'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(X(.15), y + 142); g.lineTo(X(.7), y + 142); g.moveTo(X(.7) - 18, y + 128); g.lineTo(X(.7), y + 142); g.lineTo(X(.7) - 18, y + 156); g.moveTo(X(.15) + 18, y + 128); g.lineTo(X(.15), y + 142); g.lineTo(X(.15) + 18, y + 156); g.stroke();
  txt('sensor spread', X(.425), y + 50, `400 25px ${MONO}`, '#a9a2b3', 'center'); txt('95%  99%', X(.425), y + 100, `400 25px ${MONO}`, '#a9a2b3', 'center'); txt('mean', X(.47), y + 480, `400 25px ${MONO}`, '#8f73ae'); for (const a of [.22, .775]) { const q = X(a); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(q, base + 92); g.lineTo(q, base + 34); g.moveTo(q - 16, base + 52); g.lineTo(q, base + 34); g.lineTo(q + 16, base + 52); g.stroke(); }
}
function flow(x, y, w, h, f) {
  const p = -key(f, [[886, 0], [894, 30], [905, 180], [915, 250], [919, 257], [935, 288]]), cy = y + 474;
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 26; i++) for (let j = 0; j < 20; j++) g.fillRect(x + 20 + i * 54 + p * .3, y + 24 + j * 54, 3, 3);
  line(x, cy, x + w, cy, 'rgba(255,255,255,.4)', 2.5); const q = x + p + 60;
  g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(q + 730, cy - 236); g.lineTo(q + 690, cy - 236); g.lineTo(q + 740, cy + 238); g.lineTo(q + 786, cy + 238); g.moveTo(q + 1002, cy - 236); g.lineTo(q + 1064, cy - 236); g.lineTo(q + 1110, cy + 238); g.lineTo(q + 1050, cy + 238); g.stroke();
  [[0, 0, 0], [350, 0, 1], [730, -236, 2], [752, 0, 2.6], [778, 238, 3.4], [1210, 0, 4]].forEach(([dx, dy, o], i) => { const X = q + dx, Y = cy + dy, lit = seg(f, 889 + o * 6, 899 + o * 6); g.fillStyle = '#26242a'; poly([[X, Y - 76], [X + 258, Y - 68], [X + 272, Y + 76], [X + 12, Y + 76]]); g.fill(); g.strokeStyle = `rgba(${lerp(140, 178, lit)},${lerp(98, 92, lit)},${lerp(176, 255, lit)},1)`; if (i === 4) g.strokeStyle = '#d8c6e8'; g.lineWidth = 3 + lit * 2; g.stroke(); g.fillStyle = i === 4 ? '#c8abdc' : '#8c58b8'; poly([[X + 24, Y - 52], [X + 92, Y - 52], [X + 96, Y - 30], [X + 28, Y - 30]]); g.fill(); for (const k of [6, 36]) line(X + 30 + k * .1, Y + k, X + (k > 10 ? 150 : 226), Y + k, 'rgba(255,255,255,.4)', 2.5); });
  [['trigger', 90], ['agent', 460], ['decision', 1290]].forEach(([s, dx]) => txt(s, q + dx, cy + 130, `400 26px ${MONO}`, '#a9a2b3'));
}
const SLIDES = [
  (x, y, w, h) => { g.fillStyle = '#1c1b1f'; g.fillRect(x, y, w, h); for (let i = 0; i < 12; i++) { line(x + 20, y + 110, x + w, y - 40 + i * 34, 'rgba(255,255,255,.2)', 1.5); line(x + 60 + i * 56, y + 20, x + 60 + i * 56, y + 210, 'rgba(255,255,255,.12)', 1.5); } para(['Why simulation', 'comes first'], x + 34, y + 268, 44, `500 38px ${SANS}`, '#fff'); lockup(x + w - 122, y + 44, 26, '#fff'); },
  (x, y, w, h) => { g.fillStyle = '#efedf1'; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let i = 0; i < 30; i++) { g.strokeStyle = `rgba(${150 - i * 2},70,${180 + i},${.16 + .02 * (i % 9)})`; g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 40; k++) { const u = k / 40, X = x + 260 + u * 460, Y = y + 40 + i * 13 + Math.sin(u * 5 + i * .13) * 60 + Math.sin(u * 11 - i * .2) * 18; k ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } g.fillStyle = rad(x + 560, y + 190, 230, [0, 'rgba(188,120,230,.42)'], [1, 'rgba(188,120,230,0)']); g.fillRect(x, y, w, h); g.restore(); para(['Prediction is', 'a kind of', 'drawing'], x + 40, y + 134, 50, `500 44px ${SANS}`, '#17141b'); lockup(x + w - 122, y + 44, 26, '#17141b'); },
  (x, y, w, h) => { g.fillStyle = '#17161a'; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (const s of [-1, 1]) { const cx = x + w / 2 + s * 176; for (let r = 0; r < 9; r++) { g.strokeStyle = `rgba(226,220,236,${.5 - r * .035})`; g.lineWidth = 1.7; g.beginPath(); g.ellipse(cx, y + 116, 142, 78 * Math.cos(r * .19), s * .1, 0, 7); g.stroke(); g.beginPath(); g.ellipse(cx, y + 116, 142 * Math.cos(r * .19), 78, s * .1, 0, 7); g.stroke(); } } for (const o of [0, 16]) { g.strokeStyle = '#8d62c4'; g.lineWidth = 5; g.beginPath(); [[8, 14], [-12, 66], [12, 110], [-8, 160], [6, 210]].forEach(([a, b], i) => (i ? g.lineTo(x + w / 2 + a + o, y + b) : g.moveTo(x + w / 2 + a + o, y + b))); g.stroke(); } g.fillStyle = lin(0, y + 150, 0, y + 290, [0, 'rgba(23,22,26,0)'], [1, '#17161a']); g.fillRect(x, y, w, h); g.restore(); para(['The gap between model and', 'machine is a signal problem'], x + 38, y + 270, 46, `500 38px ${SANS}`, '#fff'); lockup(x + w - 122, y + 44, 26, '#fff'); }];
function site(x, y, w, h) { g.fillStyle = '#130b1c'; g.fillRect(x, y, w, h); g.fillStyle = lin(x, y + h, x, y + h - 200, [0, '#4a1230'], [1, 'rgba(60,16,50,0)']); g.fillRect(x, y, w, h); g.fillStyle = '#050407'; rr(x + 60, y + 32, w - 120, h - 72, 16); g.fill(); g.strokeStyle = '#4b4552'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#8f8b96'; rr(x + 20, y + h - 40, w - 40, 14, 7); g.fill(); g.save(); g.translate(x + 74, y + 48); navbar(w - 148, 34); g.restore(); para(['A signal', 'centred view of'], x + 96, y + 166, 36, `600 32px ${SANS}`, '#fff'); txt('the circuit', x + 96, y + 238, `600 32px ${SANS}`, '#b184d8'); g.fillStyle = '#fff'; g.fillRect(x + 96, y + 296, 112, 28); g.strokeStyle = '#aaa'; g.lineWidth = 1.5; g.strokeRect(x + 220, y + 296, 88, 28); for (const [a, b, s] of [[400, 130, 54], [600, 130, 62], [570, 320, 58]]) { g.save(); g.translate(x + a, y + b); g.rotate(.62); g.fillStyle = 'rgba(122,72,168,.32)'; rr(-s, -s * .8, s * 2, s * 1.6, 12); g.fill(); g.strokeStyle = 'rgba(196,146,240,.7)'; g.stroke(); g.restore(); } }
const SWATCH = [['Primary', '#734b86', '#b9a3c2', '#734B86'], ['Secondary', '#23152b', '#c5c0c9', '#23152B'], ['Neutral', '#050407', '#c5c0c9', '#050407'], ['Grey', '#646266', '#f1eff2', '#646266']], rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)).join(' ');
function swatches(f) { SWATCH.forEach(([n, c, b, hex], i) => { const t0 = [918.5, 924.5, 930, 935.5][i], k = oCub(seg(f, t0, t0 + 3.5)); if (f < t0) return; const x = 1152 + i * 249.5 + (1 - k) * (i ? 46 : 16), y = 42, w = 208, h = 474; alpha(seg(f, t0, t0 + (i ? 1 : .4)), () => { g.fillStyle = b; rr(x, y - 6, w + 32, h + 24, 4); g.fill(); g.fillStyle = c; g.fillRect(x, y + 8, w, h - 4); txt(n, x + 17, y + 40, `500 15px ${SANS}`, '#fff'); para([`RGB ${rgb(c)}`, 'Signal kit', hex], x + 17, y + 430, 21, `400 14px ${SANS}`, 'rgba(255,255,255,.88)'); }); }); }
export function bento(f) {
  const s = key(f, [[923, 1], [926, 1.09], [930, 1.31], [934, 1.42], [938, 1.52], [942, 1.59], [946, 1.64], [950, 1.72], [954, 1.75], [956, 1.735], [958, 1.684], [960, 1.512], [961, 1.354], [962, 1.18]]), k = seg(s, 1, 1.655), pan = f < 954 ? k : 1;
  const d1 = seg(f, 935, 941), d2 = seg(f, 943, 953), mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t))); fill(`rgb(${mix(mix([239, 237, 241], [134, 132, 136], d1), [29, 27, 30], d2)})`);
  const cx = lerp(960, 1652, pan), cy = lerp(540, 285, pan);
  g.save(); g.translate(960, lerp(540, 535, pan)); g.scale(s, s); g.translate(-cx, -cy);
  alpha(1 - d2, () => {
    alpha(1 - d1 * .62, () => { g.save(); rr(26, 20, 1084, 1036, 10); g.fillStyle = '#29272c'; g.fill(); g.clip(); (f < 886 ? chart : flow)(26, 20, 1084, 1036, f); g.restore();
      const up = key(f, [[909, 508], [911, 496], [913, 460], [914, 439], [915, 408], [916, 373], [917, 322], [918, 252]]); if (f < 918.5) { g.save(); rr(1133, 26, 764, up, 8); g.clip(); site(1133, 26, 764, 508); g.restore(); } });
    alpha(1 - d1 * .45, () => { g.save(); rr(1133, 556, 764, 495, 8); g.fillStyle = '#39373c'; g.fill(); g.clip(); const c = key(f, [[854, .44], [858, .62], [862, .8], [868, .94], [876, 1], [886, 1], [889, 1.2], [893, 1.5], [898, 1.76], [904, 1.93], [911, 2]]); SLIDES.forEach((fn, i) => { const x = 1163 + (i - c) * 744; if (x > 380 && x < 1900) fn(x, 606, 704, 414); }); g.restore(); });
  });
  swatches(f); g.restore();
}
export function fonts(f) {
  fill('#110f13'); const z = key(f, [[962, 1.42], [964, 1.262], [966, 1.161], [968, 1.094], [970, 1.048], [972, 1.017], [974, .999], [978, .988]]);
  at(960, 540, z, () => { g.translate(-960, -540);
    const X = [196, 868, 1047, 1719], Y = [192, 886]; for (const [a, b] of [[-400, 196], [1719, 2320]]) for (const [c, d] of [[-300, 192], [886, 1400]]) hatch(a, c, b - a, d - c, 'rgba(255,255,255,.05)', 14);
    g.fillStyle = '#2d1838'; g.fillRect(X[0], Y[0], 672, 694); g.fillStyle = rad(560, 560, 420, [0, '#0c0a0f'], [.45, 'rgba(14,10,18,.92)'], [1, 'rgba(45,24,56,0)']); g.fillRect(X[0], Y[0], 672, 694); g.fillStyle = 'rgba(190,150,214,.16)'; for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) { const x = 300 + i * 13, y = 300 + j * 13; if (Math.hypot(x - 560, y - 560) < 250) g.fillRect(x, y, 2, 2); }
    g.fillStyle = '#29272a'; g.fillRect(X[2], Y[0], 672, 694);
    for (const x of X) line(x, -400, x, 1500, 'rgba(255,255,255,.16)', 1.5); for (const y of Y) line(-400, y, 2400, y, 'rgba(255,255,255,.16)', 1.5); g.strokeStyle = 'rgba(255,255,255,.4)'; for (const x of X) for (const y of Y) { g.fillStyle = '#110f13'; g.fillRect(x - 9, y - 9, 18, 18); g.strokeRect(x - 9, y - 9, 18, 18); }
    txt('DM Sans', 240, 316, `400 96px ${SANS}`, '#fff'); txt('JetBrains', 1090, 316, `400 92px ${MONO}`, '#fff');
    [['Regular', 400], ['Medium', 500], ['Semibold', 600], ['Bold', 700]].forEach(([n, w], i) => { const y = 402 + i * 61; for (const [x, F, c] of [[240, SANS, i ? '#fff' : '#b9b2c1'], [1090, MONO, '#fff']]) { txt('›', x + 2, y, `400 34px ${SANS}`, '#8f8999'); txt(n, x + 40, y, `${w} 32px ${F}`, c); } });
    para(['ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz', '0123456789!#$%^&*()'], 240, 764, 42, `500 25px ${SANS}`, '#efeaf4');
  });
}

// ---- rock, banner, phone, icons ----
export function hatch(x, y, w, h, c, step = 20) { if (w <= 0 || h <= 0) return; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = c; g.lineWidth = 1.5; g.beginPath(); for (let i = -h * 1.8; i < w; i += step * 1.8) { g.moveTo(x + i, y + h); g.lineTo(x + i + h * 1.8, y); } g.stroke(); g.restore(); }
let ROCK = null;
function rock() { // ridged noise height field, lit from the upper right in violet
  const w = 1840, h = 880, z = new Float32Array(w * h), vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, r) => hash(p * 1.37 + r * 57.31 + s * 9.1); return lerp(lerp(q(i, j), q(i + 1, j), a), lerp(q(i, j + 1), q(i + 1, j + 1), a), b); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const wx = vn(x / 170, y / 170, 3) * .9, X = x / 185 + wx + y / 500, Y = y / 135 + wx * .8 - x / 420; let s = 0, a = 1, k = 1; for (let o = 0; o < 6; o++) { const n = 1 - Math.abs(vn(X * k, Y * k, o) * 2 - 1); s += (o < 2 ? n * n : vn(X * k + 7, Y * k * 1.2, o + 20)) * a; a *= .56; k *= 2.07; } z[y * w + x] = s; }
  ROCK = canvas(w, h); const c = ROCK.getContext('2d'), d = c.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, gx = (z[y * w + Math.min(w - 1, x + 2)] - z[y * w + Math.max(0, x - 2)]) * 15, gy = (z[Math.min(h - 1, y + 2) * w + x] - z[Math.max(0, y - 2) * w + x]) * 15, l = 1 / Math.hypot(gx, gy, 1), lit = Math.max(0, (gx * -.62 + gy * .58 + .16) * l), rim = Math.max(0, (gx * .5 + gy * .2) * l), u = x / 1400, v = y / 780, sp = cl(1.25 - Math.hypot((u - .92) * 1.25, v - .2) * 1.15), k = z[i] * .5; d.data[i * 4] = 5 + lit * k * (38 + 150 * sp) + rim * 7; d.data[i * 4 + 1] = 4 + lit * k * (34 + 92 * sp) + rim * 7; d.data[i * 4 + 2] = 8 + lit * k * (42 + 178 * sp) + rim * 9; d.data[i * 4 + 3] = 255; }
  c.putImageData(d, 0, 0);
}
const LP = canvas(W, H), PH = canvas(W, H);
const RECT = [283, 182, 1364, 748];
function phoneCard(f, dx = 0, dy = 0) { // 1364x748 card art in RECT coordinates
  if (!ROCK) rock(); g.drawImage(ROCK, RECT[0], RECT[1], 1793, 858);
  const quad = [[628, 348], [970, 244], [1204, 804], [872, 914]], p = PH.getContext('2d'); p.clearRect(0, 0, W, H); p.drawImage(warp(phoneScreen(f), quad), dx, dy);
  const side = LP.getContext('2d'); side.globalCompositeOperation = 'source-over'; side.clearRect(0, 0, W, H); side.drawImage(PH, 0, 0); side.globalCompositeOperation = 'source-in'; side.fillStyle = '#2b2731'; side.fillRect(0, 0, W, H);
  g.save(); g.filter = 'blur(26px)'; g.globalAlpha = .85; g.drawImage(LP, -34, 46); g.restore(); for (let i = 11; i > 0; i--) { g.save(); if (i > 9) g.filter = 'brightness(1.9)'; g.drawImage(LP, -i * .75, i * 1.5); g.restore(); } g.drawImage(PH, 0, 0);
}
const HEAD = (s) => width(s, `400 88px ${SANS}`);
export function banner(f) {
  if (f < 1057) fill('#fdfcfe'); else fill('#efecf1');
  if (!ROCK) rock();
  const w = key(f, [[979, 116], [985, 108], [990, 82], [994, 66], [995, 190], [996, 460], [997, 862], [998, 884], [1002, 940], [1008, 984], [1048, 984], [1050, 1012], [1053, 1073], [1055, 1135], [1056, 1178], [1057, 1226], [1058, 1283], [1059, 1344], [1060, 1364]]), h = key(f, [[979, 116], [985, 108], [990, 82], [994, 66], [995, 95], [996, 150], [997, 242], [1002, 258], [1008, 270], [1048, 270], [1050, 297], [1053, 358], [1055, 436], [1056, 474], [1057, 532], [1058, 611], [1059, 692], [1060, 748]]);
  const cx = 965, cy = key(f, [[979, 540], [1048, 536], [1054, 545], [1060, 556]]), x = cx - w / 2, y = cy - h / 2;
  if (f < 1057) { alpha(seg(f, 995, 1000), () => { const k = 'rgba(110,102,120,.5)', x1 = x + w, y1 = y + h; hatch(0, 0, x, y, k); hatch(x1, 0, W - x1, y, k); hatch(0, y1, x, H - y1, k); hatch(x1, y1, W - x1, H - y1, k); }); for (const a of [x, x + w]) line(a, 0, a, H, '#e6e2ea', 1.5); for (const a of [y, y + h]) line(0, a, W, a, '#e6e2ea', 1.5); }
  if (f > 994.5 && f < 997) for (let i = 4; i > 0; i--) alpha(.16, () => { const e = i * 22; g.fillStyle = '#0d0912'; g.fillRect(x - e, y - 6, w + e * 2, h + 12); });
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.save(); g.translate(cx - 965, cy - 556); const slide = key(f, [[1046, -900], [1049, -800], [1052, -560], [1056, -330], [1058, -120], [1060, -22], [1062, 0]]);
  if (f < 1046) g.drawImage(ROCK, RECT[0], RECT[1], 1793, 858); else phoneCard(f, slide, key(f, [[1046, 330], [1052, 290], [1056, 215], [1058, 90], [1060, 16], [1062, 0]])); g.restore();
  if (f > 1001 && f < 1056) { // the sentence slides left through a soft edge, words arriving on the right
    const F = `400 88px ${SANS}`, S = ['Ready ', 'for ', 'every ', 'screen'], ws = S.map(HEAD), xs = ws.map((_, i) => ws.slice(0, i).reduce((a, b) => a + b, 0)), a0 = 960 - (ws[0] + ws[1] - 20) / 2, a1 = 960 - (xs[2] + xs[3] + ws[3]) / 2;
    const X = f < 1012 ? key(f, [[1001, 846], [1006, a0 + 26], [1012, a0]]) : key(f, [[1012, a0], [1016, a0 - 6], [1021, lerp(a0, a1, .36)], [1026, lerp(a0, a1, .7)], [1032, lerp(a0, a1, .93)], [1038, a1]]), edge = key(f, [[1014, 520], [1018, 590], [1046, 600], [1048, 660], [1050, 830], [1052, 1000], [1055, 1420]]);
    const c = LP.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); on(c, () => { S.forEach((s, i) => { const st = [1002, 1007.5, 1017.5, 1024][i], k = seg(f, st, st + [4, 3, 5, 9][i]); alpha(k, () => txt(s, X + xs[i] + (1 - oCub(k)) * 40, 566, F, '#fff')); }); g.globalCompositeOperation = 'destination-in'; g.fillStyle = lin(edge, 0, edge + 110, 0, [0, 'rgba(0,0,0,0)'], [1, '#000']); g.fillRect(0, 0, W, H); }); g.drawImage(LP, 0, 0);
  }
  g.restore();
  if (f < 1048.5) { g.strokeStyle = '#8b8494'; g.lineWidth = 2; for (const a of [x, x + w]) for (const b of [y, y + h]) { if (f < 995 && !(a === x && b === y)) continue; g.fillStyle = '#fff'; g.fillRect(a - 9, b - 9, 18, 18); g.strokeRect(a - 9, b - 9, 18, 18); } }
}
const ICON = {
  hub: () => { g.beginPath(); g.arc(0, 0, 8, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a); g.beginPath(); g.moveTo(c * 12, s * 12); g.lineTo(c * 25, s * 25); g.stroke(); g.beginPath(); g.arc(c * 33, s * 33, 5.5, 0, 7); g.stroke(); } },
  waves: () => { for (const y of [-20, 0, 20]) { g.beginPath(); g.moveTo(-34, y); g.bezierCurveTo(-16, y - 18, -10, y - 6, 0, y); g.bezierCurveTo(10, y + 6, 18, y + 14, 34, y - 4); g.stroke(); } },
  cube: () => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.beginPath(); g.moveTo(a * 42, b * 26); g.lineTo(a * 42, b * 42); g.lineTo(a * 26, b * 42); g.stroke(); } poly([[0, -34], [29, -17], [29, 17], [0, 34], [-29, 17], [-29, -17]]); g.stroke(); g.beginPath(); g.moveTo(-29, -17); g.lineTo(0, 0); g.lineTo(29, -17); g.moveTo(0, 0); g.lineTo(0, 34); g.stroke(); },
  pen: () => { g.beginPath(); g.moveTo(4, -28); g.lineTo(-28, -28); g.lineTo(-28, 28); g.lineTo(28, 28); g.lineTo(28, 0); g.stroke(); poly([[-10, 10], [-6, -6], [22, -34], [34, -22], [6, 6]]); g.stroke(); },
  check: () => { g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, r = 36 + 4 * Math.cos(a * 8); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.stroke(); g.beginPath(); g.moveTo(-14, 0); g.lineTo(-4, 11); g.lineTo(15, -11); g.stroke(); },
  doc: () => { poly([[-26, -34], [8, -34], [26, -16], [26, 34], [-26, 34]]); g.stroke(); for (const y of [0, 14]) line(-12, y, 12, y, '#151318', 5); },
};
export function cross(f) { // the icon grid behind the closing and opening circle
  const a = -key(f, [[1136, 0], [1138, 1.2], [1139, 3.2], [1140, 7.4], [1141, 16.2], [1142, 27.8], [1143, 37.3], [1144, 44.5], [1146, 53], [1148, 58.5], [1155, 61]]) * Math.PI / 180, z = key(f, [[1136, 1], [1138, 1.03], [1139, 1.07], [1140, 1.16], [1141, 1.34], [1142, 1.58], [1143, 1.79], [1144, 1.94], [1146, 2.1], [1148, 2.2], [1155, 2.26]]), pop = 1 + (1 - oCub(seg(f, 1107, 1114))) * .24, flat = seg(f, 1136.5, 1144);
  fill('#efecf1'); g.save(); g.translate(960, 540); g.rotate(-a); g.scale(z * pop, z * pop); alpha(1 - flat, () => { g.fillStyle = '#fbfafc'; g.fillRect(-2200, -1500, 4400, 3000); hatch(-2200, -1300, 2029, 1129, 'rgba(120,112,130,.2)', 14); hatch(171, -1300, 2029, 1129, 'rgba(120,112,130,.2)', 14); hatch(-2200, 171, 2029, 1129, 'rgba(120,112,130,.2)', 14); hatch(171, 171, 2029, 1129, 'rgba(120,112,130,.2)', 14); g.fillStyle = '#f1edf5'; g.fillRect(-171, -171, 342, 342); });
  const go = 1 - seg(f, 1146, 1155) * 1; alpha(go, () => [['hub', -748, 0], ['waves', -404, 0], ['cube', 404, 0], ['pen', 748, 0], ['check', 0, -358], ['doc', 0, 358]].forEach(([n, x, y]) => { g.save(); g.translate(x, y); g.fillStyle = `rgba(254,253,255,${1 - flat * .92})`; g.strokeStyle = `rgba(228,223,233,${1 - flat * .85})`; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 107, 0, 7); g.fill(); g.stroke(); g.strokeStyle = `rgba(21,19,24,${1 - flat * .72})`; g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; ICON[n](); g.restore(); }));
  g.restore();
}
export function border(f) { // the last sliver of the light page closing round the tower
  if (f >= 1162) return; const [x, y, X, Y] = key2(f, [[1155, 26, 24, 1906, 1053], [1156, 14, 19, 1915, 1059], [1158, 0, 11, W, 1068], [1160, 0, 5, W, 1074], [1162, 0, 0, W, H]]); g.fillStyle = '#efecf1'; g.fillRect(0, 0, W, y); g.fillRect(0, Y, W, H - Y); g.fillRect(0, 0, x, H); g.fillRect(X, 0, W - X, H);
}
const CC = canvas(W, H), MM = canvas(W, H);
export function circle(f) { // 1107-1156
  if (f < 1108) fill('#efecf1'); else cross(f); const r = key(f, [[1106, 860], [1107, 760], [1108, 645], [1109, 425], [1110, 300], [1111, 238], [1112, 204], [1115, 178], [1120, 170], [1140, 170], [1144, 180], [1145, 196], [1146, 228], [1147, 288], [1148, 385], [1149, 555], [1150, 760], [1151, 900], [1153, 1010], [1156, 1300]]), soft = key(f, [[1144, 0], [1146, 10], [1148, 40], [1150, 130], [1153, 260], [1156, 300]]);
  const k = seg(f, 1114, 1121), c = CC.getContext('2d'); c.clearRect(0, 0, W, H);
  on(c, () => { if (k < 1) { g.save(); const dy = key(f, [[1107, 0], [1109, -26], [1112, -176], [1120, -196]]), dx = key(f, [[1107, 0], [1112, -70]]); g.translate(dx, dy); phoneCard(f); g.restore(); } alpha(k, () => tower(f)); });
  const bx = f < 1115 ? [RECT[0], RECT[1], RECT[2], RECT[3]] : key2(f, [[1147, 0, 0, W, H], [1149, 300, 110, 1310, 860], [1151, 105, 48, 1710, 984], [1152, 78, 26, 1790, 1010], [1154, 46, 25, 1828, 1022], [1155, 26, 24, 1880, 1029], [1156, 14, 19, 1901, 1040]]);
  const m = MM.getContext('2d'); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, W, H); on(m, () => { g.fillStyle = soft > 1 ? rad(960, 540, r + soft, [0, '#000'], [Math.max(0, (r - soft) / (r + soft)), '#000'], [1, 'rgba(0,0,0,0)']) : '#000'; g.beginPath(); g.arc(960, 540, r + soft, 0, 7); g.fill(); g.globalCompositeOperation = 'source-in'; g.drawImage(CC, 0, 0); });
  g.save(); g.beginPath(); g.rect(...bx); g.clip(); g.drawImage(MM, 0, 0); g.restore();
}
