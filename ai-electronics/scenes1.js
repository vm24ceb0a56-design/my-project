// Scenes 1–10. Each scene: { dur, trans (into the next scene), draw(u), texts, ev }. u = local seconds.
import {
  g, BG, INK, INK2, MUTE, V, VD, RED, vA, inkA, cl, seg, lerp, oCub, oQuint, ioCub, oBack, hash, bez,
  stage, txt, width, riseText, wipeText, typed, caret, rr, panel, node, cornerTicks, spark, comet, burst, flare,
  polyline, arrow, cross, proj, floorGrid, wireBox, morph, easeGraph,
} from './lib.js';

export const keys = (t0, n, cps) => Array.from({ length: n }, (_, i) => [t0 + i / cps, 'key']);

// 1 — hook: typewriter glow + comet + flare
const H1 = 'What if your circuit could learn?';
const s1 = {
  dur: 4.6, trans: { type: 'zoom', h: .35 },
  draw(u) {
    const push = lerp(1, 1.05, ioCub(seg(u, 0, 4.6)));
    g.save(); g.translate(960, 540); g.scale(push, push); g.translate(-960, -540);
    stage({ grid: seg(u, 0, 1.2) });
    // light sweep
    const sw = lerp(-200, 2200, oCub(seg(u, 0, 1.2)));
    if (u < 1.25) { const r = g.createLinearGradient(sw - 220, 0, sw, 0); r.addColorStop(0, vA(0)); r.addColorStop(1, vA(.12)); g.fillStyle = r; g.fillRect(sw - 220, 0, 220, 1080); g.fillStyle = BG; g.fillRect(sw, 0, 2400, 1080); }
    const s = typed(H1, u, .6, 20), F = '300 74px Mono', w = width(H1, F), x0 = 960 - w / 2;
    txt(s, x0, 540, F, INK, 'left', 22);
    caret(x0 + width(s, F) + 8, 548, 66, u, u < 3.6);
    polyline([[x0, 600], [x0 + w, 600]], oCub(seg(u, 2.1, 2.9)), vA(.5), 1.5);
    txt('fig. 1 — a learning circuit', x0, 640, '500 18px Mono', `rgba(94,88,117,${seg(u, 2.5, 2.9)})`);
    comet([[-100, 860], [500, 980], [x0 + w - 200, 720], [x0 + w + 40, 520]], ioCub(seg(u, .2, 2.3)), .22);
    flare(x0 + w + 40, 520, (1 - seg(u, 2.3, 3.2)) * seg(u, 2.2, 2.35));
    if (u > 2.3) spark(x0 + w + 40, 520, .65 + .25 * Math.cos((u - 2.3) * 6), 8);
    g.restore();
  },
  texts: [['h1', H1, .6, 4.4, [380, 470, 1600, 560]], ['fig', 'fig. 1', 2.5, 4.4, [380, 620, 700, 650], true]],
  ev: [[0, 'sweep'], [.2, 'whoosh'], ...keys(.6, H1.length, 20), [2.3, 'flare']],
};

