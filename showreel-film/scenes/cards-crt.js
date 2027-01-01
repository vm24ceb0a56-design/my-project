// Old screen: code typed with glowing new letters (504-526), then red and broken into blocks over "Meet" (188-204)
import { layer, track, clamp, lerp, seg, hash } from '../kit.js';
import { fill, lin, rad, field, noise } from './cards-util.js';

const CODE = `export async function handleCheckout(cart, user, promoCode) {
  trackEvent("checkout_started", { items: cart.items.length });

  const subtotal = calculateSubtotal(cart.items);
  const discount = promoCode ? await applyDiscount(promoCode, subtotal)
  const shipping = calculateShipping(subtotal - discount);
  const tax = (subtotal - discount) * TAX_RATE;
  const total = subtotal - discount + shipping + tax;

// checkout.js
import { createOrder, applyDiscount, sendReceipt } from "./services/orders";
import { trackEvent } from "./utils/analytics";

const TAX_RATE = 0.08;
const FREE_SHIPPING_THRESHOLD = 50;

function calculateSubtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function calculateShipping(subtotal) {
  return subtotal > FREE_SHIPPING_THRESHOLD ? 0 : 5.99;
}

function formatCurrency(value) {
  return \`$\${value.toFixed(2)}\`;
}

export async function handleCheckout(cart, user, promoCode) {
  trackEvent("checkout_started", { items: cart.items.length });

  const subtotal = calculateSubtotal(cart.items);
  const discount = promoCode ? await applyDiscount(promoCode, subtotal)
  const shipping = calculateShipping(subtotal - discount);
  const tax = (subtotal - discount) * TAX_RATE;
  const total = subtotal - discount + shipping + tax;

  const order = await createOrder({
    userId: user.id,
    email: user.email,
    amount: total,
    address: user.shipping.address, // BUG: user.shipping is undefined
    items: cart.items,
  });

  await sendReceipt(user.email, {
    orderId: order.confirmationId,
    total: formatCurrency(total),
  });

  trackEvent("checkout_completed", { orderId: order.confirmationId });
  return order.confirmationId;
}`.split('\n');
const PITCH = 34.05, X0 = 76, CW = 15.82, PX = 2.27, START = []; let sum = 0; for (const l of CODE) { START.push(sum); sum += l.length; }
const at = (line, col) => START[line] + col;
const TYPED = [[504.8, 0], [506, at(0, 27)], [507, at(1, 0)], [508, at(3, 13)], [509, at(4, 30)], [510, at(6, 13)], [511, at(9, 5)], [512, at(13, 19)], [513, at(17, 33)], [514, at(25, 11)], [515, at(29, 46)], [516, at(33, 46)], [517, at(37, 23)], [518, at(43, 0)], [519, at(45, 0)], [520, at(48, 5)], [522, at(49, 0)], [523, at(51, 20)], [525, sum]];
const TOP = [[511, 47], [512, 23], [513, -28], [514, -182], [515, -347], [516, -540], [517, -637], [518, -742], [519, -795], [520, -854], [521, -889], [522, -926], [523, -950], [524, -972], [525, -988], [526, -1005], [527, -1015]];
const cut = layer(1280, 60), hot = layer(1920, 1080), sharp = layer(1920, 1080), soft = layer(1920, 1080), strips = {};

// one line as pixel type: small, cut to hard dots, enlarged later
function strip(i) {
  if (strips[i]) return strips[i]; const w = Math.ceil(CODE[i].length * CW / PX) + 8, s = layer(w, 18); s.font = '400 13.4px "JetBrains Mono"'; s.fillStyle = '#fff'; s.textBaseline = 'alphabetic'; const cw = s.measureText('m').width;
  [...CODE[i]].forEach((ch, c) => { s.save(); s.translate(Math.round(c * CW / PX) + 1, 13); s.scale(CW / PX / cw, 1); s.fillText(ch, 0, 0); s.restore(); });
  const d = s.getImageData(0, 0, w, 18); for (let p = 3; p < d.data.length; p += 4) d.data[p] = d.data[p] > 92 ? 255 : d.data[p] > 60 ? 90 : 0; s.putImageData(d, 0, 0); return strips[i] = s; }

