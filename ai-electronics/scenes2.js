// Scenes 11–20.
import {
  g, BG, INK, INK2, MUTE, V, VD, RED, vA, inkA, cl, seg, lerp, oCub, oQuint, ioCub, oBack, hash, bez,
  stage, txt, width, riseText, wipeText, typed, caret, rr, panel, node, cornerTicks, spark, comet, burst, flare,
  polyline, arrow, cross, marker, check, checkbox, morph, easeGraph,
} from './lib.js';
import { keys, codePanel } from './scenes1.js';

// 11 — big word + floating labels, rotating square, crosshair circle, axis, formula
const s11 = {
  dur: 4.6, trans: { type: 'push', h: .35 },
  draw(u) {
    stage();
    riseText('every decision is math', 960, 150, '800 72px Inter', u, .15, 1e9, INK, 26, .018);
    const X = 200, Y = 220, W = 1520, H = 700;
    panel(X, Y, W, H, { title: 'preview · scene 02', right: `t = ${(1.2 + u * .4).toFixed(2)} s` });
    const e = ioCub(seg(u, .3, 1.6));
    txt('SIGNAL', X + 90 + lerp(-60, 0, e), Y + 300, '900 176px Inter', INK, 'left', 30);
    const labels = [['the sensor,', X + 110, Y + 140, .6], ['the weights,', X + 620, Y + 140, .8], ['activations,', X + 1080, Y + 250, 1.0], ['the output', X + 760, Y + 420, 1.2]];
    for (const [s, x, y, t0] of labels) { const k = oBack(seg(u, t0, t0 + .3)); g.save(); g.globalAlpha = cl(k); txt(s, x, y + (1 - k) * 20, '700 34px Inter', s === 'the output' ? V : INK2, 'left', 12); g.restore(); }
    // rotating square with coordinates
    const sq = [X + 560, Y + 460], rot = e * Math.PI / 2 + u * .15;
    g.save(); g.translate(...sq); g.rotate(rot); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(-70, -70, 140, 140);
    g.strokeStyle = vA(.6); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.moveTo(0, -14); g.lineTo(0, 14); g.stroke(); g.restore();
    txt(`(${Math.round(330 + e * 40)}, 242)`, sq[0] + 90, sq[1] - 70, '500 16px Mono', INK2);
    // circle with crosshair
    const cc = [X + 1180, Y + 470];
    g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(cc[0], cc[1], 120, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * oCub(seg(u, .5, 1.4))); g.stroke();
    g.strokeStyle = vA(.8); g.lineWidth = 2; g.beginPath(); g.moveTo(cc[0] - 22, cc[1]); g.lineTo(cc[0] + 22, cc[1]); g.moveTo(cc[0], cc[1] - 22); g.lineTo(cc[0], cc[1] + 22); g.stroke();
    txt('(640, 380)', cc[0] + 30, cc[1] + 34, '500 16px Mono', V);
    // axis with ticks + moving marker
    const ay = Y + H - 70; g.fillStyle = inkA(.3); g.fillRect(X + 60, ay, W - 120, 2);
    for (let i = 0; i <= 16; i++) { const x = X + 60 + i * (W - 120) / 16; g.fillRect(x, ay, 1, i % 4 ? 8 : 16); if (i % 4 === 0) txt((i / 4).toFixed(1), x, ay + 36, '500 14px Mono', MUTE, 'center'); }
    spark(X + 60 + (W - 120) * cl(u / 4.4), ay, 1, 7);
    // formula
    const fk = seg(u, 1.6, 2.0);
    g.save(); g.globalAlpha = fk; txt('y = σ(W·x + b)', X + 90, Y + 590, 'italic 58px Serif', VD); g.restore();
  },
  texts: [['s11', 'every decision is math', .4, 4.4, [480, 80, 1440, 170]], ['f11', 'y = σ(W·x + b)', 1.7, 4.4, [290, 760, 700, 820]],
    ['l11', 'the sensor, the weights, activations, the output', .6, 4.4, [300, 320, 1500, 660], true]],
  ev: [[.15, 'tick'], [.3, 'whoosh'], [.6, 'pop'], [.8, 'pop'], [1.0, 'pop'], [1.2, 'pop'], [1.6, 'land']],
};

