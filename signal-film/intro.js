// Frames 0-176: scramble headline inside a particle ring, symbol pop, zoom, then the wordmark breaking into blocks around a cursor.
import { g, W, H, SANS, NAME, canvas, on, use, key, seg, lerp, oCub, io, smooth, hash, fill, txt, width, scramble, symbol, alpha, at, rr, cl } from './kit.js';
const F = `500 38px ${SANS}`, DIM = '#6d4a86';
const WORDS = [['AI-powered', '#fff', 0, (i) => 8 + i * .45], ['circuit', DIM, 9.5, (i) => 22 + i * .9], ['design', DIM, 31, (i) => 42 + i * 1.6], ['Intelligence', '#fff', 53, (i) => 78 - i * 1.1]];

function ring(f) {
  const R = key(f, [[4, 60], [8, 230], [12, 455], [16, 560], [40, 640], [75, 615], [95, 575], [112, 590], [124, 625]]), spread = key(f, [[4, 40], [12, 110], [22, 330], [44, 390], [70, 210], [100, 130], [124, 150]]);
  const vis = seg(f, 4, 14) * (1 - seg(f, 124, 125));
  if (vis <= 0) return;
  for (let i = 0; i < 780; i++) {
    const a = hash(i) * Math.PI * 2 + f * .0016 * (hash(i + 9) - .3), lobe = .55 + .45 * Math.sin(a * 3 + f * .03 + 1) * Math.sin(a * 5 - f * .02);
    const r = R + (hash(i * 3.1) ** 2.2) * spread * (.4 + lobe) + 9 * Math.sin(f * .07 + i), x = 960 + Math.cos(a) * r, y = 540 + Math.sin(a) * r;
    const up = .28 + .72 * cl(.5 - .5 * Math.sin(a) + .15), side = .5 + .5 * Math.cos(a);
    g.save(); g.translate(x, y); g.rotate(a + 1.9 + Math.sin(i) * .5); g.globalAlpha = vis * up * (.4 + .6 * hash(i * 7)) * seg(r, R * .98, R * 1.12 + 20);
    g.fillStyle = `rgb(${Math.round(lerp(88, 190, side))},${Math.round(lerp(82, 74, side))},${Math.round(lerp(190, 200, side))})`;
    const l = 3 + hash(i * 5) * 5; g.fillRect(-l / 2, -1.5, l, 3); g.restore();
  }
}
function headline(f) {
  const gap = 9, w = WORDS.map(([s]) => width(s, F)), arr = WORDS.map(([, , a]) => (a ? smooth(seg(f, a, a + 17)) : 1)), split = oCub(seg(f, 84, 94)) * 118;
  const total = w.reduce((s, x, i) => s + (x + (i ? gap : 0)) * arr[i], 0) + split;
  let x = 960 - total / 2;
  const kill = seg(f, 96, 106.5);
  WORDS.forEach(([s, c, a, st], i) => {
    const px = x + (i ? (1 - oCub(seg(f, a, a + 17))) * 74 : 0) + (i > 1 ? split : 0);
    scramble(s, px, 552, F, f, st, c, { from: a, seed: i * 31, wild: kill > 0 ? (j) => hash(j * 3 + i * 17) < kill * 1.25 : undefined });
    x += w[i] * arr[i] + gap * arr[i];
  });
}
export function intro(f) {
  fill('#020104');
  const z = f < 8 ? key(f, [[0, 1.75], [1, 1.3], [3, 1.1], [6, 1]]) : key(f, [[123.5, 1], [125, 1.2], [126, 1.55], [127, 1.74], [128, 1.88], [130, 1.97]]);
  at(960, 540, z, () => {
    g.translate(-960, -540);
    ring(f);
    if (f < 107) headline(f);
    if (f < 85.5) return;
    const words = WORDS.map(([s]) => width(s, F)), tot = words.reduce((a, b) => a + b, 0) + 27 + 118, mid = 960 - tot / 2 + words[0] + words[1] + 9 + 59 + 4; // centre of the gap
    const slide = oCub(seg(f, 108, 118)), size = key(f, [[86, 20], [87, 30], [90, 52], [96, 76], [107, 90], [118, 88]]), x = lerp(mid, 818, slide);
    symbol(x, 540, size, '#fff');
    if (f >= 110.5) alpha(seg(f, 110.5, 112), () => txt(NAME, 882 + (1 - oCub(seg(f, 110.5, 119))) * 210, 572, `600 92px ${SANS}`, '#fff'));
  });
}