// 2 — word colour wipe + timeline bars + playhead
const H2 = 'without rewriting a single line.';
const ROWS = ['SENSOR A', 'SENSOR B', 'ADC', 'DSP', 'MOTOR', 'RADIO'];
const s2 = {
  dur: 4.2, trans: { type: 'flash', h: .25 },
  draw(u) {
    stage();
    wipeText(H2, 960, 250, '700 66px Inter', oCub(seg(u, .2, 1.3)), ['single', 'line.']);
    const k = oCub(seg(u, .15, .7));
    g.save(); g.translate(960, 620 + (1 - k) * 80); g.rotate(-.025); g.transform(1, 0, -.06, 1, 0, 0); g.globalAlpha = k;
    const X = -660, Y = -250, W = 1320, H = 500;
    panel(X, Y, W, H, { title: 'scheduler.trace', right: `t = ${(u * .8).toFixed(2)} s` });
    for (let i = 0; i <= 12; i++) { const x = X + 180 + i * (W - 220) / 12; g.fillStyle = inkA(.08); g.fillRect(x, Y + 60, 1, H - 70); txt((i * .5).toFixed(1), x, Y + 84, '500 13px Mono', MUTE, 'center'); }
    ROWS.forEach((r, i) => {
      const y = Y + 120 + i * 60; txt(r, X + 24, y + 20, '600 16px Mono', INK2);
      const a = .2 + hash(i) * .35, b = a + .25 + hash(i + 9) * .35, gw = W - 220;
      const kb = ioCub(seg(u, .5 + i * .12, 1.3 + i * .12));
      rr(X + 180 + gw * a, y, gw * (b - a) * kb, 26, 5); g.fillStyle = i === 3 ? V : inkA(.75 - i * .07); g.fill();
      for (const kf of [a, b]) { g.save(); g.translate(X + 180 + gw * kf, y + 13); g.rotate(Math.PI / 4); g.fillStyle = i === 3 ? '#fff' : vA(.9); g.globalAlpha *= kb; g.fillRect(-5, -5, 10, 10); g.restore(); }
    });
    const ph = X + 180 + (W - 220) * cl((u - .6) / 3.4);
    g.save(); g.shadowColor = V; g.shadowBlur = 12; g.fillStyle = V; g.fillRect(ph, Y + 60, 2, H - 70); g.beginPath(); g.moveTo(ph - 8, Y + 60); g.lineTo(ph + 10, Y + 60); g.lineTo(ph + 1, Y + 72); g.fill(); g.restore();
    g.restore();
  },
  texts: [['h2', H2, .3, 4.0, [400, 190, 1520, 270]]],
  ev: [[.2, 'wipe'], ...ROWS.map((_, i) => [.5 + i * .12, 'tick'])],
};

// 3 — "And no —" + node diagram, burst on the crossed node, reroute
const s3 = {
  dur: 4.4, trans: { type: 'whip', h: .3 },
  draw(u) {
    stage();
    riseText('And no —', 960, 300, '800 116px Inter', u, .2, 1e9, INK, 30);
    const A = [560, 540], B = [960, 540], C = [1360, 540];
    polyline([[A[0] + 120, A[1]], [B[0] - 120, B[1]]], seg(u, .5, .8), inkA(.5));
    polyline([[B[0] + 120, B[1]], [C[0] - 120, C[1]]], seg(u, .7, 1.0), inkA(.5));
    node(...A, 240, 84, 'SENSOR', 'camera · 30 fps', seg(u, .35, .6));
    node(...B, 240, 84, 'CLOUD', 'round trip · 400 ms', seg(u, .55, .8), u > 1.1 && u < 1.4 ? 1 : 0);
    node(...C, 240, 84, 'APP', 'decision', seg(u, .75, 1.0));
    burst(B[0], B[1], seg(u, 1.15, 1.85), 30, 190, 3);
    if (u > 1.15) { g.save(); g.globalAlpha = .9; cross(B[0] + 120, B[1] - 42, seg(u, 1.2, 1.45), 18); g.restore(); }
    // reroute under the cloud: sensor → chip → app
    const D = [960, 760];
    polyline([[A[0], A[1] + 42], [A[0], D[1]], [D[0] - 120, D[1]]], seg(u, 1.5, 2.0), V, 3);
    polyline([[D[0] + 120, D[1]], [C[0], D[1]], [C[0], C[1] + 42]], seg(u, 2.1, 2.5), V, 3);
    node(...D, 240, 84, 'ON-CHIP NPU', '3 ms', seg(u, 1.9, 2.2), u > 2.1 ? .8 : 0);
    wipeText('It runs on the chip itself.', 960, 930, '600 46px Inter', oCub(seg(u, 1.15, 1.85)), ['chip']);
  },
  texts: [['no', 'And no —', .55, 4.3, [700, 200, 1220, 320]], ['s3', 'It runs on the chip itself.', 1.3, 4.3, [600, 890, 1320, 950]]],
  ev: [[.2, 'tick'], [.4, 'pop'], [.6, 'pop'], [.8, 'pop'], [1.15, 'burst'], [1.5, 'line'], [2.0, 'pop'], [1.3, 'wipe']],
};

