// Slide 01 · Welcome. One continuous shot (28.2 s): the chip ⇄ neural-network loop is the whole film.
// Beat times follow the narration (Slide01.mp3) so the silent picture lines up when the voice is laid under it.
import {
  g, INK, INK2, V, V2, vA, wA, cl, seg, lerp, oCub, ioCub, oBack, hash,
  stage, txt, width, heat, rr, drawBox, spark, flare, laser, burst, glare, polyline, follow,
} from './lib.js';

const DUR = 28.2;
// narration beats (seconds): see TREATMENT.md
const T = {
  ignite: .1, title: 1.0, bullets: 2.6, push: [4.9, 6.6], twoWay: 5.8,
  aiOut: 8.1, aiIn: 9.9, elOut: 12.8, elIn: 14.4, loopRuns: 15.6,
  roles: [18.15, 19.0, 20.2, 20.8], pull: [21.4, 23.3], becomes: 23.4, partner: 24.75,
};

// ---- the loop ----
const CX = 960, CY = 420, RX = 360, RY = 170, TRIM = .7;
const P = (th) => [CX + RX * Math.cos(th), CY - RY * Math.sin(th)];
const CHIP = P(Math.PI), NET = P(0);

function arcPts(a, b, n = 70) { return Array.from({ length: n + 1 }, (_, i) => P(lerp(a, b, i / n))); }
function stroke(pts, col, lw, blur = 0, glowCol = V) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = lw;
  if (blur) { g.shadowColor = glowCol; g.shadowBlur = blur; }
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); g.restore();
}
// an arc of the loop drawn like the film's lasers: violet glow + white core, spark at the head
function arcLaser(a, b, k, alpha = 1) {
  if (k <= 0) return;
  const pts = arcPts(a, lerp(a, b, k));
  g.save(); g.globalAlpha *= alpha;
  stroke(pts, vA(.4), 9, 22); stroke(pts, 'rgba(244,238,255,.9)', 2.2);
  g.restore();
  if (k < 1) spark(...pts[pts.length - 1], alpha, 9);
}
function arrowHead(th, dir, k) { // dir: +1 = increasing angle
  if (k <= 0) return;
  const [x, y] = P(th), tx = -RX * Math.sin(th) * dir, ty = -RY * Math.cos(th) * dir, L = Math.hypot(tx, ty);
  const ux = tx / L, uy = ty / L, s = 18 * oBack(cl(k), 2);
  g.save(); g.fillStyle = 'rgba(244,238,255,.95)'; g.shadowColor = V; g.shadowBlur = 18;
  g.beginPath(); g.moveTo(x + ux * s, y + uy * s); g.lineTo(x - ux * s * .6 - uy * s * .7, y - uy * s * .6 + ux * s * .7);
  g.lineTo(x - ux * s * .6 + uy * s * .7, y - uy * s * .6 - ux * s * .7); g.closePath(); g.fill(); g.restore();
}
// a comet that rides the ellipse; th = head angle, dir = travel direction
function rider(th, dir, a = 1, len = .75, w = 7) {
  if (a <= 0) return;
  g.save(); g.lineCap = 'round';
  for (let j = 1; j <= 22; j++) {
    const p0 = P(th - dir * len * j / 22), p1 = P(th - dir * len * (j - 1) / 22), f = 1 - j / 23;
    g.strokeStyle = vA(.85 * f * a); g.lineWidth = w * f; g.beginPath(); g.moveTo(...p0); g.lineTo(...p1); g.stroke();
  }
  g.restore();
  spark(...P(th), a, 10);
}

