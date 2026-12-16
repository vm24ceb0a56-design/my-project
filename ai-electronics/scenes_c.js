// Scenes 14–21: FORM 2-B → dictionary → "tell it" → rules fall → FORM 9 → arc → PRETTY SMART. → end.
import {
  g, INK, INK2, MUTE, V, V2, PINK, PAPER_INK, vA, wA, inkA, cl, seg, lerp, oCub, ioCub, oBack, hash, bez, mixC, follow,
  stage, txt, width, heat, slab, rr, panel, drawBox, cornerTicks, playerBar, spark, flare, laser, comet, burst,
  polyline, arrow, cross, marker, checkbox, morph, easeGraph, keys,
} from './lib.js';
import { H_FONT } from './scenes_a.js';

// ---- paper forms ----
function paper(title, sub1, sub2, no) {
  g.fillStyle = '#F3F1F6'; g.fillRect(-3000, -3000, 8000, 8000);
  g.strokeStyle = inkA(.05); g.lineWidth = 1; g.beginPath(); for (let y = 300; y < 1900; y += 56) { g.moveTo(120, y + .5); g.lineTo(1800, y + .5); } g.stroke();
  g.fillStyle = '#1A1624'; g.fillRect(120, 120, 1680, 120);
  txt(title, 160, 208, '76px Black', '#F3F1F6');
  const tx = 160 + width(title, '76px Black') + 60;
  txt(sub1, tx, 172, '700 20px Mono', 'rgba(243,241,246,.9)'); txt(sub2, tx, 204, '500 17px Mono', 'rgba(243,241,246,.55)');
  txt(no, 1760, 192, '700 22px Mono', 'rgba(243,241,246,.85)', 'right');
}
const P = { paper: true, fin: PAPER_INK };
function pbox(x, y, w, label, u, t0, hot = 0) {
  const k = seg(u, t0, t0 + .25); if (k <= 0) return;
  if (hot && u > t0 + .3) { rr(x, y, w, 80, 6); g.fillStyle = mixC('#F3F1F6', V, seg(u, t0 + .3, t0 + .6)); g.fill(); }
  polyline([[x, y], [x + w, y], [x + w, y + 80], [x, y + 80], [x, y]], oCub(k), inkA(.6), 1.5);
  heat(label, x + w / 2, y + 52, '500 32px Mono', u, t0 + .2, { ...P, cps: 14, align: 'center', fin: hot && u > t0 + .45 ? '#FFFFFF' : PAPER_INK });
}
const XA = [160, 500, 840, 1180], LA = ['sensor', 'cloud', 'server', 'reply'], TA = [1.0, 1.6, 2.2, 2.8];
const XB = [160, 500, 840], LB = ['sensor', 'NPU', 'action'], TB = [5.9, 6.4, 6.9];
function target14(u) {
  if (u < 1.0) return 620;
  if (u < 3.4) { let i = 0; while (i < 3 && u >= TA[i + 1]) i++; return XA[i] + 130; }
  if (u < 4.0) return 820;
  if (u < 5.2) return lerp(130, 1480, seg(u, 4.0, 5.2));
  if (u < 5.9) return 420;
  if (u < 7.4) { let i = 0; while (i < 2 && u >= TB[i + 1]) i++; return XB[i] + 130; }
  return 960;
}
const s14 = {
  dur: 10.6, trans: { type: 'defocus', h: .2 }, vig: .3,
  cam: (u) => {
    const s1 = ioCub(seg(u, .3, 1.0)), s2 = ioCub(seg(u, 5.2, 5.9)), s3 = ioCub(seg(u, 7.4, 7.9)), shake = u > 7.9 && u < 8.15 ? (hash(Math.floor(u * 60)) - .5) * 14 : 0;
    return {
      x: follow(target14, u, .55) + Math.sin(u * 1.3) * 7 + shake, y: lerp(lerp(lerp(260, 420, s1), 700, s2), 570, s3) + Math.sin(u * 1.7 + 1) * 5,
      z: lerp(lerp(lerp(lerp(1.6, 1.75, s1), 1.35, ioCub(seg(u, 3.4, 4.0))), 1.55, s2), .95, s3), r: Math.sin(u * .9) * .006 - .01,
    };
  },
  mb: (u) => ((u > 5.2 && u < 5.9) || (u > 7.4 && u < 7.9) ? .04 : 0),
  draw(u) {
    paper('FORM 2-B', 'DESIGN PIPELINE · EMBEDDED AI', 'REVISED EDITION — FOLLOW THE ARROWS', 'NO. 0042');
    txt('A.  CURRENT PROCESS', 160, 340, '700 20px Mono', inkA(.55));
    heat('So instead of:', 700, 340, '500 26px Mono', u, .6, { ...P, cps: 20 });
    LA.forEach((l, i) => { pbox(XA[i], 380, 260, l, u, TA[i]); if (i) arrow(XA[i] - 70, 420, XA[i] - 10, 420, seg(u, TA[i] - .1, TA[i] + .1)); });
    marker(130, 1480, 426, seg(u, 4.0, 5.2), 2);
    txt('B.  PROPOSED PROCESS', 160, 620, '700 20px Mono', inkA(.55));
    heat("you're basically doing:", 700, 620, '500 26px Mono', u, 5.5, { ...P, cps: 22 });
    LB.forEach((l, i) => { pbox(XB[i], 660, 260, l, u, TB[i], i === 2); if (i) arrow(XB[i] - 70, 700, XB[i] - 10, 700, seg(u, TB[i] - .1, TB[i] + .1), vA(.9)); });
    const sk = seg(u, 7.9, 8.12);
    if (sk > 0) {
      g.save(); g.translate(1420, 860); g.rotate(-.12); const s = lerp(1.9, 1, oBack(sk, 1.4)); g.scale(s, s); g.globalAlpha = cl(sk * 3) * .9;
      g.strokeStyle = V; g.lineWidth = 5; g.strokeRect(-250, -54, 500, 108); g.lineWidth = 2; g.strokeRect(-238, -42, 476, 84);
      txt('NO ROUND TRIP', 0, 17, '800 48px Mono', V, 'center'); g.restore();
    }
    txt('SIGNED: ________________     DATE: today', 160, 1000, '500 20px Mono', inkA(.4));
  },
  texts: [['a', 'So instead of: sensor cloud server reply', .6, 10.6, [160, 300, 1440, 460]], ['b', "you're basically doing: sensor NPU action", 5.5, 10.6, [160, 580, 1100, 740]],
    ['st', 'NO ROUND TRIP', 7.9, 10.6, [1170, 790, 1670, 930]], ['f', 'FORM 2-B', 0, 10.6, [160, 140, 520, 230], true]],
  ev: [[0, 'paper'], [.6, 'tick'], ...TA.map((t) => [t, 'pop']), ...LA.flatMap((l, i) => keys(TA[i] + .2, l.length, 14)), [4.0, 'strike'],
    [5.2, 'paper'], ...TB.map((t) => [t, 'pop']), ...LB.flatMap((l, i) => keys(TB[i] + .2, l.length, 14)), [7.4, 'whoosh'], [7.9, 'stamp']],
};

