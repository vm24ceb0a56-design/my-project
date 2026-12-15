// Scenes 8–13: 3D terminal → word slam → the data never leaves → code → preview → compiled + flashed.
import {
  g, INK, INK2, MUTE, V, V2, HOT, vA, wA, cl, seg, lerp, oCub, ioCub, oBack, hash, mixC, follow, offsets,
  stage, txt, heat, slab, rr, panel, drawBox, node, spark, flare, laser, burst, glare, polyline, cross,
  proj, quad, floorGrid, wireBox, keys,
} from './lib.js';
import { H_FONT } from './scenes_a.js';

// 8 — terminal standing on a 3D floor. The camera flies in, then trails the write head line by line
//     (snapping back with motion echoes at each new line), then pulls back to reveal wireframe blocks.
const L8 = ['> "Spot a cracked solder joint', 'in one frame, on a 40 mW chip,', 'with no network, and flag', 'the board on the line."'];
const ACC8 = ['cracked', 'one', 'frame,', '40', 'mW', 'no', 'network,', 'flag'];
const F8 = '500 44px Mono', CPS8 = 16, T8 = 1.7, GAP8 = .18;
const LT8 = L8.reduce((a, l, i) => [...a, i ? a[i - 1] + L8[i - 1].length / CPS8 + GAP8 : T8], []);
const PX = -620, PY = -80, PW = 1240, PH = 420, PZ = 400;
function head8(u) { // write head in world x
  let i = 0; while (i < L8.length - 1 && u >= LT8[i + 1]) i++;
  const n = Math.round(cl((u - LT8[i]) * CPS8, 0, L8[i].length));
  return PX + 60 + offsets(L8[i], F8)[n];
}
function cam8(u) {
  const fly = ioCub(seg(u, .5, 1.7)), fw = seg(u, 1.5, 2.2), pb = ioCub(seg(u, 7.9, 8.9));
  const fx = follow(head8, u, .55) * .85 * fw;
  return {
    x: lerp(lerp(1100, fx, fly), -320, pb), y: lerp(lerp(-760, -40, fly), -380, pb), z: lerp(lerp(-2700, -600, fly) + seg(u, 1.7, 7.8) * 120, -1650, pb),
    pitch: lerp(lerp(.34, .07, fly), .2, pb), yaw: lerp(lerp(.4, .03, fly) - fx / 9000, -.3, pb), f: 1100,
  };
}
const s8 = {
  dur: 9.6, trans: { type: 'glitch', h: .2 },
  mb: (u) => {
    if ((u > .5 && u < 1.7) || (u > 7.9 && u < 8.9)) return .06;
    const v = Math.abs(follow(head8, u, .55) - follow(head8, u - .04, .55));
    return v > 30 ? .05 : 0;
  },
  draw(u) {
    stage({ grid: .25 });
    const cam = cam8(u);
    floorGrid(cam, PY + PH, 1);
    const pb = seg(u, 7.6, 8.4);
    if (pb > 0) {
      g.save(); g.globalAlpha = pb;
      wireBox(1100, 40, 1100, 150, 150, 150, u * .5, cam, wA(.55)); wireBox(-1250, -260, 1500, 110, 110, 110, -u * .6, cam, wA(.4));
      wireBox(700, 200, 300, 60, 60, 60, u * .9, cam, vA(.8));
      g.restore();
      g.save(); g.globalAlpha = pb * .3; if (quad(-260, -620, 520, 200, cam, 1300)) { g.font = 'italic 200px Serif'; g.strokeStyle = INK; g.lineWidth = 2; g.strokeText('int8', 40, 170); } g.restore();
    }
    g.save(); g.globalAlpha = seg(u, .45, .9);
    if (quad(PX, PY, PW, PH, cam, PZ)) {
      panel(0, 0, PW, PH, { title: 'terminal', right: 'edge-cam · npu-m4' });
      L8.forEach((l, i) => heat(l, 60, 120 + i * 70, F8, u, LT8[i], { cps: CPS8, head: true, acc: ACC8 }));
      txt('$ model joint-cnn-int8.tflite   ram 312 kB   power 40 mW', 60, PH - 26, '500 16px Mono', MUTE);
      const sq = seg(u, 8.8, 9.1);
      if (sq > 0) { g.save(); g.shadowColor = V; g.shadowBlur = 60; g.fillStyle = mixC('#FFFFFF', V, sq); const s = 46 * oBack(sq); g.fillRect(640 - s / 2, 330 - s / 2, s, s); g.restore(); }
    }
    g.restore();
  },
  hud(u) {
    g.save(); g.globalAlpha = 1 - seg(u, 2.5, 2.9);
    heat('For example:', 300, 200, '700 54px Inter', u, .1, { cps: 24, acc: ['example:'] }); g.restore();
  },
  texts: [['ex', 'For example:', .1, 2.6, [300, 150, 700, 210]], ['p', L8.join(' '), T8, 9.6, [300, 300, 1620, 720]]],
  ev: [[.1, 'wipe'], [.5, 'whoosh'], ...L8.flatMap((l, i) => keys(LT8[i], l.length, CPS8)), ...LT8.slice(1).map((t) => [t - .05, 'whip']), [7.9, 'whoosh'], [8.8, 'land']],
};