function plate(g) {
  fill(g, '#0b0c0b'); const q = (x, w, c) => { g.fillStyle = lin(g, x, 0, x + w, 0, [[0, c + '00'], [.4, c], [.75, c], [1, c + '00']]); g.fillRect(x, 0, w, 720); };
  q(26, 52, '#181c1f'); q(1206, 66, '#1b2022'); g.fillStyle = lin(g, 0, 200, 0, 560, [[0, 'rgba(8,8,8,0)'], [.5, 'rgba(8,8,8,.55)'], [1, 'rgba(8,8,8,0)']]); g.fillRect(0, 200, 78, 360); g.fillRect(1206, 200, 74, 360);
  g.save(); g.filter = 'blur(9px)'; g.fillStyle = '#080908'; g.beginPath(); g.moveTo(92, 40); g.quadraticCurveTo(68, 360, 84, 690); g.quadraticCurveTo(100, 740, 200, 745); g.lineTo(1120, 745); g.quadraticCurveTo(1190, 740, 1204, 690); g.quadraticCurveTo(1224, 360, 1200, 40); g.quadraticCurveTo(1170, -20, 1100, -20); g.lineTo(190, -20); g.quadraticCurveTo(110, -20, 92, 40); g.fill();
  g.filter = 'blur(14px)'; g.fillStyle = '#121413'; g.beginPath(); g.roundRect(104, 6, 1080, 712, 60); g.fill(); g.restore();
  g.fillStyle = rad(g, 700, 250, 620, [[0, 'rgba(255,255,240,.035)'], [1, 'rgba(255,255,240,0)']]); g.fillRect(80, 0, 1130, 720);
  for (const [x, y, r, a] of [[310, 230, 62, .085], [295, 300, 36, .06], [420, 110, 90, .04], [560, 170, 70, .02], [1060, 70, 45, .025]]) { g.fillStyle = rad(g, x, y, r, [[0, `rgba(220,225,210,${a})`], [1, 'rgba(220,225,210,0)']]); g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(200,200,190,${.05 + hash(i, 3) * .13})`; g.fillRect(100 + hash(i, 1) * 1080, hash(i, 2) * 720, 1.6, 1.4); }
}
const scan = (g) => { g.fillStyle = 'rgba(0,0,0,.13)'; for (let y = 0; y < 720; y += 4) g.fillRect(80, y, 1130, 1.3); };

const AGE = [[0, '#1f8cff'], [.42, '#46a9ff'], [.62, '#a9dcff'], [.84, '#eef8ff'], [1, '#b9bbb8']], SPAN = 52, HOTFADE = [[513, 1], [514, .6], [515, .4], [517, .4], [518, 0]];
const RED_FROM = { 41: 37, 42: 4, 43: 2, 50: 2 }; // line: first red column
function type(f, red) {
  const top = red ? 223 - 37 * PITCH : track(TOP, f), n = red ? 1e9 : track(TYPED, f), glow = red ? 0 : track(HOTFADE, f), sm = red ? 0 : Math.abs(track(TOP, f + .25) - track(TOP, f - .25)) * .8, drag = Math.max(0, sm - 30) * .85;
  for (const c of [sharp, hot]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, 1920, 1080); c.setTransform(1.5, 0, 0, 1.5, 0, 0); } let last = null;
  for (let i = 0; i < CODE.length; i++) { const y = top + i * PITCH, shown = clamp(n - START[i], 0, CODE[i].length); if (y < -30 || y > 750 || !shown) continue; last = [y, shown];
    const s = strip(i), sw = Math.min(s.c.width, Math.ceil((shown * CW + PX) / PX)), age0 = n - START[i], fresh = glow > 0 && age0 - shown < SPAN, rc = red ? RED_FROM[i] : undefined, redEnd = i === 50 ? 35 * CW : 1280;
    cut.globalCompositeOperation = 'source-over'; cut.clearRect(0, 0, 1280, 60); cut.drawImage(s.c, 0, 0, sw, 18, 0, 0, sw * PX, 18 * PX); cut.globalCompositeOperation = 'source-atop';
    cut.fillStyle = fresh ? lin(cut, (age0 - SPAN) * CW, 0, age0 * CW, 0, AGE.map(([p, c]) => [1 - p, c]).reverse()) : '#b9bbb8'; cut.fillRect(0, 0, 1280, 60); if (rc !== undefined) fill(cut, '#e00a22', rc * CW, 0, redEnd - rc * CW, 60);
    const smear = drag > 1.5 ? 13 : 1; for (let k = 0; k < smear; k++) { sharp.globalAlpha = smear > 1 ? Math.max(.12, .22 - drag * .006) : 1; sharp.drawImage(cut.c, 0, 0, 1280, 50, X0, y - 21 + (smear > 1 ? (k / 12 - .5) * drag : 0), 1280, 50); } sharp.globalAlpha = 1;
    const from = rc !== undefined ? rc * CW : fresh ? Math.max(0, age0 - SPAN * .85) * CW : -1; if (from >= 0 && from < 1200) { hot.globalAlpha = red ? 1 : glow; hot.drawImage(cut.c, from, 0, redEnd - from, 50, X0 + from, y - 21, redEnd - from, 50); } }
  for (const c of [sharp, hot]) { c.globalCompositeOperation = 'destination-in'; c.fillStyle = lin(c, 74, 0, 1206, 0, [[0, 'rgba(0,0,0,0)'], [.022, '#000'], [.976, '#000'], [.99, 'rgba(0,0,0,0)']]); c.fillRect(0, 0, 1280, 720); c.globalCompositeOperation = 'source-over'; }
  return { last, glow }; }

// sharp only in a soft oval; out of focus towards the edges
function focus(g, cy, far = 0) {
  soft.setTransform(1, 0, 0, 1, 0, 0); soft.globalCompositeOperation = 'source-over'; soft.clearRect(0, 0, 1920, 1080); soft.filter = 'blur(5px)'; soft.drawImage(sharp.c, 0, 0); soft.filter = 'none';
  const oval = (c, mode) => { c.save(); c.setTransform(1.5, 0, 0, 1.5, 0, 0); c.globalCompositeOperation = mode; c.translate(660, cy); c.scale(1, .52); c.fillStyle = rad(c, 0, 0, 640, [[0, '#000'], [.5, '#000'], [.88, 'rgba(0,0,0,0)']]); c.fillRect(-900, -1800, 1800, 3600); c.restore(); };
  oval(sharp, 'destination-in'); oval(soft, 'destination-out'); g.save(); g.globalCompositeOperation = 'lighter'; g.filter = `blur(${.7 + far}px)`; g.drawImage(sharp.c, 0, 0, 1280, 720); g.filter = 'none'; g.drawImage(soft.c, 0, 0, 1280, 720); g.globalAlpha = .12; g.drawImage(soft.c, 0, 0, 1280, 720); g.restore(); }

function halo(g, k, amt) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; for (const [b, n] of amt) { g.filter = `blur(${b}px)`; for (let i = 0; i < n; i++) g.drawImage(hot.c, 0, 0, 1280, 720); } g.restore(); }
const pool = (g, x, y, w, sy, stops) => { g.save(); g.translate(x, y); g.scale(1, sy); g.fillStyle = rad(g, 0, 0, w, stops); g.fillRect(-w, -w, 2 * w, 2 * w); g.restore(); };

function typing(g, f) {
  plate(g); const { last, glow } = type(f, false);
  if (glow > 0 && last && f > 505) { const [y, n] = last, x = X0 + n * CW; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = glow;
    for (const [cx, w, c, a] of [[x - 120, 380, '20,84,180', .36], [Math.max(x, 560), 560, '80,110,165', .15], [640, 800, '30,46,78', .26]]) pool(g, cx, y + 6, w, .52, [[0, `rgba(${c},${a})`], [.4, `rgba(${c},${a * .45})`], [1, `rgba(${c},0)`]]); g.restore(); }
  halo(g, .62, [[5, 2], [16, 3], [44, 2]]); focus(g, track([[504, 300], [511, 300], [514, 330], [517, 340], [520, 330], [526, 330]], f), track([[513, 0], [515, 1.6], [517, 1.6], [520, .7], [523, 0]], f)); scan(g);
}

const FRONT = [[187.4, 10], [188, 26], [189, 44], [190, 76], [191, 128], [192, 190], [193, 262], [194, 322], [195, 424], [196, 500], [197, 552], [198, 592], [199, 655], [200, 690], [201, 706], [202, 718], [204, 745]];
const broken = layer(1920, 1080), CELL = 12.8, FIELDS = [[190, 'meet192'], [192, 'meet192'], [194, 'meet194'], [196, 'meet196'], [198, 'meet198'], [200, 'meet200'], [202, 'meet202'], [204, 'meet204']];
function meet(g, f) {
  let i = FIELDS.findIndex((v) => v[0] > f); if (i < 0) i = FIELDS.length - 1; i = Math.max(1, i); field(g, FIELDS[i - 1][1], FIELDS[i][1], seg(f, FIELDS[i - 1][0], FIELDS[i][0]));
  if (f < 192) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .72 * (1 - seg(f, 190, 192)); g.fillStyle = lin(g, 0, 0, 1280, 0, [[0, '#a040b0'], [.25, '#f0a0ff'], [.45, '#ffffff'], [.62, '#90ffff'], [1, '#3080e0']]); g.fillRect(0, 0, 1280, 200); g.restore(); }
  const a = seg(f, 194.15, 194.9), s = track([[194, 575], [195, 589], [196, 604], [198, 634], [200, 650], [204, 670], [205, 673]], f) / 670; if (a <= 0) return;
  g.save(); g.globalAlpha = a; g.translate(640, 356); g.scale(s, s); g.filter = `blur(${lerp(1.6, .7, seg(f, 195, 200))}px)`; g.font = '500 301px Inter'; g.letterSpacing = '-7px'; g.textAlign = 'center'; g.scale(670 / (g.measureText('Meet').width - 24), 1); g.fillStyle = '#fff'; g.fillText('Meet', -2, 109); g.restore(); }

function redScreen(g, front) {
  plate(g); type(0, true); g.save(); g.globalCompositeOperation = 'lighter';
  for (const [x, y, w, a] of [[930, 370, 620, .2], [300, 640, 560, .3], [440, 440, 900, .11]]) pool(g, x, y, w, .55, [[0, `rgba(150,10,30,${a})`], [.5, `rgba(130,10,26,${a * .5})`], [1, 'rgba(120,8,20,0)']]);
  g.restore(); halo(g, .8, [[4, 1], [14, 2], [34, 1]]); focus(g, 330); scan(g);
  g.save(); g.globalCompositeOperation = 'screen'; g.translate(0, front); // light of what lies behind falls on the screen
  g.fillStyle = lin(g, 0, -60, 0, 330, [[0, 'rgba(40,110,235,.62)'], [.3, 'rgba(34,84,190,.3)'], [1, 'rgba(20,50,130,0)']]); g.fillRect(0, -front - 60, 1280, front + 390); g.fillStyle = 'rgba(80,34,84,.22)'; g.fillRect(84, -front, 1120, 720);
  pool(g, 520, -30, 640, .5, [[0, 'rgba(215,120,220,.55)'], [.5, 'rgba(150,70,170,.34)'], [1, 'rgba(120,40,140,0)']]); g.restore(); }

function breaking(g, f) {
  meet(g, f); if (f > 203.6) return; const front = track(FRONT, f), b = broken; b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.globalAlpha = 1; b.clearRect(0, 0, 1920, 1080); b.save(); b.scale(1.5, 1.5); redScreen(b, front); fill(b, `rgba(20,4,16,${.5 * seg(f, 192, 197)})`); b.restore();
  const nx = 100, ny = 57, D = new Float32Array(nx * ny), rough = track([[188, 10], [189, 34], [190, 62], [191, 115], [193, 190], [195, 180], [197, 130], [199, 100], [201, 60], [203, 50]], f), T = f * .16;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const n = noise(i / 7, j / 5.5 - T, 1) * .56 + noise(i / 3.3, j / 2.8 - T * 1.5, 2) * .72 + hash(i * 1.3 + j * 77.7, 5) * .05 - .665; D[j * nx + i] = (j + .5) * CELL + n * rough * 1.9 - front; }
  const d = (i, j) => (j < 0 ? -99 : j >= ny || i < 0 || i >= nx ? 99 : D[j * nx + i]), S = 1.5 * CELL, R = (j) => [Math.floor(j * S), Math.floor((j + 1) * S)], boxes = [], reach = track([[188, 18], [189, 34], [191, 72], [193, 84], [195, 62], [198, 40], [202, 22]], f);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = d(i, j), [x0, x1] = R(i), [y0, y1] = R(j), h1 = hash(i + j * 131, 11), h2 = hash(i + j * 131, 12), lone = h1 > .994 && Math.abs(v) < rough * .9 && f > 188.6;
    if (v < 0 && !lone) { b.clearRect(x0, y0, x1 - x0, y1 - y0); continue; }
    const band = reach * (noise(i / 2.4, j / 2.2, 9) * 2.3 - .25); if (v > band && !lone) continue;
    const rim = lone || Math.max(d(i, j + 1), d(i - 1, j), d(i + 1, j)) > band; boxes.push([x0, y0, x1 - x0, y1 - y0, rim, h1, h2]); }
  const glow = hot; glow.setTransform(1, 0, 0, 1, 0, 0); glow.clearRect(0, 0, 1920, 1080);
  const early = 1 - seg(f, 191.8, 193.2), warm = seg(f, 193.6, 195.4), late = seg(f, 197.5, 200);
  for (const [x, y, w, h, rim, h1, h2] of boxes) { let c, a;
    if (late > h1 * .9) { c = h2 > .6 ? '#8fe6ff' : h2 > .3 ? '#f09ae0' : '#c03058'; a = .8; } else if (h1 < early) { c = h2 > .8 ? '#66dcff' : '#32a2dc'; a = .78; }
    else if (warm < .5 || h2 > .55 + warm * .2) { c = h2 > .82 ? '#8fd4ff' : '#4a86dc'; a = rim ? .85 : .1; } else { c = h1 > .7 ? '#e88f86' : h1 > .35 ? '#c23a45' : '#5a1f38'; a = .75; }
    b.globalAlpha = a; b.fillStyle = c; b.fillRect(x, y, w, h); if (h2 > .35) { glow.globalAlpha = late > .5 ? .7 : 1; glow.fillStyle = x > 760 || h1 > .5 ? '#7fdcff' : '#f3a4ff'; glow.fillRect(x, y, w, h); } }
  b.globalAlpha = 1; b.globalCompositeOperation = 'source-over'; g.save(); const bl = lerp(0, 1.6, seg(f, 193, 197)); if (bl > .2) g.filter = `blur(${bl}px)`; g.drawImage(b.c, 0, 0, 1280, 720); g.restore(); glow.globalAlpha = 1; halo(g, track([[188, .06], [191, .1], [193, .22], [195, .3], [198, .34], [201, .3]], f), [[7, 1], [20, 1]]);
}
export const scenes = [{ from: 188, to: 205, draw: breaking }, { from: 504, to: 527, draw: typing }];