// 15 — dictionary entry: the head word cools from grey to violet, definitions write in
const s15 = {
  dur: 5.8, trans: { type: 'defocus', h: .15, glint: [420, 820] },
  cam: (u) => ({ x: 960 + u * 8, z: lerp(1, 1.04, u / 5.8) }),
  draw(u) {
    stage({ grid: .7 });
    heat('And because the model is just numbers,', 300, 200, H_FONT, u, .1, { cps: 34, acc: ['numbers,'] });
    g.save(); g.globalAlpha = seg(u, .5, .9); txt('(n.)', 300, 300, 'italic 32px Serif', INK2); txt('in·fer·ence', 300, 450, '160px Serif', wA(.3)); g.restore();
    heat('in·fer·ence', 300, 450, '160px Serif', u, 1.2, { cps: 14, fin: V2, glow: .8 });
    polyline([[300, 490], [1300, 490]], oCub(seg(u, 1.0, 1.5)), wA(.25), 1.5);
    heat('1.  running a trained model on new data.', 310, 560, '40px Serif', u, 1.4, { cps: 40 });
    heat('2.  on a chip: local, in microseconds.', 310, 620, '40px Serif', u, 2.2, { cps: 40 });
    heat('Change the weights and every answer follows.', 340, 690, 'italic 36px Serif', u, 3.1, { cps: 40, fin: V2 });
    heat('see also: edge AI', 310, 760, '500 18px Mono', u, 4.0, { cps: 30, fin: MUTE });
  },
  texts: [['h', 'And because the model is just numbers,', .1, 5.8, [300, 155, 1220, 215]], ['w', 'in·fer·ence', 1.2, 5.8, [300, 330, 1050, 460]],
    ['d1', '1. running a trained model on new data.', 1.4, 5.8, [310, 525, 1100, 575]], ['d2', '2. on a chip: local, in microseconds.', 2.2, 5.8, [310, 585, 1050, 635]],
    ['d3', 'Change the weights and every answer follows.', 3.1, 5.8, [340, 655, 1100, 700], true]],
  ev: [[.1, 'wipe'], [1.0, 'line'], [1.2, 'heat'], [1.4, 'wipe'], [2.2, 'wipe']],
};