// 12 — frame strip slides; big outlined word behind
const TILES = ['conv 3×3', 'relu', 'pool', 'conv 3×3', 'relu', 'dense', 'softmax', 'int8', 'conv 1×1', 'relu', 'dense', 'int8'];
const s12 = {
  dur: 4.0, trans: { type: 'paper', h: .45 },
  draw(u) {
    stage();
    g.save(); g.font = '900 420px Inter'; g.textAlign = 'center'; g.strokeStyle = vA(.18); g.lineWidth = 3; g.strokeText('int8', 960 - u * 40, 1010); g.restore();
    wipeText('Then the math is compiled.', 960, 230, '700 66px Inter', oCub(seg(u, .15, 1.1)), ['compiled.']);
    const off = -u * 260 - 200 + (1 - oCub(seg(u, 0, .6))) * 900;
    TILES.forEach((s, i) => {
      const x = 120 + i * 300 + off, y = 400;
      if (x < -320 || x > 1960) return;
      panel(x, y, 270, 330, { r: 10 });
      txt(`frame ${String(31 + i).padStart(4, '0')}`, x + 18, y + 32, '500 14px Mono', MUTE);
      for (let b = 0; b < 9; b++) { const hh = 30 + hash(i * 9 + b) * 150; g.fillStyle = s === 'int8' ? vA(.85) : inkA(.18 + .06 * (b % 3)); g.fillRect(x + 22 + b * 26, y + 250 - hh, 18, hh); }
      txt(s, x + 18, y + 300, '700 24px Mono', s === 'int8' ? V : INK);
    });
    // playhead counter
    txt(`frame ${String(31 + Math.floor(u * 6)).padStart(4, '0')} / 0042`, 960, 840, '600 22px Mono', V, 'center');
  },
  texts: [['s12', 'Then the math is compiled.', .25, 3.8, [540, 170, 1380, 250]]],
  ev: [[.15, 'wipe'], [0, 'whoosh'], ...Array.from({ length: 8 }, (_, i) => [.6 + i * .4, 'tick'])],
};

// ---- paper forms ----
function paper(title, sub1, sub2, no) {
  g.fillStyle = '#FBFAF7'; g.fillRect(-100, -100, 2120, 2400);
  g.strokeStyle = inkA(.05); g.lineWidth = 1; for (let y = 300; y < 1500; y += 56) { g.beginPath(); g.moveTo(120, y + .5); g.lineTo(1800, y + .5); g.stroke(); }
  g.fillStyle = '#18141F'; g.fillRect(120, 120, 1680, 120);
  txt(title, 160, 208, '76px Black', '#F6F5FA');
  const tx = 160 + width(title, '76px Black') + 60;
  txt(sub1, tx, 172, '700 20px Mono', 'rgba(246,245,250,.9)'); txt(sub2, tx, 204, '500 17px Mono', 'rgba(246,245,250,.55)');
  txt(no, 1760, 192, '700 22px Mono', 'rgba(246,245,250,.85)', 'right');
}
function box(x, y, w, label, k, hot = 0) {
  if (k <= 0) return; const s = oBack(k, 1.6);
  g.save(); g.translate(x + w / 2, y + 40); g.scale(s, s); g.globalAlpha *= cl(k * 3);
  rr(-w / 2, -40, w, 80, 6); g.fillStyle = hot ? V : '#fff'; g.fill(); g.strokeStyle = hot ? V : inkA(.5); g.lineWidth = 1.5; g.stroke();
  txt(label, 0, 12, '500 34px Mono', hot ? '#fff' : INK, 'center'); g.restore();
}
const s13 = {
  dur: 6.4, trans: { type: 'paperOut', h: .45 },
  draw(u) {
    // camera: starts close on the header, pulls out and drifts across the page
    const pull = ioCub(seg(u, .3, 2.0)), z = lerp(1.45, 1.0, pull), drift = seg(u, 2.0, 6.4);
    g.save(); g.translate(960, 540); g.scale(z * lerp(1, 1.03, drift), z * lerp(1, 1.03, drift)); g.rotate(lerp(-.012, -.02, drift));
    g.translate(-lerp(700, 960, pull) - drift * 20, -lerp(360, 540, pull));
    paper('FORM 2-B', 'DESIGN PIPELINE · EMBEDDED AI', 'REVISED EDITION — FOLLOW THE ARROWS', 'NO. 0042');
    txt('A.  CURRENT PROCESS', 160, 340, '700 20px Mono', inkA(.6)); txt('So instead of:', 700, 340, '500 26px Mono', INK2);
    box(160, 380, 300, 'sensor', seg(u, .5, .7)); arrow(480, 420, 570, 420, seg(u, .6, .8));
    box(590, 380, 280, 'cloud', seg(u, .7, .9)); arrow(890, 420, 980, 420, seg(u, .8, 1.0));
    box(1000, 380, 280, 'reply', seg(u, .9, 1.1));
    marker(130, 1320, 426, seg(u, 2.0, 2.4), 2);
    txt('B.  PROPOSED PROCESS', 160, 620, '700 20px Mono', inkA(.6)); txt("you're basically doing:", 700, 620, '500 26px Mono', `rgba(94,88,117,${seg(u, 2.5, 2.8)})`);
    box(160, 660, 300, 'sensor', seg(u, 2.6, 2.8)); arrow(480, 700, 570, 700, seg(u, 2.7, 2.9), vA(.8));
    box(590, 660, 280, 'NPU', seg(u, 2.85, 3.05)); arrow(890, 700, 980, 700, seg(u, 2.95, 3.15), vA(.8));
    box(1000, 660, 280, 'action', seg(u, 3.1, 3.3), 1);
    txt('SIGNED: ________________     DATE: today', 160, 960, '500 20px Mono', inkA(.45));
    g.restore();
  },
  texts: [['r1', 'sensor cloud reply', .7, 6.2, [160, 380, 1280, 460]], ['r2', 'sensor NPU action', 2.9, 6.2, [160, 660, 1280, 740]],
    ['f13', 'FORM 2-B', 0, 6.2, [160, 140, 520, 230], true]],
  ev: [[0, 'paper'], [.5, 'pop'], [.7, 'pop'], [.9, 'pop'], [2.0, 'strike'], [2.6, 'pop'], [2.85, 'pop'], [3.1, 'pop']],
};

