// Scenes 1–7: hook → smart devices → the cloud? → "And no —" → EDGE AI → graph editor → prompt.
// Scene: { dur, trans (into the next), cam(u)?, mb(u)?, draw(u), hud(u)?, texts, ev }. u = local seconds.
import {
  g, INK, INK2, MUTE, V, V2, vA, wA, cl, seg, lerp, oCub, ioCub, oBack, hash, bez,
  stage, txt, width, heat, slab, scramble, rr, panel, drawBox, node, cornerTicks, playerBar, spark, flare, laser, comet, dotted, burst,
  polyline, cross, cursor, keys,
} from './lib.js';

const H_FONT = '700 50px Inter';

// 1 — idle spark on a dark player, then the typed hook with a glowing write head and an underline that follows it
const H1 = 'What if your circuit could learn?';
const s1 = {
  dur: 5.0, trans: { type: 'tiltUp', h: .3 },
  cam: (u) => ({ z: lerp(1, 1.05, ioCub(seg(u, 1, 5))) }),
  draw(u) {
    stage({ grid: .7 * seg(u, .9, 1.8), light: lerp(.45, 1, seg(u, 0, 1.6)) });
    const idle = 1 - seg(u, .8, 1.1);
    spark(960, 540, idle * (.75 + .25 * Math.sin(u * 6)), 8);
    playerBar(idle, u * .02); cornerTicks(idle, wA(.35), 120, 26, 2);
    const F = '500 74px Inter', r = heat(H1, 960, 560, F, u, 1.1, { cps: 17, align: 'center', head: true, acc: ['learn?'] });
    if (u > 1.1) { g.fillStyle = wA(.55); g.fillRect(r.x0, 600, r.head - r.x0, 2); if (!r.done) spark(r.head, 601, 1, 7); }
    heat('fig. 1 — a learning circuit', r.x0, 642, '500 18px Mono', u, 3.2, { cps: 40, fin: INK2 });
  },
  texts: [['h1', H1, 1.1, 5.0, [380, 480, 1540, 580]], ['fig', 'fig. 1', 3.2, 5.0, [380, 620, 700, 650], true]],
  ev: [[0, 'sweep'], ...keys(1.1, H1.length, 17), [3.1, 'land']],
};

// 2 — comet → laser crosshair → big hot letters
const s2 = {
  dur: 3.15, trans: { type: 'defocus', h: .2, glint: [1460, 300] },
  cam: (u) => ({ x: 960 + u * 14, z: lerp(1.05, 1, oCub(seg(u, 0, 3))) }),
  draw(u) {
    stage();
    dotted([[1700, 1000], [1300, 820], [700, 520], [330, 430]], ioCub(seg(u, 0, .45)));
    const fadeL = 1 - .75 * seg(u, 1.4, 2.2);
    laser(-200, 430, 2120, 430, oCub(seg(u, .35, .7)), { a: fadeL, w: 2.5 });
    laser(330, -200, 330, 1280, oCub(seg(u, .4, .75)), { a: fadeL, w: 2.5 });
    if (u > .4) spark(330, 430, fadeL, 12);
    heat('you can build', 370, 395, '700 34px Inter', u, .5, { cps: 30, acc: ['build'] });
    g.save(); g.translate(370, 600); g.transform(1, -.035, -.08, 1, 0, 0);
    slab('SMART', 0, 0, '196px Black', u, .7, { stagger: .07 });
    slab('DEVICES', 0, 200, '196px Black', u, 1.0, { stagger: .07 });
    g.restore();
  },
  texts: [['b', 'you can build', .5, 3.15, [370, 365, 620, 405]], ['sd', 'SMART DEVICES', .7, 3.15, [370, 440, 1500, 820]]],
  ev: [[0, 'whoosh'], [.35, 'laser'], [.42, 'laser'], [.5, 'tick'], [.7, 'slab'], [1.0, 'slab']],
};