// ---- icons ----
const CHIP_TRACES = [
  [[-36, -18], [-52, -18], [-60, -24]], [[-36, 14], [-60, 14], [-60, 24]], [[-14, -36], [-14, -60], [-24, -60]], [[18, -36], [18, -52], [24, -60]],
  [[36, -12], [60, -12], [60, -24]], [[36, 18], [52, 18], [60, 24]], [[12, 36], [12, 60], [24, 60]], [[-20, 36], [-20, 52], [-24, 60]],
];
function chip(x, y, k, lit, glowK) {
  if (k <= 0) return;
  g.save(); g.translate(x, y);
  const S = 75, pins = [-48, -24, 0, 24, 48];
  if (glowK > 0) flare(0, 0, glowK * .7, 230, false);
  // pins, staggered
  pins.forEach((p, i) => {
    const a = oCub(seg(k, .35 + i * .06, .7 + i * .06));
    if (a <= 0) return;
    g.fillStyle = lit > .9 ? vA(.95 * a) : wA(.55 * a);
    for (const [px, py, w, h] of [[p - 3, -S - 15, 6, 15 * a], [p - 3, S, 6, 15 * a], [-S - 15, p - 3, 15 * a, 6], [S, p - 3, 15 * a, 6]]) g.fillRect(px, py, w, h);
  });
  // package
  g.globalAlpha = seg(k, .25, .7); rr(-S, -S, 2 * S, 2 * S, 12); g.fillStyle = '#100E1C'; g.fill(); g.globalAlpha = 1;
  polyline([[-S, -S], [S, -S], [S, S], [-S, S], [-S, -S]], oCub(seg(k, 0, .65)), lit > .9 ? vA(.95) : wA(.7), 2);
  g.fillStyle = wA(.35 * seg(k, .6, .9)); g.beginPath(); g.arc(-S + 14, -S + 14, 4, 0, 7); g.fill(); // pin-1 dot
  // traces: dim, then lit one by one
  const dim = seg(k, .55, .95);
  CHIP_TRACES.forEach((tr, i) => {
    polyline(tr, 1, wA(.22 * dim), 2);
    const q = seg(lit, i * .075, i * .075 + .4);
    if (q > 0) { g.save(); g.shadowColor = V; g.shadowBlur = 14; const e = polyline(tr, oCub(q), V2, 2.6); g.restore(); if (q < 1 && e) spark(e[0], e[1], 1, 5); }
  });
  // die
  const d = seg(k, .5, .9);
  g.save(); g.globalAlpha = d; rr(-36, -36, 72, 72, 6); g.fillStyle = '#161226'; g.fill();
  g.strokeStyle = lit > 0 ? vA(.6 + .4 * lit) : wA(.5); g.lineWidth = 2; if (lit > 0) { g.shadowColor = V; g.shadowBlur = 20 * lit; } g.stroke(); g.restore();
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const on = seg(lit, .3 + (i * 3 + j) * .05, .45 + (i * 3 + j) * .05);
    g.fillStyle = on > 0 ? `rgba(${Math.round(lerp(120, 200, on))},${Math.round(lerp(110, 170, on))},255,${(.35 + .6 * on) * d})` : wA(.16 * d);
    g.fillRect(-21 + i * 15, -21 + j * 15, 11, 11);
  }
  g.restore();
}
const LAYERS = [3, 4, 3], LX = [-52, 0, 52], GAP = 36;
const nodeXY = (l, i) => [LX[l], (i - (LAYERS[l] - 1) / 2) * GAP];
function net(x, y, k, F, glowK) {
  if (k <= 0) return;
  g.save(); g.translate(x, y);
  if (glowK > 0) flare(0, 0, glowK * .7, 230, false);
  const R = 92;
  g.globalAlpha = seg(k, .2, .6); g.fillStyle = '#100E1C'; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.globalAlpha = 1;
  g.save(); g.strokeStyle = F >= 2.9 ? vA(.95) : wA(.7); g.lineWidth = 2; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * oCub(seg(k, 0, .65))); g.stroke(); g.restore();
  // edges
  const ea = seg(k, .45, .9);
  for (let l = 0; l < 2; l++) for (let i = 0; i < LAYERS[l]; i++) for (let j = 0; j < LAYERS[l + 1]; j++) {
    const [x0, y0] = nodeXY(l, i), [x1, y1] = nodeXY(l + 1, j), act = cl((F - l - 1) * 3 + 1);
    g.strokeStyle = act > 0 ? `rgba(167,139,250,${.18 + .4 * act})` : wA(.16 * ea); g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    const p = F - l; // a pulse travels each edge while the next layer fires
    if (p > 0 && p < 1) { const e = oCub(p); g.fillStyle = 'rgba(244,238,255,.95)'; g.beginPath(); g.arc(lerp(x0, x1, e), lerp(y0, y1, e), 2.6, 0, 7); g.fill(); }
  }
  // nodes
  let n = 0;
  LAYERS.forEach((c, l) => { for (let i = 0; i < c; i++, n++) {
    const a = oBack(seg(k, .3 + n * .04, .55 + n * .04), 2.2); if (a <= 0) continue;
    const [nx, ny] = nodeXY(l, i), on = cl((F - l) / .3);
    g.save(); g.beginPath(); g.arc(nx, ny, 8 * a, 0, 7);
    g.fillStyle = on > 0 ? `rgba(${Math.round(lerp(22, 196, on))},${Math.round(lerp(18, 170, on))},${Math.round(lerp(38, 255, on))},1)` : '#161226'; if (on > 0) { g.shadowColor = V; g.shadowBlur = 18 * on; } g.fill();
    g.shadowBlur = 0; g.strokeStyle = on > 0 ? 'rgba(244,238,255,.9)' : wA(.7); g.lineWidth = 1.8; g.stroke(); g.restore();
  } });
  g.restore();
}