// 9 — ↵ on violet, then a word-by-word slam with ghost blur between words
const WORDS = ['AND', 'THIS', 'IS', 'WHERE', 'IT', 'GETS', 'CRAZY.'], T9 = .35, DW = .27;
const s9 = {
  dur: 2.8, trans: { type: 'fade', h: .1 }, vig: .35,
  mb: (u) => (u > T9 && u < T9 + (WORDS.length - 1) * DW + .1 && (u - T9) % DW < .08 ? .05 : 0),
  draw(u) {
    g.fillStyle = V; g.fillRect(-100, -100, 2120, 1280);
    const r = g.createRadialGradient(960, 500, 0, 960, 500, 1100); r.addColorStop(0, 'rgba(205,180,255,.5)'); r.addColorStop(1, 'rgba(40,12,90,.55)');
    g.fillStyle = r; g.fillRect(-100, -100, 2120, 1280);
    const ink = '#140A2A';
    if (u < T9) {
      const s = lerp(1.3, 1, oBack(seg(u, 0, .15), 2)); g.save(); g.translate(960, 560); g.scale(s, s);
      g.strokeStyle = ink; g.lineWidth = 22; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(130, -150); g.lineTo(130, 40); g.lineTo(-150, 40); g.moveTo(-60, -50); g.lineTo(-150, 40); g.lineTo(-60, 130); g.stroke(); g.restore();
    } else {
      const w = Math.min(WORDS.length - 1, Math.floor((u - T9) / DW)), a = u - T9 - w * DW, s = lerp(1.22, 1, oCub(seg(a, 0, .12)));
      g.save(); g.translate(960, 560); g.scale(s, s); txt(WORDS[w], 0, 95, '270px Black', ink, 'center'); g.restore();
    }
    txt('LATENCY  3 ms', 120, 130, '700 20px Mono', 'rgba(255,255,255,.85)'); txt('ON-DEVICE · NO NETWORK', 1800, 130, '700 20px Mono', 'rgba(255,255,255,.85)', 'right');
  },
  texts: [['w', 'AND THIS IS WHERE IT GETS CRAZY.', T9, 2.8, [200, 380, 1720, 700], true]],
  ev: [[0, 'slam'], ...WORDS.map((_, i) => [T9 + i * DW, i === WORDS.length - 1 ? 'slam' : 'word'])],
};

