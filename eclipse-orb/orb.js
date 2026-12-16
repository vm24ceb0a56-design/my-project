// Eclipse orb, 7.2 s: a smoke ring, then a shadow disc slides off a dark glass sphere and leaves a backlit
// crescent. The light speeds up like a falling body, hits full contrast with one impact, then brakes and creeps.
export const W = 1080, H = 1350, DUR = 7.2;
const CX = W / 2, CY = 700, R = 330, RS = 1.12 * R; // RS > R: centred, the shadow hides the whole sphere
const DIR = (200 * Math.PI) / 180; // shadow slides left and a little up
const T0 = 1.0, HIT = 3.2, T2 = 2.6, D = 0.78 * R, CREEP = 5; // px/s drift so nothing stops dead
const T1 = HIT - T0, ACC = D / (T1 * (T1 / 2 + T2 / 3)), V1 = ACC * T1; // accelerate, then v = V1(1-u)^2 to rest

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (k) => 1 - (1 - k) ** 3;
const smooth9 = (x) => x ** 5 * (126 - 420 * x + 540 * x * x - 315 * x ** 3 + 70 * x ** 4);
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const canvas = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

export function offset(t) {
  const a = t - T0;
  if (a <= 0) return 0;
  if (a <= T1) return (ACC * a * a) / 2;
  const u = clamp((a - T1) / T2);
  const p = ACC * T1 * T1 / 2 + (V1 * T2 * (1 - (1 - u) ** 3)) / 3;
  return p + CREEP * Math.max(0, a - T1 - T2);
}

// smoke ring, drawn once and turned slowly
const smoke = canvas(1000, 1000);
{
  const g = smoke.getContext('2d'); g.filter = 'blur(26px)';
  for (let i = 0; i < 46; i++) {
    const a0 = rnd() * 7, len = 0.6 + rnd() * 2.2, r = R * (0.97 + rnd() * 0.16);
    g.strokeStyle = `rgba(205,212,222,${0.05 + rnd() * 0.06})`; g.lineWidth = 18 + rnd() * 60;
    g.beginPath(); g.arc(500, 500, r, a0, a0 + len); g.stroke();
  }
}
const grain = canvas(512, 512);
{
  const g = grain.getContext('2d'), img = g.createImageData(512, 512);
  for (let i = 0; i < img.data.length; i += 4) { const v = rnd() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
}
const lit = canvas(), sil = canvas();

function orbPath(g) { g.beginPath(); g.arc(CX, CY, R, 0, Math.PI * 2); }
function shadowPath(g, sx, sy, r = RS) { g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); }

