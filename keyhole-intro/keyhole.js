// Standalone 5.6 s intro: cream flowers + red keyhole square that splits, hard cut to a pink light-beam burst.
const W = 1920, H = 1080, DUR = 5.6, CUT = 4.11; // hard cut as the swung halves collide
let ctx; // set per call, so the same code draws into this page or into the element reel
const FX = 540, FY = 845; // the corner the card breaks at ends here and becomes the flare
const RED = '#c8193c', KEY = '#e9e6e0', CREAM = '#efece5';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (k) => 1 - (1 - k) ** 3;
// 9th-order ease: velocity, acceleration, jerk and snap are all zero at both ends
const smooth9 = (x) => x ** 5 * (126 - 420 * x + 540 * x * x - 315 * x ** 3 + 70 * x ** 4);
const easeInOut = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);
const backOut = (k) => { const s = 1.9; return 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2; };
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// ---------- cream scene: blurred flower layers, drawn once ----------
function flowerLayer(count, blur, scale, alpha) {
  const c = document.createElement('canvas'); c.width = W + 200; c.height = H + 100;
  const g = c.getContext('2d'); g.filter = `blur(${blur}px)`; g.globalAlpha = alpha;
  for (let i = 0; i < count; i++) {
    const x = rnd() * (W + 200), y = 120 + rnd() * (H - 200), s = scale * (0.6 + rnd() * 0.7);
    g.strokeStyle = '#8fa07a'; g.lineWidth = 5 * s; g.beginPath();
    g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - 0.5) * 120, y + 260, x + (rnd() - 0.5) * 80, H + 100); g.stroke();
    g.fillStyle = '#9aab83';
    for (let l = 0; l < 2; l++) { g.beginPath(); g.ellipse(x + (rnd() - 0.5) * 60, y + 140 + rnd() * 200, 10 * s, 34 * s, rnd() * 3, 0, 7); g.fill(); }
    const petals = 7 + (rnd() * 5 | 0), hue = rnd();
    g.fillStyle = hue > 0.4 ? '#c92a3a' : '#d8545a';
    for (let p = 0; p < petals; p++) {
      const a = (p / petals) * Math.PI * 2 + rnd() * 0.3;
      g.beginPath(); g.ellipse(x + Math.cos(a) * 20 * s, y + Math.sin(a) * 12 * s, 24 * s, 9 * s, a, 0, 7); g.fill();
    }
    g.fillStyle = '#7a1424'; g.beginPath(); g.arc(x, y, 7 * s, 0, 7); g.fill();
  }
  return c;
}
const farFlowers = flowerLayer(18, 26, 1.3, 0.4), nearFlowers = flowerLayer(7, 11, 1.9, 0.75);