// 4 — line draws, "This is edge AI."
const s4 = {
  dur: 3.0, trans: { type: 'blur', h: .3 },
  draw(u) {
    stage();
    const e = polyline([[480, 600], [1440, 600]], oQuint(seg(u, .05, .6)), vA(.9), 3);
    if (u < .7 && e) spark(e[0], e[1], 1, 8);
    wipeText('This is', 720, 540, '600 84px Inter', oCub(seg(u, .3, .8)));
    riseText('edge AI.', 1135, 540, '800 108px Inter', u, .55, 1e9, V, 36);
  },
  texts: [['s4', 'This is edge AI.', .35, 2.85, [480, 440, 1440, 560]]],
  ev: [[.05, 'line'], [.55, 'land']],
};

// 5 — graph editor: a dragged handle reshapes the curve
const s5 = {
  dur: 4.4, trans: { type: 'push', h: .35 },
  draw(u) {
    stage();
    wipeText('Instead of hand-tuning every threshold', 960, 210, '700 60px Inter', oCub(seg(u, .15, 1.2)), ['threshold']);
    const k = oCub(seg(u, .2, .7)), X = 560, Y = 300 + (1 - k) * 60, W = 800, H = 560;
    g.save(); g.globalAlpha = k;
    panel(X, Y, W, H, { title: 'graph editor', right: 'sensor gain' });
    const gx = X + 80, gy = Y + 110, gw = W - 160, gh = H - 190;
    g.strokeStyle = inkA(.08); for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(gx + i * gw / 8, gy); g.lineTo(gx + i * gw / 8, gy + gh); g.stroke(); g.beginPath(); g.moveTo(gx, gy + i * gh / 8); g.lineTo(gx + gw, gy + i * gh / 8); g.stroke(); }
    const d = ioCub(seg(u, 1.1, 2.7));
    const h1 = [lerp(.15, .62, d), lerp(.05, .02, d)], h2 = [lerp(.85, .38, d), lerp(.95, 1.0, d)];
    const P = [[0, 0], h1, h2, [1, 1]].map(([a, b]) => [gx + a * gw, gy + gh - b * gh]);
    g.strokeStyle = vA(.35); g.lineWidth = 1.5; g.beginPath(); g.moveTo(...P[0]); g.lineTo(...P[1]); g.moveTo(...P[3]); g.lineTo(...P[2]); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(...P[0]); g.bezierCurveTo(...P[1], ...P[2], ...P[3]); g.stroke();
    for (const p of [P[1], P[2]]) { g.fillStyle = '#fff'; g.strokeStyle = V; g.lineWidth = 2.5; g.beginPath(); g.arc(p[0], p[1], 9, 0, 7); g.fill(); g.stroke(); }
    const run = (u * .45) % 1; const [rx, ry] = bez(P, run); spark(rx, ry, 1, 7);
    // cursor dragging the second handle
    if (u > .9 && u < 3.2) { const [cx, cy] = P[2]; g.save(); g.translate(cx + 6, cy + 6); g.fillStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 26); g.lineTo(7, 19); g.lineTo(13, 31); g.lineTo(18, 29); g.lineTo(12, 17); g.lineTo(21, 17); g.closePath(); g.fill(); g.restore(); }
    txt(`threshold ${lerp(.42, .67, d).toFixed(2)}`, X + W - 30, Y + H - 34, '600 18px Mono', V, 'right');
    g.restore();
  },
  texts: [['s5', 'Instead of hand-tuning every threshold', .2, 4.2, [300, 150, 1620, 230]]],
  ev: [[.15, 'wipe'], [1.1, 'drag'], [2.7, 'tick']],
};