// 3 — heading + tilted trace panel struck through by a laser X + "the cloud?"
const ROWS = ['UPLINK', 'TLS', 'CLOUD API', 'QUEUE', 'REPLY', 'DECISION'];
const s3 = {
  dur: 3.8, trans: { type: 'whip', h: .25, dir: -1 },
  cam: (u) => ({ x: 960 - u * 10, y: 540 + u * 6 }),
  draw(u) {
    stage();
    heat('without sending a single byte to', 300, 250, H_FONT, u, .1, { cps: 30, acc: ['single', 'byte'] });
    const k = oCub(seg(u, .15, .6));
    g.save(); g.translate(960, 560 + (1 - k) * 60); g.rotate(-.03); g.transform(1, 0, -.08, 1, 0, 0); g.globalAlpha = k;
    const X = -620, Y = -220, W = 1240, H = 420;
    panel(X, Y, W, H, { title: 'network.trace', right: `t = ${(u * .8).toFixed(2)} s` });
    for (let i = 0; i <= 12; i++) { const x = X + 170 + i * (W - 210) / 12; g.fillStyle = wA(.07); g.fillRect(x, Y + 52, 1, H - 60); }
    ROWS.forEach((r, i) => {
      const y = Y + 80 + i * 54; txt(r, X + 22, y + 18, '600 15px Mono', INK2);
      const a = .1 + i * .13, b = a + .14 + hash(i + 9) * .1, gw = W - 210, kb = ioCub(seg(u, .3 + i * .1, .9 + i * .1));
      rr(X + 170 + gw * a, y, gw * (b - a) * kb, 22, 4); g.fillStyle = i === 5 ? V : wA(.55 - i * .05); g.fill();
    });
    g.restore();
    laser(380, 380, 1560, 780, oCub(seg(u, 1.0, 1.3)), { a: .9 });
    laser(380, 780, 1560, 380, oCub(seg(u, 1.15, 1.45)), { a: .9 });
    slab('the cloud?', 330, 960, '150px Black', u, 1.5, { stagger: .05, acc: ['cloud?'] });
  },
  texts: [['h', 'without sending a single byte to', .1, 3.8, [300, 205, 1140, 265]], ['c', 'the cloud?', 1.5, 3.8, [330, 840, 1300, 970]]],
  ev: [[.1, 'wipe'], ...ROWS.map((_, i) => [.3 + i * .1, 'tick']), [1.0, 'laser'], [1.15, 'laser'], [1.5, 'slab']],
};

// 4 — "And no —" + node chain; a spark runs into the cloud node and blows it out; jitter-glitch before the zoom-through
const s4 = {
  dur: 4.6, trans: { type: 'zoomThrough', h: .35 },
  cam: (u) => ({ x: 960 + Math.sin(u * .8) * 10, z: lerp(1, 1.03, u / 4.6) }),
  mb: (u) => (u > 4.0 ? .05 : 0),
  draw(u) {
    stage();
    const jit = u > 4.0 ? (hash(Math.floor(u * 60)) - .5) * 26 : 0;
    g.translate(jit, 0);
    heat('And no —', 300, 300, '800 96px Inter', u, .15, { cps: 14 });
    const A = [560, 520], B = [960, 520], C = [1360, 520];
    polyline([[A[0] + 110, A[1]], [B[0] - 110, B[1]]], seg(u, .6, .9), wA(.4));
    polyline([[B[0] + 110, B[1]], [C[0] - 110, C[1]]], seg(u, .8, 1.1), wA(.4));
    node(...A, 220, 76, 'SENSOR', 'camera · 30 fps', seg(u, .4, .9));
    node(...B, 220, 76, 'CLOUD', 'round trip · 400 ms', seg(u, .6, 1.1), u > 1.6 && u < 2.0 ? 1 : 0);
    node(...C, 220, 76, 'APP', 'decision', seg(u, .8, 1.3));
    const sk = seg(u, 1.1, 1.6);
    if (sk > 0 && sk < 1) spark(lerp(A[0] + 110, B[0] - 110, ioCub(sk)), A[1], 1, 10);
    burst(B[0], B[1], seg(u, 1.6, 2.3), 30, 200, 3);
    cross(B[0], B[1] - 70, seg(u, 1.65, 1.9), 16);
    heat("I'm not talking about a faster cloud.", 300, 720, '700 44px Inter', u, 1.0, { cps: 32, acc: ['faster', 'cloud.'] });
    if (u > 4.0) { // horizontal slice tear
      for (let j = 0; j < 5; j++) { const sy = 200 + hash(j + Math.floor(u * 30)) * 600; g.drawImage(g.canvas, 0, sy, g.canvas.width, 14, (hash(j * 3 + Math.floor(u * 30)) - .5) * 80, sy, g.canvas.width, 14); }
    }
  },
  texts: [['no', 'And no —', .15, 4.6, [300, 220, 760, 310]], ['s', "I'm not talking about a faster cloud.", 1.0, 4.6, [300, 680, 1180, 730]]],
  ev: [[.15, 'heat'], [.5, 'pop'], [.7, 'pop'], [.9, 'pop'], [1.1, 'line'], [1.6, 'burst'], [1.65, 'x'], [1.0, 'wipe'], [4.0, 'glitch']],
};