function creamScene(t) {
  ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
  const v = ctx.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 1200);
  v.addColorStop(0, 'rgba(255,255,255,0.35)'); v.addColorStop(1, 'rgba(200,195,180,0.25)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(farFlowers, -100 - t * 14, -40 + Math.sin(t * 1.3) * 6);
  // faint layout grid with small cross ticks
  ctx.strokeStyle = 'rgba(90,90,110,0.18)'; ctx.lineWidth = 1.5;
  for (const x of [W * 0.17, W * 0.5, W * 0.83]) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (const y of [H * 0.2, H * 0.8]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(60,60,90,0.5)';
  for (const x of [W * 0.17, W * 0.5, W * 0.83]) for (const y of [H * 0.2, H * 0.5, H * 0.8]) ctx.fillRect(x - 3, y - 3, 6, 6);
  ctx.drawImage(nearFlowers, -100 - t * 30, -20 + Math.sin(t * 1.7 + 1) * 10);
  ctx.fillStyle = 'rgba(244,241,235,0.28)'; ctx.fillRect(0, 0, W, H); // frosted-glass haze
}

// ---------- red card with keyhole ----------
const SQ = 390, H2 = SQ / 2, CX = W * 0.5, CY = H * 0.5, TR = [CX + H2, CY - H2];
// one gravity for the whole keyhole: the ball is thrown up from the bottom edge, overshoots the middle a little,
// falls back and sticks there; its fall carries on as the slit tip, still accelerating, and when the tip
// hits the bottom edge the dart shoots out at that speed and brakes with the same g
const G = 2222, BALL_Y = -30, OVER = 95, SLIT_TOP = BALL_Y + 24, TIP0 = BALL_Y + 50; // big overshoot = hard landing; the tip starts at the ball's underside
const T_UP = Math.sqrt(2 * (H2 - BALL_Y + OVER) / G), T_BACK = Math.sqrt(2 * OVER / G), V_STICK = G * T_BACK;
const T_SLIT = (-V_STICK + Math.sqrt(V_STICK * V_STICK + 2 * G * (H2 - TIP0))) / G, V_EXIT = V_STICK + G * T_SLIT;
const landK = (t) => { const u = t - (EMERGE - T_SLIT); return u < 0 ? 0 : Math.exp(-u / 0.05) * Math.cos(u * 40); }; // landing shock, rings out in ~0.15s
function keyholePath(t) {
  const p = new Path2D(), t0 = EMERGE - T_SLIT - T_BACK - T_UP, tb = t - t0; // whole chain ends exactly when the dart emerges
  if (tb >= 0) {
    const u = Math.min(tb, T_UP + T_BACK), y = H2 - (G * T_UP * u - 0.5 * G * u * u); // one throw: up, over, back down to the middle
    const k = landK(t); p.ellipse(0, tb < T_UP + T_BACK ? y : BALL_Y + 10 * k, 64 * (1 + 0.22 * k), 64 * (1 - 0.18 * k), 0, 0, Math.PI * 2); // squash on landing
  }
  const ts = tb - T_UP - T_BACK;
  if (ts > 0) { const w = 50, tip = Math.min(H2, TIP0 + V_STICK * ts + 0.5 * G * ts * ts); if (tip > SLIT_TOP) p.rect(-w / 2, SLIT_TOP, w, tip - SLIT_TOP); }
  return p;
}
function drawCard(t, clip, mono) { // card centred on the origin; mono = flat silhouette colour
  ctx.save();
  if (clip) { ctx.beginPath(); clip.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.clip(); }
  if (mono) { ctx.fillStyle = mono; ctx.fillRect(-H2, -H2, SQ, SQ); ctx.restore(); return; }
  ctx.shadowColor = 'rgba(120,10,30,0.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12;
  ctx.fillStyle = RED; ctx.fillRect(-H2, -H2, SQ, SQ);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = KEY; ctx.fill(keyholePath(t));
  ctx.restore();
}
// ---------- motion measured frame by frame from the reference (its pts, not frame counts: it is a variable-rate screen recording) ----------
const TAP = 3.155, T_ACC = 3.96, IMP1 = 3.19, IMP2 = 3.222, IMP_END = 3.255;
// swing per half (deg): snaps ~60° within 0.1 s of the hit, drifts ~42°/s, then accelerates (~3400°/s²) until the outer legs collide at 135°
function swingDeg(t) {
  const dt = Math.max(0, t - TAP), acc = Math.max(0, t - T_ACC);
  return Math.min(135, 62 * (1 - Math.exp(-dt / 0.055)) + 42 * dt + 1700 * acc * acc);
}
// the joint (tapped corner): jolts, creeps down-left, then shoots to the flare spot with acceleration
function cardPivot(t) {
  const dt = Math.max(0, t - TAP), f = 0.35 * (1 - Math.exp(-dt / 0.07)) + 0.65 * clamp(dt / 0.805);
  const bx = TR[0] - 250 * f, by = TR[1] + 195 * f, u = seg(t, T_ACC, CUT) ** 2;
  const lt = Math.max(0, t - CUT); // after the cut the corner keeps sliding down-left, gently speeding up (measured ~60px over 1.5s)
  return { x: lerp(bx, FX, u) - 30 * lt - 8 * lt * lt, y: lerp(by, FY, u) + 20 * lt + 5 * lt * lt };
}
function cardZoom(t) { return (1 + 0.165 * clamp((t - TAP) / 0.8)) * (1 + 0.6 * seg(t, T_ACC, CUT) ** 2); }
function card(t, mono) {
  if (t < TAP) {
    ctx.save(); ctx.translate(CX, CY + 7 * landK(t)); const s = lerp(0.92, 1, easeOut(seg(t, 0, 0.3))); ctx.scale(s, s); drawCard(t); ctx.restore();
    return;
  }
  const { x, y } = cardPivot(t), th = swingDeg(t) * Math.PI / 180, z = cardZoom(t), h = H2 + 1;
  for (const [dir, clip] of [[1, [[-h, -h], [h, -h], [-h, h]]], [-1, [[h, -h], [h, h], [-h, h]]]]) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(dir * th); ctx.scale(z, z); ctx.translate(-H2, H2); drawCard(t, clip, mono); ctx.restore();
  }
}
// two impact frames right after the hit: black with white halves, then the inverse, with a light streak along the cut
function rngOf(k) { let v = k; return () => ((v = (v * 16807) % 2147483647) - 1) / 2147483646; }
function focusLines(cx, cy, r0, n, k, col, wmax = 12) { // manga focus lines: thin wedges aimed at the hit
  const r = rngOf(k); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, ri = r0 * (0.8 + r() * 0.7), w = r() ** 2 * wmax + 1;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * ri, cy + Math.sin(a) * ri);
    ctx.lineTo(cx + Math.cos(a) * 2600 - Math.sin(a) * w, cy + Math.sin(a) * 2600 + Math.cos(a) * w);
    ctx.lineTo(cx + Math.cos(a) * 2600 + Math.sin(a) * w, cy + Math.sin(a) * 2600 - Math.cos(a) * w); ctx.fill();
  }
}
function impactFrame(t) {
  const dark = t < IMP2, bg = dark ? '#050505' : '#f6f5f2', ink = dark ? '#ffffff' : '#0a0a0a';
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const { x, y } = cardPivot(t);
  // embossed disc top right (shaded rim, as in the reference)
  const dx = x + 420, dy = y - 330, rg = ctx.createRadialGradient(dx - 60, dy + 60, 150, dx, dy, 420);
  rg.addColorStop(0, dark ? '#0d0d0d' : '#ffffff'); rg.addColorStop(0.75, dark ? '#1c1c1c' : '#e4e3e0'); rg.addColorStop(0.93, dark ? '#9a9a9a' : '#8a8986'); rg.addColorStop(1, bg);
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(dx, dy, 420, 0, 7); ctx.fill();
  // diagonal tube: pale core, hard shaded rims
  ctx.save(); ctx.translate(x - 80, y + 80); ctx.rotate(-Math.PI / 4);
  const tube = ctx.createLinearGradient(0, -330, 0, 330), rim = dark ? '#d8d8d8' : '#121212', core = dark ? '#0a0a0a' : '#fbfbf9';
  tube.addColorStop(0, bg); tube.addColorStop(0.02, rim); tube.addColorStop(0.12, core); tube.addColorStop(0.88, core); tube.addColorStop(0.98, rim); tube.addColorStop(1, bg);
  ctx.fillStyle = tube; ctx.fillRect(-2600, -330, 5200, 660); ctx.restore();
  focusLines(x, y, 230, 170, dark ? 11 : 23, dark ? 'rgba(255,255,255,0.9)' : 'rgba(0,0,0,0.85)');
  card(t, ink);
  sparks(t + 0.06, ink);
}
// white shards kicked out of the tapped corner, then falling off
function sparks(t, col = '#fff') {
  const u = t - IMP1; if (u < 0 || u > 0.45) return;
  const r = rngOf(99); ctx.fillStyle = col;
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI * (0.05 + r() * 0.75), v = 900 + r() * 1500, s = 6 + r() * 14, d = v * u * (1 - u * 0.9);
    const P = cardPivot(t), px = P.x + Math.cos(a) * d, py = P.y + Math.sin(a) * d + 900 * u * u;
    ctx.globalAlpha = 1 - u / 0.45; ctx.save(); ctx.translate(px, py); ctx.rotate(a + u * 9);
    ctx.beginPath(); ctx.moveTo(s * 2.2, 0); ctx.lineTo(-s, s * 0.6); ctx.lineTo(-s, -s * 0.6); ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// ---------- dart: slides out of the slot, lingers along the bottom, then accelerates round the arc and hits the corner at full speed ----------
const EMERGE = 1.62, V_SLOW = 250, T_BRAKE = EMERGE + (V_EXIT - V_SLOW) / G; // brake at g from exit speed to the measured cruise
const SLOT = [CX, CY + H2 - 24], S0 = [CX + 30, CY + H2 + 70];
// progress along the arc, taken from the reference track's arc length at each timestamp
const DART_U = [[1.773, 0], [1.84, 0.047], [1.906, 0.079], [2.006, 0.117], [2.106, 0.148], [2.206, 0.171], [2.306, 0.188], [2.405, 0.202], [2.504, 0.219], [2.604, 0.244], [2.671, 0.27], [2.897, 0.426], [3.098, 0.763], [3.131, 0.893], [3.155, 1]];
const ARC = (() => { // circle through S0 and the corner, centre pushed out to the right
  const mx = (S0[0] + TR[0]) / 2, my = (S0[1] + TR[1]) / 2, dx = TR[0] - S0[0], dy = TR[1] - S0[1], n = Math.hypot(dx, dy);
  const cx = mx + (-dy / n) * 240, cy = my + (dx / n) * 240, r = Math.hypot(S0[0] - cx, S0[1] - cy);
  const a0 = Math.atan2(S0[1] - cy, S0[0] - cx); let a1 = Math.atan2(TR[1] - cy, TR[0] - cx);
  if (a1 > a0) a1 -= Math.PI * 2;
  return { cx, cy, r, a0, a1 };
})();
function dartU(t) {
  for (let i = 1; i < DART_U.length; i++) if (t <= DART_U[i][0]) { const [t0, u0] = DART_U[i - 1], [t1, u1] = DART_U[i]; return lerp(u0, u1, (t - t0) / (t1 - t0)); }
  return 1;
}
const L0 = Math.hypot(S0[0] - SLOT[0], S0[1] - SLOT[1]), L_ARC = ARC.r * Math.abs(ARC.a1 - ARC.a0);
const sBrake = (t) => { const u = Math.min(t, T_BRAKE) - EMERGE; return V_EXIT * u - 0.5 * G * u * u; };
const U_J = (sBrake(T_BRAKE) - L0) / L_ARC, U_M = dartU(T_BRAKE); // hand over to the measured arc progress
function dartPos(t) {
  let u;
  if (t < T_BRAKE) { const s = sBrake(t); if (s < L0) { const k = s / L0; return [lerp(SLOT[0], S0[0], k), lerp(SLOT[1], S0[1], k)]; } u = (s - L0) / L_ARC; }
  else u = U_J + (dartU(t) - U_M) * (1 - U_J) / (1 - U_M);
  if (t < TAP) { const a = lerp(ARC.a0, ARC.a1, u); return [ARC.cx + Math.cos(a) * ARC.r, ARC.cy + Math.sin(a) * ARC.r]; }
  const { x, y } = cardPivot(t); return [x, y];
}
function cursor(t, ink = '#fff') {
  if (t < EMERGE || t >= CUT) return;
  const [x, y] = dartPos(t), [px, py] = dartPos(Math.max(EMERGE, Math.min(t, TAP - 0.004) - 0.012));
  const head = t < TAP ? Math.atan2(y - py, x - px) : Math.atan2(TR[1] - py, TR[0] - px);
  const squash = 1 - 0.35 * Math.sin(Math.PI * seg(t, TAP - 0.02, TAP + 0.1));
  const ring = seg(t, TAP, TAP + 0.35);
  if (ring > 0 && ring < 1 && ink === '#fff') { ctx.strokeStyle = `rgba(255,255,255,${0.85 * (1 - ring)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(TR[0], TR[1], 10 + ring * 50, 0, 7); ctx.stroke(); }
  ctx.save(); ctx.translate(x, y); ctx.rotate(head); ctx.scale(1.6, 1.6);
  ctx.scale(squash * easeOut(seg(t, EMERGE, EMERGE + 0.2)), 1 / squash);
  ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = 9; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-17, -15); ctx.lineTo(19, 0); ctx.lineTo(-17, 15); ctx.closePath();
  ctx.stroke(); ctx.fill(); ctx.restore();
}

// ---------- dark scene: light-beam burst from a flare ----------
// separate bands measured on an arc around the flare in the reference (deg, half-width deg, inner->tail colours, inner sliver):
// crisp edges, dark gaps between them, nothing blended together
const D = Math.PI / 180;
const BANDS = [
  [-70, 4.0, ['#ff4f78', '#e8264f'], 'rgba(120,10,45,0.55)'],
  [-53, 5.5, ['#ff7ea3', '#8c1a40'], 'rgba(255,170,200,0.45)'],
  [-39, 7.0, ['#ffffff', '#ffd3df'], 'rgba(255,150,185,0.55)'],
  [-25, 6.0, ['#ff5a82', '#c81c44'], 'rgba(60,6,30,0.7)'],
];
// wedge whose two edges flow: each edge bends by a travelling wave that grows toward the tail
// smooth step that bulges an edge outward past fraction p of the beam
const bulge = (k, p) => 1 / (1 + Math.exp(-(k - p) / 0.045));
// wedge whose edges carry soft step-bulges that slide out along the beam, plus a slow ripple: the flowing curves
function wavyWedge(ang, half, len, ph, lt, amp = 0.05) {
  ctx.beginPath(); ctx.moveTo(OX, OY);
  for (const [side, dir] of [[-1, 1], [1, -1]]) {
    const p1 = 0.22 + 0.18 * (0.5 + 0.5 * Math.sin(ph * 3.1 + side)) + lt * 0.14, p2 = p1 + 0.28 + 0.1 * Math.sin(ph * 1.7 - side);
    const s1 = Math.sin(ph * 2.3 + side * 1.9) > 0 ? 1 : -1;
    for (let i = 0; i <= 48; i++) {
      const k = dir > 0 ? i / 48 : 1 - i / 48, d = k * len;
      const off = amp * (s1 * bulge(k, p1) - 0.6 * s1 * bulge(k, p2)) + 0.02 * k * Math.sin(k * 6 + ph - lt * 2.2);
      const a = ang + side * (half + off * Math.min(1, k * 4));
      ctx.lineTo(OX + Math.cos(a) * d, OY + Math.sin(a) * d);
    }
  }
  ctx.closePath();
}let OX = FX, OY = FY; // beam origin = the shooting corner
function wedge(ang, half, len) {
  ctx.beginPath(); ctx.moveTo(OX, OY);
  ctx.lineTo(OX + Math.cos(ang - half) * len, OY + Math.sin(ang - half) * len);
  ctx.lineTo(OX + Math.cos(ang + half) * len, OY + Math.sin(ang + half) * len); ctx.closePath();
}
function darkScene(t) {
  [OX, OY] = [cardPivot(t).x, cardPivot(t).y];
  const lt = t - CUT, drift = lt * 0.025, grow = (len) => len * 1.6 * smooth9(seg(lt + 0.28, 0, 0.4)); // shot starts before the cut: 90% out on the first frame, then settles with no jolt
  const bg = ctx.createRadialGradient(OX, OY, 50, OX + 300, OY - 400, 1700);
  bg.addColorStop(0, '#4a0c22'); bg.addColorStop(0.45, '#170b22'); bg.addColorStop(1, '#07071a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const side = ctx.createLinearGradient(0, 0, 520, 0); side.addColorStop(0, 'rgba(190,25,60,0.55)'); side.addColorStop(1, 'rgba(190,25,60,0)');
  ctx.fillStyle = side; ctx.fillRect(0, 0, 520, H);
  // big soft circle glare behind the beams, drifting slowly
  const gx = OX + 180 + lt * 30, gy = OY - 520, ring = ctx.createRadialGradient(gx, gy, 380, gx, gy, 560);
  ring.addColorStop(0, 'rgba(120,60,150,0.10)'); ring.addColorStop(0.85, 'rgba(160,80,170,0.16)'); ring.addColorStop(0.92, 'rgba(255,170,220,0.22)'); ring.addColorStop(1, 'rgba(120,60,150,0)');
  ctx.fillStyle = ring; ctx.beginPath(); ctx.arc(gx, gy, 560, 0, 7); ctx.fill();
  // red ribbon swell along the lower right
  ctx.fillStyle = '#ec2a58';
  ctx.beginPath(); ctx.moveTo(OX, OY);
  for (let x = OX; x <= W + 20; x += 20) { const k = (x - OX) / (W - OX); ctx.lineTo(x, OY - k * 330 + Math.sin(k * 9 - lt * 2.2) * 34 * k); }
  for (let x = W + 20; x >= OX; x -= 20) { const k = (x - OX) / (W - OX); ctx.lineTo(x, OY - k * 170 + Math.sin(k * 7 - lt * 1.7 + 1) * 26 * k); }
  ctx.closePath(); ctx.fill();
  const widen = lerp(0.12, 1, smooth9(seg(lt + 0.56, 0, 0.8))); // ~90% wide on the first frame, then settles
  BANDS.forEach(([deg, hw, [c0, c1], inner], i) => {
    const ang = deg * D + drift * (deg < -50 ? -1 : 1), half = hw * D * widen, L = grow(2600);
    const g = ctx.createLinearGradient(OX, OY, OX + Math.cos(ang) * 1800, OY + Math.sin(ang) * 1800);
    g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.fillStyle = g; wavyWedge(ang, half, L, i * 1.7, lt, half * 0.35); ctx.fill();
    if (inner) { ctx.fillStyle = inner; wavyWedge(ang + half * 0.25, half * 0.45, L, i * 1.7 + 2, lt, half * 0.5); ctx.fill(); }
  });
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(255,220,235,0.55)'; ctx.lineWidth = 1.5; // hairlines
  for (const a of [-1.05, -0.62, -0.42]) { const ang = a + drift; ctx.beginPath(); ctx.moveTo(OX, OY); ctx.lineTo(OX + Math.cos(ang) * grow(2400), OY + Math.sin(ang) * grow(2400)); ctx.stroke(); }
  // flare: glow, four-point star, bokeh
  const pulse = 1 + Math.sin(lt * 5) * 0.06;
  const glow = ctx.createRadialGradient(OX, OY, 0, OX, OY, 260 * pulse);
  glow.addColorStop(0, 'rgba(255,255,255,1)'); glow.addColorStop(0.08, 'rgba(255,150,220,0.9)'); glow.addColorStop(0.4, 'rgba(255,40,140,0.25)'); glow.addColorStop(1, 'rgba(255,0,100,0)');
  ctx.fillStyle = glow; ctx.fillRect(OX - 300, OY - 300, 600, 600);
  for (const [sx, sy, len] of [[1, 0, 520], [0, 1, 210]]) {
    const g = ctx.createLinearGradient(OX - sx * len, OY - sy * len, OX + sx * len, OY + sy * len);
    g.addColorStop(0, 'rgba(255,120,200,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,120,200,0)');
    ctx.fillStyle = g; ctx.fillRect(OX - sx * len - sy * 3, OY - sy * len - sx * 3, sx * len * 2 + sy * 6, sy * len * 2 + sx * 6);
  }
  ctx.fillStyle = 'rgba(255,170,210,0.13)';
  for (const [d, r] of [[-0.25, 110], [0.3, 80], [0.55, 46], [0.8, 120], [1.2, 70]]) { ctx.beginPath(); ctx.arc(OX + 520 * d, OY - 420 * d, r, 0, 7); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over';
  // white bloom on the cut, fade to black at the end
  const flash = 0;
  if (flash > 0) { ctx.fillStyle = `rgba(255,225,240,${flash * 0.22})`; ctx.fillRect(0, 0, W, H); }
  const out = seg(t, DUR - 0.35, DUR);
  if (out > 0) { ctx.fillStyle = `rgba(0,0,0,${out})`; ctx.fillRect(0, 0, W, H); }
}

function cornerGlow(t) { // the joint heats up as it shoots off
  const g = seg(t, T_ACC, CUT);
  if (!g) return;
  const { x, y } = cardPivot(t), r = 60 + 260 * g;
  const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
  rg.addColorStop(0, `rgba(255,255,255,${g})`); rg.addColorStop(0.15, `rgba(255,60,110,${0.95 * g})`); rg.addColorStop(1, 'rgba(220,20,70,0)');
  ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function render(t) {
  if (t >= IMP1 && t < IMP_END) { impactFrame(t); cursor(t, t < IMP2 ? '#fff' : '#0a0a0a'); return; }
  if (t < CUT) {
    const k = seg(t, IMP_END, IMP_END + 0.3), amp = t >= IMP_END ? 26 * (1 - k) ** 2 : 0, zz = 1 + 0.05 * (1 - k) ** 3 * (t >= IMP_END);
    ctx.fillStyle = CREAM; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(TR[0], TR[1]); ctx.scale(zz, zz); ctx.translate(-TR[0] + Math.sin(t * 173) * amp, -TR[1] + Math.cos(t * 131) * amp);
    creamScene(t); card(t); cursor(t); cornerGlow(t); sparks(t); ctx.restore(); return;
  }
  darkScene(t); // hard cut, as in the reference
}
export { DUR, CUT };
export function keyhole(c, t) { ctx = c; render(Math.min(DUR - 1e-3, Math.max(0, t))); }