// 6 — headline + prompt box typing
const P6 = '> 10,000 photos of good solder joints';
const s6 = {
  dur: 4.6, trans: { type: 'zoom', h: .35 },
  draw(u) {
    stage();
    riseText('you train it on examples', 960, 380, '800 84px Inter', u, .2, 1e9, INK, 28, .02);
    const k = oBack(seg(u, .55, .9), 1.1), W = lerp(40, 1100, k), H = lerp(10, 150, oCub(seg(u, .6, .9)));
    panel(960 - W / 2, 560 - H / 2 + 40, W, H, { r: 12 });
    if (k < .95) return;
    txt('PROMPT', 440, 548, '600 16px Mono', INK2);
    txt('npu-trainer', 1480, 548, '500 16px Mono', V, 'right');
    const s = typed(P6, u, .8, 22), F = '500 40px Mono';
    txt(s.slice(0, 1), 440, 640, F, V); txt(s.slice(1), 440 + width('>', F), 640, F, INK);
    caret(446 + width(s, F), 646, 44, u);
  },
  texts: [['s6', 'you train it on examples', .45, 4.4, [460, 300, 1460, 400]], ['p6', P6, .8, 4.4, [430, 600, 1490, 660]]],
  ev: [[.2, 'tick'], [.55, 'whoosh'], ...keys(.8, P6.length, 22)],
};

// 7 — terminal on a 3D floor, then kinetic glitch type + wireframe chip
const P7 = '> spot a cracked joint in one frame';
function quad(x, y, w, h, cam, z) {
  // affine map of a flat panel standing on the floor
  const a = proj(x, y, z, cam), b = proj(x + w, y, z, cam), c = proj(x, y + h, z, cam);
  g.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (c[0] - a[0]) / h, (c[1] - a[1]) / h, a[0], a[1]);
}
const s7 = {
  dur: 6.2, trans: { type: 'glitch', h: .2 },
  draw(u) {
    stage({ grid: .3 });
    const push = ioCub(seg(u, 3.2, 5.6));
    const cam = { x: lerp(0, 60, push), y: lerp(-300, -160, push), z: lerp(-820, -420, push), pitch: lerp(.16, .1, push), yaw: lerp(-.05, .04, push), f: 1100 };
    floorGrid(cam, 320, 1);
    wipeText('For example:', 600, 250, '700 64px Inter', oCub(seg(u, .1, .7)), ['example:']);
    // terminal standing on the floor
    const ta = 1 - seg(u, 3.0, 3.5);
    if (ta > 0) {
      g.save(); g.globalAlpha = ta; quad(-520, -40, 1040, 320, cam, 400);
      panel(0, 0, 1040, 320, { title: 'terminal', right: 'edge-cam' });
      const s = typed(P7, u, .8, 20), F = '500 36px Mono';
      txt(s.slice(0, 1), 36, 150, F, V); txt(s.slice(1), 36 + width('>', F), 150, F, INK);
      caret(42 + width(s, F), 156, 40, u);
      txt('$ model: joint-cnn-int8.tflite   ram: 312 kB', 36, 270, '500 18px Mono', MUTE);
      g.restore();
    }
    // wireframe chip with pins
    const ka = seg(u, 2.9, 3.4);
    if (ka > 0) {
      g.save(); g.globalAlpha = ka; const rot = u * .7;
      const P = wireBox(980, 40, 1150, 160, 30, 160, rot, cam, vA(.85), 2);
      for (let i = -3; i <= 3; i++) wireBox(980 + Math.cos(rot) * i * 40, 40, 1150 + Math.sin(rot) * i * 40, 6, 22, 6, rot, cam, vA(.5), 1.5);
      g.restore();
      g.save(); g.globalAlpha = ka * .8; wireBox(-700, -160, 1500, 70, 70, 70, -u * .9, cam, inkA(.35), 1.5); g.restore();
    }
    // kinetic type with glitch slices
    const kk = seg(u, 3.1, 3.6);
    if (kk > 0) {
      const lines = [['spot a cracked joint', INK], ['in one frame', V]];
      lines.forEach(([s, col], i) => {
        const y = 470 + i * 120, F = '800 104px Inter', x = 960 - width(s, F) / 2 + (1 - oCub(seg(u, 3.1 + i * .12, 3.6 + i * .12))) * 220;
        const gl = (u > 3.55 && u < 3.75) || (u > 4.9 && u < 5.0) ? 1 : 0;
        g.save(); g.globalAlpha = seg(u, 3.1 + i * .12, 3.4 + i * .12);
        if (gl) { txt(s, x - 10, y, F, 'rgba(236,72,153,.6)'); txt(s, x + 10, y, F, 'rgba(56,189,248,.6)'); }
        txt(s, x, y, F, col, 'left', 26);
        if (gl) for (let j = 0; j < 5; j++) { const sy = y - 90 + hash(j + Math.floor(u * 30)) * 100; g.drawImage(g.canvas, 0, sy, 1920, 12, (hash(j) - .5) * 60, sy, 1920, 12); }
        g.restore();
      });
      polyline([[560, 640], [1360, 640]], oCub(seg(u, 3.5, 4.0)), V, 4);
    }
  },
  texts: [['ex', 'For example:', .15, 3.0, [300, 190, 900, 270]], ['p7', P7, .8, 6.0, [300, 380, 1620, 720]]],
  ev: [[.1, 'wipe'], ...keys(.8, P7.length, 20), [2.9, 'whoosh'], [3.1, 'riser'], [3.55, 'glitch'], [4.9, 'glitch']],
};

