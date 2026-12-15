// PoC slide 4 "AI in Electronics: across the product life cycle" as a stand-alone muted clip (42.1 s = Slide04 audio).
// One track of four stations; the camera visits each as the voice-over names it (~1.9 words/s), then pulls back for the result.
// Opens and ends on a held frame so it can sit inside a deck with the deck's own transitions.
import {
  g, INK, INK2, V, V2, VL, vA, wA, cl, seg, lerp, oCub, ioCub, oBack, hash,
  stage, txt, heat, slab, rr, drawBox, spark, laser, burst, polyline, cross, caption,
} from './lib.js';

const TS = [6.2, 13.0, 20.8, 27.1], RES = 36.5; // VO: design, manufacturing, testing, maintenance, "the result is ..."
const SX = [480, 1440, 2400, 3360], PY = 300, PW = 760, PH = 470;
const NAMES = ['DESIGN', 'MANUFACTURING', 'TESTING', 'MAINTENANCE'];
const TAGS = [['EDA', 'AI layout'], ['AOI', 'computer vision'], ['TEST DATA', 'pattern finding'], ['SENSORS', 'predictive model']];
const CAP = [
  ['Design: AI-assisted chip and PCB layout, faster simulation', 6.4, 12.9],
  ['Manufacturing: automated optical inspection spots defects in solder joints and components', 13.2, 20.7],
  ['Testing: AI finds patterns in test data to catch faults early', 21.0, 27.0],
  ['Maintenance: predictive maintenance warns before machines fail', 27.3, 36.3],
];

const ioKey = (u, v, keys) => { for (const [t0, t1, to] of keys) v = lerp(v, to, ioCub(seg(u, t0, t1))); return v; };
const dip = (t) => [[t - .4, t + .35, 1.0], [t + .35, t + 1.1, 1.4]]; // dolly out and back in on each pan
const cam = (u) => ({
  x: ioKey(u, 1920, [[5.8, 7.3, SX[0]], [12.6, 14.1, SX[1]], [20.4, 21.9, SX[2]], [27.0, 28.5, SX[3]], [36.0, 37.6, 1920]]) + Math.sin(u * .4) * 6,
  y: ioKey(u, 470, [[5.8, 7.3, 535], [36.0, 37.6, 470]]),
  z: ioKey(u, .45, [[5.8, 7.3, 1.4], ...dip(13.0), ...dip(20.8), ...dip(27.4), [36.0, 37.6, .45]]),
});

function worldGrid() {
  g.save(); g.lineWidth = 1.5;
  for (const major of [0, 1]) {
    g.beginPath();
    for (let i = 0, x = -1344; x <= 5280; x += 96, i++) if ((i % 4 === 0) === !!major) { g.moveTo(x, -1200); g.lineTo(x, 2300); }
    for (let i = 0, y = -1152; y <= 2300; y += 96, i++) if ((i % 4 === 0) === !!major) { g.moveTo(-1344, y); g.lineTo(5280, y); }
    g.strokeStyle = wA(major ? .07 : .03); g.stroke();
  }
  g.restore();
}

// ---- overview icons ----
function icon(i, cx, cy, a) {
  if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.strokeStyle = wA(.85); g.lineWidth = 5; g.lineCap = g.lineJoin = 'round'; g.shadowColor = V; g.shadowBlur = 22;
  g.translate(cx, cy);
  if (i === 0) { // chip
    rr(-62, -62, 124, 124, 10); g.stroke();
    for (let j = -1; j <= 1; j++) for (const [x1, y1, x2, y2] of [[j * 34, -62, j * 34, -88], [j * 34, 62, j * 34, 88], [-62, j * 34, -88, j * 34], [62, j * 34, 88, j * 34]]) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    g.strokeStyle = V2; rr(-26, -26, 52, 52, 4); g.stroke();
  } else if (i === 1) { // inspection eye
    g.beginPath(); g.moveTo(-95, 0); g.quadraticCurveTo(0, -80, 95, 0); g.quadraticCurveTo(0, 80, -95, 0); g.stroke();
    g.fillStyle = V; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.fill();
    g.strokeStyle = V2; g.beginPath(); g.moveTo(-120, 70); g.lineTo(120, 70); g.stroke();
  } else if (i === 2) { // test data
    [40, 85, 55, 110].forEach((h, j) => { rr(-80 + j * 44, 60 - h, 28, h, 4); g.stroke(); });
    g.strokeStyle = V2; g.beginPath(); g.moveTo(-90, 10); g.lineTo(-20, -30); g.lineTo(20, 0); g.lineTo(90, -70); g.stroke();
  } else { // gear
    g.beginPath();
    for (let j = 0; j < 20; j++) { const r = j % 2 ? 62 : 82, a0 = j / 20 * Math.PI * 2; g.lineTo(Math.cos(a0) * r, Math.sin(a0) * r); g.lineTo(Math.cos(a0 + Math.PI / 10) * r, Math.sin(a0 + Math.PI / 10) * r); }
    g.closePath(); g.stroke(); g.strokeStyle = V2; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.stroke();
  }
  g.restore();
}