// 14 — dictionary definition
const s14 = {
  dur: 5.6, trans: { type: 'zoom', h: .35 },
  draw(u) {
    stage({ grid: .6 });
    wipeText('Because a model is just numbers,', 960, 230, '700 60px Inter', oCub(seg(u, .15, 1.1)), ['numbers,']);
    const k = oCub(seg(u, .8, 1.3));
    g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 30);
    txt('(n.)', 560, 330, 'italic 30px Serif', INK2);
    txt('in·fer·ence', 560, 470, '150px Serif', INK, 'left', 18, vA(.25));
    g.restore();
    const l1 = seg(u, 1.3, 1.6), l2 = seg(u, 1.7, 2.0);
    g.save(); g.globalAlpha = l1; txt('1.  running a trained model on new data.', 570, 560, '40px Serif', INK); g.restore();
    g.save(); g.globalAlpha = l2; txt('2.  on a chip: local, in microseconds.', 570, 620, '40px Serif', INK); g.restore();
    g.save(); g.globalAlpha = seg(u, 2.2, 2.6); txt('Change the weights and every answer follows.', 600, 690, 'italic 34px Serif', V); txt('see also: edge AI', 570, 760, '500 18px Mono', MUTE); g.restore();
    polyline([[560, 505], [1360, 505]], oCub(seg(u, 1.0, 1.5)), inkA(.25), 1.5);
  },
  texts: [['s14', 'Because a model is just numbers,', .25, 5.4, [440, 170, 1480, 250]], ['w14', 'in·fer·ence', 1.0, 5.4, [560, 360, 1300, 480]],
    ['d1', '1. running a trained model on new data.', 1.4, 5.4, [570, 520, 1400, 570]], ['d2', '2. on a chip: local, in microseconds.', 1.8, 5.4, [570, 580, 1400, 630]],
    ['d3', 'Change the weights and every answer follows.', 2.3, 5.4, [600, 650, 1400, 700], true]],
  ev: [[.15, 'wipe'], [.8, 'paper'], [1.0, 'line'], [1.3, 'tick'], [1.7, 'tick']],
};

// 15 — "you can literally tell it:" + preview + command cards with diffs
const CMDS = [['Make it more sensitive.', '- threshold: 0.70', '+ threshold: 0.55'], ['Ignore the 50 Hz hum.', '+ notch(50, q=30)', '+ notch(100, q=30)'],
  ['Use half the power.', '- clock: 240 MHz', '+ clock: 120 MHz'], ['Check every 10 ms.', '- period: 50 ms', '+ period: 10 ms  # loop']];
