// 1321-1378 mosaic wipe, pixel button, click; 1379-1516 light shards snap into the mark, name slides out, badge and shine.
import { g, W, H, SANS, MONO, canvas, on, key, key2, seg, lerp, oCub, io, smooth, hash, fill, txt, width, poly, rr, line, lin, rad, alpha, at, cursor, cl } from './kit.js';
import { wall } from './type.js';
const PURPLE = [114, 74, 132];
export function mosaic(f) {
  if (f < 1325) wall(f); else fill('#020104');
  const U = 113, C = 17, rows = [0, 113, 226, 339, 459, 572, 685, 798, 899, 915, 975, 1028], front = key(f, [[1320, -140], [1323, 380], [1326, 700], [1331, 1190], [1336, 1450], [1341, 1960], [1346, 2560], [1350, 3300]]);
  rows.forEach((y, r) => { const h = (rows[r + 1] || 1080) - y, off = [0, 130, 130, 0, -120, -120, -230, -230, -230, -330, -330, -400][r]; for (let c = 0; c < C; c++) {
    const lead = hash(c * 5) > .82 ? 260 : 0, k = cl((front + off + lead - c * U) / 900); if (k <= 0) continue; const s = Math.floor(k * 9 + .6 + (hash(c * 3 + r * 11) - .5) * .7) / 9; if (s <= 0) continue;
    g.fillStyle = `rgba(${PURPLE},${cl(s)})`; g.fillRect(c * U, y, U + .5, h + .5); if (s < .95) { g.strokeStyle = `rgba(170,130,190,${.12 * s})`; g.lineWidth = 1; g.strokeRect(c * U, y, U, h); } } });
  if (f >= 1350) fill(`rgb(${PURPLE})`);
  if (f >= 1336) { const pop = seg(f, 1345.5, 1353.5); if (pop > 0) button(f, pop); const t = oCub(seg(f, 1336, 1352)), z = press(f); alpha(seg(f, 1336, 1340), () => cursor(lerp(1890, 958, t), lerp(1100, 566, t), 1.05 * z, '#17131b')); }
  if (f >= 1376.5) { const k = f < 1378 ? 1 : 0; g.save(); g.translate(k ? 990 : 930, k ? 470 : 620); g.rotate(-.52); g.globalCompositeOperation = 'lighter'; if (k) for (const [b, a, s] of [[70, 1, 1.12], [28, 1, 1], [8, 1, .9]]) { g.filter = `blur(${b}px)`; g.fillStyle = b > 50 ? 'rgba(236,170,255,1)' : '#fff'; petal(0, 0, 1700, 340 * s); } else { g.fillStyle = rad(0, 0, 320, [0, 'rgba(255,255,255,.145)'], [1, 'rgba(255,255,255,0)']); g.fillRect(-400, -400, 800, 800); } g.restore(); }
}
const press = (f) => key(f, [[1362, 1], [1364, .97], [1366, .88], [1368, .775], [1370, .765], [1372, .81], [1374, .93], [1375.5, 1.01], [1377, 1]]);
const BT = canvas(456, 140);
function button(f, k) { // tiles of the finished button pop in at random
  on(BT.getContext('2d'), () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 456, 140); txt("Let's build.", 228, 87, `500 48px ${SANS}`, '#17131b', 'center'); }); const z = press(f);
  at(960, 540, z, () => { for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) { const a = seg(k, hash(i * 7 + j * 13) * .75, hash(i * 7 + j * 13) * .75 + .22); if (a <= 0) continue; g.globalAlpha = a; g.drawImage(BT, i * 38, j * 35, 38, 35, -228 + i * 38, -70 + j * 35, 38 + (a === 1 ? .6 : 0), 35 + (a === 1 ? .6 : 0)); } g.globalAlpha = 1; });
}
const petal = (x, y, len, w) => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - len * .3, y - w * .2, x - len * .6, y - w * .62, x - len, y - w * .4); g.bezierCurveTo(x - len * 1.1, y, x - len, y + w * .4, x - len, y + w * .4); g.bezierCurveTo(x - len * .6, y + w * .62, x - len * .3, y + w * .2, x, y); g.fill(); };

