// Isometric glass: every pane samples what is already painted behind it, frosts it (4% blur) and bends it only at the rim.
// Unit square plate [-1,1]^2: u runs right-down, v runs left-down. S = half width of the plate in px.
import { g, W, H, SANS, MONO, canvas, on, use, key, seg, lerp, oCub, io, smooth, hash, fill, txt, alpha, at, line, lin, rad, poly, cl, para, rr } from './kit.js';
const ISO = .577, B = canvas(W, H), T = canvas(W, H);
const P = (c, u, v, z = 0) => [c.x + (u - v) / 2 * c.S, c.y + (u + v) / 2 * c.S * ISO - z * c.S];
const THEME = {
  dark: { top: ['rgba(34,19,50,.9)', 'rgba(100,68,137,.88)'], left: ['#5a3a7c', '#7d5ba4', '#a98bc8'], right: ['#e9dff2', '#a68cc0', '#8a6fa8'], rim: 'rgba(196,170,224,.6)', tint: 1, glow: 1 },
  light: { top: ['rgba(238,230,245,.72)', 'rgba(248,244,251,.72)'], left: ['#e4dbee', '#ddd2ea', '#d9cce8'], right: ['#d8cbe6', '#e2d8ed', '#ebe4f3'], rim: 'rgba(255,255,255,.95)', tint: 1, glow: 0 },
};
let GRAIN = null;
function grain() { GRAIN = canvas(256, 256); const c = GRAIN.getContext('2d'), d = c.createImageData(256, 256); for (let i = 0; i < 65536; i++) { d.data.fill(255, i * 4, i * 4 + 3); d.data[i * 4 + 3] = hash(i) * 26; } c.putImageData(d, 0, 0); }