// ---- station 1: design — traces route themselves; AI simulation finishes long before the manual one ----
const TR = [
  [[155, 150], [90, 150], [60, 120], [30, 120]], [[155, 180], [30, 180]], [[155, 210], [100, 210], [70, 240], [30, 240]],
  [[245, 150], [310, 150], [340, 110], [370, 110]], [[245, 190], [370, 190]], [[245, 215], [300, 215], [340, 270], [370, 270]],
  [[200, 135], [200, 60], [230, 30]], [[200, 225], [200, 300], [170, 330]],
];
function design(px, k, u) {
  const bx = px + 40, by = 375;
  rr(bx, by, 400, 350, 10); g.fillStyle = '#120E22'; g.fill(); g.strokeStyle = vA(.45); g.lineWidth = 1.5; g.stroke();
  g.fillStyle = wA(.08); for (let x = 20; x < 400; x += 25) for (let y = 20; y < 350; y += 25) g.fillRect(bx + x, by + y, 2, 2);
  TR.forEach((t, i) => {
    const kk = oCub(seg(k, .6 + i * .3, 1.2 + i * .3)), end = polyline(t.map(([x, y]) => [bx + x, by + y]), kk, vA(.95), 4);
    if (!end) return;
    if (kk < 1) spark(end[0], end[1], .9, 6); else { g.fillStyle = V2; g.beginPath(); g.arc(end[0], end[1], 7, 0, 7); g.fill(); }
  });
  rr(bx + 155, by + 135, 90, 90, 6); g.fillStyle = '#1B1530'; g.fill(); g.strokeStyle = wA(.7); g.lineWidth = 2; g.stroke();
  txt('MCU', bx + 200, by + 187, '700 18px Mono', INK, 'center');
  txt('AI-suggested layout', bx, 752, '500 18px Mono', INK2);
  const sx = px + 480, W = 230;
  txt('SIMULATION', sx, 420, '600 18px Mono', INK2);
  for (const [lab, y, f, col] of [['manual', 480, cl(seg(k, 3.0, 7.5) * .38), wA(.45)], ['AI-assisted', 580, ioCub(seg(k, 3.0, 4.2)), V]]) {
    txt(lab, sx, y, '500 20px Mono', INK);
    rr(sx, y + 16, W, 18, 9); g.fillStyle = wA(.08); g.fill();
    if (f > 0) { g.save(); g.shadowColor = V; g.shadowBlur = col === V ? 18 : 0; rr(sx, y + 16, W * f, 18, 9); g.fillStyle = col; g.fill(); g.restore(); }
  }
  heat('faster', sx, 690, '800 44px Inter', u, TS[0] + 4.3, { cps: 20, fin: V2 });
}

