// PoC module "AI in Electronics and Electronics in AI": slides 1–2, timed to the storyboard (0:00–0:28.2, 0:28.2–1:06.1).
// Beats follow the voice-over at ~2 words/s; the film itself is muted. Scene shape as in ../ai-electronics/scenes_a.js.
import {
  g, INK, INK2, MUTE, V, V2, vA, wA, cl, seg, lerp, oCub, ioCub, oBack, bez,
  stage, txt, heat, slab, rr, drawBox, node, cornerTicks, spark, laser, dotted, burst, marker,
} from './lib.js';

const KICK = '600 20px Mono';
const kicker = (s, x, y, u, t0) => heat(s, x, y, KICK, u, t0, { cps: 40, fin: V2, glow: .5 });

// ---------- slide 1: Welcome (28.2 s) ----------

// 1a — title card. VO: "Hello and welcome ... a powerful two-way relationship"
const T1 = 'AI in Electronics', T2 = 'and Electronics in AI';
const B1 = 'A 5-minute learning module for ESDM trainees', B2 = 'Proof of Concept e-content';
const p1a = {
  dur: 8.2, trans: { type: 'defocus', h: .3, glint: [1500, 300] },
  cam: (u) => ({ z: lerp(1, 1.05, ioCub(seg(u, 0, 8.2))) }),
  draw(u) {
    stage({ grid: .7 * seg(u, .3, 1.5), light: lerp(.4, 1, seg(u, 0, 1.5)) });
    dotted([[1800, 1040], [1300, 760], [700, 420], [262, 352]], ioCub(seg(u, 0, .8)));
    laser(262, 380, 1660, 380, oCub(seg(u, .7, 1.2)), { a: 1 - .7 * seg(u, 2, 3), w: 2 });
    kicker('01 · WELCOME', 262, 350, u, .8);
    heat(T1, 262, 490, '800 96px Inter', u, 1.2, { cps: 22, acc: ['AI'], head: true });
    heat(T2, 262, 600, '800 96px Inter', u, 2.1, { cps: 22, acc: ['AI'], head: true });
    for (const [s, y, t0] of [[B1, 700, 4.0], [B2, 748, 4.9]]) {
      const a = seg(u, t0, t0 + .2);
      g.save(); g.globalAlpha = a; g.fillStyle = V; g.beginPath(); g.arc(272, y - 9, 5, 0, 7); g.fill(); g.restore();
      heat(s, 294, y, '500 30px Inter', u, t0, { cps: 45, fin: INK2, acc: ['5-minute', 'ESDM'] });
    }
    cornerTicks(seg(u, 1, 1.6), wA(.3), 90, 30, 2);
  },
  texts: [['k', '01 · WELCOME', .8, 8.2, [262, 330, 450, 355], true], ['t1', T1, 1.2, 8.2, [262, 420, 1100, 500]], ['t2', T2, 2.1, 8.2, [262, 530, 1400, 610]],
    ['b1', B1, 4.0, 8.2, [262, 675, 1000, 710]], ['b2', B2, 4.9, 8.2, [262, 723, 700, 758]]],
  ev: [],
};