// one pane: pts = outline in (u,v), clockwise from the top corner; th = thickness
export function pane(c, pts, z, th, th3, a = 1) {
  const t = THEME[th3], top = pts.map(([u, v]) => P(c, u, v, z)), xs = top.map((p) => p[0]), ys = top.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), h = th * c.S;
  g.save(); g.globalAlpha *= a;
  // refraction: blurred backdrop through the top face, squeezed 5% toward the centre so whatever crosses the rim bends
  const m = g.getTransform();
  if (c.S > 60 && x1 > 0 && x0 < W && y1 > 0 && y0 < H + 400) {
    const pad = 40; g.save(); poly(top); g.clip(); g.filter = `blur(${Math.max(1, c.S * .04)}px)`;
    const sx = Math.max(0, x0 - pad), sy = Math.max(0, y0 - pad), sw = Math.min(W, x1 + pad) - sx, sh = Math.min(H, y1 + pad) - sy;
    if (sw > 0 && sh > 0) { const k = .05, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; g.drawImage(g.canvas, sx, sy, sw, sh, mx + (sx - mx) * (1 - k), my + (sy - my) * (1 - k) + h * .3, sw * (1 - k), sh * (1 - k)); }
    g.restore();
  }
  // visible side faces: edges whose outward normal faces the viewer (down-left = v+, down-right = u+)
  for (let i = 0; i < pts.length; i++) {
    const [u0, v0] = pts[i], [u1, v1] = pts[(i + 1) % pts.length], p = top[i], q = top[(i + 1) % pts.length], left = v0 === v1 && u1 < u0, right = u0 === u1 && v1 > v0;
    if (!left && !right) continue;
    const s = left ? t.left : t.right; poly([p, q, [q[0], q[1] + h], [p[0], p[1] + h]]);
    const e = left ? [q, p] : [p, q]; e.sort((a2, b2) => a2[0] - b2[0]);
    g.fillStyle = lin(e[0][0], 0, e[1][0], 0, [0, s[0]], [.55, s[1]], [1, s[2]]); g.fill();
    g.fillStyle = lin(0, Math.min(p[1], q[1]), 0, Math.max(p[1], q[1]) + h, [0, 'rgba(255,255,255,.16)'], [.5, 'rgba(255,255,255,0)'], [1, th3 === 'dark' ? 'rgba(40,10,70,.35)' : 'rgba(150,120,190,.16)']); g.fill();
    line(p[0], p[1] + h, q[0], q[1] + h, th3 === 'dark' ? 'rgba(230,214,248,.5)' : 'rgba(255,255,255,.8)', Math.max(.6, c.S * .003));
  }
  poly(top); g.fillStyle = lin(x0, y0, lerp(x0, x1, .45), y1, [0, t.top[0]], [1, t.top[1]]); g.fill();
  if (th3 === 'dark') { const o = P(c, 0, 0, z); g.save(); poly(top); g.clip(); g.fillStyle = rad(o[0], o[1], c.S * .5, [0, 'rgba(170,70,215,.34)'], [.6, 'rgba(130,64,185,.1)'], [1, 'rgba(120,70,180,0)']); g.fillRect(x0, y0, x1 - x0, y1 - y0); g.restore(); }
  if (c.shade) { const o = P(c, 0, 0, z); g.save(); poly(top); g.clip(); g.translate(o[0], o[1] - c.S * .1); g.scale(1, ISO); g.fillStyle = rad(0, 0, c.S * .95, [0, `rgba(14,5,24,${c.shade})`], [.7, `rgba(14,5,24,${c.shade * .8})`], [1, 'rgba(14,5,24,0)']); g.fillRect(-c.S, -c.S * 2, c.S * 2, c.S * 4); g.restore(); poly(top); } // the shadow of the plate above
  if (!GRAIN) grain(); g.fillStyle = g.createPattern(GRAIN, 'repeat'); g.globalAlpha *= th3 === 'dark' ? .55 : .3; g.fill(); g.globalAlpha = 1 * a;
  g.strokeStyle = t.rim; g.lineWidth = Math.max(.8, c.S * .005); g.lineJoin = 'round'; poly(top); g.stroke();
  g.restore();
}
const box = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]];
// the core: a hollow magenta glass block with a lit cube inside
export function core(c, z, th3, a = 1, r = .27, h = .19) {
  const dark = th3 === 'dark'; g.save(); g.globalAlpha *= a;
  const o = P(c, 0, 0, z); g.save(); if (dark) g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(o[0], o[1], c.S * (dark ? .42 : .4), [0, dark ? 'rgba(180,60,235,.26)' : 'rgba(190,90,230,.3)'], [1, 'rgba(180,70,240,0)']); g.fillRect(o[0] - c.S, o[1] - c.S, c.S * 2, c.S * 2); g.restore();
  const q = (u, v, k) => P(c, u * r, v * r, z + k * h), i = .6, face = (pts, ...s) => { poly(pts); g.fillStyle = lin(pts[0][0], pts[0][1], pts[2][0], pts[2][1], ...s); g.fill(); };
  face([q(-1, -1, 1), q(1, -1, 1), q(1, -1, 0), q(-1, -1, 0)], [0, dark ? '#6d0a86' : '#b55bd4'], [1, dark ? '#c22fe0' : '#dba3ee']);
  face([q(-1, -1, 1), q(-1, 1, 1), q(-1, 1, 0), q(-1, -1, 0)], [0, dark ? '#840fa2' : '#a94acb'], [1, dark ? '#d446ee' : '#e6b8f4']);
  const wall = dark ? [[0, 'rgba(92,6,120,.9)'], [.6, 'rgba(122,14,156,.62)'], [1, 'rgba(170,40,205,.5)']] : [[0, 'rgba(140,36,186,.86)'], [.42, 'rgba(178,92,216,.5)'], [1, 'rgba(250,226,255,.4)']];
  const walls = () => { for (const p of [[q(-1, 1, 1), q(1, 1, 1), q(1, 1, 0), q(-1, 1, 0)], [q(1, 1, 1), q(1, -1, 1), q(1, -1, 0), q(1, 1, 0)]]) { poly(p); g.fillStyle = lin(0, p[1][1], 0, p[2][1] + c.S * .02, ...wall); g.fill(); } };
  // inner block: in the dark tower it is the lamp, seen through the shell; on white it sits inside clear walls
  const block = () => { const [ux, uy] = q(0, 0, .42), R = c.S * r, k = dark ? .42 : .5, lo = dark ? 0 : -.35;
    g.save(); if (dark && c.S > 120) g.filter = `blur(${c.S * .005}px)`;
    for (const p of [[q(-i, i, k), q(i, i, k), q(i, i, lo), q(-i, i, lo)], [q(i, i, k), q(i, -i, k), q(i, -i, lo), q(i, i, lo)]]) { poly(p); if (dark) { const mx = (p[0][0] + p[1][0]) / 2, my = (p[0][1] + p[2][1]) / 2 + R * .06; g.fillStyle = rad(mx, my, R * .5, [0, '#ffe6ff'], [.45, '#f6b0ff'], [1, '#b53ade']); } else g.fillStyle = lin(p[0][0], p[0][1], p[2][0], p[2][1], [0, '#f3b6ff'], [.6, '#e58bff'], [1, '#ffe9ff']); g.fill(); }
    poly([q(-i, -i, k), q(i, -i, k), q(i, i, k), q(-i, i, k)]); g.fillStyle = dark ? rad(ux, uy, R * .62, [0, '#ffd2ff'], [.55, '#df7bf6'], [1, '#8f1fb4']) : lin(ux, uy - R * .4, ux, uy + R * .4, [0, '#e2a6f3'], [1, '#ffdcff']); g.fill(); g.restore(); };
  if (dark) { walls(); block(); } else { block(); walls(); }
  // rim: a thick top edge, open in the middle
  g.beginPath(); for (const [s, dir] of [[1, 1], [dark ? .8 : .74, -1]]) { const R = box(s); (dir > 0 ? R : R.reverse()).forEach(([u, v], j) => { const [x, y] = q(u, v, 1); j ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); }
  const [tx, ty] = q(-1, -1, 1), [bx, by] = q(1, 1, 1); g.fillStyle = lin(tx, ty, bx, by, [0, dark ? '#6d0a8c' : '#9a22bd'], [1, dark ? '#9c1cc0' : '#b545d6']); g.fill();
  g.strokeStyle = dark ? 'rgba(236,150,255,.5)' : 'rgba(255,220,255,.75)'; g.lineWidth = Math.max(.7, c.S * .004); poly(box(1).map(([u, v]) => q(u, v, 1))); g.stroke(); g.restore();
}
const TILES = { // split plate with a notch round the core
  c: [[-1, -1], [-.06, -1], [-.06, -.32], [-.32, -.32], [-.32, -.1], [-1, -.1]], b: [[.04, -1], [1, -1], [1, -.1], [.32, -.1], [.32, -.32], [.04, -.32]],
  a: [[-1, 0], [-.32, 0], [-.32, .32], [.32, .32], [.32, 0], [1, 0], [1, 1], [-1, 1]],
};
const SPLIT = [[[-1, -1], [1, -1], [1, -.05], [-.05, -.05], [-.05, 1], [-1, 1]], [[.05, .05], [1, .05], [1, 1], [.05, 1]]]; // the fourth layer: an L and a loose front block
const dim = (c, pts, z, a) => { poly(pts.map(([u, v]) => P(c, u, v, z))); g.fillStyle = `rgba(4,1,8,${a})`; g.fill(); };
export function tiles(c, z, th3, o = {}) { for (const k of ['c', 'b', 'a']) { const t = o[k] || { d: 0, a: 1, b: 0 }, dir = { c: [-1, -1], b: [1, -1], a: [-1, 1] }[k]; if (t.a <= 0) continue;
  const q = { ...c, x: c.x + (dir[0] - dir[1]) * t.d, y: c.y + (dir[0] + dir[1]) * t.d * ISO };
  if (t.b > .4) { const L = T.getContext('2d'); L.clearRect(0, 0, W, H); on(L, () => pane({ ...q }, TILES[k], z, .13, th3)); g.save(); g.globalAlpha *= t.a; g.filter = `blur(${t.b}px)`; g.drawImage(T, 0, 0); g.restore(); } else pane(q, TILES[k], z, .13, th3, t.a); } }
export function rings(c, z, th3, grow = 1, plate = 1) { // concentric diamonds: the "algorithm" plate
  if (plate > 0) pane(c, box(1), z, .13, th3, plate);
  for (const [r, a] of [[.78, .5], [.62, .75], [.46, 1]]) { const k = grow * r + (1 - grow) * .3, s = box(k).map(([u, v]) => P(c, u, v, z)); poly(s); g.fillStyle = th3 === 'dark' ? 'rgba(170,110,215,.16)' : `rgba(170,140,200,${.1 * grow})`; g.fill(); g.strokeStyle = th3 === 'dark' ? 'rgba(222,190,250,.6)' : `rgba(128,92,160,${.75 * a * grow})`; g.lineWidth = Math.max(1, c.S * .008); g.stroke(); }
}
export function thumbs(x, y, active, a) { alpha(a, () => { for (let i = 0; i < 4; i++) { const c = { x, y: y + i * 62, S: 37 }, on2 = i === active; for (const [z, col] of [[-.1, on2 ? '#3d2350' : '#dcd8e2'], [0, on2 ? '#8a68a8' : '#efecf3']]) { poly(box(1).map(([u, v]) => P(c, u * .95, v * .95, z))); g.fillStyle = col; g.fill(); } } }); }

// ---- 429-526: core lands, tiles slide in, plates swap on scroll, then the page shrinks into a browser window ----
const PAGES = [
  { h: 'Sequence.', s: ['Every signal in order, from sensor to screen.'], p: ['A reading only helps when the next part knows', 'what to do with it. Each step hands over cleanly,', 'so one slow sensor never holds up the board.'], b: [['Steps run in a fixed', 'and tested order'], ['Drag and wire,', 'side by side'], ['Replay any run', 'from its log'], ['Works with parts', 'you already own']], c: 'Sequence core of this layer' },
  { h: 'Algorithm.', s: ['Small blocks of logic you can read, test and reuse.'], p: ['Filters, timers and controllers come ready made.', 'Change one value and see the output move before', 'anything reaches the board.'], b: [['Ready-made blocks', 'for common parts'], ['One test bench', 'for each block'], ['Runs on the chip,', 'not in the cloud'], ['Fix it once,', 'fixed everywhere']], c: 'Algorithm core of this layer' },
];
function panel(i, a) {
  const q = PAGES[i]; alpha(a, () => {
    txt(q.h, 110, 134, `500 70px ${SANS}`, '#161419'); para(q.s, 110, 182, 30, `700 21px ${SANS}`, '#2a2730'); para(q.p, 110, 258, 34, `400 22px ${SANS}`, '#8d8896');
    q.b.forEach((l, j) => { const x = j % 2 ? 480 : 98, y = j < 2 ? 598 : 736; g.fillStyle = '#7a4e97'; g.fillRect(x - 24, y - 13, 12, 12); para(l, x + 6, y, 32, `400 19px ${SANS}`, '#6d6876'); });
    g.fillStyle = '#7a4e97'; g.fillRect(76, 886, 13, 13); txt(q.c, 112, 902, `600 25px ${SANS}`, '#242028');
  });
}
function page(f) { // the 1920x1080 page content
  const cx = key(f, [[446, 960], [449, 962], [450, 970], [451, 1012], [452, 1126], [453, 1204], [454, 1246], [455, 1272], [456, 1290], [458, 1307], [460, 1312]]), pan = (cx - 960) / 352, S = lerp(372, 392, pan), rules = seg(f, 454, 462);
  alpha(rules, () => { for (const x of [55, 817, 1865]) line(x, -80, x, 1200, '#ebe7f0', 2); for (const y of [542, 680, 818, 960]) line(55, y, 817, y, '#ebe7f0', 2); line(438, 542, 438, 818, '#ebe7f0', 2); });
  const sw = seg(f, 480, 487);
  panel(0, seg(f, 455, 462) * (1 - sw)); panel(1, sw); thumbs(1822, 445, f < 494.5 ? 1 : 2, seg(f, 452, 458));
  if (f < 476) { // plate one
    const up = seg(f, 470.5, 475), c = { x: cx, y: 536 - Math.pow(up, 2) * 120 - (1 - oCub(seg(f, 429, 433))) * -26, S }, z = .02;
    const part = (a0) => { const k = oCub(seg(f, a0, a0 + 8)); return { d: (1 - k) * 250 + 26 * (1 - io(seg(f, 445, 453))), a: seg(f, a0, a0 + 5), b: (1 - k) * 22 }; };
    const L = B.getContext('2d'), draw = () => { tiles(c, z, 'light', { a: part(433.5), b: part(437), c: part(440.5) }); core(c, z - .04, 'light', seg(f, 428.4, 431.5), .275, .15); };
    if (up > 0) { L.clearRect(0, 0, W, H); on(L, draw); g.save(); g.globalAlpha = 1 - up; g.filter = `blur(${up * 16}px)`; g.drawImage(B, 0, 0); g.restore(); } else draw();
    if (f > 446 && up <= 0) for (const [s, u, v, r] of [['TIMING', -.62, .6, .5], ['OUTPUTS', .55, -.42, -.5], ['INPUTS', -.75, -.62, -.5]]) { const [x, y] = P(c, u, v, z); g.save(); g.globalAlpha = seg(f, 446, 452); g.transform(.86, r, r > 0 ? -.86 : .86, .5, x, y); txt(s, 0, 0, `500 17px ${MONO}`, '#5a5263'); g.restore(); }
  }
  if (f >= 477) { // plate two rises out of blur
    const k = oCub(seg(f, 477, 490)), c = { x: 1306, y: 520 + (1 - k) * 260, S: 392 * lerp(.7, 1, smooth(seg(f, 480, 496))) }, a = seg(f, 477, 488), grow = oCub(seg(f, 482, 502)), draw = () => { rings(c, .02, 'light', grow, seg(f, 494, 500)); if (f < 500) { poly(box(lerp(.55, 1, grow)).map(([u, v]) => P(c, u, v, .02))); g.strokeStyle = `rgba(225,216,236,${a})`; g.lineWidth = 3; g.stroke(); } core(c, -.03, 'light', 1, .275, .15); };
    if (k < .97) { const L = B.getContext('2d'); L.clearRect(0, 0, W, H); on(L, draw); g.save(); g.globalAlpha = a; g.filter = `blur(${(1 - k) * 15 + .1}px)`; g.drawImage(B, 0, 0); g.restore(); } else draw();
  }
}
export function navbar(w, h, a = 1) { // black site bar, drawn at 0,0
  alpha(a, () => { g.fillStyle = '#0c0b0e'; g.fillRect(0, 0, w, h); const s = h * .4; g.save(); g.translate(w * .07, h * .64); symbol2(s); g.restore();
    ['Platform', 'Boards', 'Learn', 'Projects', 'About'].forEach((t, i) => txt(t, w * (.185 + i * .055), h * .6, `400 ${h * .22}px ${SANS}`, '#c9c4d1')); g.fillStyle = '#3a21e8'; g.fillRect(w * .465, h * .34, w * .026, h * .32); txt('New', w * .478, h * .59, `600 ${h * .2}px ${SANS}`, '#fff', 'center');
    g.fillStyle = '#fff'; g.fillRect(w * .845, h * .18, w * .098, h * .64); txt('Get started', w * .894, h * .59, `600 ${h * .22}px ${MONO}`, '#111', 'center'); });
}
import { lockup } from './kit.js';
const symbol2 = (s) => lockup(0, 0, s * 1.15, '#fff');
export function platform(f) {
  if (f < 494) { fill('#fefdff'); page(f); return; }
  fill('#f4f2f6'); g.fillStyle = lin(0, 0, 0, H, [0, '#f0edf2'], [1, '#faf9fb']); g.fillRect(0, 0, W, H);
  for (const p of [112, 1808]) line(p, 0, p, H, '#e9e5ed', 1.5); for (const p of [76, 1004]) line(0, p, W, p, '#e9e5ed', 1.5);
  const z = key(f, [[494, .835], [495, .81], [497, .785], [500, .768], [506, .757], [526, .752]]);
  at(960, 548, z, () => {
    g.translate(-960, -585); g.save(); g.shadowColor = 'rgba(52,40,66,.34)'; g.shadowBlur = 46; g.shadowOffsetX = 16; g.shadowOffsetY = 20; g.fillStyle = '#fefdff'; g.fillRect(0, 0, W, 1160); g.restore();
    g.save(); g.beginPath(); g.rect(0, 0, W, 1160); g.clip(); const L = PG.getContext('2d'); L.setTransform(1, 0, 0, 1, 0, 0); on(L, () => { fill('#fefdff'); page(f); }); g.drawImage(PG, 0, 80); g.restore(); navbar(W, 80);
  });
}
const PG = canvas(W, H);

// ---- 1107-1219: the glass tower ----
const LAYERS = ['EXPERIENCE', 'SEQUENCE', 'ALGORITHM', 'DATA', 'BOARD'];
export function tower(f) { // paints the whole dark frame
  g.fillStyle = '#0d0b10'; g.fillRect(-40, -40, W + 80, H + 80);
  const z = key(f, [[1114, .73], [1146, .73], [1149, .8], [1152, .905], [1156, .955], [1165, 1], [1176, .985], [1180, .93], [1183, .85], [1185, .74], [1187, .6], [1190, .51], [1195, .43], [1200, .408], [1219, .404]]);
  const x = key(f, [[1114, 960], [1149, 936], [1165, 896], [1177, 905], [1187, 710], [1195, 640], [1204, 621]]), y = key(f, [[1114, 520], [1149, 575], [1156, 580], [1177, 580], [1187, 372], [1195, 274], [1200, 256], [1204, 254]]), S = 569 * z;
  const gap = lerp(318, 352, seg(f, 1165, 1190)) * z, k = z / .404;
  // floor grid far below
  alpha(seg(f, 1186, 1200) * .5, () => { g.save(); g.translate(x, y + gap * 4.35); g.scale(1, ISO); g.rotate(Math.PI / 4); for (let i = -6; i <= 6; i++) { line(-900, i * 90, 900, i * 90, 'rgba(160,130,190,.09)', 1.5); line(i * 90, -900, i * 90, 900, 'rgba(160,130,190,.09)', 1.5); } g.restore(); });
  for (let i = 4; i >= 0; i--) {
    const c = { x, y: y + gap * (i === 4 ? 3.14 : i), S, shade: i ? .5 : 0 }; if (c.y - S * .7 > H) continue;
    if (i === 4) { const d = { ...c, S: S * 1.37 }; pane(d, box(1), 0, .17, 'dark', 1); g.save(); g.globalCompositeOperation = 'multiply'; poly([...box(1).map(([u, v]) => P(d, u, v, 0))]); g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(34,10,48,.78)'; g.fill(); for (const s of [-1, 1]) { poly([P(d, s < 0 ? -1 : 1, s < 0 ? 1 : -1, 0), P(d, 1, 1, 0), P(d, 1, 1, -.17), P(d, s < 0 ? -1 : 1, s < 0 ? 1 : -1, -.17)]); g.fillStyle = lin(P(d, s < 0 ? -1 : 1, s < 0 ? 1 : -1, 0)[0], 0, d.x, 0, [0, '#16061f'], [.35, '#2c0c3b'], [.66, '#7d2399'], [.86, '#3a1149'], [1, '#4d1760']); g.fill(); } g.restore(); }
    else if (i === 3) { for (const p of SPLIT) pane(c, p, 0, .13, 'dark'); }
    else if (i === 2) { rings(c, 0, 'dark'); }
    else if (i === 1) { pane(c, box(1), 0, .13, 'dark'); dim(c, box(.9), 0, .3); dim(c, box(.36), 0, .5); } // an open dark tray
    else { tiles(c, 0, 'dark'); dim(c, TILES.c, 0, .25); }
    if (i < 4) { const o = P(c, 0, 0, 0); // light column joining the cores
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = lin(o[0] - S * .2, 0, o[0] + S * .2, 0, [0, 'rgba(200,80,255,0)'], [.5, `rgba(235,150,255,${.34 + .06 * Math.sin(f * .12 + i)})`], [1, 'rgba(200,80,255,0)']); if (i) g.fillRect(o[0] - S * .2, o[1] - gap * .62, S * .4, gap * .62); g.restore(); core(c, -.09, 'dark'); }
  }
  // labels and copy live in the final framing (z = .404) and ride the same camera
  g.save(); g.translate(x, y); g.scale(k, k); g.translate(-621, -254);
  LAYERS.forEach((s, i) => alpha(oCub(seg(f, 1185 + (4 - i) * 5, 1191 + (4 - i) * 5)), () => { const ly = 282 + i * 142 + (i === 4 ? 26 : 0), l = lerp(154, i === 4 ? 498 : 384, oCub(seg(f, 1185 + (4 - i) * 5, 1195 + (4 - i) * 5))); line(154, ly, l, ly, 'rgba(255,255,255,.7)', 2); txt(s, 154, ly + 38, `500 19px ${MONO}`, 'rgba(255,255,255,.75)'); }));
  line(1077, -900, 1077, 2200, 'rgba(255,255,255,.1)', 2);
  alpha(seg(f, 1183, 1197), () => txt('One stack.', 1166, 184, `600 84px ${SANS}`, '#fff'));
  alpha(seg(f, 1187, 1204), () => para(['Every core lines up, from the board', 'to the screen.'], 1166, 262, 36, `700 25px ${SANS}`, '#fff'));
  alpha(seg(f, 1189, 1207) * .62, () => para(['Each layer lights the one above it. Together', 'they form one column that carries a signal', 'from the sensor to the person who needs it.'], 1166, 368, 36, `400 24px ${SANS}`, '#d9d2e2'));
  alpha(seg(f, 1197, 1210), () => { line(1077, 626, 1900, 626, 'rgba(255,255,255,.09)', 2); [['One core on', 'every layer', 1166, 726], ['Swap a layer,', 'keep the rest', 1510, 726], ['Open pins,', 'open code', 1166, 812], ['Runs without', 'a cloud', 1510, 812]].forEach(([a, b, px, py]) => { g.fillStyle = '#8a63ab'; g.fillRect(px, py - 12, 12, 12); para([a, b], px + 32, py, 32, `400 21px ${SANS}`, '#cfc8d8'); }); });
  alpha(seg(f, 1205, 1213), () => { g.fillStyle = 'rgba(94,84,108,.32)'; g.fillRect(1079, 910, 900, 400); g.fillStyle = '#8a63ab'; g.fillRect(1160, 1002, 13, 13); txt('Five layers, one column', 1196, 1018, `500 27px ${SANS}`, '#ddd6e6'); });
  g.restore();
}