// ---- station 2: manufacturing — an AOI beam sweeps the board and boxes two defects ----
const DEF = [[2, 1, 'solder bridge'], [4, 0, 'placement offset']];
function manufacturing(px, k, u) {
  const bx = px + 40, by = 380, W = 680, H = 290, sweep = seg(k, 1.2, 4.4);
  rr(bx, by, W, H, 10); g.fillStyle = '#120E22'; g.fill(); g.strokeStyle = vA(.45); g.lineWidth = 1.5; g.stroke();
  for (let c = 0; c < 6; c++) for (let r = 0; r < 3; r++) {
    const cx = bx + 70 + c * 108, cy = by + 55 + r * 92, off = c === 4 && r === 0;
    g.save(); g.translate(cx + (off ? 7 : 0), cy - (off ? 4 : 0)); g.rotate(off ? .2 : 0);
    rr(-27, -15, 54, 30, 3); g.fillStyle = '#2A2342'; g.fill(); g.strokeStyle = wA(.35); g.lineWidth = 1; g.stroke(); g.restore();
    g.fillStyle = '#C9C3DA';
    for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 36, cy, 7, 0, 7); g.fill(); }
    if (c === 2 && r === 1) { g.beginPath(); g.ellipse(cx + 54, cy, 22, 6, 0, 0, 7); g.fill(); } // bridge to the neighbour
  }
  const beam = bx + W * sweep;
  if (sweep > 0) { g.fillStyle = vA(.07); g.fillRect(bx, by, beam - bx, H); }
  if (sweep > 0 && sweep < 1) laser(beam, by - 18, beam, by + H + 18, 1, { w: 2, head: false });
  DEF.forEach(([c, r, lab], i) => {
    const cx = bx + 70 + c * 108 + (c === 2 ? 18 : 0), cy = by + 55 + r * 92, hit = 1.2 + (cx - bx) / W * 3.2, f = seg(k, hit, hit + .4);
    if (f <= 0) return;
    burst(cx, cy, seg(k, hit, hit + .7), 16, 80, i + 4);
    g.save(); g.globalAlpha = f; g.strokeStyle = V2; g.lineWidth = 3; g.shadowColor = V; g.shadowBlur = 16;
    const w = 66 * lerp(1.6, 1, oCub(f)), h = 36 * lerp(1.6, 1, oCub(f));
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(cx + sx * w, cy + sy * (h - 12)); g.lineTo(cx + sx * w, cy + sy * h); g.lineTo(cx + sx * (w - 12), cy + sy * h); g.stroke(); }
    g.font = '600 17px Mono'; const tw = g.measureText(lab).width + 24, ly = r ? cy + 62 : cy - 62;
    rr(cx - tw / 2, ly - 18, tw, 34, 17); g.shadowBlur = 0; g.fillStyle = 'rgba(13,12,24,.95)'; g.fill(); g.strokeStyle = vA(.9); g.lineWidth = 1.5; g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.fillText(lab, cx, ly + 6); g.restore();
  });
  txt('AOI · computer vision', bx, 712, '500 18px Mono', INK2);
  txt(`scan ${cl(k - 1.2, 0, 3.2).toFixed(1)} s`, bx + W, 712, '600 22px Mono', V2, 'right');
  heat('found in seconds', bx, 752, '700 28px Inter', u, TS[1] + 4.6, { cps: 30, acc: ['seconds'] });
}

// ---- station 3: testing — results pile up, AI finds the normal band, outliers get flagged ----
const OUT = { 17: .93, 38: .08, 52: .9 }, NPT = 64;
function testing(px, k, u) {
  const ax = px + 70, ay = 380, aw = 630, ah = 290;
  g.strokeStyle = wA(.25); g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax, ay + ah); g.lineTo(ax + aw, ay + ah); g.stroke();
  txt('value', ax - 8, ay - 10, '500 16px Mono', INK2); txt('test runs →', ax + aw, ay + ah + 26, '500 16px Mono', INK2, 'right');
  const band = ioCub(seg(k, 2.0, 2.9));
  if (band > 0) {
    const y0 = ay + ah - .74 * ah, y1 = ay + ah - .26 * ah;
    g.fillStyle = vA(.13); g.fillRect(ax, y0, aw * band, y1 - y0);
    polyline([[ax, y0], [ax + aw, y0]], band, vA(.7), 1.5, [8, 6]); polyline([[ax, y1], [ax + aw, y1]], band, vA(.7), 1.5, [8, 6]);
    txt('normal pattern', ax + 10, y0 - 10, '600 16px Mono', wA(band * .9));
  }
  for (let i = 0; i < NPT; i++) {
    const p = seg(k, .4 + i * .025, .6 + i * .025); if (p <= 0) continue;
    const v = OUT[i] ?? .5 + (hash(i * 3.1) - .5) * .34 + (hash(i * 7.7) - .5) * .1, x = ax + (i + .5) / NPT * aw, y = ay + ah - v * ah;
    const oi = Object.keys(OUT).indexOf(String(i)), f = oi < 0 ? 0 : seg(k, 3.0 + oi * .25, 3.4 + oi * .25);
    g.fillStyle = f > 0 ? V2 : wA(.8); g.beginPath(); g.arc(x, y, 5 * oBack(p, 2), 0, 7); g.fill();
    if (f > 0) {
      burst(x, y, seg(k, 3.0 + oi * .25, 3.7 + oi * .25), 12, 60, oi + 9);
      g.save(); g.globalAlpha = f; g.strokeStyle = V2; g.lineWidth = 2.5; g.shadowColor = V; g.shadowBlur = 14;
      g.beginPath(); g.arc(x, y, lerp(30, 15, oCub(f)), 0, 7); g.stroke(); g.restore();
      txt('fault', x, v > .5 ? y - 24 : y + 38, '700 16px Mono', wA(f), 'center');
    }
  }
  heat('flagged early', ax, 752, '700 30px Inter', u, TS[2] + 3.8, { cps: 26, acc: ['early'] });
}