const T15 = [1.0, 1.9, 2.8, 3.7];
const s15 = {
  dur: 7.0, trans: { type: 'glitch', h: .2 },
  draw(u) {
    stage();
    riseText('you can literally tell it:', 960, 150, '800 66px Inter', u, .15, 1e9, INK, 24, .018);
    // preview: LED morphs square → circle on a loop, timeline bar, ease inset, waveform
    const X = 160, Y = 230, W = 800, H = 640;
    panel(X, Y, W, H, { title: 'preview', right: 'loop' });
    const lt = (u % 2.4) / 2.4, e = ioCub(cl(lt / .75));
    morph(X + 300, Y + 300, 170, e, e * Math.PI / 2);
    g.strokeStyle = V; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 200; i++) { const x = X + 40 + i * (W - 80) / 200; const y = Y + 520 + Math.sin(i * .25 + u * 6) * 18 * (u > 1.9 ? .35 : 1) + (u > 1.9 ? 0 : Math.sin(i * 1.7) * 6); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    rr(X + W - 230, Y + 80, 190, 120, 8); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = inkA(.12); g.stroke();
    easeGraph(X + W - 210, Y + 100, 150, 80, (q) => (u > 1.0 ? ioCub(q) : q), cl(lt / .75), '');
    const by = Y + H - 50; g.fillStyle = inkA(.1); g.fillRect(X + 30, by, W - 60, 3); g.fillStyle = V; g.fillRect(X + 30, by, (W - 60) * lt, 3);
    // command cards
    CMDS.forEach(([c, a, b], i) => {
      const k = seg(u, T15[i], T15[i] + .3); if (k <= 0) return;
      const y = Y + i * 160, x = 1010 + (1 - oCub(k)) * 80;
      g.save(); g.globalAlpha = k; panel(x, y, 750, 140, { r: 10 });
      txt('›', x + 24, y + 52, '700 30px Mono', V); txt(`"${c}"`, x + 56, y + 52, '600 28px Mono', INK);
      const dk = seg(u, T15[i] + .35, T15[i] + .55);
      g.globalAlpha = k * dk; txt(a, x + 56, y + 92, '500 19px Mono', a[0] === '-' ? RED : V); txt(b, x + 56, y + 120, '500 19px Mono', V);
      g.restore();
    });
    // loop icon
    const lk = seg(u, 4.2, 4.6);
    if (lk > 0) { g.save(); g.translate(1385, 940); g.rotate(u * 2); g.strokeStyle = V; g.lineWidth = 4; g.globalAlpha = lk; g.beginPath(); g.arc(0, 0, 26, .3, Math.PI * 1.8); g.stroke(); g.restore(); txt('runs on the board, rebuilt in seconds', 1430, 950, '500 20px Mono', `rgba(94,88,117,${lk})`); }
  },
  texts: [['s15', 'you can literally tell it:', .35, 6.8, [500, 80, 1420, 170]],
    ...CMDS.map(([c], i) => [`c${i}`, c, T15[i] + .1, 6.8, [1010, 230 + i * 160, 1760, 300 + i * 160]]),
    ['d15', CMDS.map((c) => c[1] + c[2]).join(' '), 1.4, 6.8, [1010, 230, 1760, 870], true], ['lp', 'runs on the board, rebuilt in seconds', 4.2, 6.8, [1350, 910, 1900, 970], true]],
  ev: [[.15, 'tick'], ...T15.map((t) => [t, 'card']), ...T15.map((t) => [t + .35, 'tick']), [4.2, 'land']],
};