// ---- role nodes ----
function icon(kind, x, y, a) {
  g.save(); g.translate(x, y); g.globalAlpha *= a; g.strokeStyle = 'rgba(221,208,255,.95)'; g.fillStyle = 'rgba(221,208,255,.95)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.lineJoin = 'round';
  if (kind === 'design') { // a bezier path with its handles
    g.beginPath(); g.moveTo(-16, 12); g.bezierCurveTo(-10, -16, 10, 16, 16, -12); g.stroke();
    g.lineWidth = 1.4; g.beginPath(); g.moveTo(-16, 12); g.lineTo(-10, -16); g.moveTo(16, -12); g.lineTo(10, 16); g.stroke();
    for (const [px, py] of [[-16, 12], [16, -12]]) g.fillRect(px - 3.5, py - 3.5, 7, 7);
    for (const [px, py] of [[-10, -16], [10, 16]]) { g.beginPath(); g.arc(px, py, 3, 0, 7); g.fill(); }
  } else if (kind === 'make') { // gear
    g.beginPath();
    for (let i = 0; i <= 32; i++) { const th = i / 32 * Math.PI * 2, r = (Math.floor(i / 2) % 2) ? 12 : 17; g.lineTo(Math.cos(th) * r, Math.sin(th) * r); }
    g.closePath(); g.stroke(); g.beginPath(); g.arc(0, 0, 5, 0, 7); g.stroke();
  } else if (kind === 'test') { // scope screen with a wave
    rr(-18, -14, 36, 28, 4); g.stroke(); g.lineWidth = 2;
    g.beginPath(); for (let i = 0; i <= 24; i++) { const px = -13 + i * 26 / 24; g.lineTo(px, Math.sin(i / 24 * Math.PI * 3) * 7); } g.stroke();
  } else { // repair: wrench
    g.rotate(-Math.PI / 4); g.beginPath(); g.arc(0, -11, 8, Math.PI * .72, Math.PI * 2.28); g.stroke();
    g.beginPath(); g.moveTo(-3.2, -3.5); g.lineTo(-3.2, 16); g.arc(0, 16, 3.2, Math.PI, 0, true); g.lineTo(3.2, -3.5); g.stroke();
  }
  g.restore();
}
const ROLES = [ // label, icon, node centre, loop angle it docks to
  ['Design', 'design', [470, 222], 2.35], ['Manufacturing', 'make', [1450, 222], .79],
  ['Testing', 'test', [1450, 618], -.79], ['Repair', 'repair', [470, 618], Math.PI + .79],
];
const NW = 290, NH = 86;
function role(i, u) {
  const [label, kind, [x, y], th] = ROLES[i], t0 = T.roles[i] - .15;
  const k = seg(u, t0, t0 + .55); if (k <= 0) return;
  const [lx, ly] = P(th), ex = x + (x < CX ? NW / 2 : -NW / 2), ey = y;
  const lk = seg(u, t0, t0 + .35);
  if (lk < 1) laser(ex, ey, lx, ly, oCub(lk), { w: 2 });
  else { stroke([[ex, ey], [lx, ly]], vA(.55), 1.6); g.fillStyle = 'rgba(244,238,255,.9)'; g.beginPath(); g.arc(lx, ly, 3.5, 0, 7); g.fill(); }
  drawBox(x - NW / 2, y - NH / 2, NW, NH, seg(u, t0 + .1, t0 + .65), { r: 14, fill: 'rgba(16,14,30,.94)', border: wA(.26) });
  const hot = Math.sin(Math.PI * seg(u, t0 + .45, t0 + 1.4));
  if (hot > 0) { g.save(); g.shadowColor = V; g.shadowBlur = 28 * hot; rr(x - NW / 2, y - NH / 2, NW, NH, 14); g.strokeStyle = vA(.85 * hot); g.lineWidth = 2; g.stroke(); g.restore(); }
  const ia = seg(u, t0 + .35, t0 + .7);
  g.save(); g.globalAlpha = ia; rr(x - NW / 2 + 18, y - 25, 50, 50, 10); g.fillStyle = vA(.16); g.fill(); g.restore();
  icon(kind, x - NW / 2 + 43, y, ia);
  heat(label, x - NW / 2 + 86, y + 10, '600 28px Inter', u, t0 + .38, { cps: 32 });
}

