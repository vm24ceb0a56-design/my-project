// 0.00–4.00 s, portrait: a frosted-glass stand-in for the creator, the caption,
// a sip from a can, then the handheld camera tipping over into the montage.
import { seg, lerp, easeInOut, smooth9, rr, glass, text, makeCanvas, rand, glowDot } from './glass.js';

const W = 1080, H = 1920;
let room = null; // static, blurred backdrop (depth of field), built once
let backdrop = null; // room + figure under the glass caption, rebuilt per frame

function buildRoom() {
  const c = makeCanvas(W, H), g = c.getContext('2d');
  const wall = g.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#f2efea'); wall.addColorStop(0.55, '#ddd5cb'); wall.addColorStop(1, '#a88865');
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  // black pin board with notes, top right
  g.save(); g.translate(760, 330); g.rotate(-0.42);
  g.fillStyle = '#121212'; g.fillRect(-230, -160, 460, 320);
  g.fillStyle = '#f4f4f4'; [[-150, -90], [40, -110], [-60, 20], [120, 40]].forEach(([x, y]) => g.fillRect(x, y, 70, 54));
  g.restore();
  // monitor glow, right
  g.save(); g.translate(930, 1180); g.rotate(-0.12);
  g.fillStyle = '#1b2028'; g.fillRect(-170, -260, 340, 520);
  const m = g.createLinearGradient(0, -240, 0, 240);
  m.addColorStop(0, '#2b6c8f'); m.addColorStop(1, '#4fd18a');
  g.fillStyle = m; g.globalAlpha = 0.55; g.fillRect(-150, -60, 300, 200);
  g.restore();
  const r = rand(7);
  for (let i = 0; i < 18; i++) {
    g.fillStyle = `rgba(255,248,235,${0.15 + r() * 0.25})`;
    g.beginPath(); g.arc(r() * W, r() * H * 0.6, 20 + r() * 50, 0, 7); g.fill();
  }
  const out = makeCanvas(W, H), o = out.getContext('2d');
  o.filter = 'blur(22px)'; o.drawImage(c, 0, 0); o.filter = 'none';
  return out;
}