// ---- wordmark that shatters into blocks: a small physics run, solved once and replayed by frame ----
// Blocks are shoved out of the brush, collide so they pile up in a thick rim, then spring home and settle like loose bricks.
const CELL = 17, R0 = 150, FROM = 143, TO = 268, SUB = 2, K = .074, DAMP = .7, GAP = CELL * .93, HEAL = [34, 58];
const PATH = [[142, 1840, 120], [144, 1770, 205], [146, 1650, 285], [148, 1530, 350], [150, 1420, 435], [152, 1300, 495], [154, 1170, 470], [156, 1080, 450], [158, 980, 470], [160, 870, 460], [163, 770, 490], [166, 620, 475], [168, 510, 455], [170, 415, 455], [173, 330, 440], [176, 480, 390], [181, 550, 420], [187, 710, 480], [192, 1040, 560], [194, 1300, 600], [197, 1510, 640], [200, 2150, 760]];
const brush = (f) => [key(f, PATH.map((p) => [p[0], p[1]])), key(f, PATH.map((p) => [p[0], p[2]]))];
let SRC = null, B = null, FRAMES = null;
function build() {
  SRC = canvas(W, H); const c = SRC.getContext('2d', { willReadFrequently: true });
  const size = 600 * 1660 / width(NAME, `700 600px ${SANS}`);
  c.font = `700 ${size}px ${SANS}`; c.fillStyle = '#fff'; c.textAlign = 'center'; c.fillText(NAME, 960, 540 + size * .24);
  const d = c.getImageData(0, 0, W, H).data; B = [];
  for (let y = 0; y < H; y += CELL) for (let x = 0; x < W; x += CELL) {
    let n = 0, any = 0; for (let j = 0; j < CELL && y + j < H; j++) for (let i = 0; i < CELL && x + i < W; i++) { const a = d[((y + j) * W + x + i) * 4 + 3]; any |= a; n += a > 128; }
    if (any) B.push({ x, y, solid: n / CELL ** 2 > .4 }); // thin slivers stay, or the outline would jump when the burst starts
  }
  solve();
}
function solve() {
  const n = B.length, px = new Float32Array(n), py = new Float32Array(n), vx = new Float32Array(n), vy = new Float32Array(n), hit = new Float32Array(n).fill(-1), hx = B.map((b) => b.x + CELL / 2), hy = B.map((b) => b.y + CELL / 2);
  for (let i = 0; i < n; i++) { px[i] = hx[i]; py[i] = hy[i]; }
  FRAMES = []; const cols = 120, G = 20;
  for (let step = 0; step <= (TO - FROM) * SUB; step++) {
    const f = FROM + step / SUB, [bx, by] = brush(f), R = R0 * smooth(seg(f, 141, 150)) + 8;
    for (let i = 0; i < n; i++) {
      vx[i] = (vx[i] + (hx[i] - px[i]) * K) * DAMP; vy[i] = (vy[i] + (hy[i] - py[i]) * K) * DAMP; px[i] += vx[i]; py[i] += vy[i];
      const dx = px[i] - bx, dy = py[i] - by, r = Math.hypot(dx, dy) || 1, rim = R * (.93 + .14 * hash(i * 3.3));
      if (r < rim) { const m = (rim - r) * .62; px[i] += dx / r * m; py[i] += dy / r * m; vx[i] += dx / r * m * .22; vy[i] += dy / r * m * .22; if (hit[i] < 0 || r < R * .8) hit[i] = f; }
    }
    for (let pass = 0; pass < 3; pass++) { // blocks in flight keep their distance, which is what thickens the rim
      const grid = new Map(); for (let i = 0; i < n; i++) if (hit[i] >= 0 && B[i].solid) { const c = Math.floor(px[i] / G) + Math.floor(py[i] / G) * cols; const l = grid.get(c); l ? l.push(i) : grid.set(c, [i]); }
      for (const [c, l] of grid) for (const o of [0, 1, cols - 1, cols, cols + 1]) { const m = grid.get(c + o); if (!m) continue; for (const i of l) for (const j of m) { if (o === 0 && j <= i) continue; const dx = px[j] - px[i], dy = py[j] - py[i], r = Math.hypot(dx, dy); if (r >= GAP) continue; const e = (GAP - r) * .25, ux = r > .01 ? dx / r : hash(i) - .5, uy = r > .01 ? dy / r : hash(j) - .5; px[i] -= ux * e; py[i] -= uy * e; px[j] += ux * e; py[j] += uy * e; } }
    }
    FRAMES.push([Float32Array.from(px), Float32Array.from(py), Float32Array.from(hit)]);
  }
}
export function wordmark(f) { // 1920x1080, white on black
  if (!SRC) build();
  fill('#020104');
  if (f < FROM || f >= TO) { g.drawImage(SRC, 0, 0); return; }
  const t = (f - FROM) * SUB, a = Math.floor(t), k = t - a, P = FRAMES[a], Q = FRAMES[Math.min(a + 1, FRAMES.length - 1)]; g.fillStyle = '#fff';
  for (let i = 0; i < B.length; i++) {
    const b = B[i], h = P[2][i], x = lerp(P[0][i], Q[0][i], k), y = lerp(P[1][i], Q[1][i], k), heal = HEAL[0] + (HEAL[1] - HEAL[0]) * hash(i * 1.7);
    if (h < 0 || f - h > heal || (f >= 176 && h < 170)) { g.drawImage(SRC, b.x, b.y, CELL, CELL, b.x, b.y, CELL + .4, CELL + .4); continue; }
    if (!b.solid) continue;
    const loose = 1 - smooth(seg(f - h, 14, heal)), s = CELL - 1.3 - 1.3 * hash(i * 5.1), jx = (hash(i * 2.3) - .5) * 4.4 * loose, jy = (hash(i * 4.9) - .5) * 5 * loose;
    rr(x + jx - s / 2, y + jy - s / 2, s, s, 3.2); g.fill();
  }
}
export function bigMark(f) { // 130-176: the zoom's tail, then the block break
  fill('#020104'); const z = key(f, [[130, .86], [131, .905], [132, .94], [133, .96], [134, .975], [136, .99], [142, 1]]);
  if (z === 1) { wordmark(f); return; }
  if (!SRC) build(); at(960, 540, z, () => g.drawImage(SRC, -960, -540));
}