// the end mark: three slanted bars, like signal strength. Corners are pulled far out and spring home; edges stay hooked to their midpoints.
const BARS = [[[-118, -8], [-66, -84], [2, -84], [-50, -8]], [[-34, -8], [18, -84], [86, -84], [34, -8]], [[-86, 84], [-34, 8], [34, 8], [-18, 84]], [[-2, 84], [50, 8], [118, 8], [66, 84]]].map((b, i) => b.map(([x, y]) => (i === 1 && y < -50 ? [x + 30, y - 22] : i === 2 && y > 50 ? [x - 30, y + 22] : [x, y])));
// per piece: the corner that flies, its direction, and how far (1 = out of frame)
const FLY = [[0, -1, .1, .26], [2, .84, -.62, 1], [0, -.8, .66, 1], [2, 1, .05, .42]];
// where each blade's tip is while it is stretched, from the centre of the frame, measured per frame
const TIPS = [[[1384, -376, -63], [1385, -351, -10], [1386, -292, 14], [1387, -241, 16], [1388, -210, 16], [1389, -182, 14], [1390, -150, -8]],
  [[1384, 500, -600], [1385, 470, -600], [1386, 590, -600], [1387, 700, -590], [1388, 770, -580], [1389, 493, -334], [1390, 330, -254]],
  [[1384, -520, 600], [1385, -540, 600], [1386, -620, 590], [1387, -715, 580], [1388, -790, 580], [1389, -498, 348], [1390, -330, 262]],
  [[1384, 520, 60], [1385, 700, 40], [1386, 541, 30], [1387, 358, 12], [1388, 296, 10], [1389, 247, 10], [1390, 245, 22]]];
