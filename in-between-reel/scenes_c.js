// v3 scenes timed to the approved gravity track (138.46 BPM, 26 frames a beat):
// falling square + hang, impact ring, bouncing-coin break, Cogito editorial on cream,
// engraved-line architecture, water-drop outro.
import { W, H, CX, CY, C, E, P, sp, buf, bg, rrect, text, rise, measure, lerp, clamp } from './lib.js';
import { drawCoin } from './scenes_words.js';
import { drawCoin as flatCoin } from './scenes_devices.js';

const TAU = Math.PI * 2;
export const BEAT = 26 / 60, BAR = 104 / 60;

// ---------- build: the square falls (pitch falls with t^2), hangs in the silence ----------
/** lt from the fall start (global 8.667). Falls 1.3 s, then hangs still for one beat. */
export function fallingSquare(ctx, lt) {
  const T = 1.3, y0 = -90, y1 = CY;
  const k = Math.min(lt, T) / T;
  const y = y0 + (y1 - y0) * k * k; // constant gravity
  ctx.fillStyle = C.R; ctx.fillRect(CX - 36, y - 36, 72, 72);
}

/** Impact ring at the drop: lt from the impact frame. */
export function impactRing(ctx, lt) {
  const p = P(lt, 0, 0.55); if (lt < 0 || p >= 1) return;
  ctx.save();
  ctx.strokeStyle = C.Y; ctx.globalAlpha = 1 - p * p; ctx.lineWidth = 12 * (1 - p) + 2;
  ctx.beginPath(); ctx.arc(CX, CY, 60 + 900 * E.o(p), 0, TAU); ctx.stroke();
  ctx.restore();
}