// 1b — chip and neural net linked in a loop. VO: "AI is changing electronics ... electronics makes AI possible"
const ARC_LO = [[1280, 690], [1180, 870], [740, 870], [640, 690]], ARC_HI = [[640, 430], [740, 250], [1180, 250], [1280, 430]];
function arcPath(p, k, col, lw = 3) { // draw a bezier up to k with an arrowhead at the end
  if (k <= 0) return;
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.shadowColor = V; g.shadowBlur = 14;
  g.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = bez(p, k * i / 60); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  if (k > .97) {
    const [x, y] = bez(p, 1), [px, py] = bez(p, .96), a = Math.atan2(y - py, x - px);
    g.beginPath(); g.moveTo(x - 18 * Math.cos(a - .45), y - 18 * Math.sin(a - .45)); g.lineTo(x, y); g.lineTo(x - 18 * Math.cos(a + .45), y - 18 * Math.sin(a + .45)); g.stroke();
  } else spark(...bez(p, k), 1, 8);
  g.restore();
}
function chip(cx, cy, k) {
  if (k <= 0) return;
  drawBox(cx - 100, cy - 100, 200, 200, k, { r: 14, border: wA(.55) });
  const a = seg(k, .6, 1);
  g.save(); g.globalAlpha = a; g.strokeStyle = wA(.55); g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const o = -64 + i * 32;
    for (const [x1, y1, x2, y2] of [[cx + o, cy - 100, cx + o, cy - 124], [cx + o, cy + 100, cx + o, cy + 124], [cx - 100, cy + o, cx - 124, cy + o], [cx + 100, cy + o, cx + 124, cy + o]]) {
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    }
  }
  g.shadowColor = V; g.shadowBlur = 24; rr(cx - 46, cy - 46, 92, 92, 6); g.strokeStyle = vA(.95); g.lineWidth = 2.5; g.stroke();
  g.restore();
  txt('NPU', cx, cy + 9, '700 26px Mono', wA(a), 'center');
}
function net(cx, cy, k, u) {
  if (k <= 0) return;
  const L = [[-110, 3], [0, 4], [110, 3]].map(([dx, n]) => Array.from({ length: n }, (_, i) => [cx + dx, cy + (i - (n - 1) / 2) * 62]));
  g.save(); g.lineWidth = 1.5;
  for (let l = 0; l < 2; l++) for (const a of L[l]) for (const b of L[l + 1]) {
    const e = seg(k, .2 + l * .25, .55 + l * .25); if (e <= 0) continue;
    g.strokeStyle = wA(.28); g.beginPath(); g.moveTo(...a); g.lineTo(lerp(a[0], b[0], e), lerp(a[1], b[1], e)); g.stroke();
  }
  L.flat().forEach(([x, y], i) => {
    const e = oBack(seg(k, i * .04, i * .04 + .3), 2); if (e <= 0) return;
    const pulse = .5 + .5 * Math.sin(u * 3 + i);
    g.shadowColor = V; g.shadowBlur = 18 * pulse; g.fillStyle = i % 3 ? V2 : INK; g.beginPath(); g.arc(x, y, 11 * e, 0, 7); g.fill();
  });
  g.restore();
}
const LO = 'AI is changing electronics', HI = 'electronics makes AI possible';
const p1b = {
  dur: 8.2, trans: { type: 'whip', h: .25, dir: -1 },
  cam: (u) => ({ x: 960 + u * 6, z: lerp(1, 1.06, ioCub(seg(u, 0, 8.2))) }),
  draw(u) {
    stage({ grid: .7 });
    heat('a two-way relationship', 960, 150, '700 44px Inter', u, .2, { cps: 30, align: 'center', acc: ['two-way'] });
    chip(640, 560, seg(u, .3, 1.5));
    net(1280, 560, seg(u, .5, 1.9), u);
    txt('ELECTRONICS', 640, 745, '600 20px Mono', wA(seg(u, 1.2, 1.6) * .7), 'center');
    txt('AI', 1280, 790, '600 20px Mono', wA(seg(u, 1.4, 1.8) * .7), 'center');
    arcPath(ARC_LO, ioCub(seg(u, 1.6, 2.8)), V2);
    arcPath(ARC_HI, ioCub(seg(u, 4.4, 5.6)), wA(.85));
    heat(LO, 960, 935, '600 34px Inter', u, 2.2, { cps: 32, align: 'center', acc: ['AI'] });
    heat(HI, 960, 225, '600 34px Inter', u, 4.9, { cps: 32, align: 'center', acc: ['AI'] });
    for (let j = 0; j < 2; j++) { // light keeps circling the loop once both arcs exist
      const k = (u - 6.2 + j * 1.1) / 2.2; if (k < 0) continue;
      const lap = Math.floor(k) % 2, f = k % 1;
      dotted(lap ? ARC_HI : ARC_LO, f, 12, .03);
    }
  },
  texts: [['h', 'a two-way relationship', .2, 8.2, [700, 110, 1220, 160]], ['lo', LO, 2.2, 8.2, [700, 905, 1220, 945]], ['hi', HI, 4.9, 8.2, [700, 195, 1220, 235]]],
  ev: [],
};