// the crescent and its fringe: warm just inside the shadow edge, white on it, cyan to navy beyond
function drawLit(sx, sy) {
  const g = lit.getContext('2d');
  g.clearRect(0, 0, W, H); g.save(); orbPath(g); g.clip();
  const r0 = RS - 0.4 * R, r1 = RS + 0.6 * R, at = (r) => clamp((r - r0) / (r1 - r0));
  const gr = g.createRadialGradient(sx, sy, r0, sx, sy, r1);
  gr.addColorStop(0, 'rgba(255,170,110,0)');
  gr.addColorStop(at(RS - 0.2 * R), 'rgba(225,215,200,0.1)');
  gr.addColorStop(at(RS - 0.06 * R), 'rgba(255,190,140,0.28)');
  gr.addColorStop(at(RS - 0.015 * R), 'rgba(255,230,205,0.85)');
  gr.addColorStop(at(RS), '#ffffff');
  gr.addColorStop(at(RS + 0.012 * R), '#f0fcff');
  gr.addColorStop(at(RS + 0.045 * R), 'rgba(150,212,248,0.9)');
  gr.addColorStop(at(RS + 0.13 * R), 'rgba(42,98,150,0.75)');
  gr.addColorStop(at(RS + 0.35 * R), 'rgba(14,36,58,0.5)');
  gr.addColorStop(1, 'rgba(10,25,40,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // fresnel rim, only on the lit side
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(sx, sy, RS, 0, Math.PI * 2, true); g.clip('evenodd');
  const fr = g.createRadialGradient(CX, CY, 0.8 * R, CX, CY, R);
  fr.addColorStop(0, 'rgba(150,210,255,0)'); fr.addColorStop(0.8, 'rgba(150,210,255,0.12)'); fr.addColorStop(1, 'rgba(225,242,255,0.9)');
  g.fillStyle = fr; g.fillRect(0, 0, W, H); g.restore();
  g.restore();
}

// lit region as a flat silhouette, for the impact frames
function drawSil(sx, sy, ink) {
  const g = sil.getContext('2d');
  g.clearRect(0, 0, W, H); g.fillStyle = ink; orbPath(g); g.fill();
  g.globalCompositeOperation = 'destination-out'; shadowPath(g, sx, sy, RS - 0.02 * R); g.fill();
  g.globalCompositeOperation = 'source-over';
}

function sphereBase(ctx, a) {
  ctx.save(); ctx.globalAlpha = a; orbPath(ctx);
  const b = ctx.createRadialGradient(CX + 60, CY - 40, 0, CX, CY, R);
  b.addColorStop(0, '#0b1520'); b.addColorStop(0.8, '#121e2a'); b.addColorStop(1, '#2a3540');
  ctx.fillStyle = b; ctx.fill();
  const fr = ctx.createRadialGradient(CX, CY, 0.86 * R, CX, CY, R); // faint glass rim on the dark side
  fr.addColorStop(0, 'rgba(225,228,235,0)'); fr.addColorStop(1, 'rgba(225,228,235,0.22)');
  ctx.fillStyle = fr; ctx.fill(); ctx.restore();
}

function beam(ctx, t, sx, sy) {
  const k = easeOut(seg(t, HIT - 0.05, HIT + 1.6));
  if (k <= 0) return;
  const top = CY - R - k * 820, x = CX + 0.12 * R + Math.sin(t * 0.7) * 6, w = 80 + 14 * Math.sin(t * 2.3);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(44px)';
  const lg = ctx.createLinearGradient(0, CY - R + 40, 0, top);
  lg.addColorStop(0, `rgba(150,215,255,${0.4 * k})`); lg.addColorStop(0.4, `rgba(120,190,240,${0.14 * k})`); lg.addColorStop(1, 'rgba(120,190,240,0)');
  ctx.fillStyle = lg; ctx.beginPath();
  ctx.moveTo(x - w * 0.5, CY - R + 40); ctx.lineTo(x + w * 0.5, CY - R + 40); ctx.lineTo(x + w * 2.4 - 30, top); ctx.lineTo(x - w * 1.2 - 30, top);
  ctx.fill(); ctx.restore();
}

// expanding wave ring from the rim after the hit
function wave(ctx, t, ink = 'rgba(200,230,255,') {
  const k = seg(t, HIT, HIT + 0.75);
  if (k <= 0 || k >= 1) return;
  const e = easeOut(k), r = R * (1.02 + 1.3 * e), lw = 9 * (1 - e) + 1.5;
  ctx.save(); ctx.strokeStyle = `${ink}${0.6 * (1 - k)})`; ctx.lineWidth = lw; ctx.beginPath();
  for (let i = 0; i <= 180; i++) {
    const a = (i / 180) * Math.PI * 2, rr = r + 6 * (1 - e) * Math.sin(7 * a + t * 9);
    i ? ctx.lineTo(CX + Math.cos(a) * rr, CY + Math.sin(a) * rr) : ctx.moveTo(CX + Math.cos(a) * rr, CY + Math.sin(a) * rr);
  }
  ctx.stroke(); ctx.restore();
}

export function draw(ctx, t) {
  const off = offset(t), sx = CX + Math.cos(DIR) * off, sy = CY + Math.sin(DIR) * off;
  const dt = t - HIT, F = 1 / 30;

  // two impact frames at the contrast snap: white on black, then black on white
  if (dt >= 0 && dt < 2 * F) {
    const first = dt < F;
    ctx.fillStyle = first ? '#000' : '#fff'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(CX, CY); ctx.scale(1.06, 1.06); ctx.translate(-CX, -CY);
    ctx.strokeStyle = first ? '#fff' : '#000'; ctx.lineWidth = 5; orbPath(ctx); ctx.stroke();
    drawSil(sx, sy, first ? '#fff' : '#000'); ctx.drawImage(sil, 0, 0);
    wave(ctx, HIT + 0.08, first ? 'rgba(255,255,255,' : 'rgba(0,0,0,');
    ctx.restore(); return;
  }

  ctx.fillStyle = '#040507'; ctx.fillRect(0, 0, W, H);
  ctx.save();
  if (dt > 0) { // hit shake and punch-in, both decaying
    const s = 16 * Math.exp(-dt / 0.09), p = 1 + 0.05 * Math.exp(-dt / 0.28);
    ctx.translate(CX + Math.sin(dt * 90) * s, CY + Math.cos(dt * 73) * s); ctx.scale(p, p); ctx.translate(-CX, -CY);
  }
  const zoom = 1 + 0.035 * smooth9(seg(t, 0, DUR)); // slow push-in over the whole clip
  ctx.translate(CX, CY); ctx.scale(zoom, zoom); ctx.translate(-CX, -CY);

  // smoke ring: grows in, then stays dim behind the sphere
  const ring = easeOut(seg(t, 0, 1.6)), sc = 1.25 - 0.25 * ring;
  ctx.save(); ctx.globalAlpha = ring * (0.9 - 0.45 * seg(t, 1.2, 3.2));
  ctx.translate(CX, CY); ctx.rotate(t * 0.06); ctx.scale(sc, sc); ctx.drawImage(smoke, -500, -500); ctx.restore();

  sphereBase(ctx, easeOut(seg(t, 0.6, 1.6)));
  drawLit(sx, sy);
  // before the hit the light is grey and soft; the hit snaps it to full colour and contrast
  const c = dt < 0 ? 0.25 * seg(t, T0, HIT) : 1, bloom = dt < 0 ? 0.2 : 0.38 + 0.8 * Math.exp(-dt / 0.35);
  ctx.save(); ctx.filter = `saturate(${c}) contrast(${0.75 + 0.35 * c}) brightness(${0.8 + 0.2 * c})`; ctx.drawImage(lit, 0, 0); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, bloom);
  ctx.filter = `blur(26px) saturate(${c})`; ctx.drawImage(lit, 0, 0); ctx.restore();
  beam(ctx, t, sx, sy);
  wave(ctx, t);
  ctx.restore();

  const v = ctx.createRadialGradient(CX, CY, 300, CX, CY, 950);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.045; ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.translate((t * 977) % 512, (t * 613) % 512); ctx.fillRect(-512, -512, W + 1024, H + 1024);
  ctx.restore();
}