// 8 — slam on violet
const s8 = {
  dur: 2.4, trans: { type: 'collapse', h: .35, rect: [430, 500, 260, 120] },
  draw(u) {
    g.fillStyle = V; g.fillRect(-100, -100, 2120, 1280);
    const r = g.createRadialGradient(960, 460, 0, 960, 460, 1100); r.addColorStop(0, 'rgba(196,170,255,.45)'); r.addColorStop(1, 'rgba(46,16,101,.45)');
    g.fillStyle = r; g.fillRect(-100, -100, 2120, 1280);
    const sh = (1 - seg(u, 0, .35)) * 16; g.save(); g.translate((hash(Math.floor(u * 60)) - .5) * sh, (hash(Math.floor(u * 60) + 3) - .5) * sh);
    const s = lerp(1.4, 1, oBack(seg(u, 0, .18), 2.2));
    g.save(); g.translate(960, 560); g.scale(s, s); txt('IN 3 ms.', 0, 110, '300px Black', '#ffffff', 'center', 40, 'rgba(255,255,255,.35)'); g.restore();
    const lk = seg(u, .3, .6);
    g.save(); g.globalAlpha = lk;
    txt('LATENCY', 130, 150, '700 22px Mono', '#fff'); txt('ON-DEVICE · NO NETWORK', 130, 182, '500 20px Mono', 'rgba(255,255,255,.7)');
    txt('INT8 · 312 kB', 1790, 150, '700 22px Mono', '#fff', 'right'); txt('POWER: 40 mW', 1790, 182, '500 20px Mono', 'rgba(255,255,255,.7)', 'right');
    g.restore();
    cornerTicks(lk, 'rgba(255,255,255,.8)');
    g.restore();
  },
  texts: [['s8', 'IN 3 ms.', .05, 2.3, [420, 420, 1500, 700]]],
  ev: [[0, 'slam']],
};