// 1c — the four kinds of work. VO: "Whether you work in design, manufacturing, testing or repair"
const ROLES = ['DESIGN', 'MANUFACTURING', 'TESTING', 'REPAIR'];
const p1c = {
  dur: 5.0, trans: { type: 'zoomThrough', h: .3, at: [960, 560] },
  cam: (u) => ({ x: 960 + u * 12, z: lerp(1.04, 1, oCub(seg(u, 0, 5))) }),
  draw(u) {
    stage();
    heat('whether you work in', 300, 250, '700 40px Inter', u, .1, { cps: 30, fin: INK2 });
    g.save(); g.translate(300, 400); g.transform(1, -.03, -.08, 1, 0, 0);
    ROLES.forEach((r, i) => slab(r, 0, i * 150, '132px Black', u, .5 + i * .5, { stagger: .04, acc: [] }));
    g.restore();
    ROLES.forEach((_, i) => burst(1640, 360 + i * 150, seg(u, .5 + i * .5 + .2, 1.2 + i * .5), 18, 110, i + 3));
  },
  texts: [['w', 'whether you work in', .1, 5, [300, 215, 700, 260]], ...ROLES.map((r, i) => [`r${i}`, r, .5 + i * .5, 5, [300, 290 + i * 150, 1500, 410 + i * 150]])],
  ev: [],
};

// 1d — AI as a partner. VO: "this module will show you how AI can become your everyday learning and work partner"
const D0 = 'this module shows how AI can become your', D1 = 'everyday learning', D2 = '& work partner';
const p1d = {
  dur: 6.8, trans: { type: 'dot', h: .45, at: [960, 560] },
  cam: (u) => ({ y: 540 - u * 4, z: lerp(1, 1.04, ioCub(seg(u, 0, 6.8))) }),
  draw(u) {
    stage({ grid: .5 });
    heat(D0, 960, 370, '600 40px Inter', u, .2, { cps: 34, align: 'center', fin: INK2, acc: ['AI'] });
    heat(D1, 960, 520, '800 120px Inter', u, 1.6, { cps: 20, align: 'center', acc: ['learning'], head: true });
    const r = heat(D2, 960, 660, '800 120px Inter', u, 2.8, { cps: 20, align: 'center', acc: ['partner'], head: true });
    marker(r.x0 + 40, r.x0 + r.w, 700, oCub(seg(u, 3.9, 4.6)), 2, V, 8);
  },
  texts: [['d0', D0, .2, 6.8, [560, 335, 1360, 380]], ['d1', D1, 1.6, 6.8, [460, 420, 1460, 530]], ['d2', D2, 2.8, 6.8, [520, 560, 1400, 670]]],
  ev: [],
};