// ---- station 4: maintenance — vibration grows; the forecast crosses the limit before the machine does ----
const amp = (x) => 14 + 52 * Math.pow(x / 476, 2.2);
function maintenance(px, k, u) {
  const gx = px + 40, mid = 500, LIM = 90, NOW = 476;
  g.save(); g.setLineDash([6, 8]); g.strokeStyle = wA(.3); g.lineWidth = 1.5;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(gx, mid + s * LIM); g.lineTo(gx + 680, mid + s * LIM); g.stroke(); }
  g.restore(); txt('limit', gx, mid - LIM - 10, '500 16px Mono', INK2);
  const hx = NOW * seg(k, .4, 4.4);
  if (hx > 1) {
    g.save(); g.strokeStyle = V2; g.lineWidth = 2.2; g.shadowColor = V; g.shadowBlur = 10; g.beginPath();
    for (let x = 0; x <= hx; x += 2) { const y = mid + Math.sin(x * .31) * amp(x) * (.75 + .25 * Math.sin(x * .07)); x ? g.lineTo(gx + x, y) : g.moveTo(gx + x, y); }
    g.stroke(); g.restore();
    if (hx < NOW) spark(gx + hx, mid, 1, 7);
  }
  const fc = seg(k, 4.4, 5.2);
  if (fc > 0) {
    g.save(); g.setLineDash([4, 6]); g.strokeStyle = wA(.45); g.beginPath(); g.moveTo(gx + NOW, 400); g.lineTo(gx + NOW, 610); g.stroke(); g.restore();
    txt('now', gx + NOW, 630, '500 16px Mono', INK2, 'center');
    const pts = []; for (let x = 0; x <= 566; x += 6) pts.push([gx + x, mid - amp(x)]);
    polyline(pts, fc, wA(.8), 2.5, [10, 7]);
    cross(gx + 566, mid - LIM, seg(k, 5.2, 5.6), 14);
    txt('predicted failure', gx + 566, mid - LIM - 30, '700 17px Mono', wA(seg(k, 5.4, 5.8)), 'center');
  }
  const p = seg(k, .4, 4.4);
  txt('VIBRATION', gx, 660, '600 16px Mono', INK2); txt(`${lerp(2.1, 6.8, p).toFixed(1)} mm/s`, gx, 698, '700 28px Mono', INK);
  txt('TEMP', gx + 230, 660, '600 16px Mono', INK2); txt(`${Math.round(lerp(48, 69, p))} °C`, gx + 230, 698, '700 28px Mono', INK);
  const al = seg(k, 5.8, 6.2);
  if (al > 0) {
    const e = oBack(al, 2), pulse = .6 + .4 * Math.sin((k - 5.8) * 5), cx = gx + 575, cy = 690;
    burst(cx, cy, seg(k, 5.8, 6.6), 20, 140, 13);
    g.save(); g.translate(cx, cy); g.scale(e, e); g.shadowColor = V; g.shadowBlur = 30 * pulse;
    rr(-120, -34, 240, 68, 12); g.fillStyle = vA(.3); g.fill(); g.strokeStyle = vA(1); g.lineWidth = 2; g.stroke(); g.restore();
    g.save(); g.globalAlpha = al; txt('SERVICE NOW', cx, cy - 4, '800 22px Inter', INK, 'center'); txt('before it fails', cx, cy + 20, '500 16px Mono', VL, 'center'); g.restore();
  }
}
const DRAW = [design, manufacturing, testing, maintenance];