function mark(f, s, paint) {
  const amp = key(f, [[1383, 1500], [1384, 1150], [1385, 880], [1386, 700], [1387, 600], [1388, 800], [1389, 420], [1390, 205], [1391, 105], [1393, 46], [1396, 18], [1402, 6], [1412, 0]]);
  g.save(); g.scale(s, s);
  BARS.forEach((b, i) => {
    const [c, dx, dy, far] = FLY[i], fly = f < 1390, k = fly ? .07 : 1, q = b.map(([x, y], j) => { if (fly && j === c) return key2(Math.max(f, 1384), TIPS[i]).map((v) => v / s); const e = amp * far * k * (j === c ? 1 : j === (c + 3) % 4 ? .3 : j === (c + 1) % 4 ? .07 : 0); return [x + dx * e, y + dy * e]; });
    const root = [lerp(b[(c + 1) % 4][0], b[(c + 3) % 4][0], .5), lerp(b[(c + 1) % 4][1], b[(c + 3) % 4][1], .5)], neck = cl((amp - 60) / 200) * .55;
    g.beginPath(); g.moveTo(...q[0]);
    for (let j = 0; j < 4; j++) { const n = (j + 1) % 4, near = j === c ? n : j, m = [lerp(q[j][0], q[n][0], .5), lerp(q[j][1], q[n][1], .5)], t = cl(amp / 60) * .34; let px = lerp(m[0], b[near][0], t), py = lerp(m[1], b[near][1], t); if (j === c || n === c) { px = lerp(px, lerp(root[0], q[c][0], .22), neck); py = lerp(py, lerp(root[1], q[c][1], .22), neck); } g.quadraticCurveTo(px, py, ...q[n]); } // hooked roots: the edge dives to the blade's axis first
    g.closePath(); paint(i, amp, b, q[c]);
  });
  g.restore();
}
// the wide flare on the right blade: runs off the frame, brightest along its lower edge
function flare(f) {
  const k0 = key(f, [[1384, .6], [1386, .62], [1387, .5], [1387.8, 0]]); // two soft cones: a hard bright edge on the blade, fading clockwise
  if (k0 > 0) for (const i of [1, 2]) { const [tx, ty] = key2(Math.max(f, 1384), TIPS[i]), a = Math.atan2(ty, tx), w = key(f, [[1384, .3], [1386, .24], [1388, .1]]), R = Math.hypot(tx, ty) * 1.25; g.save(); g.translate(960, 540); g.filter = 'blur(3px)'; const c = g.createConicGradient(a - .02, 0, 0); c.addColorStop(0, 'rgba(255,255,255,0)'); c.addColorStop(.004, `rgba(255,255,255,${k0})`); c.addColorStop(.004 + w * .06, `rgba(255,255,255,${k0 * .62})`); c.addColorStop(.004 + w * .16, 'rgba(255,255,255,0)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.beginPath(); g.moveTo(Math.cos(a) * 60, Math.sin(a) * 60); g.arc(0, 0, R, a - .02, a + w); g.closePath(); g.fill(); g.globalCompositeOperation = 'destination-out'; g.filter = 'none'; g.fillStyle = rad(0, 0, 300, [0, '#000'], [.25, 'rgba(0,0,0,.8)'], [1, 'rgba(0,0,0,0)']); g.fillRect(-300, -300, 600, 600); g.restore(); }
  if (f >= 1386) return;
  const [x, y, a, b, k] = key2(f, [[1384, 1290, 720, 700, 950, 1], [1385, 1130, 640, 545, 760, 1], [1386, 1080, 600, 545, 640, 0]]); g.save(); g.globalAlpha = k; g.filter = 'blur(9px)'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(lerp(x, W, .3), lerp(y, a, .8), W + 40, a); g.lineTo(W + 40, b); g.quadraticCurveTo(lerp(x, W, .45), lerp(y, b, .25), x, y); g.fillStyle = lin(x, 0, W, 0, [0, 'rgba(255,255,255,.35)'], [.7, 'rgba(255,255,255,.85)'], [1, '#fff']); g.fill(); g.restore();
}
const GC = canvas(W, H);
function glowing(blurs, fn) { const c = GC.getContext('2d'); c.clearRect(0, 0, W, H); on(c, fn); g.save(); g.globalCompositeOperation = 'lighter'; for (const [b, a] of blurs) for (let k = a; k > .01; k -= 1) { g.filter = `blur(${b}px)`; g.globalAlpha = Math.min(1, k); g.drawImage(GC, 0, 0); } g.restore(); g.drawImage(GC, 0, 0); }
const TAG = 'AI × Electronics';
export function finale(f) {
  fill('#020104');
  if (f < 1384) { // single-frame strobes of light converging on the centre, as in the reference
    const n = Math.floor(f), sets = { 1379: [[2.2, 16, 26, 8, 0], [-.9, 24, 22, 7, 0]], 1380: [[3.05, 70, 1150, 330, 1], [-.02, 90, 1000, 330, 1], [-1.95, 130, 560, 300, 1], [1.42, 190, 480, 200, 1], [2.2, 26, 34, 12, 0], [-.9, 40, 50, 14, 0]], 1381: [[.1, 60, 90, 26, 0], [1.3, 70, 110, 40, 0], [2.6, 60, 80, 34, 0], [3.4, 70, 80, 28, 0], [-1, 60, 130, 24, 0], [-2, 80, 60, 30, 0]], 1382: [[-.33, 170, 1000, 300, 1], [2.22, 230, 620, 300, 1], [.05, 50, 90, 30, 0], [1.3, 60, 80, 34, 0], [2.5, 60, 80, 30, 0], [3.2, 60, 70, 30, 0], [-.95, 60, 170, 30, 0], [-2.1, 60, 60, 30, 0]], 1383: [[-.36, 130, 1050, 300, 1], [2.25, 200, 700, 290, 1], [.05, 50, 100, 30, 0], [1.3, 60, 80, 34, 0], [2.5, 60, 90, 30, 0], [-.95, 50, 330, 34, 0], [-2.1, 60, 60, 30, 0]] }[n] || [];
    glowing([[90, 1.9], [40, 1.1], [12, .5]], () => { g.fillStyle = '#fff'; for (const [a, r, l, w, soft] of sets) { g.save(); g.translate(960, 540); g.rotate(a + Math.PI); if (soft) { g.filter = 'blur(50px)'; g.globalAlpha = .55; } petal(-r, 0, l, w * (soft ? .74 : .62)); g.globalAlpha = 1; if (soft) { g.filter = 'blur(3px)'; petal(-r, 0, l * .9, w * .13); } g.restore(); } }); return;
  }
  const out = oCub(seg(f, 1413.5, 1422.5)), z = key(f, [[1414, 1], [1418, 1.1], [1421.5, 1.16], [1428, 1.08], [1440, .985], [1456, .94], [1475, .925], [1516, .92]]), fs = 166, nameW = width('neurachip', `500 ${fs}px ${SANS}`), tot = 318 + nameW, mx = lerp(0, -tot / 2 + 150, out), glow = 1 - seg(f, 1424, 1466) * .97, white = 1 - seg(f, 1395, 1400), ms = lerp(1.2, .92, out), cy = 540 + lerp(0, -4, out);
  const paint = (i, amp, b, tip) => { // white-hot, then teal sweeping to green from the right
    const s1 = seg(f, 1395, 1402), s2 = seg(f, 1399, 1413), x = (k) => lerp(-190, 190, k), flash = f > 1414 && f < 1423 ? Math.sin(Math.PI * seg(f, 1414, 1423)) : 0, c = (a) => a.map(Math.round).join(',');
    const col = (p) => { const teal = cl(s1 * 2.2 - (1 - p)), green = cl(s2 * 2.1 - p * 1.1), sh = cl(flash * 1.3 * p + (s1 > 0 && s2 < 1 ? .55 * Math.sin(Math.PI * cl(s2 * 1.4 - .1)) * p : 0)); let k = [255, 255, 255].map((v, j) => lerp(v, [72, 238, 214][j], teal)); k = k.map((v, j) => lerp(v, [44, 238, 116][j], green)); return `rgb(${c(k.map((v) => lerp(v, 235, sh)))})`; };
    if (amp <= 60) { g.fillStyle = lin(x(0), 0, x(1), 0, [0, col(0)], [.5, col(.5)], [1, col(1)]); g.fill(); return; } // stretched: hot at the root, thinning to grey along the blade, with one lit edge
    const o = b[(FLY[i][0] + 2) % 4], k = cl((amp - 60) / 500); g.fillStyle = lin(o[0], o[1], tip[0], tip[1], [0, '#fff'], [.12, `rgba(255,255,255,${lerp(1, .95, k)})`], [.5, `rgba(255,255,255,${lerp(.95, .72, k)})`], [1, `rgba(255,255,255,${lerp(.9, .5, k)})`]); g.fill();
    g.save(); g.clip(); g.filter = 'blur(5px)'; g.strokeStyle = `rgba(255,255,255,${.9 * k + .1})`; g.lineWidth = 16; g.beginPath(); g.moveTo(...b[(FLY[i][0] + 3) % 4]); g.lineTo(...tip); g.stroke(); g.restore();
  };
  const lock = () => { g.save(); g.translate(960, cy); g.scale(z, z); if (out > 0) { g.save(); g.beginPath(); g.rect(mx + 118 * ms, -300, 3000, 600); g.clip(); txt('neurachip', lerp(-nameW - 10, -tot / 2 + 306, out), 62, `500 ${fs}px ${SANS}`, '#fff'); g.restore(); } g.translate(mx, 0); mark(f, ms, paint); g.restore(); };
  glowing(f < 1387 ? [[90, .75], [40, .4]] : f < 1390 ? [[90, 1.3], [40, .7]] : [[120, 1.7 * glow], [58, .7 * glow], [20, .15 * glow]], () => { if (f < 1388) flare(f); lock(); });
  // credit words rise in with a vertical smear
  const cw = ['Designed', '&', 'built', 'by'], cf = `500 29px ${SANS}`, ws = cw.map((w) => width(w + ' ', cf)); let x = 960 - ws.reduce((a, b) => a + b, 0) / 2 + 4;
  cw.forEach((w, i) => { const k = oCub(seg(f, 1427.5 + i * 2.6, 1432 + i * 2.6)), y = 374 - (1 - z / .94) * 60 + (1 - k) * 34; if (k > 0) { if (k < .95) for (let j = -4; j <= 4; j++) alpha(k * .2, () => txt(w, x, y + j * (1 - k) * 9, cf, '#fff')); else txt(w, x, y, cf, '#fff'); } x += ws[i]; });
  // badge
  if (f >= 1442.5) { const k = key(f, [[1442.5, .1], [1444, .3], [1446, .56], [1448, .84], [1451, .96], [1456, 1.03], [1461, 1]]), sl = smooth(seg(f, 1462, 1475)), bw = 524, tw = width('Get the kit at ', `400 29px ${SANS}`) + width(TAG, `600 29px ${SANS}`), bx = lerp(960, 960 - (tw + 84) / 2, sl), by = 776;
    const bg = 1 - seg(f, 1452, 1470) * .72; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(bx, by + 30, 330, [0, `rgba(30,50,230,${.2 * bg})`], [1, 'rgba(30,40,220,0)']); g.fillRect(bx - 420, by - 420, 840, 840); g.restore();
    if (sl > 0) { g.save(); g.beginPath(); g.rect(bx + bw / 2 + 4, by - 60, 1400, 120); g.clip(); const tx = lerp(bx + bw / 2 - tw, bx + bw / 2 + 84, sl); txt('Get the kit at ', tx, by + 10, `400 29px ${SANS}`, 'rgba(255,255,255,.8)'); txt(TAG, tx + width('Get the kit at ', `400 29px ${SANS}`), by + 10, `600 29px ${SANS}`, '#fff'); g.restore(); alpha(seg(f, 1472, 1478) * .7, () => line(bx + bw / 2 + 42, by - 24, bx + bw / 2 + 42, by + 24, '#aaa', 2)); }
    at(bx, by, k, () => { g.save(); rr(-bw / 2, -33, bw, 66, 3); g.fillStyle = '#1f5fe8'; g.fill(); g.clip(); g.fillStyle = '#06070d'; g.fillRect(42, -28, bw / 2 - 47, 56); g.save(); g.translate(-222, 2); g.scale(.2, .2); g.fillStyle = '#fff'; BARS.forEach((b) => { poly(b); g.fill(); }); g.restore(); txt('Element kit', -174, 10, `600 28px ${SANS}`, '#fff'); txt('Open source', 150, 10, `600 29px ${SANS}`, '#fff', 'center');
      const s = seg(f, 1487, 1514); if (s > 0 && s < 1) { const X = lerp(-bw / 2 - 90, bw / 2 + 90, s); g.save(); g.transform(1, 0, -.5, 1, 0, 0); g.fillStyle = lin(X - 70, 0, X + 70, 0, [0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,255,255,.62)'], [1, 'rgba(255,255,255,0)']); g.fillRect(X - 70, -40, 140, 80); g.restore(); } g.restore(); }); }
}