// ---------- slide 2: The big idea (37.9 s) ----------
// One diagram, one camera: the loop draws, the camera visits each half as the VO names it, pulls back for the
// feedback line, then settles on "you" in the middle. Storyboard bullets run as a caption.
const CX = 960, CY = 560, R = 300;
const ioKey = (u, v, keys) => { // start value, then eased hold-to-hold moves [t0, t1, value]
  for (const [t0, t1, to] of keys) v = lerp(v, to, ioCub(seg(u, t0, t1)));
  return v;
};
const VERBS = [['design', 8.2], ['manufacture', 8.7], ['test', 9.2], ['maintain', 9.7]];
const PARTS = [['processors', 'CPU · GPU · NPU', 19.9], ['memory', 'HBM', 20.4], ['sensors', 'camera · mic', 20.9], ['power', 'circuits', 21.4]];
const CAP = [
  ['AI in Electronics: AI helps us design, build, test and maintain electronic products', 3.2, 14.1],
  ['Electronics in AI: chips, memory, sensors and power circuits make AI run', 14.4, 25.7],
  ['Better chips power better AI, and better AI designs better chips', 26.0, 31.6],
];
function half(a0, a1, k, col, glow) {
  if (k <= 0) return null;
  const a = lerp(a0, a1, k);
  g.save(); g.lineCap = 'round'; g.strokeStyle = col; g.lineWidth = 6; g.shadowColor = V; g.shadowBlur = glow;
  g.beginPath(); g.arc(CX, CY, R, a0, a); g.stroke(); g.restore();
  return [CX + R * Math.cos(a), CY + R * Math.sin(a)];
}
function arcLight(a, n = 18, len = .9) { // a comet travelling clockwise around the loop
  g.save(); g.lineCap = 'round';
  for (let j = 1; j <= n; j++) {
    const b0 = a - j * len / n, b1 = a - (j - 1) * len / n;
    g.strokeStyle = vA((1 - j / (n + 1)) * .9); g.lineWidth = 10 * (1 - j / (n + 1));
    g.beginPath(); g.arc(CX, CY, R, b0, b1); g.stroke();
  }
  g.restore(); spark(CX + R * Math.cos(a), CY + R * Math.sin(a), 1, 10);
}
const s2 = {
  dur: 37.9, trans: null,
  cam: (u) => ({
    x: ioKey(u, 960, [[2.9, 4.6, 600], [14.1, 15.8, 1320], [25.7, 27.4, 960]]),
    y: ioKey(u, 540, [[2.9, 4.6, 560], [25.7, 27.4, 545], [31.6, 33.0, 560]]),
    z: ioKey(u, 1, [[2.9, 4.6, 1.3], [14.1, 15.0, 1.22], [15.0, 15.8, 1.3], [25.7, 27.4, 1], [31.6, 33.4, 1.1]]) + u * .002,
  }),
  draw(u) {
    stage({ grid: .6 });
    const tA = 1 - seg(u, 2.9, 3.6);
    g.save(); g.globalAlpha = tA;
    kicker('02 · THE BIG IDEA', 960 - 110, 120, u, .1);
    heat('Two sides of one loop', 960, 190, '800 60px Inter', u, .3, { cps: 26, align: 'center', acc: ['loop'] });
    g.restore();
    // the loop: violet half (AI in Electronics) rises on the left, white half (Electronics in AI) falls on the right
    const hl = half(Math.PI / 2, Math.PI * 1.5, ioCub(seg(u, .6, 2.2)), V2, 22);
    const hr = half(-Math.PI / 2, Math.PI / 2, ioCub(seg(u, 1.2, 2.8)), wA(.85), 10);
    if (hl && u < 2.2) spark(...hl, 1, 9); if (hr && u < 2.8) spark(...hr, 1, 9);
    for (const [ang, dir] of [[-Math.PI / 2, 1], [Math.PI / 2, -1]]) { // flow arrows at top and bottom
      const a = seg(u, 2.6, 3.0); if (a <= 0) continue;
      const x = CX + R * Math.cos(ang), y = CY + R * Math.sin(ang);
      g.save(); g.globalAlpha = a; g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - dir * 16, y - 14); g.lineTo(x + dir * 4, y); g.lineTo(x - dir * 16, y + 14); g.stroke(); g.restore();
    }
    // left half
    const lA = seg(u, 3.0, 3.4);
    g.save(); g.globalAlpha = lA;
    heat('AI in Electronics', 610, 470, '800 48px Inter', u, 3.0, { cps: 26, align: 'right', fin: V2 });
    heat('AI tools that build the product', 610, 512, '500 24px Mono', u, 5.2, { cps: 40, align: 'right', fin: INK2 });
    g.restore();
    for (const row of [VERBS.slice(0, 2), VERBS.slice(2)]) { // two right-aligned rows of tags
      let xr = 610; const y = row[0][0] === 'design' ? 585 : 655;
      for (const [s, t] of [...row].reverse()) xr -= pillR(s, xr, y, seg(u, t, t + .35)) + 14;
    }
    heat('faster · fewer errors', 610, 770, '700 32px Inter', u, 11.0, { cps: 30, align: 'right', acc: ['fewer', 'errors'] });
    // right half
    g.save(); g.globalAlpha = seg(u, 14.2, 14.6);
    heat('Electronics in AI', 1310, 470, '800 48px Inter', u, 14.2, { cps: 26 });
    heat('the hardware AI runs on', 1310, 512, '500 24px Mono', u, 16.0, { cps: 40, fin: INK2 });
    g.restore();
    PARTS.forEach(([s, sub, t], i) => node(1410 + (i % 2) * 210, 600 + Math.floor(i / 2) * 92, 190, 70, s, sub, seg(u, t, t + .6), i === 0 ? .6 : 0));
    heat('no AI model runs without them', 1310, 780, '700 30px Inter', u, 22.4, { cps: 30, acc: ['no'] });
    // feedback: light circles the loop
    const fb = u - 25.9;
    if (fb > 0) {
      const fade = 1 - seg(u, 33.5, 34.5) * .6;
      g.save(); g.globalAlpha = fade;
      arcLight(-Math.PI / 2 + fb * 2.2); arcLight(Math.PI / 2 + fb * 2.2);
      g.restore();
      heat('better chips → better AI', CX, CY - R - 40, '700 34px Inter', u, 26.4, { cps: 30, align: 'center', acc: ['AI'] });
      heat('better AI → better chips', CX, CY + R + 66, '700 34px Inter', u, 28.6, { cps: 30, align: 'center', acc: ['AI'] });
    }
    // you, in the middle
    const y0 = 31.8, k = oBack(seg(u, y0, y0 + .6), 2);
    if (k > 0) {
      const pulse = 1 + .05 * Math.sin((u - y0) * 4);
      g.save(); g.shadowColor = V; g.shadowBlur = 60; g.fillStyle = V; g.beginPath(); g.arc(CX, CY, 92 * k * pulse, 0, 7); g.fill(); g.restore();
      burst(CX, CY, seg(u, y0, y0 + .9), 30, 220, 7);
      g.save(); g.globalAlpha = seg(u, y0 + .3, y0 + .6); g.font = '64px Black'; g.textAlign = 'center'; g.fillStyle = '#0B0814'; g.fillText('YOU', CX, CY + 23); g.restore();
      heat('ESDM professional', CX, CY + 150, '600 26px Mono', u, y0 + .8, { cps: 34, align: 'center', fin: INK2 });
    }
  },
  hud(u) { // storyboard bullets as a lower caption
    for (const [s, t0, t1] of CAP) {
      const a = seg(u, t0, t0 + .25) * (1 - seg(u, t1 - .3, t1));
      if (a <= 0) continue;
      g.save(); g.globalAlpha = a;
      rr(160, 948, 1600, 66, 33); g.fillStyle = 'rgba(13,12,24,.82)'; g.fill(); g.strokeStyle = wA(.12); g.lineWidth = 1; g.stroke();
      g.fillStyle = V; g.beginPath(); g.arc(204, 981, 6, 0, 7); g.fill();
      heat(s, 228, 992, '500 30px Inter', u, t0, { cps: 50, fin: INK, acc: ['design,', 'build,', 'test', 'maintain', 'chips,', 'memory,', 'sensors', 'power', 'chips', 'AI,'] });
      g.restore();
    }
  },
  texts: [
    ['k', '02 · THE BIG IDEA', .1, 3.2, [850, 100, 1080, 125], true], ['t', 'Two sides of one loop', .3, 3.2, [640, 135, 1280, 200]],
    ['l', 'AI in Electronics', 3.0, 14.4, [180, 420, 620, 480]], ['r', 'Electronics in AI', 14.2, 25.8, [1300, 420, 1740, 480]],
    ...CAP.map(([s, a, b], i) => [`c${i}`, s, a, b, [160, 948, 1760, 1014]]),
    ['fb1', 'better chips → better AI', 26.4, 31.6, [740, 190, 1180, 230]], ['fb2', 'better AI → better chips', 28.6, 33.5, [740, 890, 1180, 930]],
    ['you', 'YOU', 32.1, 37.9, [880, 520, 1040, 600]], ['esdm', 'ESDM professional', 32.6, 37.9, [800, 685, 1120, 720]],
  ],
  ev: [],
};
function pillR(s, xr, y, k) { // pill whose right edge sits at xr; returns its width
  g.save(); g.font = '600 26px Mono'; const w = g.measureText(s).width + 40, e = oBack(cl(k), 2);
  if (k <= 0) { g.restore(); return w; }
  g.globalAlpha = cl(k * 3); g.translate(xr - w / 2, y); g.scale(e, e);
  rr(-w / 2, -26, w, 52, 26); g.fillStyle = vA(.2); g.fill(); g.strokeStyle = vA(.85); g.lineWidth = 1.5; g.stroke();
  g.shadowColor = V; g.shadowBlur = 10; g.fillStyle = INK; g.textAlign = 'center'; g.fillText(s, 0, 9);
  g.restore(); return w;
}

export const SC = [p1a, p1b, p1c, p1d, s2];