// 16 — "you can literally tell it:" — each command card types in, and the preview changes to match
const CMDS = [['"Make it more sensitive."', '- threshold: 0.70', '+ threshold: 0.55'], ['"Ignore the 50 Hz hum."', '+ notch(50, q=30)', '+ notch(100, q=30)'],
  ['"Glow violet when it fires."', '- led: white', '+ led: violet'], ['"Loop it on every sample."', '- run: once', '+ run: forever']];
const T16 = [1.2, 3.2, 5.2, 7.2], DONE = T16.map((t, i) => t + .1 + CMDS[i][0].length / 26);
const s16 = {
  dur: 13.2, trans: { type: 'defocus', h: .15, glint: [1480, 520] },
  cam: (u) => ({ x: 960 + Math.sin(u * .35) * 18, y: 545, z: 1 + .025 * Math.sin(u * .5) }),
  draw(u) {
    stage();
    g.save(); g.globalAlpha = 1 - seg(u, 9.2, 9.4); heat('you can literally tell it:', 160, 200, H_FONT, u, .1, { cps: 30, acc: ['tell', 'it:'] }); g.restore();
    heat('And it retrains the underlying model.', 160, 200, H_FONT, u, 9.5, { cps: 32, acc: ['retrains', 'model.'] });
    const X = 160, Y = 260, Wd = 820, Hd = 600;
    drawBox(X, Y, Wd, Hd, seg(u, .2, .8), { title: 'preview', right: 'loop' });
    if (u > .6) {
      const lt = (u % 2.4) / 2.4, k = .5 - .5 * Math.cos(2 * Math.PI * lt), vi = seg(u, DONE[2] + .2, DONE[2] + .7);
      morph(X + 310, Y + 270, 190, k, k * Math.PI / 2, mixC('#F5F3FF', V, vi), vi > .5 ? vA(.9) : wA(.7));
      const sens = seg(u, DONE[0] + .2, DONE[0] + .6);
      rr(X + Wd - 210, Y + 70, 180, 120, 8); g.fillStyle = 'rgba(8,7,15,.8)'; g.fill(); g.strokeStyle = wA(.15); g.stroke();
      easeGraph(X + Wd - 190, Y + 88, 140, 84, (q) => lerp(q < .5 ? 0 : 1, ioCub(q), sens), lt);
      const clean = seg(u, DONE[1] + .2, DONE[1] + .6);
      g.strokeStyle = V2; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i <= 220; i++) { const x = X + 40 + i * (Wd - 80) / 220, y = Y + 480 + Math.sin(i * .2 + u * 5) * 20 + (1 - clean) * Math.sin(i * 1.9 + u * 40) * 12; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
      const by = Y + Hd - 50; g.fillStyle = wA(.12); g.fillRect(X + 30, by, Wd - 60, 3); g.fillStyle = V2; g.fillRect(X + 30, by, (Wd - 60) * lt, 3);
      for (let i = 0; i < 4; i++) { g.fillStyle = vA(.9); g.fillRect(X + 60 + i * 180, by - 6, 26, 15); }
    }
    CMDS.forEach(([c, a, b], i) => {
      const k = seg(u, T16[i] - .3, T16[i]); if (k <= 0) return;
      const y = Y + i * 150, x = 1020 + (1 - oCub(k)) * 60;
      drawBox(x, y, 760, 130, k, { r: 8 });
      txt('›', x + 22, y + 50, '700 28px Mono', V2);
      heat(c, x + 52, y + 50, '600 24px Mono', u, T16[i] + .1, { cps: 26, head: true });
      heat(a, x + 52, y + 88, '500 18px Mono', u, DONE[i] + .15, { cps: 40, fin: a[0] === '-' ? PINK : V2 });
      heat(b, x + 52, y + 114, '500 18px Mono', u, DONE[i] + .3, { cps: 40, fin: V2 });
    });
    const lk = seg(u, DONE[3] + .4, DONE[3] + .8);
    if (lk > 0) {
      g.save(); g.translate(570, 950); g.globalAlpha = lk; g.strokeStyle = wA(.6); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 32, 0, 7); g.stroke();
      g.rotate(u * 2.4); g.strokeStyle = V2; g.lineWidth = 5; g.shadowColor = V; g.shadowBlur = 20; g.beginPath(); g.arc(0, 0, 32, 0, 1.6); g.stroke(); g.restore();
      txt('runs on every sample', 620, 958, '500 18px Mono', `rgba(179,173,201,${lk})`);
    }
  },
  texts: [['h', 'you can literally tell it:', .1, 9.3, [160, 155, 760, 215]], ['h2', 'And it retrains the underlying model.', 9.5, 13.2, [160, 155, 1080, 215]],
    ...CMDS.map(([c], i) => [`c${i}`, c, T16[i] + .1, 13.2, [1020, 260 + i * 150, 1780, 330 + i * 150]]),
    ['d', CMDS.map((c) => c[1] + c[2]).join(' '), DONE[0], 13.2, [1020, 260, 1780, 860], true], ['lp', 'runs on every sample', DONE[3] + .4, 13.2, [530, 915, 900, 970], true]],
  ev: [[.1, 'wipe'], [.2, 'streak'], ...T16.flatMap((t, i) => [[t - .3, 'card'], ...keys(t + .1, CMDS[i][0].length, 26), [DONE[i] + .15, 'tick'], [DONE[i] + .3, 'tick']]),
    [DONE[2] + .2, 'flare'], [DONE[3] + .4, 'land'], [9.5, 'wipe']],
};

