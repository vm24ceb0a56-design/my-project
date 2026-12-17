// Shared drawing kit for the ESDM slides: the violet look, laser points, word-by-word text, lines, grain.
// The page declares the globals `ctx` (2D context) and `PX` (device pixels per world unit) before loading this file.
const C = { bg: '#0B0912', line: '#D4CFEA', white: '#F5F3FF', violet: '#A78BFA', deep: '#7C5CE0', muted: '#8F88B0', soft: '#D9D5EC', dim: '#A9A3C4' };
const clamp01 = v => Math.max(0, Math.min(1, v)), lerp = (a, b, k) => a + (b - a) * k, prog = (t, a, b) => clamp01((t - a) / (b - a));
const outCubic = k => 1 - Math.pow(1 - clamp01(k), 3), inOutCubic = k => { k = clamp01(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const outExpo = k => (k = clamp01(k)) >= 1 ? 1 : 1 - Math.pow(2, -10 * k), sine = k => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(k));

const bez = (P, k) => { const u = 1 - k; return [0, 1].map(i => u * u * u * P[0][i] + 3 * u * u * k * P[1][i] + 3 * u * k * k * P[2][i] + k * k * k * P[3][i]); };
const sample = (P, n = 160) => Array.from({ length: n + 1 }, (_, i) => bez(P, i / n));
function partial(pts, k) {   // the first fraction k of a sampled path, ending exactly at the interpolated tip
  const f = clamp01(k) * (pts.length - 1), i = Math.floor(f), out = pts.slice(0, i + 1);
  if (i < pts.length - 1) { const e = f - i; out.push([lerp(pts[i][0], pts[i + 1][0], e), lerp(pts[i][1], pts[i + 1][1], e)]); }
  return out;
}

function laser(x, y, a = 1, r = 1) {
  if (a <= 0.003) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp01(a);
  let g = ctx.createRadialGradient(x, y, 0, x, y, 70 * r); g.addColorStop(0, 'rgba(167,139,250,0.55)'); g.addColorStop(0.25, 'rgba(124,92,224,0.22)'); g.addColorStop(1, 'rgba(124,92,224,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 70 * r, y - 70 * r, 140 * r, 140 * r);
  g = ctx.createLinearGradient(x - 90 * r, 0, x + 90 * r, 0); g.addColorStop(0, 'rgba(167,139,250,0)'); g.addColorStop(0.5, 'rgba(205,190,255,0.75)'); g.addColorStop(1, 'rgba(167,139,250,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 90 * r, y - 0.8, 180 * r, 1.6);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3.2 * r, 0, 7); ctx.fill(); ctx.restore();
}
function poly(pts, n, color, width, glow = 0, closed = false) {
  if (n < 2) return; ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (glow) { ctx.shadowColor = 'rgba(150,110,255,0.7)'; ctx.shadowBlur = glow * PX; }
  ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < n; i++) ctx.lineTo(...pts[i]); if (closed) ctx.closePath(); ctx.stroke(); ctx.restore();
}
function rectPath(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]; }
function drawRect(x, y, w, h, k, color = C.line, width = 2) {   // a rectangle outline drawn by a laser point, clockwise from top-left
  if (k <= 0) return null; const p = partial(densify(rectPath(x, y, w, h), 60), k); poly(p, p.length, color, width); return p[p.length - 1];
}
function densify(pts, per) { const out = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < per; j++) out.push([lerp(pts[i][0], pts[i + 1][0], j / per), lerp(pts[i][1], pts[i + 1][1], j / per)]); out.push(pts[pts.length - 1]); return out; }