function headphones(ctx, src, sx) {
  ctx.save();
  ctx.translate(540 + sx, 1340);
  ctx.lineWidth = 44; ctx.strokeStyle = 'rgba(30,32,36,0.85)';
  ctx.beginPath(); ctx.ellipse(0, -20, 300, 120, 0, 0.05 * Math.PI, 0.95 * Math.PI); ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 300, 0); ctx.rotate(s * 0.35);
    ctx.beginPath(); ctx.ellipse(0, 0, 110, 135, 0, 0, 7);
    const g = ctx.createRadialGradient(-30, -40, 10, 0, 0, 140);
    g.addColorStop(0, 'rgba(120,124,132,0.95)'); g.addColorStop(1, 'rgba(14,15,18,0.95)');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function figure(ctx, t) {
  const bob = Math.sin(t * 2.1) * 10, sx = Math.sin(t * 1.3) * 8;
  // torso: tan glass
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(40, H); ctx.bezierCurveTo(60, 1420, 260, 1330, 540 + sx, 1320);
  ctx.bezierCurveTo(820, 1330, 1020, 1420, 1040, H); ctx.closePath();
  const tg = ctx.createLinearGradient(0, 1320, 0, H);
  tg.addColorStop(0, 'rgba(176,128,82,0.92)'); tg.addColorStop(1, 'rgba(120,80,46,0.95)');
  ctx.fillStyle = tg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,236,210,0.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  // neck
  ctx.fillStyle = 'rgba(214,170,140,0.9)';
  rr(ctx, 450 + sx, 1100 + bob, 180, 260, 70); ctx.fill();
  headphones(ctx, null, sx);
  // head: frosted skin glass
  const hx = 540 + sx, hy = 860 + bob;
  ctx.save();
  ctx.beginPath(); ctx.ellipse(hx, hy, 270, 345, 0, 0, 7);
  const hg = ctx.createRadialGradient(hx - 90, hy - 120, 30, hx, hy, 380);
  hg.addColorStop(0, 'rgba(250,222,200,0.97)'); hg.addColorStop(0.7, 'rgba(214,166,136,0.95)'); hg.addColorStop(1, 'rgba(160,112,86,0.95)');
  ctx.fillStyle = hg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  // curly hair: dark glass bubbles
  const r = rand(11);
  for (let i = 0; i < 46; i++) {
    const a = Math.PI * (1.02 + r() * 0.96), d = 300 + r() * 60;
    const x = hx + Math.cos(a) * d * 0.95, y = hy - 40 + Math.sin(a) * d * 1.05;
    const s = 46 + r() * 40;
    const g = ctx.createRadialGradient(x - s * 0.3, y - s * 0.3, 2, x, y, s);
    g.addColorStop(0, 'rgba(92,72,60,0.98)'); g.addColorStop(1, 'rgba(22,16,14,0.98)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill();
  }
  // glasses with a sliding monitor reflection
  for (const s of [-1, 1]) {
    const x = hx + s * 120 - 95, y = hy - 30;
    ctx.save();
    rr(ctx, x, y, 190, 130, 34);
    ctx.fillStyle = 'rgba(190,220,255,0.18)'; ctx.fill();
    ctx.clip();
    const k = ((t * 0.35 + (s > 0 ? 0.2 : 0)) % 1) * 400 - 150;
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.moveTo(x + k, y); ctx.lineTo(x + k + 50, y); ctx.lineTo(x + k - 30, y + 130); ctx.lineTo(x + k - 80, y + 130); ctx.fill();
    ctx.restore();
    rr(ctx, x, y, 190, 130, 34);
    ctx.strokeStyle = '#141414'; ctx.lineWidth = 14; ctx.stroke();
    // eyes behind the lens
    ctx.fillStyle = 'rgba(40,28,22,0.9)';
    ctx.beginPath(); ctx.ellipse(x + 95, y + 70, 22, 14, 0, 0, 7); ctx.fill();
  }
  ctx.strokeStyle = '#141414'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(hx - 25, hy + 10); ctx.quadraticCurveTo(hx, hy - 6, hx + 25, hy + 10); ctx.stroke();
  // mouth
  ctx.strokeStyle = 'rgba(120,60,50,0.8)'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(hx - 55, hy + 200); ctx.quadraticCurveTo(hx, hy + 215, hx + 55, hy + 200); ctx.stroke();
}

function can(ctx, t) {
  // raised to the mouth, sip, then lowered out of frame
  const up = 1 - easeInOut(seg(t, 1.25, 2.3));
  if (up <= 0) return;
  const x = lerp(470, 330, 1 - up), y = lerp(1160, 2050, 1 - up);
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.45 + (1 - up) * 0.3);
  const w = 240, h = 420;
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, 'rgba(150,158,170,0.95)'); g.addColorStop(0.35, 'rgba(250,252,255,0.97)');
  g.addColorStop(0.6, 'rgba(190,198,210,0.95)'); g.addColorStop(1, 'rgba(110,116,128,0.95)');
  rr(ctx, -w / 2, -h / 2, w, h, 40); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(60,70,90,0.35)';
  for (let i = 0; i < 9; i++) ctx.fillRect(-w / 2 + 30, -h / 2 + 70 + i * 34, w - 60 - (i % 3) * 30, 10);
  // hand: skin glass wrapped round the can
  ctx.fillStyle = 'rgba(222,176,146,0.96)';
  for (let i = 0; i < 4; i++) { rr(ctx, -w / 2 - 40, -60 + i * 62, w * 0.55, 54, 27); ctx.fill(); }
  ctx.restore();
}

function caption(ctx, t, src) {
  const a = 1 - seg(t, 2.35, 2.45);
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  glass(ctx, src, 95, 300, 890, 250, 40, { tint: 'rgba(10,10,14,0.72)', tint2: 'rgba(10,10,14,0.6)', rim: 0.4, blur: 30 });
  text(ctx, 'Still waiting AI to', 540, 405, { size: 86, weight: 500, align: 'center' });
  text(ctx, 'replace me', 540, 508, { size: 86, weight: 500, align: 'center' });
  ctx.restore();
}

export function drawIntro(ctx, t) {
  room ||= buildRoom();
  backdrop ||= makeCanvas(W, H);
  const b = backdrop.getContext('2d');
  // handheld camera: pulls back from a close-up, then tips over towards the cut
  const pull = lerp(1.32, 1.0, smooth9(seg(t, 0, 2.2)));
  const tip = (Math.PI / 180) * (52 * smooth9(seg(t, 1.9, 3.1)) + 10 * seg(t, 3.1, 4.0) ** 2);
  const shake = Math.sin(t * 13) * 5 + Math.sin(t * 7.3) * 7;
  b.save();
  b.clearRect(0, 0, W, H);
  b.translate(W / 2 + shake, H / 2 + Math.cos(t * 9.1) * 6);
  b.rotate(tip);
  b.scale(pull + 0.12 * seg(t, 2.2, 4), pull + 0.12 * seg(t, 2.2, 4));
  b.translate(-W / 2, -H / 2);
  b.drawImage(room, -200, -200, W + 400, H + 400);
  figure(b, t);
  can(b, t);
  b.restore();
  ctx.drawImage(backdrop, 0, 0);
  glowDot(ctx, 860, 300, 420, 'rgba(255,240,220,0.18)');
  caption(ctx, t, backdrop);
}