// 17 — a field of hundreds of rules scans in, one hot rule jumps around, then the whole field falls away
const COLS = 56, ROWS = 15;
const s17 = {
  dur: 4.6, trans: { type: 'glare', h: .3 },
  cam: (u) => ({ x: 960, y: 560, z: lerp(1.02, 1.08, u / 4.6) }),
  draw(u) {
    stage();
    heat('Instead of you hand-writing', 180, 200, H_FONT, u, .1, { cps: 32 });
    heat('hundreds of if-rules.', 180, 265, H_FONT, u, .7, { cps: 28, acc: ['if-rules.'] });
    const scan = lerp(140, 1820, oCub(seg(u, .2, 1.5)));
    g.save(); g.fillStyle = wA(.72); g.beginPath();
    const fall = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const i = r * COLS + c, x = 180 + c * 1560 / (COLS - 1), y = 330 + r * 560 / (ROWS - 1);
      if (x > scan - hash(i) * 60) continue;
      const td = 3.0 + hash(i * 3) * .8;
      if (u > td) { fall.push([x, y + 1900 * (u - td) ** 2, 1 - seg(u, td + .25, td + .6), i]); continue; }
      g.moveTo(x, y - 6); g.lineTo(x + 6, y); g.lineTo(x, y + 6); g.lineTo(x - 6, y); g.closePath();
    }
    g.fill();
    for (const [x, y, a, i] of fall) { if (a <= 0) continue; g.globalAlpha = a; g.save(); g.translate(x, y); g.rotate(Math.PI / 4 + (hash(i) - .5) * u * 2); g.fillRect(-4, -4, 8, 8); g.restore(); }
    g.restore();
    if (u < 1.55) laser(scan, 310, scan, 910, 1, { a: 1 - seg(u, 1.3, 1.55), head: false });
    if (u > 1.0 && u < 3.0) {
      const h = Math.floor(u / .35), c = Math.floor(hash(h * 7) * COLS), r = Math.floor(hash(h * 11) * ROWS);
      g.save(); g.translate(180 + c * 1560 / (COLS - 1), 330 + r * 560 / (ROWS - 1)); g.rotate(Math.PI / 4); g.shadowColor = V; g.shadowBlur = 24; g.fillStyle = V2; g.fillRect(-9, -9, 18, 18); g.restore();
    }
    txt('if-rules: 840     tuned by hand: all of them', 1740, 950, '500 16px Mono', `rgba(167,139,250,${seg(u, 1.2, 1.6)})`, 'right');
  },
  texts: [['a', 'Instead of you hand-writing', .1, 4.6, [180, 155, 860, 215]], ['b', 'hundreds of if-rules.', .7, 4.6, [180, 220, 720, 280]],
    ['n', 'if-rules: 840', 1.2, 4.6, [1300, 930, 1740, 960], true]],
  ev: [[.1, 'wipe'], [.2, 'sweep'], [.7, 'wipe'], ...Array.from({ length: 6 }, (_, i) => [1.05 + i * .35, 'tick']), [3.0, 'fall']],
};