// 10 — the data never leaves: a spark runs at the cloud, gets crossed out; a glowing L-line drops into the NPU
const s10 = {
  dur: 4.6, trans: { type: 'zoomThrough', h: .35, at: [1010, 780] },
  cam: (u) => ({ x: 960 + u * 10, z: lerp(1, 1.04, u / 4.6) }),
  draw(u) {
    stage();
    heat('The data never actually leaves the board.', 300, 230, H_FONT, u, .2, { cps: 34, acc: ['never', 'board.'] });
    node(550, 525, 260, 110, 'BOARD', 'mcu + npu', seg(u, .3, .8), .5);
    polyline([[680, 525], [1240, 525]], seg(u, .7, 1.0), wA(.35), 2);
    const sk = seg(u, 1.0, 1.5); if (sk > 0 && sk < 1) spark(lerp(680, 960, ioCub(sk)), 525, 1, 10);
    burst(960, 525, seg(u, 1.5, 2.2), 26, 170, 7);
    cross(960, 525, seg(u, 1.55, 1.85), 26);
    heat('no uplink', 960, 600, '600 20px Mono', u, 1.75, { cps: 30, align: 'center', acc: ['uplink'] });
    const fk = seg(u, .9, 1.2);
    if (fk > 0) {
      g.save(); g.globalAlpha = fk * (1 - .6 * seg(u, 1.6, 2.0)); g.translate(1360, 525);
      panel(-80, -90, 160, 180, { r: 6 }); g.fillStyle = wA(.6); for (let i = 0; i < 6; i++) g.fillRect(-62 + i * 21, -72, 12, 16);
      txt('upload.bin', 0, 46, '600 16px Mono', INK, 'center'); txt('cloud', 0, 68, '500 13px Mono', MUTE, 'center'); g.restore();
    }
    laser(550, 580, 550, 780, oCub(seg(u, 2.0, 2.3)), { w: 2.5 });
    laser(550, 780, 880, 780, oCub(seg(u, 2.3, 2.6)), { w: 2.5 });
    if (u > 2.6) spark(880, 780, .8, 8);
    drawBox(880, 740, 260, 80, seg(u, 2.5, 2.9), { r: 6, border: vA(.9) });
    if (u > 2.7) { g.save(); g.shadowColor = V; g.shadowBlur = 30; rr(880, 740, 260, 80, 6); g.strokeStyle = vA(.8); g.lineWidth = 2; g.stroke(); g.restore(); }
    heat('{ npu }', 1010, 792, '700 30px Mono', u, 2.75, { cps: 20, align: 'center', acc: ['npu'] });
  },
  texts: [['h', 'The data never actually leaves the board.', .2, 4.6, [300, 185, 1300, 245]], ['n', '{ npu }', 2.75, 4.6, [880, 740, 1140, 820], true],
    ['u', 'no uplink', 1.75, 4.6, [880, 580, 1040, 605], true]],
  ev: [[.2, 'wipe'], [.3, 'streak'], [.7, 'line'], [1.5, 'burst'], [1.55, 'x'], [2.0, 'laser'], [2.75, 'land']],
};

// 11 — heading whips in; panels draw with light streaks running round their borders; code types hot
export const CODE = [
  ['// model.c — runs on the NPU', MUTE], ['int8_t infer(const int8_t *x) {', INK], ['  acc = conv3x3(x, W1) + b1;', INK],
  ['  acc = relu(acc);', INK], ['  y   = dense(acc, W2) + b2;', INK], ['  return argmax(softmax(y));', V2], ['}', INK],
];
const CT = CODE.reduce((a, l, i) => [...a, i ? a[i - 1] + CODE[i - 1][0].length / 55 : 0], []);
function codeBody(u, t0) {
  CODE.forEach(([s, col], i) => {
    const y = 300 + 100 + i * 44; txt(String(i + 1).padStart(2), 182, y, '400 18px Mono', MUTE);
    heat(s, 230, y, '500 21px Mono', u, t0 + CT[i], { cps: 55, fin: col, cool: .4, glow: .6 });
  });
}
const HEAD11 = 'It runs the model itself as math.';
const s11 = {
  dur: 4.4, trans: { type: 'whip', h: .25, dir: -1 },
  mb: (u) => (u < .3 ? .06 : 0),
  draw(u) {
    stage();
    heat(HEAD11, 160 + lerp(500, 0, oCub(seg(u, 0, .3))), 230, H_FONT, u, .05, { cps: 32, acc: ['math.'] });
    drawBox(160, 300, 760, 520, seg(u, .3, 1.0), { title: 'model.c', right: 'C' });
    if (u > .9) codeBody(u, 1.0);
    drawBox(1000, 300, 760, 520, seg(u, .5, 1.2), { title: 'preview', right: 'idle' });
    if (u > 1.2) spark(1380, 560, .5 + .3 * Math.sin(u * 5), 8);
  },
  texts: [['h', HEAD11, .05, 4.4, [160, 185, 1000, 245]], ['c', CODE.map((l) => l[0]).join(' '), 1.0, 4.4, [160, 300, 920, 820], true]],
  ev: [[0, 'whoosh'], [.05, 'wipe'], [.3, 'streak'], [.5, 'streak'], ...Array.from({ length: 12 }, (_, i) => [1.0 + i * .14, 'tick'])],
};