// 5 — dotted comet → a laser rule draws → "This is" → EDGE AI slams hot and cools → number scramble
const s5 = {
  dur: 4.0, trans: { type: 'defocus', h: .25, glint: [1500, 760] },
  cam: (u) => ({ x: 960 + u * 8, z: lerp(1.04, 1, oCub(seg(u, 0, 4))) }),
  draw(u) {
    stage();
    dotted([[140, 120], [400, 180], [560, 260], [300, 300]], ioCub(seg(u, 0, .5)));
    laser(300, 300, 1640, 300, oCub(seg(u, .45, .95)), { a: 1 - .6 * seg(u, 1.4, 2.0), w: 2.5 });
    heat('This is', 300, 362, '700 40px Inter', u, .9, { cps: 24 });
    g.save(); g.translate(290, 560); g.transform(1, -.02, -.06, 1, 0, 0);
    slab('EDGE AI', 0, 0, '210px Black', u, 1.2, { stagger: .08 });
    const n = scramble('4.0', u, 3.0, 5);
    slab('NPU', 0, 190, '150px Black', u, 1.75, { acc: ['NPU'] });
    const nx = width('NPU ', '150px Black');
    if (u > 2.3) slab(n, nx, 190, '150px Black', u, 2.3, { stagger: .05, acc: [n] });
    txt('TOPS', nx + width('4.0 ', '150px Black'), 190, '700 30px Mono', `rgba(167,139,250,${seg(u, 2.6, 2.9)})`);
    g.restore();
    laser(300, 820, 1100, 820, oCub(seg(u, 2.0, 2.5)), { a: .8, w: 2 });
    g.save(); g.globalAlpha = seg(u, 2.4, 2.8);
    txt('chip  npu-m4     ram  512 kB     power  40 mW', 300, 870, '500 17px Mono', INK2); g.restore();
  },
  texts: [['t', 'This is EDGE AI', .9, 4.0, [290, 330, 1300, 570]], ['n', 'NPU 4.0 TOPS', 1.75, 4.0, [290, 620, 1000, 760]],
    ['spec', 'chip npu-m4', 2.4, 4.0, [300, 850, 1100, 880], true]],
  ev: [[0, 'whoosh'], [.45, 'laser'], [.9, 'tick'], [1.2, 'slab'], [1.9, 'slab'], ...Array.from({ length: 6 }, (_, i) => [2.3 + i * .12, 'tick']), [3.0, 'land'], [2.0, 'laser']],
};