const s4 = {
  dur: 42.1, cam,
  draw(u) {
    g.save(); g.setTransform(g.canvas.width / 1920, 0, 0, g.canvas.width / 1920, 0, 0); // backdrop light stays put while the camera travels
    stage({ grid: 0, light: lerp(.5, 1, seg(u, 0, 1.5)) }); g.restore();
    worldGrid();
    for (let i = 0; i < 4; i++) { // track between stations
      if (i < 3) {
        const x1 = SX[i] + PW / 2 + 14, x2 = SX[i + 1] - PW / 2 - 14, k = oCub(seg(u, 1.6 + i * .5, 2.2 + i * .5));
        laser(x1, 535, x2, 535, k, { w: 2 });
        if (k >= 1) { g.save(); g.strokeStyle = wA(.9); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x2 - 14, 523); g.lineTo(x2, 535); g.lineTo(x2 - 14, 547); g.stroke(); g.restore(); }
      }
    }
    SX.forEach((sx, i) => {
      const px = sx - PW / 2, t0 = 1.0 + i * .5, on = TS[i] - .4;
      drawBox(px, PY, PW, PH, seg(u, t0, t0 + .8), { r: 14, title: TAGS[i][0], right: TAGS[i][1] });
      heat(`0${i + 1}`, px, 262, '700 30px Mono', u, t0 + .3, { cps: 20, fin: V2 });
      heat(NAMES[i], px + 62, 264, '800 46px Inter', u, t0 + .4, { cps: 30 });
      icon(i, sx, 560, seg(u, t0 + .4, t0 + 1.0) * (1 - seg(u, on, on + .4)));
      const ca = seg(u, on + .1, on + .5);
      if (ca > 0) { g.save(); g.globalAlpha = ca; DRAW[i](px, u - TS[i], u); g.restore(); }
      if (Math.abs(u - TS[i]) < .7) spark(sx, PY, Math.sin(Math.PI * seg(u, TS[i] - .7, TS[i] + .7)), 10); // arrival glint
    });
  },
  hud(u) {
    const a = 1 - seg(u, 5.3, 5.9);
    if (a > 0) {
      g.save(); g.globalAlpha = a * seg(u, 0, .4);
      heat('04 · AI IN ELECTRONICS', 960, 110, '600 20px Mono', u, .2, { cps: 40, align: 'center', fin: V2, glow: .5 });
      heat('AI in Electronics', 960, 185, '800 64px Inter', u, .4, { cps: 24, align: 'center', acc: ['AI'], head: true });
      heat('across the product life cycle', 960, 240, '600 34px Inter', u, 1.2, { cps: 32, align: 'center', fin: INK2, acc: ['life', 'cycle'] });
      g.restore();
    }
    caption(u, CAP, ['Design:', 'Manufacturing:', 'Testing:', 'Maintenance:']);
    if (u > RES) {
      heat('the result', 960, 790, '600 24px Mono', u, RES + .2, { cps: 30, align: 'center', fin: V2 });
      slab('HIGHER QUALITY', 400, 880, '54px Black', u, RES + .9, { stagger: .04, align: 'center', acc: ['QUALITY'], depth: 6 });
      slab('LESS WASTE', 960, 880, '54px Black', u, RES + 1.7, { stagger: .04, align: 'center', acc: ['WASTE'], depth: 6 });
      slab('FASTER DELIVERY', 1520, 880, '54px Black', u, RES + 2.5, { stagger: .04, align: 'center', acc: ['DELIVERY'], depth: 6 });
    }
  },
  texts: [
    ['k', '04 · AI IN ELECTRONICS', .2, 5.9, [800, 90, 1120, 115], true], ['t', 'AI in Electronics', .4, 5.9, [680, 120, 1240, 195]],
    ['t2', 'across the product life cycle', 1.2, 5.9, [700, 210, 1220, 250]],
    ...CAP.map(([s, a, b], i) => [`c${i}`, s, a, b, [160, 948, 1760, 1014]]),
    ['f1', 'faster', TS[0] + 4.3, 12.6, [1400, 650, 1560, 700]], ['f2', 'found in seconds', TS[1] + 4.6, 20.4, [600, 720, 1040, 760]],
    ['f3', 'flagged early', TS[2] + 3.8, 27.0, [600, 720, 1000, 760]], ['f4', 'SERVICE NOW before it fails', TS[3] + 5.8, 36.0, [1200, 650, 1460, 720]],
    ['r', 'the result', RES + .2, 42.1, [880, 770, 1040, 795], true],
    ['q', 'HIGHER QUALITY', RES + .9, 42.1, [100, 830, 700, 890]], ['w', 'LESS WASTE', RES + 1.7, 42.1, [760, 830, 1160, 890]],
    ['d', 'FASTER DELIVERY', RES + 2.5, 42.1, [1210, 830, 1830, 890]],
  ],
  ev: [],
};


export const SC = [s4];