// 16 — hundreds of rules collapse into one
const s16 = {
  dur: 4.4, trans: { type: 'paper', h: .45 },
  draw(u) {
    stage();
    wipeText('Instead of writing hundreds of if-rules.', 960, 210, '700 58px Inter', oCub(seg(u, .15, 1.2)), ['if-rules.']);
    const X = 260, Y = 290, W = 1400, H = 600;
    panel(X, Y, W, H, { title: 'rules.c', right: '1,204 lines' });
    const cols = 46, rows = 14, cx = 960, cy = Y + 330, col = seg(u, 2.6, 3.6);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, t0 = .3 + hash(i) * 1.6, k = seg(u, t0, t0 + .15); if (k <= 0) continue;
      const hot = r === 7 && c === 23;
      const x0 = X + 50 + c * (W - 100) / (cols - 1), y0 = Y + 100 + r * 32;
      const ck = hot ? 0 : ioCub(cl(col * 1.3 - hash(i + 7) * .3));
      const x = lerp(x0, cx, ck), y = lerp(y0, cy, ck);
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.globalAlpha = k * (1 - ck * .9);
      const s = hot ? 9 + 6 * seg(u, 3.4, 3.8) : 5; g.fillStyle = hot ? V : inkA(.55);
      if (hot) { g.shadowColor = V; g.shadowBlur = 24; } g.fillRect(-s, -s, s * 2, s * 2); g.restore();
    }
    txt('1 model', cx, cy + 70, '700 24px Mono', `rgba(124,58,237,${seg(u, 3.5, 3.8)})`, 'center');
  },
  texts: [['s16', 'Instead of writing hundreds of if-rules.', .25, 4.2, [300, 150, 1620, 230]]],
  ev: [[.15, 'wipe'], ...Array.from({ length: 16 }, (_, i) => [.3 + i * .1, 'tick']), [2.6, 'whoosh'], [3.5, 'land']],
};

// 17 — FORM 9 questionnaire: crossed answer, then scroll to the checklist
const ITEMS = ['anomaly detection', 'keyword spotting', 'predictive maintenance', 'smart sensors'];
const T17 = [5.0, 5.3, 5.6, 5.9];
const s17 = {
  dur: 9.0, trans: { type: 'paperOut', h: .45 },
  draw(u) {
    const sc = ioCub(seg(u, 4.0, 4.8));
    g.save(); g.translate(0, -sc * 520); g.translate(960, 540); g.rotate(-.01); g.scale(1.02, 1.02); g.translate(-960, -540);
    paper('FORM 9', 'EXIT QUESTIONNAIRE', 'ONE ANSWER PER QUESTION', 'NO. 0043');
    txt('1.  QUESTION', 160, 340, '700 20px Mono', inkA(.6));
    g.save(); g.globalAlpha = seg(u, .4, .7); txt('Does this replace engineers?', 200, 430, '500 52px Mono', INK); g.restore();
    [['YES', 260], ['NO', 600], ['NOT REALLY', 940]].forEach(([s, x], i) => {
      const k = seg(u, 1.0 + i * .12, 1.2 + i * .12); g.save(); g.globalAlpha = k;
      g.strokeStyle = inkA(.6); g.lineWidth = 2; g.strokeRect(x, 500, 30, 30); txt(s, x + 48, 525, '600 28px Mono', s === 'NOT REALLY' ? V : INK2); g.restore();
    });
    cross(955, 515, seg(u, 2.2, 2.5), 13, V);
    txt('2.  EXCEPTIONS', 160, 820, '700 20px Mono', inkA(.6));
    g.save(); g.globalAlpha = seg(u, 4.5, 4.8); txt('But for certain jobs:', 200, 900, '500 48px Mono', INK); g.restore();
    ITEMS.forEach((s, i) => {
      const k = seg(u, T17[i], T17[i] + .2); if (k <= 0) return; const y = 960 + i * 72;
      g.save(); g.globalAlpha = k; checkbox(220, y, seg(u, T17[i] + .1, T17[i] + .35), 32); txt(s, 280, y + 26, '500 32px Mono', INK); g.restore();
    });
    txt('— the rest still needs you.', 200, 1300, 'italic 34px Serif', `rgba(94,88,117,${seg(u, 6.6, 7.0)})`);
    g.restore();
  },
  texts: [['q', 'Does this replace engineers?', .5, 4.0, [200, 380, 1200, 450]], ['a', 'YES NO NOT REALLY', 1.3, 4.0, [260, 490, 1250, 540]],
    ['b', 'But for certain jobs:', 4.85, 8.8, [200, 340, 900, 400]], ...ITEMS.map((s, i) => [`i${i}`, s, T17[i] + .1, 8.8, [220, 440 + i * 72, 900, 480 + i * 72]]),
    ['rest', 'the rest still needs you.', 6.7, 8.8, [200, 740, 800, 790], true]],
  ev: [[0, 'paper'], [1.0, 'tick'], [1.12, 'tick'], [1.24, 'tick'], [2.2, 'x'], [4.0, 'whoosh'], ...T17.map((t) => [t + .1, 'check'])],
};