// 18 — FORM 9: typed question, crossed answer, scroll to the checklist
const ITEMS = ['anomaly detection', 'keyword spotting', 'predictive maintenance', 'smart sensors'];
const T18 = [5.0, 5.4, 5.8, 6.2];
const s18 = {
  dur: 9.0, trans: { type: 'defocus', h: .2, glint: [960, 540] }, vig: .3,
  cam: (u) => ({ x: 900 + Math.sin(u * .8) * 8, y: 560 + ioCub(seg(u, 3.8, 4.6)) * 520 + Math.sin(u * 1.1) * 5, z: 1.06, r: -.012 + Math.sin(u * .6) * .004 }),
  mb: (u) => (u > 3.8 && u < 4.6 ? .05 : 0),
  draw(u) {
    paper('FORM 9', 'EXIT QUESTIONNAIRE', 'ONE ANSWER PER QUESTION', 'NO. 0043');
    txt('1.  QUESTION', 160, 340, '700 20px Mono', inkA(.55));
    heat('Does this replace engineers?', 200, 430, '500 50px Mono', u, .5, { ...P, cps: 20, acc: ['engineers?'] });
    [['YES', 260], ['NO', 600], ['NOT REALLY', 940]].forEach(([s, x], i) => {
      const t0 = 2.0 + i * .14; if (u < t0) return;
      g.save(); g.globalAlpha = seg(u, t0, t0 + .15); g.strokeStyle = inkA(.6); g.lineWidth = 2; g.strokeRect(x, 500, 30, 30); g.restore();
      heat(s, x + 48, 525, '600 28px Mono', u, t0, { ...P, cps: 24, fin: s === 'NOT REALLY' ? V : inkA(.6) });
    });
    cross(955, 515, seg(u, 2.8, 3.1), 13, V, 0);
    txt('2.  EXCEPTIONS', 160, 820, '700 20px Mono', inkA(.55));
    heat('But for certain jobs:', 200, 900, '500 48px Mono', u, 4.6, { ...P, cps: 20 });
    ITEMS.forEach((s, i) => {
      if (u < T18[i]) return; const y = 960 + i * 72;
      checkbox(220, y, seg(u, T18[i] + .05, T18[i] + .3), 32); heat(s, 280, y + 26, '500 32px Mono', u, T18[i] + .1, { ...P, cps: 26 });
    });
    heat('— the rest still needs you.', 200, 1330, 'italic 36px Serif', u, 7.2, { ...P, cps: 30, fin: inkA(.6) });
  },
  texts: [['q', 'Does this replace engineers?', .5, 4.4, [200, 380, 1100, 450]], ['a', 'YES NO NOT REALLY', 2.0, 4.0, [260, 490, 1250, 540], true],
    ['b', 'But for certain jobs:', 4.6, 9.0, [200, 330, 900, 400]], ...ITEMS.map((s, i) => [`i${i}`, s, T18[i] + .1, 9.0, [220, 400 + i * 72, 900, 440 + i * 72]]),
    ['rest', 'the rest still needs you.', 7.2, 9.0, [200, 780, 800, 830], true]],
  ev: [[0, 'paper'], ...keys(.5, 28, 20), [2.0, 'tick'], [2.14, 'tick'], [2.28, 'tick'], [2.8, 'x'], [3.8, 'whoosh'], ...keys(4.6, 21, 20), ...T18.map((t) => [t + .1, 'check'])],
};