// ---- camera: sums of eased moves, so every frame stands alone ----
const mv = (u, a, b, d) => d * ioCub(seg(u, a, b));
const camZ = (u) => 1 + .03 * seg(u, 0, T.push[0]) + mv(u, ...T.push, .52) + mv(u, 15.9, 17.7, -.2) + mv(u, ...T.pull, -.35) + .025 * seg(u, T.pull[1], DUR);
const camX = (u) => 960 + mv(u, 7.6, 9.6, -28) + mv(u, 11.6, 13.6, 56) + mv(u, 15.6, 17.4, -28);
const camY = (u) => 540 + mv(u, ...T.push, -120) + mv(u, ...T.pull, 120);
const speed = (u) => Math.abs(camZ(u + .02) - camZ(u - .02)) / .04;

const s1 = {
  dur: DUR,
  cam: (u) => ({ x: camX(u), y: camY(u), z: camZ(u) }),
  mb: (u) => cl(speed(u) * .05, 0, .03),
  vig: .55,
  draw(u) {
    stage({ grid: .8 * seg(u, .3, 1.6), light: lerp(.35, 1, seg(u, 0, 1.4)) });

    // ignition: a spark at the loop's heart flashes, then the loop is drawn from both icons
    const ig = seg(u, T.ignite, .55);
    if (u < .9) { spark(CX, CY, Math.sin(Math.PI * ig) * 1.1, 12); burst(CX, CY, seg(u, .45, 1.05), 28, 220, 3); }
    if (u > .45 && u < 1.2) flare(CX, CY, 1 - seg(u, .45, 1.2), 420);

    // the loop: top arc (network → chip), bottom arc (chip → network)
    const draw = oCub(seg(u, .55, 1.95)), dimLoop = 1 - .35 * seg(u, 16.5, 17.5);
    arcLaser(TRIM, Math.PI - TRIM, draw, dimLoop);
    arcLaser(Math.PI + TRIM, 2 * Math.PI - TRIM, draw, dimLoop);
    const ar = seg(u, T.twoWay + .1, T.twoWay + .45);
    arrowHead(Math.PI - TRIM - .03, 1, ar); arrowHead(2 * Math.PI - TRIM - .03, 1, ar);
    if (ar > 0 && ar < 1) { spark(...P(Math.PI - TRIM), 1 - ar, 10); spark(...P(2 * Math.PI - TRIM), 1 - ar, 10); }

    // AI → electronics, then electronics → AI, then the loop runs on its own
    const q1 = seg(u, T.aiOut, T.aiIn), q2 = seg(u, T.elOut, T.elIn);
    if (q1 > 0 && q1 < 1) rider(lerp(TRIM, Math.PI - TRIM, ioCub(q1)), 1, 1);
    if (q2 > 0 && q2 < 1) rider(lerp(Math.PI + TRIM, 2 * Math.PI - TRIM, ioCub(q2)), 1, 1);
    const run = seg(u, T.loopRuns, T.loopRuns + .8);
    if (run > 0) {
      const th = TRIM + (u - T.loopRuns) * 1.15;
      rider(th, 1, run * dimLoop * .9, .9, 6); rider(th + Math.PI, 1, run * dimLoop * .9, .9, 6);
    }

    // icons (drawn after the riders, so a comet passes behind them)
    const chipHit = Math.sin(Math.PI * seg(u, T.aiIn - .05, T.aiIn + .9)), netHit = Math.sin(Math.PI * seg(u, T.elIn - .05, T.elIn + .9));
    chip(...CHIP, oCub(seg(u, .5, 1.9)), seg(u, T.aiIn, T.aiIn + 1.3), chipHit);
    net(...NET, oCub(seg(u, .65, 2.05)), 3 * seg(u, T.elIn, T.elIn + 1.3), netHit);
    burst(...CHIP, seg(u, T.aiIn, T.aiIn + .7), 26, 190, 7);
    burst(...NET, seg(u, T.elIn, T.elIn + .7), 26, 190, 11);
    const capA = 1 - seg(u, 16.3, 17.2);
    g.save(); g.globalAlpha = capA;
    heat('ELECTRONICS', CHIP[0], CY + 160, '600 17px Mono', u, 1.55, { cps: 40, align: 'center', fin: INK2 });
    heat('ARTIFICIAL INTELLIGENCE', NET[0], CY + 160, '600 17px Mono', u, 1.7, { cps: 50, align: 'center', fin: INK2 });
    g.restore();

    // title card (world space; the push-in carries it away)
    const ta = 1 - seg(u, T.push[0] + .1, T.push[0] + .9);
    if (ta > 0) {
      g.save(); g.globalAlpha = ta;
      heat('WELCOME', 960, 150, '600 18px Mono', u, .7, { cps: 26, align: 'center', fin: V2 });
      heat('AI in Electronics', 960, 702, '700 70px Inter', u, T.title, { cps: 28, align: 'center', acc: ['AI'], head: true });
      heat('and Electronics in AI', 960, 788, '700 70px Inter', u, T.title + .55, { cps: 28, align: 'center', acc: ['AI'], head: true });
      const rk = oCub(seg(u, 2.2, 2.75));
      laser(960, 832, lerp(960, 1240, rk), 832, rk > 0 ? 1 : 0, { w: 1.6 }); laser(960, 832, lerp(960, 680, rk), 832, rk > 0 ? 1 : 0, { w: 1.6 });
      const b1 = heat('A learning module for ESDM trainees', 960, 885, '500 25px Mono', u, T.bullets, { cps: 48, align: 'center', acc: ['ESDM'], fin: INK2 });
      const b2 = heat('Proof of Concept e-content', 960, 928, '500 25px Mono', u, T.bullets + .45, { cps: 48, align: 'center', fin: INK2 });
      for (const [b, t0, yy] of [[b1, T.bullets, 885], [b2, T.bullets + .45, 928]]) {
        const m = oBack(seg(u, t0 - .1, t0 + .2), 2); if (m > 0) { g.fillStyle = V2; g.save(); g.translate(b.x0 - 22, yy - 8); g.rotate(Math.PI / 4); g.fillRect(-5 * m, -5 * m, 10 * m, 10 * m); g.restore(); }
      }
      g.restore();
    }

    // beat labels on the loop
    const twoA = 1 - seg(u, 7.2, 7.7);
    if (twoA > 0) { g.save(); g.globalAlpha = twoA; heat('a two-way relationship', CX, 205, '600 42px Inter', u, T.twoWay, { cps: 30, align: 'center', acc: ['two-way'] }); g.restore(); }
    const labA = (1 - .5 * seg(u, 16.4, 17.2)) * (1 - seg(u, T.pull[0], T.pull[0] + .8));
    if (labA > 0) {
      g.save(); g.globalAlpha = labA;
      if (u > T.aiOut - .2) {
        heat('AI  →  ELECTRONICS', CX, 192, '700 40px Inter', u, T.aiOut - .1, { cps: 30, align: 'center', acc: ['AI'] });
        heat('changing the world of electronics', CX, 226, '500 19px Mono', u, T.aiOut + .5, { cps: 50, align: 'center', fin: INK2 });
      }
      if (u > T.elOut - .2) {
        heat('ELECTRONICS  →  AI', CX, 664, '700 40px Inter', u, T.elOut - .1, { cps: 30, align: 'center', acc: ['AI'] });
        heat('making artificial intelligence possible', CX, 698, '500 19px Mono', u, T.elOut + .5, { cps: 50, align: 'center', fin: INK2 });
      }
      g.restore();
    }

    // the four roles dock onto the loop, each on its spoken word
    for (let i = 0; i < 4; i++) role(i, u);

    // close: your everyday learning & work partner
    const ea = seg(u, T.pull[0] + 1.2, T.pull[1] + .6);
    if (ea > 0) { g.save(); g.globalAlpha = ea; txt('AI IN ELECTRONICS  ·  ELECTRONICS IN AI', 960, 96, '600 17px Mono', INK2, 'center'); g.restore(); }
    heat('WITH THIS MODULE, AI CAN BECOME', 960, 780, '600 20px Mono', u, T.becomes, { cps: 40, align: 'center', fin: V2 });
    const st = heat('your everyday learning & work partner', 960, 858, '700 62px Inter', u, T.partner, { cps: 24, align: 'center', acc: ['learning', 'work', 'partner'], head: true });
    const uk = oCub(seg(u, 26.6, 27.3));
    if (uk > 0) { laser(st.x0, 892, lerp(st.x0, st.x0 + st.w, uk), 892, 1, { w: 1.6, head: uk < 1 }); }
    if (u > 26.9) glare(st.x0 - 20, 800, st.w + 40, 80, seg(u, 26.9, 27.6), 8);
  },
  texts: [
    ['title', 'AI in Electronics and Electronics in AI', 1.0, 5.6, [560, 630, 1360, 800]],
    ['b1', 'A learning module for ESDM trainees', 2.6, 5.6, [640, 860, 1280, 935]],
    ['two', 'a two-way relationship', 5.8, 7.5, [700, 170, 1220, 215]],
    ['ai', 'AI → ELECTRONICS', 7.9, 21.4, [760, 160, 1160, 230]],
    ['el', 'ELECTRONICS → AI', 12.7, 21.4, [760, 630, 1160, 700]],
    ['end', 'your everyday learning & work partner', 24.75, DUR, [400, 760, 1520, 900]],
  ],
  ev: [],
};

export const SC = [s1];