// 18 — arc from "sensor" to "decision" with a travelling spark
const s18 = {
  dur: 4.4, trans: { type: 'flash', h: .25 },
  draw(u) {
    stage();
    wipeText('you can go from a sensor to a decision', 960, 230, '700 60px Inter', oCub(seg(u, .15, 1.2)), ['decision']);
    const A = [440, 760], B = [1460, 600], P = [A, [600, 260], [1200, 240], B];
    g.save(); g.strokeStyle = inkA(.5); g.lineWidth = 2.5; g.beginPath(); g.moveTo(...A);
    const k = ioCub(seg(u, .7, 2.2)); for (let i = 1; i <= 60; i++) { const q = i / 60 * k; g.lineTo(...bez(P, q)); } g.stroke(); g.restore();
    if (u > .7 && u < 2.25) { const [x, y] = bez(P, k); spark(x, y, 1, 10); }
    for (const r of [28, 46]) { g.strokeStyle = inkA(.5); g.lineWidth = 2; g.beginPath(); g.arc(A[0], A[1], r * oBack(seg(u, .3, .6)), 0, 7); g.stroke(); }
    g.fillStyle = INK; g.beginPath(); g.arc(A[0], A[1], 10, 0, 7); g.fill();
    txt('sensor', A[0], A[1] + 90, '700 30px Inter', INK, 'center');
    const bk = seg(u, 2.1, 2.4);
    if (bk > 0) { g.save(); g.globalAlpha = bk; panel(B[0] - 40, B[1] - 70, 300, 140, { border: vA(.7) }); txt('decision', B[0] + 110, B[1] + 12, '700 34px Inter', V, 'center', 16); g.restore(); }
    burst(B[0] - 40, B[1], seg(u, 2.2, 2.9), 22, 140, 9);
  },
  texts: [['s18', 'you can go from a sensor to a decision', .25, 4.3, [320, 170, 1600, 250]]],
  ev: [[.15, 'wipe'], [.3, 'pop'], [.7, 'whoosh'], [2.2, 'burst']],
};

// 19 — big glowing gradient word
const s19 = {
  dur: 3.2, trans: { type: 'collapse', h: .35, rect: [950, 530, 20, 20] },
  draw(u) {
    stage({ grid: .5 });
    const k = oQuint(seg(u, .05, .6)), s = lerp(1.25, 1, k);
    g.save(); g.translate(960, 560); g.scale(s, s); g.globalAlpha = k;
    if (k < 1) g.filter = `blur(${(1 - k) * 14}px)`;
    const gr = g.createLinearGradient(-700, 0, 700, 0); gr.addColorStop(0, VD); gr.addColorStop(.5, V); gr.addColorStop(1, '#C084FC');
    txt('PRETTY SMART.', 0, 70, '176px Black', gr, 'center', 50, vA(.55));
    g.restore(); g.filter = 'none';
    const sx = lerp(260, 1660, ioCub(seg(u, .5, 1.6)));
    flare(sx, 500, seg(u, .5, .7) * (1 - seg(u, 1.4, 1.7)));
    if (u > .5 && u < 1.7) spark(sx, 500, 1, 10);
  },
  texts: [['s19', 'PRETTY SMART.', .35, 3.0, [180, 430, 1740, 650]]],
  ev: [[.05, 'slam2'], [.5, 'flare']],
};

// 20 — end: corner brackets and one breathing spark
const s20 = {
  dur: 3.0, trans: null,
  draw(u) {
    stage({ grid: .35 });
    g.save(); cornerTicks(seg(u, .1, .5), inkA(.45), 140, 36, 2); g.restore();
    spark(960, 540, (.7 + .3 * Math.sin(u * 4)) * (1 - seg(u, 2.4, 3.0)), lerp(8, 12, seg(u, 0, 1)));
    txt('AI × ELECTRONICS', 960, 940, '600 18px Mono', `rgba(94,88,117,${seg(u, .5, 1.0) * (1 - seg(u, 2.4, 3.0))})`, 'center');
  },
  texts: [['end', 'AI × ELECTRONICS', .6, 2.4, [800, 910, 1120, 950], true]],
  ev: [[0, 'ding']],
};

export const SCENES2 = [s11, s12, s13, s14, s15, s16, s17, s18, s19, s20];