// 12 — close on the preview: labels heat in, the panel glares; the camera pulls back to show code + preview + formula
const s12 = {
  dur: 9.4, trans: { type: 'defocus', h: .2 },
  cam: (u) => {
    const pb = ioCub(seg(u, 4.0, 4.8)), push = ioCub(seg(u, 2.0, 2.6));
    return { x: lerp(1380 + Math.sin(u * .7) * 14, 960, pb), y: lerp(565, 600, pb), z: lerp(lerp(1.5, 1.68, push), 1.0, pb), r: lerp(-.01, 0, pb) };
  },
  mb: (u) => (u > 4.0 && u < 4.8 ? .07 : 0),
  draw(u) {
    stage();
    heat(HEAD11, 160, 230, H_FONT, u, -9, { acc: ['math.'] });
    panel(160, 300, 760, 520, { title: 'model.c', right: 'C' }); codeBody(u, -9);
    g.save(); g.globalAlpha = .5 + .5 * Math.sin(u * 3); g.fillStyle = vA(.14); g.fillRect(162, 300 + 100 + 5 * 44 - 28, 756, 38); g.restore();
    panel(1000, 300, 760, 520, { title: 'preview', right: `t = ${(1.2 + u * .4).toFixed(2)} s` });
    heat('The input,', 1040, 380, '700 22px Inter', u, .2, { cps: 26 });
    slab('SIGNAL', 1040, 485, '100px Black', u, .4, { stagger: .06, depth: 6 });
    const sq = [1190, 655], rot = u * .6;
    g.save(); g.translate(...sq); g.rotate(rot); g.shadowColor = wA(.4); g.shadowBlur = 14; g.strokeStyle = u > 3.3 ? V2 : INK; g.lineWidth = 3; g.strokeRect(-50, -50, 100, 100);
    g.strokeStyle = vA(.8); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.moveTo(0, -12); g.lineTo(0, 12); g.stroke(); g.restore();
    heat('weights,', 1130, 748, '700 22px Inter', u, 1.2, { cps: 26, acc: ['weights,'] });
    const cc = [1560, 640];
    g.save(); g.shadowColor = wA(.4); g.shadowBlur = 14; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(cc[0], cc[1], 78, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * oCub(seg(u, .8, 1.6))); g.stroke(); g.restore();
    g.strokeStyle = vA(.9); g.lineWidth = 2; g.beginPath(); g.moveTo(cc[0] - 18, cc[1]); g.lineTo(cc[0] + 18, cc[1]); g.moveTo(cc[0], cc[1] - 18); g.lineTo(cc[0], cc[1] + 18); g.stroke();
    txt('(640, 380)', cc[0] + 24, cc[1] + 30, '500 14px Mono', V2);
    heat('activations,', 1560, 545, '700 22px Inter', u, 1.6, { cps: 26, acc: ['activations,'], align: 'center' });
    const ay = 790; g.fillStyle = wA(.3); g.fillRect(1030, ay, 700, 2);
    for (let i = 0; i <= 14; i++) g.fillRect(1030 + i * 50, ay, 1, i % 2 ? 6 : 12);
    spark(1030 + 700 * ((u * .22) % 1), ay, 1, 6);
    glare(1000, 300, 760, 520, seg(u, 2.7, 3.3));
    glare(1000, 300, 760, 520, seg(u, 6.9, 7.5));
    heat('— every decision is defined mathematically.', 160, 900, '700 40px Inter', u, 5.0, { cps: 34, acc: ['mathematically.'] });
    heat('y = σ(W·x + b)', 1100, 905, 'italic 50px Serif', u, 6.3, { cps: 18, fin: V2 });
  },
  texts: [['s', '— every decision is defined mathematically.', 5.0, 9.4, [160, 860, 960, 915]], ['f', 'y = σ(W·x + b)', 6.3, 9.4, [1100, 860, 1420, 915]],
    ['l', 'The input, SIGNAL weights, activations,', .2, 9.4, [1000, 300, 1760, 820], true]],
  ev: [[.2, 'tick'], [.4, 'slab'], [1.2, 'pop'], [1.6, 'pop'], [2.0, 'whoosh'], [2.7, 'glare'], [4.0, 'whoosh'], [5.0, 'wipe'], [6.3, 'land'], [6.9, 'glare']],
};