// 19 — a spark becomes a ring node; an arc of light runs to the decision box; a laser rule underlines the punchline
const s19 = {
  dur: 6.8, trans: { type: 'defocus', h: .15, glint: [1560, 300] },
  cam: (u) => ({ x: 960 + u * 6, y: 560, z: lerp(1, 1.04, u / 6.8) }),
  draw(u) {
    stage();
    heat('the fact that you can go from a', 160, 200, H_FONT, u, .1, { cps: 30, acc: ['go', 'from'] });
    const A = [420, 740], Bp = [1440, 540], path = [A, [560, 260], [1260, 220], Bp];
    if (u > 1.0) spark(A[0], A[1], seg(u, 1.0, 1.2) * (.8 + .2 * Math.sin(u * 5)), 9);
    for (const r of [30, 50]) { g.strokeStyle = wA(.55 * seg(u, 1.4, 1.6)); g.lineWidth = 2; g.beginPath(); g.arc(A[0], A[1], r * oBack(seg(u, 1.4, 1.8)), 0, 7); g.stroke(); }
    heat('sensor', A[0], A[1] + 95, '700 30px Inter', u, 1.6, { cps: 20, align: 'center', acc: ['sensor'] });
    const k = ioCub(seg(u, 1.9, 2.9));
    if (k > 0) {
      g.save(); g.shadowColor = vA(.8); g.shadowBlur = 16; g.strokeStyle = wA(.75); g.lineWidth = 2.5; g.beginPath(); g.moveTo(...A);
      for (let i = 1; i <= 80; i++) g.lineTo(...bez(path, i / 80 * k)); g.stroke(); g.restore();
      if (k < 1) comet(path, k, .12, 5);
    }
    heat('to a working decision', 1440, 420, '700 30px Inter', u, 2.8, { cps: 26, acc: ['decision'] });
    drawBox(1440, 450, 320, 180, seg(u, 2.7, 3.2), { r: 8 });
    if (u > 3.0) { const gk = seg(u, 3.0, 3.3); g.save(); g.shadowColor = wA(.9); g.shadowBlur = 50 * gk; g.fillStyle = `rgba(245,243,255,${gk})`; rr(1570, 510, 60, 60, 10); g.fill(); g.restore(); }
    burst(Bp[0], Bp[1], seg(u, 2.9, 3.5), 20, 120, 9);
    laser(420, 860, 1320, 860, oCub(seg(u, 3.3, 3.8)), { w: 3 });
    heat('without writing a single rule.', 440, 930, '700 40px Inter', u, 3.5, { cps: 30, acc: ['single', 'rule.'] });
  },
  texts: [['h', 'the fact that you can go from a', .1, 6.8, [160, 155, 900, 215]], ['d', 'to a working decision', 2.8, 6.8, [1440, 390, 1800, 430]],
    ['r', 'without writing a single rule.', 3.5, 6.8, [440, 890, 1100, 945]], ['s', 'sensor', 1.6, 6.8, [360, 810, 480, 850], true]],
  ev: [[.1, 'wipe'], [1.0, 'sweep'], [1.4, 'pop'], [1.9, 'whoosh'], [2.9, 'burst'], [2.8, 'wipe'], [3.3, 'laser'], [3.5, 'wipe']],
};

// 20 — PRETTY SMART. : blurred, hot, extruded; settles white and violet
const s20 = {
  dur: 2.6, trans: { type: 'fade', h: .1 },
  cam: (u) => ({ z: lerp(1.16, 1, oQ(seg(u, 0, .7))), r: lerp(-.04, -.02, seg(u, 0, 2.6)) }),
  mb: (u) => (u < .45 ? .06 : 0),
  draw(u) {
    stage({ grid: .6 });
    slab('PRETTY', 960, 500, '230px Black', u, .02, { align: 'center', stagger: .045, cool: .9 });
    slab('SMART.', 960, 730, '230px Black', u, .15, { align: 'center', stagger: .045, cool: .9, acc: ['SMART.'] });
    flare(lerp(300, 1600, ioCub(seg(u, .4, 1.4))), 420, seg(u, .4, .6) * (1 - seg(u, 1.2, 1.5)));
  },
  texts: [['p', 'PRETTY SMART.', .05, 2.6, [300, 320, 1620, 760]]],
  ev: [[0, 'slam2'], [.4, 'flare']],
};
const oQ = (k) => 1 - Math.pow(1 - k, 5);

// 21 — the dark player again: corner brackets, one breathing spark
const s21 = {
  dur: 3.0, trans: null,
  draw(u) {
    stage({ grid: .3, light: .6 });
    cornerTicks(seg(u, .1, .5), wA(.4), 120, 26, 2);
    spark(960, 540, (.7 + .3 * Math.sin(u * 4)) * (1 - seg(u, 2.4, 3.0)), lerp(7, 10, seg(u, 0, 1)));
    playerBar(seg(u, .5, .9) * (1 - seg(u, 2.4, 3.0)), 1);
    txt('AI × ELECTRONICS', 960, 900, '600 18px Mono', `rgba(179,173,201,${seg(u, .6, 1.0) * (1 - seg(u, 2.4, 3.0))})`, 'center');
  },
  texts: [['end', 'AI × ELECTRONICS', .6, 2.4, [800, 870, 1120, 910], true]],
  ev: [[0, 'ding']],
};

export const SCENES_C = [s14, s15, s16, s17, s18, s19, s20, s21];