function layout(parts, font) {   // parts: 'plain text' or ['violet text']
  ctx.font = font; const sp = ctx.measureText(' ').width, ws = [];
  parts.forEach(p => { const v = Array.isArray(p); (v ? p[0] : p).split(' ').filter(Boolean).forEach(tx => ws.push({ tx, v })); });
  let x = 0; ws.forEach(w => { w.w = ctx.measureText(w.tx).width; w.x = x; x += w.w + sp; }); return { ws, tw: x - sp, font };
}
// Word by word: each fades up from blurred to sharp with a small rise, and leaves the same way.
function words(t, L, o) {
  const { y, size, t0 = 0, st = 0.07, dur = 0.6, rise = 14, blur = 10, tOut = 1e9, stOut = 0.04, durOut = 0.45 } = o;
  const x0 = o.align === 'left' ? o.x : o.align === 'right' ? o.x - L.tw : (o.x ?? 960) - L.tw / 2;
  ctx.save(); ctx.font = L.font; ctx.textBaseline = 'alphabetic';
  L.ws.forEach((w, i) => {
    const ti = o.times ? o.times[i] : t0 + i * st, kin = outCubic(prog(t, ti, ti + dur)); if (kin <= 0) return;
    const kout = sine(prog(t, tOut + i * stOut, tOut + i * stOut + durOut)), a = kin * (1 - kout); if (a <= 0.003) return;
    const gx = x0 + w.x, gy = y + (1 - kin) * rise - kout * rise, bl = (1 - kin) * blur + kout * blur;
    ctx.save(); ctx.globalAlpha = a * (o.alpha ?? 1); ctx.filter = bl > 0.05 ? `blur(${(bl * PX).toFixed(2)}px)` : 'none'; ctx.translate(gx, gy);
    if (o.skew) ctx.transform(1, 0, Math.tan((o.skew + (1 - kin) * (o.skewIn ?? 0)) * Math.PI / 180), 1, 0, 0);
    const g = ctx.createLinearGradient(0, -size * 0.75, 0, 0), [c0, c1] = w.v ? ['#C6B3FF', '#8E6CF2'] : (o.colors || ['#FFFFFF', '#BDB8D2']);
    g.addColorStop(0, c0); g.addColorStop(0.5, c0); g.addColorStop(1, c1); ctx.fillStyle = g;
    if (w.v) { ctx.shadowColor = 'rgba(150,110,255,0.55)'; ctx.shadowBlur = 18 * PX * (o.glow ? o.glow(i, ti) : 1); }
    ctx.fillText(w.tx, 0, 0);
    if (o.sweep) {   // a light band that crosses the word once it has landed
      const k = prog(t, ti + 0.3, ti + 1.0); if (k > 0 && k < 1) {
        ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter'; const p = lerp(-0.2, 1.2, k), sg = ctx.createLinearGradient(0, 0, w.w, 0);
        sg.addColorStop(clamp01(p - 0.15), 'rgba(180,150,255,0)'); sg.addColorStop(clamp01(p), 'rgba(200,180,255,0.55)'); sg.addColorStop(clamp01(p + 0.15), 'rgba(180,150,255,0)');
        ctx.fillStyle = sg; ctx.fillText(w.tx, 0, 0);
      }
    }
    ctx.restore();
  });
  ctx.restore();
}
function label(t, text, x, y, t0, align = 'center', a = 1, color = '#B4ADD3') {
  const k = outCubic(prog(t, t0, t0 + 0.6)) * a; if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; ctx.font = '500 18px Mono'; ctx.letterSpacing = '5px'; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(text, x, y + (1 - k) * 6); ctx.restore();
}

const GRAIN = Array.from({ length: 4 }, () => {   // a little film grain hides banding in the dark gradients
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), im = g.createImageData(256, 256);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); return c;
});
function stage(SCALE) {   // background: near-black purple with a soft top light
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, 1920, 1080);
  const g = ctx.createRadialGradient(960, -160, 0, 960, -160, 1150); g.addColorStop(0, 'rgba(78,62,130,0.42)'); g.addColorStop(1, 'rgba(78,62,130,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
}
function flood(SCALE, a) {   // the dive's light filling the frame, which hides a change of shot
  if (a <= 0) return; ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createRadialGradient(960, 540, 0, 960, 540, 1300); g.addColorStop(0, '#3B2A78'); g.addColorStop(0.6, '#1E1640'); g.addColorStop(1, '#120E22'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080); ctx.restore();
}
function finish(SCALE, t) {   // vignette + grain, in screen space
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  const g = ctx.createRadialGradient(960, 540, 500, 960, 540, 1250); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.55)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1920, 1080);
  ctx.save(); ctx.globalAlpha = 0.035; ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = ctx.createPattern(GRAIN[Math.floor(t * 25) % 4], 'repeat'); ctx.fillRect(0, 0, 1920, 1080); ctx.restore();
}
function chipIcon(t, x, y, s, o = {}) {   // the NPU chip from slide 1: body, 20 pins, core (o.lit 0..1)
  const h = s / 2, pin = s * 0.11; ctx.save(); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.strokeRect(x - h, y - h, s, s);
  for (let i = 0; i < 20; i++) {
    const k = o.pins === undefined ? 1 : outCubic(prog(t, o.pins + i * 0.025, o.pins + i * 0.025 + 0.25)); if (k <= 0) continue;
    const side = Math.floor(i / 5), q = (i % 5 - 2) * s / 6, L1 = h + pin * k; ctx.beginPath();
    if (side === 0) { ctx.moveTo(x + q, y - h); ctx.lineTo(x + q, y - L1); } else if (side === 1) { ctx.moveTo(x + h, y + q); ctx.lineTo(x + L1, y + q); }
    else if (side === 2) { ctx.moveTo(x - q, y + h); ctx.lineTo(x - q, y + L1); } else { ctx.moveTo(x - h, y - q); ctx.lineTo(x - L1, y - q); }
    ctx.stroke();
  }
  const c = s * 0.42;
  if (o.lit > 0) { ctx.save(); ctx.globalAlpha = o.lit * 0.85; ctx.fillStyle = '#5B3FC4'; ctx.shadowColor = 'rgba(150,110,255,0.9)'; ctx.shadowBlur = 30 * PX; ctx.fillRect(x - c / 2, y - c / 2, c, c); ctx.restore(); }
  ctx.strokeStyle = C.violet; ctx.strokeRect(x - c / 2, y - c / 2, c, c); ctx.restore();
  ctx.save(); ctx.font = `600 ${Math.round(s * 0.1)}px Mono`; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.fillText('NPU', x, y + s * 0.035); ctx.restore();
}