// 13 — outlined word fills in; camera pulls out to a film strip that whips past (layer by layer); lands on a chip that flashes violet
function tile(x0, u, j) {
  const y0 = 300; panel(x0, y0, 800, 460, { title: `layer ${String(j + 3).padStart(2, '0')}`, right: 'int8' });
  if (j === 2 && u > 3.9) {
    const k = seg(u, 4.9, 5.3), cx = x0 + 400, cy = y0 + 230;
    g.save(); g.shadowColor = V; g.shadowBlur = 70 * k; rr(cx - 90, cy - 90, 180, 180, 12); g.fillStyle = mixC('#0D0C18', V, k); g.fill(); g.strokeStyle = wA(.6); g.lineWidth = 2; g.stroke(); g.restore();
    g.fillStyle = wA(.5); for (let i = 0; i < 6; i++) { g.fillRect(cx - 75 + i * 28, cy - 112, 10, 18); g.fillRect(cx - 75 + i * 28, cy + 94, 10, 18); g.fillRect(cx - 112, cy - 75 + i * 28, 18, 10); g.fillRect(cx + 94, cy - 75 + i * 28, 18, 10); }
    g.fillStyle = k > .5 ? '#fff' : wA(.8); g.beginPath(); g.moveTo(cx + 12, cy - 52); g.lineTo(cx - 30, cy + 8); g.lineTo(cx - 2, cy + 8); g.lineTo(cx - 12, cy + 52); g.lineTo(cx + 30, cy - 8); g.lineTo(cx + 2, cy - 8); g.closePath(); g.fill();
    g.fillStyle = wA(.15); g.fillRect(x0 + 120, y0 + 410, 560, 4); g.fillStyle = V2; g.fillRect(x0 + 120, y0 + 410, 560 * seg(u, 4.4, 5.0), 4);
    txt(`flash ${Math.round(100 * seg(u, 4.4, 5.0))}%`, x0 + 680, y0 + 400, '500 14px Mono', V2, 'right');
    return;
  }
  const fill = j === 0 ? seg(u, 1.8, 2.5) : 1, F = '130px Black', w = 800;
  g.save(); g.font = F; g.textAlign = 'center'; g.strokeStyle = wA(.6); g.lineWidth = 2; g.strokeText('SIGNAL', x0 + w / 2, y0 + 220);
  if (fill > 0) { g.globalAlpha = fill; g.shadowColor = vA(1); g.shadowBlur = 40 * (1 - fill) + 10; g.fillStyle = mixC(HOT, INK, oCub(fill)); g.fillText('SIGNAL', x0 + w / 2, y0 + 220); }
  g.restore();
  g.save(); g.translate(x0 + 300, y0 + 340); g.rotate(.3 + j * .25); g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(-36, -36, 72, 72); g.restore();
  g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(x0 + 500, y0 + 340, 46, 0, 7); g.stroke();
}
const s13 = {
  dur: 7.2, trans: { type: 'glare', h: .3 },
  cam: (u) => ({ x: 960, y: 530, z: lerp(lerp(1, .5, ioCub(seg(u, 2.8, 3.4))), 1.05, ioCub(seg(u, 4.2, 4.9))) }),
  mb: (u) => (u > 2.8 && u < 4.9 ? .06 : 0),
  draw(u) {
    stage();
    g.save(); g.globalAlpha = 1 - seg(u, 3.2, 3.5);
    heat('Then that math is compiled', 560, 255, '700 52px Inter', u, .1, { cps: 26, acc: ['compiled'] }); g.restore();
    const off = -1800 * ioCub(seg(u, 3.3, 4.3));
    for (let j = -4; j <= 6; j++) {
      const x0 = 560 + j * 900 + off; if (x0 < -3000 || x0 > 4800) continue;
      if (j !== 0) { const a = seg(u, 2.7, 3.1); if (a <= 0) continue; g.save(); g.globalAlpha = a; tile(x0, u, j); g.restore(); } else tile(x0, u, j);
    }
  },
  hud(u) {
    heat('layer by layer', 960, 880, '700 46px Inter', u, 3.0, { cps: 24, align: 'center', acc: ['layer'] });
    heat('and flashed onto the chip.', 960, 950, '700 46px Inter', u, 4.15, { cps: 26, align: 'center', acc: ['chip.'] });
  },
  texts: [['h', 'Then that math is compiled', .1, 3.4, [560, 210, 1360, 265]], ['l', 'layer by layer', 3.0, 7.2, [800, 840, 1120, 890]],
    ['f', 'and flashed onto the chip.', 4.15, 7.2, [680, 910, 1240, 960]]],
  ev: [[.1, 'wipe'], [1.8, 'land'], [2.8, 'whoosh'], [3.3, 'whip'], [3.0, 'wipe'], [4.25, 'wipe'], [4.9, 'flare']],
};

export const SCENES_B = [s8, s9, s10, s11, s12, s13];