// ---------- break: a coin bouncing to rest on the ball's hits, then ring text, then the hang ----------
const HITS = [0, 52, 89, 116, 136, 150, 160, 167, 172].map((f) => f / 60); // ball hits, frames from 1456
const FLIPS = [2, 2, 1, 1, 1, 0, 0, 0];
const GB = 6000, FLOOR_B = 700, RB = 92;
const RING = 'IN BETWEEN  ·  EVERY FRAME  ·  ';
export function coinBreak(ctx, lt) {
  bg(ctx, C.K);
  // floor glow and hairline
  const g = ctx.createRadialGradient(CX, FLOOR_B + RB, 0, CX, FLOOR_B + RB, 760);
  g.addColorStop(0, 'rgba(39,72,245,0.30)'); g.addColorStop(1, 'rgba(39,72,245,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(125,178,255,0.18)'; ctx.fillRect(160, FLOOR_B + RB, W - 320, 2);
  let y = FLOOR_B, theta = 0, squash = 0;
  const last = HITS[HITS.length - 1];
  if (lt < last) {
    let i = 0; while (i < HITS.length - 1 && lt >= HITS[i + 1]) i++;
    const T = HITS[i + 1] - HITS[i], tau = lt - HITS[i];
    y = FLOOR_B - 0.5 * GB * tau * (T - tau);
    theta = Math.PI * FLIPS[i] * (tau / T);
    squash = Math.exp(-tau * 40) * 0.12 * (1 - i / HITS.length);
  } else squash = Math.exp(-(lt - last) * 40) * 0.05;
  // shadow on the floor: tighter and darker as the coin comes down
  const hgt = FLOOR_B - y, sh = clamp(1 - hgt / 700);
  ctx.save(); ctx.globalAlpha = 0.55 * sh; ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(CX + 18, FLOOR_B + RB + 4, RB * (0.6 + 0.4 * sh), 10, 0, 0, TAU); ctx.fill(); ctx.restore();
  // ring text from the rest pose; rotation stops dead in the silence (global 27.3 = local 3.033)
  const ringIn = E.o(P(lt, 2.92, 0.3));
  if (ringIn > 0) {
    const rot = 0.9 * (Math.min(lt, 3.033) - 2.92);
    ctx.save(); ctx.translate(CX, y); ctx.rotate(rot - Math.PI / 2);
    ctx.font = '500 26px Mono'; ctx.textBaseline = 'middle';
    const rr = RB + 58 + 30 * (1 - ringIn), n = RING.length, step = TAU / n;
    for (let j = 0; j < n; j++) {
      ctx.save(); ctx.rotate(j * step); ctx.translate(rr, 0); ctx.rotate(Math.PI / 2);
      ctx.globalAlpha = ringIn; ctx.fillStyle = j >= 14 && j < 25 ? C.Y : C.W;
      ctx.fillText(RING[j], -8, 0); ctx.restore();
    }
    ctx.strokeStyle = `rgba(125,178,255,${(0.35 * ringIn).toFixed(3)})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, rr - 26, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  ctx.save(); ctx.translate(CX, y + RB * squash); ctx.scale(1 + squash, 1 - squash);
  drawCoin(ctx, 0, 0, RB, theta);
  ctx.restore();
}

// ---------- drop 2: Cogito-style editorial on cream; giant type lands, exploded layers drop ----------
const CALLOUTS = ['01  FRAME', '02  CUT', '03  MOTION', '04  REVEAL'];
export function cogito(ctx, lt) {
  bg(ctx, C.CR);
  // crop marks
  ctx.strokeStyle = C.K; ctx.lineWidth = 2;
  for (const [x, y, dx, dy] of [[96, 54, 1, 1], [W - 96, 54, -1, 1], [96, H - 54, 1, -1], [W - 96, H - 54, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(x, y + dy * 34); ctx.lineTo(x, y); ctx.lineTo(x + dx * 34, y); ctx.stroke();
  }
  // line 1 lands on the impact frame (starts squashed below rest, springs up), then scrolls slowly left
  const y1 = 330 + 60 * (1 - sp('snap', lt + 1 / 60));
  text(ctx, 'IN BET', 112 - 10 * lt, y1, 360, 'display', C.K);
  // line 2 drops in on beat 2 under gravity, lands with a spring, scrolls right
  const t2 = lt - BEAT, fall = 0.18;
  let y2 = 900;
  if (t2 < fall) y2 = 900 - 900 * (1 - (Math.max(0, t2) / fall) ** 2);
  else y2 = 900 + 40 * (1 - sp('snap', t2 - fall)) - 40;
  if (t2 > -0.02) text(ctx, 'WEEN.', W - 140 + 30 * Math.max(0, t2), y2, 300, 'display', C.R, 'right');
  // exploded layers: four rounded squares drop one per eighth note and settle with springs
  const cx = 300, base = 780;
  for (let i = 0; i < 4; i++) {
    const ti = lt - 0.15 - i * BEAT / 2;
    if (ti < 0) continue;
    const fallT = 0.16, rest = base - i * 70;
    const yy = ti < fallT ? -200 + (rest + 200) * (ti / fallT) ** 2 : rest + 18 * (1 - sp('snap', ti - fallT)) - 18 * 0;
    ctx.save(); ctx.translate(cx, yy); ctx.transform(1, 0, -0.9, 0.42, 0, 0);
    rrect(ctx, -110, -110, 220, 220, 28);
    ctx.fillStyle = i === 3 ? C.R : 'rgba(239,233,220,0.92)'; ctx.fill();
    ctx.strokeStyle = C.K; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
    // callout line + label
    const cl = E.o(P(lt, 0.75 + i * 0.08, 0.35));
    if (cl > 0) {
      ctx.strokeStyle = C.K; ctx.lineWidth = 1.5;
      const x0 = cx + 120, x1 = x0 + 70 * cl;
      ctx.beginPath(); ctx.moveTo(x0, rest); ctx.lineTo(x1, rest); ctx.stroke();
      ctx.fillStyle = C.K; ctx.beginPath(); ctx.arc(x0, rest, 4, 0, TAU); ctx.fill();
      if (cl > 0.5) rise(ctx, CALLOUTS[3 - i], x1 + 12, rest + 7, 20, 'mono', C.K, lt, 0.9 + i * 0.08, { dur: 0.3, stag: 0.01 });
    }
  }
}

// ---------- drop 2: engraved metal lines draw an architecture (columns, pediment) ----------
let engr = null;
function buildEngraving() {
  const b = buf('eng_src', 480, 270), x = b.x; // darkness map at quarter size
  x.fillStyle = '#fff'; x.fillRect(0, 0, 480, 270);
  const sky = x.createLinearGradient(0, 0, 0, 270); sky.addColorStop(0, 'rgba(0,0,0,0.35)'); sky.addColorStop(1, 'rgba(0,0,0,0.02)');
  x.fillStyle = sky; x.fillRect(0, 0, 480, 270);
  const L = 110, R = 370;
  x.fillStyle = '#000';
  x.beginPath(); x.moveTo(L - 14, 92); x.lineTo(240, 40); x.lineTo(R + 14, 92); x.closePath(); x.fill(); // pediment
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(L + 10, 86); x.lineTo(240, 52); x.lineTo(R - 10, 86); x.closePath(); x.fill();
  x.fillStyle = '#222'; x.fillRect(L - 14, 92, R - L + 28, 18); // entablature
  for (let i = 0; i < 6; i++) { // columns as shaded cylinders
    const cx = L + 8 + i * ((R - L - 16) / 5), cw = 22;
    const g = x.createLinearGradient(cx - cw / 2, 0, cx + cw / 2, 0);
    g.addColorStop(0, '#000'); g.addColorStop(0.35, '#777'); g.addColorStop(0.55, '#ddd'); g.addColorStop(1, '#000');
    x.fillStyle = g; x.fillRect(cx - cw / 2, 110, cw, 112);
  }
  x.fillStyle = '#111'; x.fillRect(L - 30, 222, R - L + 60, 10); x.fillRect(L - 44, 232, R - L + 88, 10); x.fillRect(L - 58, 242, R - L + 116, 10);
  const d = x.getImageData(0, 0, 480, 270).data;
  const dark = (u, v) => 1 - d[(Math.min(269, v) * 480 + Math.min(479, u)) * 4] / 255;
  // one filled ribbon per engraved line, width from darkness, gentle wave
  const lines = [];
  for (let y = 120; y < 1000; y += 7) {
    const top = [], bot = [];
    for (let xx = 200; xx <= 1720; xx += 8) {
      const u = Math.round((xx - 200) / 1520 * 480), v = Math.round((y - 120) / 880 * 270);
      const w = 0.4 + 4.2 * dark(u, v), wy = y + 2.2 * Math.sin(xx * 0.012 + y * 0.03);
      top.push([xx, wy - w / 2]); bot.push([xx, wy + w / 2]);
    }
    const p = new Path2D(); p.moveTo(top[0][0], top[0][1]);
    for (const [a, c] of top) p.lineTo(a, c);
    for (let i = bot.length - 1; i >= 0; i--) p.lineTo(bot[i][0], bot[i][1]);
    p.closePath(); lines.push(p);
  }
  return lines;
}
export function engraved(ctx, lt) {
  if (!engr) engr = buildEngraving();
  bg(ctx, C.CR);
  const rev = E.o(P(lt, 0, 0.95)), s = 1 + 0.03 * lt;
  ctx.save(); ctx.translate(CX, CY); ctx.scale(s, s); ctx.translate(-CX, -CY);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 200 + 1520 * rev + 4, H); ctx.clip();
  ctx.fillStyle = C.S; for (const p of engr) ctx.fill(p);
  ctx.restore();
  // metal sheen: a light band grazing across the engraving
  const sx = lerp(-300, W + 300, E.io(P(lt, 0.55, 1.0)));
  ctx.save(); ctx.beginPath(); ctx.rect(Math.min(200 + 1520 * rev, sx - 160), 0, 320, H); ctx.clip();
  const g = ctx.createLinearGradient(sx - 160, 0, sx + 160, 0);
  g.addColorStop(0, 'rgba(125,178,255,0)'); g.addColorStop(0.5, 'rgba(230,240,255,0.95)'); g.addColorStop(1, 'rgba(125,178,255,0)');
  ctx.fillStyle = g; for (const p of engr) ctx.fill(p);
  ctx.restore();
  ctx.restore();
  rise(ctx, 'ENGRAVED LINES', 96, 880, 22, 'mono', C.K, lt, 0.45, { dur: 0.35, stag: 0.012 });
  rise(ctx, 'FORM, IN BETWEEN', 96, 912, 22, 'mono', C.R, lt, 0.55, { dur: 0.35, stag: 0.012 });
}

// ---------- outro: the coin falls and bounces on the water drops; ripples; end title ----------
const DROPS = [18, 57, 84, 102, 114, 122, 128, 132].map((f) => f / 60); // water drops, frames from 2080
const FLOOR_O = 800, GO = 4800;
export function outro(ctx, lt) {
  bg(ctx, C.K);
  let y;
  if (lt < DROPS[0]) y = CY + (FLOOR_O - CY) * (lt / DROPS[0]) ** 2; // free fall that lands on the first drop
  else if (lt < DROPS[DROPS.length - 1]) {
    let i = 0; while (i < DROPS.length - 1 && lt >= DROPS[i + 1]) i++;
    const T = DROPS[i + 1] - DROPS[i], tau = lt - DROPS[i];
    y = FLOOR_O - 0.5 * GO * tau * (T - tau);
  } else y = FLOOR_O;
  y = Math.min(y, FLOOR_O);
  // water ripples on each landing (flattened rings on the floor plane)
  for (let i = 0; i < DROPS.length; i++) {
    const dt = lt - DROPS[i]; if (dt <= 0 || dt > 1.6) continue;
    const r = 40 + 520 * (1 - Math.exp(-2.4 * dt)), a = 0.7 * Math.exp(-2.2 * dt) * (1 - i / DROPS.length * 0.6);
    ctx.strokeStyle = `rgba(125,178,255,${a.toFixed(3)})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(CX, FLOOR_O + 70, r, r * 0.16, 0, 0, TAU); ctx.stroke();
  }
  flatCoin(ctx, CX, y, 140, 140, 70, 1);
  // end title rises while the drops settle
  const by = 420;
  const wI = measure(ctx, 'IN', 'display', 210), wB = measure(ctx, 'between', 'serif', 250), gap = 44;
  const x0 = CX - (wI + gap + wB) / 2;
  rise(ctx, 'IN', x0, by, 210, 'display', C.W, lt, 0.95, { stag: 0.05 });
  rise(ctx, 'between', x0 + wI + gap, by, 250, 'serif', C.Y, lt, 1.1, { stag: 0.04 });
  rise(ctx, 'A REEL ABOUT THE FRAMES BETWEEN FRAMES', CX, by + 90, 24, 'mono', C.W, lt, 1.7, { stag: 0.01, dur: 0.4, align: 'center', alpha: 0.75 });
  const fade = E.io(P(lt, 3.35, 0.4));
  if (fade > 0) { ctx.globalAlpha = fade; bg(ctx, C.K); ctx.globalAlpha = 1; }
}