// 9 — the data never leaves the board: L-line to a crossed upload path
const s9 = {
  dur: 4.2, trans: { type: 'whip', h: .3 },
  draw(u) {
    stage();
    wipeText('The data never leaves the board.', 960, 250, '700 64px Inter', oCub(seg(u, .2, 1.2)), ['board.']);
    node(560, 560, 260, 120, 'BOARD', 'mcu + npu', 1, .6);
    polyline([[690, 560], [1100, 560], [1100, 460], [1250, 460]], seg(u, .7, 1.3), inkA(.45), 2, [8, 8]);
    // file icon
    const fk = seg(u, .9, 1.2);
    if (fk > 0) {
      g.save(); g.globalAlpha = fk; g.translate(1360, 460);
      panel(-90, -100, 180, 200, { r: 6 }); g.fillStyle = inkA(.8); for (let i = 0; i < 7; i++) g.fillRect(-70 + i * 20, -80, 12, 18);
      txt('upload.bin', 0, 60, '600 18px Mono', INK, 'center'); txt('cloud', 0, 84, '500 14px Mono', MUTE, 'center');
      g.restore();
    }
    cross(1100, 510, seg(u, 1.4, 1.7), 24);
    txt('no round trip', 1100, 620, '500 18px Mono', `rgba(229,55,43,${seg(u, 1.6, 1.9)})`, 'center');
    // glowing L down into the decision LED
    const e = polyline([[560, 620], [560, 820], [780, 820]], oCub(seg(u, 1.8, 2.5)), V, 4);
    if (e && u < 2.55) spark(e[0], e[1], 1, 9);
    const led = seg(u, 2.45, 2.7);
    if (led > 0) { g.save(); g.shadowColor = V; g.shadowBlur = 50 * led; g.fillStyle = V; g.beginPath(); g.arc(830, 820, 22 * oBack(led), 0, 7); g.fill(); g.restore(); txt('decision', 880, 828, '600 22px Mono', INK); }
  },
  texts: [['s9', 'The data never leaves the board.', .3, 4.0, [400, 190, 1520, 270]]],
  ev: [[.2, 'wipe'], [.7, 'line'], [.9, 'pop'], [1.4, 'x'], [1.8, 'line'], [2.45, 'land']],
};

// 10 — code panel types; preview waits on the right
const CODE10 = [
  ['// model.c — runs on the NPU', MUTE], ['int8_t infer(const int8_t *x) {', INK], ['  acc = conv3x3(x, W1) + b1;', INK],
  ['  acc = relu(acc);', INK], ['  y   = dense(acc, W2) + b2;', INK], ['  return argmax(softmax(y));', V], ['}', INK],
];
export function codePanel(x, y, w, h, lines, chars, title = 'model.c') {
  panel(x, y, w, h, { title, right: 'C' });
  let c = chars;
  lines.forEach(([s, col], i) => {
    const ly = y + 110 + i * 46; txt(String(i + 1).padStart(2), x + 22, ly, '400 20px Mono', MUTE);
    if (c <= 0) return; txt(s.slice(0, c), x + 70, ly, '500 23px Mono', col); c -= s.length;
  });
}
const s10 = {
  dur: 4.0, trans: { type: 'iris', h: .4, rect: [1000, 300, 740, 560] },
  draw(u) {
    stage();
    wipeText('A neural net runs on the chip.', 960, 220, '700 62px Inter', oCub(seg(u, .15, 1.1)), ['chip.']);
    const k = oBack(seg(u, .2, .55), 1.1);
    g.save(); g.translate(lerp(-900, 0, k), 0); codePanel(180, 300, 760, 560, CODE10, Math.floor((u - .5) * 90)); g.restore();
    const k2 = oBack(seg(u, .35, .7), 1.1);
    g.save(); g.translate(lerp(900, 0, k2), 0); panel(1000, 300, 740, 560, { title: 'preview', right: 'idle' });
    g.strokeStyle = inkA(.06); for (let x = 1030; x < 1740; x += 40) { g.beginPath(); g.moveTo(x, 360); g.lineTo(x, 860); g.stroke(); }
    spark(1370, 600, .6 + .3 * Math.sin(u * 5), 8); g.restore();
  },
  texts: [['s10', 'A neural net runs on the chip.', .25, 3.9, [420, 160, 1500, 240]], ['c10', CODE10.map((l) => l[0]).join(' '), .5, 3.9, [180, 300, 940, 860], true]],
  ev: [[.15, 'wipe'], [.2, 'slide'], [.35, 'slide'], ...Array.from({ length: 14 }, (_, i) => [.5 + i * .14, 'tick'])],
};

export const SCENES1 = [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10];