// 6 — graph editor panel in perspective; a cursor drags a handle; heading builds over two lines
const s6 = {
  dur: 4.4, trans: { type: 'whip', h: .25, dir: -1 },
  cam: (u) => ({ x: 960 + u * 12, y: 540, z: lerp(1, 1.06, ioCub(seg(u, 0, 4.4))) }),
  draw(u) {
    stage();
    heat('Instead of hand-tuning every threshold,', 300, 190, H_FONT, u, .2, { cps: 34, acc: ['threshold,'] });
    heat('by trial and error,', 300, 255, H_FONT, u, 1.6, { cps: 26, acc: ['error,'] });
    g.save(); g.translate(960, 620); g.rotate(-.025); g.transform(1, -.03, -.1, 1, 0, 0);
    const X = -420, Y = -280, W = 840, H = 540;
    drawBox(X, Y, W, H, seg(u, .2, .9), { title: 'graph editor', right: 'sensor gain' });
    if (u > .6) {
      g.globalAlpha = seg(u, .6, 1);
      const gx = X + 70, gy = Y + 90, gw = W - 140, gh = H - 160;
      g.strokeStyle = wA(.07); g.lineWidth = 1;
      for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(gx + i * gw / 8, gy); g.lineTo(gx + i * gw / 8, gy + gh); g.moveTo(gx, gy + i * gh / 8); g.lineTo(gx + gw, gy + i * gh / 8); g.stroke(); }
      const d = ioCub(seg(u, 1.2, 2.8));
      const h1 = [lerp(.15, .62, d), lerp(.05, .02, d)], h2 = [lerp(.85, .38, d), lerp(.95, 1.0, d)];
      const P = [[0, 0], h1, h2, [1, 1]].map(([a, b]) => [gx + a * gw, gy + gh - b * gh]);
      g.strokeStyle = vA(.45); g.lineWidth = 1.5; g.beginPath(); g.moveTo(...P[0]); g.lineTo(...P[1]); g.moveTo(...P[3]); g.lineTo(...P[2]); g.stroke();
      g.save(); g.shadowColor = wA(.5); g.shadowBlur = 12; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(...P[0]); g.bezierCurveTo(...P[1], ...P[2], ...P[3]); g.stroke(); g.restore();
      for (const p of [P[1], P[2]]) { g.fillStyle = '#0D0C18'; g.strokeStyle = V2; g.lineWidth = 2.5; g.beginPath(); g.arc(p[0], p[1], 8, 0, 7); g.fill(); g.stroke(); }
      const [rx, ry] = bez(P, (u * .45) % 1); spark(rx, ry, 1, 7);
      if (u > 1.0 && u < 3.3) cursor(P[2][0] + 6, P[2][1] + 6);
      txt(`threshold ${lerp(.42, .67, d).toFixed(2)}`, X + W - 26, Y + H - 26, '600 17px Mono', V2, 'right');
    }
    g.restore();
  },
  texts: [['a', 'Instead of hand-tuning every threshold,', .2, 4.4, [300, 145, 1300, 205]], ['b', 'by trial and error,', 1.6, 4.4, [300, 210, 800, 270]]],
  ev: [[.2, 'wipe'], [.2, 'streak'], [1.2, 'drag'], [1.6, 'wipe'], [2.8, 'tick']],
};

// 7 — two-line heading; prompt box draws in; a glowing write head types the prompt
const P7 = '> 10,000 photos of good and bad solder joints';
const s7 = {
  dur: 5.2, trans: { type: 'defocus', h: .2, glint: [960, 540] },
  cam: (u) => ({ x: 960 + follow7(u), z: lerp(1.02, 1.08, ioCub(seg(u, .5, 5.2))) }),
  draw(u) {
    stage();
    heat('you basically show it', 300, 270, '700 54px Inter', u, .1, { cps: 30 });
    heat('examples', 300, 340, '700 54px Inter', u, .7, { cps: 24, acc: ['examples'] });
    drawBox(300, 400, 1320, 210, seg(u, .3, .9), { title: 'PROMPT', right: 'npu-trainer' });
    if (u > .8) {
      const gl = g.createRadialGradient(345, 520, 0, 345, 520, 220); gl.addColorStop(0, vA(.35 * seg(u, .8, 1.2))); gl.addColorStop(1, vA(0));
      g.fillStyle = gl; g.fillRect(300, 400, 400, 210);
    }
    heat(P7, 340, 540, '500 40px Mono', u, 1.0, { cps: 20, head: true, acc: ['10,000', 'solder'] });
    txt('model: joint-cnn · int8 · 312 kB', 1600, 590, '500 15px Mono', `rgba(110,104,135,${seg(u, 3.4, 3.8)})`, 'right');
  },
  texts: [['a', 'you basically show it examples', .1, 5.2, [300, 220, 900, 350]], ['p', P7, 1.0, 5.2, [330, 500, 1500, 555]]],
  ev: [[.1, 'wipe'], [.3, 'streak'], ...keys(1.0, P7.length, 20)],
};
function follow7(u) { return lerp(-40, 40, ioCub(seg(u, 1.0, 3.4))); }

export const SCENES_A = [s1, s2, s3, s4, s5, s6, s7];
export { H_FONT };
