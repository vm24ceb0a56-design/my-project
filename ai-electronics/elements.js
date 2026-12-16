// Element kit: the in-shot animations of the motion reel (letters, tiles, charts, particles, UI, shapes).
// Every element is a pure function of shot time u (seconds) and a start time t0, so any frame renders on its own.
import {
  g, INK, INK2, V, V2, VL, HOT, VD, PINK, vA, wA, inkA, cl, seg, lerp, oCub, oQuint, ioCub, oBack, hash, bez,
  offsets, width, txt, rr, spark, proj, cursor, smearIn, heat,
} from './lib.js';

const DARK = '#0B0814', BLUE = '#60A5FA';
export const sizeOf = (font) => parseFloat(font.match(/(\d+(?:\.\d+)?)px/)[1]);
export const left = (x, W, align) => (align === 'center' ? x - W / 2 : align === 'right' ? x - W : x);
const colAt = (col, i) => (typeof col === 'function' ? col(i) : col);

// ---------------------------------------------------------------- letters
// letters rise out of a mask line one after another, smeared vertically while they move
export function riseType(s, x, y, font, u, t0, { stagger = .05, dur = .55, col = INK, align = 'left' } = {}) {
  if (u < t0) return;
  const off = offsets(s, font), S = sizeOf(font), x0 = left(x, off[s.length], align);
  g.save(); g.beginPath(); g.rect(x0 - S, y - S * 1.25, off[s.length] + S * 2, S * 1.5); g.clip();
  g.font = font; g.textBaseline = 'alphabetic';
  for (let i = 0; i < s.length; i++) {
    const k = seg(u, t0 + i * stagger, t0 + i * stagger + dur); if (k <= 0) continue;
    const dy = (1 - oQuint(k)) * S * 1.2, sp = (1 - k) ** 2; // sp: remaining speed → smear length
    g.fillStyle = colAt(col, i);
    for (let j = 4; j >= 0; j--) { g.globalAlpha = j ? .16 * sp : 1; g.fillText(s[i], x0 + off[i], y + dy + j * sp * S * .14); }
  }
  g.restore();
}

// a weight wave runs through the word: each letter thins to a hairline but keeps its slot, so it stretches
// sideways and squashes a little, then springs back heavy (the word's width never changes)
export function weightWave(s, x, y, size, u, t0, { dur = 1.6, wmin = 100, wmax = 900, col = INK, align = 'left', fam = 'Inter' } = {}) {
  const heavy = `${wmax} ${size}px ${fam}`, off = offsets(s, heavy), x0 = left(x, off[s.length], align), n = s.length;
  const crest = (t) => lerp(-2, n + 1.5, ioCub(seg(t, t0, t0 + dur)));
  const letter = (i, t, a) => {
    const p = i - crest(t), k = Math.exp(-((p / 1.15) ** 2));
    const w = Math.round((wmax - (wmax - wmin) * k) / 10) * 10, f = `${w} ${size}px ${fam}`;
    const slot = off[i + 1] - off[i], sx = Math.min(1.8, lerp(1, slot / Math.max(1, width(s[i], f)), k));
    const back = p < -.6 ? .05 * Math.sin((-p - .6) * 3.2) * Math.exp(-(-p - .6) * 1.2) : 0; // spring after the crest
    const sy = 1 - .09 * k + back;
    g.save(); g.globalAlpha = a; g.translate(x0 + off[i] + slot / 2, y); g.scale(sx, sy);
    g.font = f; g.textAlign = 'center'; g.fillStyle = colAt(col, i); g.fillText(s[i], 0, 0); g.restore();
  };
  for (let i = 0; i < n; i++) { letter(i, u - .035, .3); letter(i, u, 1); } // one trailing sample = motion blur
}

// left → right wipe with a hot leading edge (sub-titles, kickers)
export function wipeIn(s, x, y, font, u, t0, { dur = .6, col = INK, align = 'left' } = {}) {
  if (u < t0) return;
  const W = width(s, font), S = sizeOf(font), x0 = left(x, W, align), e = oCub(seg(u, t0, t0 + dur)), xe = x0 - 10 + (W + 50) * e;
  g.save(); g.beginPath(); g.rect(x0 - 10, y - S * 1.1, xe - x0 + 10, S * 1.6); g.clip(); txt(s, x, y, font, col, align); g.restore();
  if (e < 1) { g.save(); g.globalAlpha = 1 - e; g.fillStyle = VL; g.shadowColor = V; g.shadowBlur = 18; g.fillRect(xe - 3, y - S * .95, 3, S * 1.3); g.restore(); }
}

// letters arrive one by one out of a heavy blur, drifting up a little (italic serif lines)
export function blurIn(s, x, y, font, u, t0, { stagger = .06, dur = .55, col = INK, align = 'left', blur = 20 } = {}) {
  const off = offsets(s, font), x0 = left(x, off[s.length], align), S = sizeOf(font);
  g.save(); g.font = font; g.textBaseline = 'alphabetic'; g.fillStyle = col;
  for (let i = 0; i < s.length; i++) {
    const k = seg(u, t0 + i * stagger, t0 + i * stagger + dur); if (k <= 0) continue;
    const e = oCub(k); g.globalAlpha = cl(k * 1.6); g.filter = e < 1 ? `blur(${((1 - e) * blur).toFixed(1)}px)` : 'none';
    g.fillText(s[i], x0 + off[i], y + (1 - e) * S * .2);
  }
  g.restore();
}

// hand-drawn swash under a word: a tapered brush stroke that sweeps left → right
export function swash(x0, x1, y, u, t0, { dur = .7, col = V2, w = 9 } = {}) {
  const e = ioCub(seg(u, t0, t0 + dur)); if (e <= 0) return;
  const L = x1 - x0, P = [[x0 - 30, y - 30], [x0 + L * .2, y + 34], [x0 + L * .72, y + 2], [x1 + 40, y - 20]], N = 70, m = Math.max(1, Math.round(N * e));
  g.save(); g.lineCap = 'round'; g.strokeStyle = col; g.shadowColor = vA(.6); g.shadowBlur = 12;
  let p = bez(P, 0);
  for (let i = 1; i <= m; i++) { const q = bez(P, i / N); g.lineWidth = w * Math.sin(Math.PI * i / N) ** .7 + 1; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); p = q; }
  g.restore();
}

// a word slams in sideways: ghost smear + RGB split that snaps together, then keeps a slow drift
export function chromaSlam(s, x, y, font, u, t0, { dur = .42, dir = 1, col = INK, align = 'center', drift = 16, fringe = 3 } = {}) {
  if (u < t0) return;
  const e = oQuint(seg(u, t0, t0 + dur)), sp = 1 - e, dx = -dir * 760 * sp + (u - t0) * drift * dir, split = fringe + sp * 46;
  g.save();
  for (let j = 1; j <= 6; j++) { g.globalAlpha = .13 * sp; txt(s, x + dx - dir * j * 70 * sp, y, font, VL, align); }
  g.globalAlpha = .9;
  txt(s, x + dx - split, y, font, PINK, align); txt(s, x + dx + split, y, font, BLUE, align);
  g.globalAlpha = 1; txt(s, x + dx, y, font, col, align);
  g.restore();
}

// rows of outline copies scrolling in alternating directions (the wall behind a hero word)
export function echoWall(s, font, u, t0, { rows = 7, y0 = 150, gap = 150, speed = 170, a = .4, col = wA } = {}) {
  const k = seg(u, t0, t0 + .5); if (k <= 0) return;
  const W = width(s + '   ', font);
  g.save(); g.font = font; g.lineWidth = 1.5; g.textBaseline = 'alphabetic';
  for (let r = 0; r < rows; r++) {
    const dir = r % 2 ? 1 : -1, off = (((u - t0) * speed * dir + r * 173) % W + W) % W;
    g.strokeStyle = col(a * k * (1 - Math.abs(r - (rows - 1) / 2) / rows));
    for (let x = off - W; x < 1920 + W; x += W) g.strokeText(s, x - W, y0 + r * gap);
  }
  g.restore();
}

const SCAN = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 6; const x = c.getContext('2d'); x.fillStyle = 'rgba(8,7,15,.5)'; x.fillRect(0, 0, 4, 2); return c; })();
// hero word flickers on with a few hard blinks, glowing, with scanlines rolling through the glyphs
export function flickerWord(s, x, y, font, u, t0, { col = INK, glowCol = vA(.95) } = {}) {
  const d = u - t0; if (d < 0 || (d < .4 && hash(Math.floor(d * 30) + 7) < .45)) return;
  txt(s, x, y, font, col, 'center', 70 * cl(d * 2), glowCol);
  const pat = g.createPattern(SCAN, 'repeat'); pat.setTransform(new DOMMatrix().translate(0, d * 40));
  g.save(); g.font = font; g.textAlign = 'center'; g.fillStyle = pat; g.fillText(s, x, y); g.restore();
}

// viewfinder brackets close in on a box; tiny spec labels type on at two corners
export function viewfinder(x, y, w, h, u, t0, { dur = .6, L = 46, col = INK, tl = '', br = '' } = {}) {
  const e = oQuint(seg(u, t0, t0 + dur)); if (e <= 0) return;
  const p = (1 - e) * 240;
  g.save(); g.globalAlpha = cl(e * 2); g.strokeStyle = col; g.lineWidth = 4; g.lineCap = 'square';
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    const X = cx - dx * p, Y = cy - dy * p * .6;
    g.beginPath(); g.moveTo(X, Y + dy * L); g.lineTo(X, Y); g.lineTo(X + dx * L, Y); g.stroke();
  }
  g.restore();
  if (tl) heat(tl, x + 4, y - 22, '700 20px Mono', u, t0 + dur * .6, { cps: 40, fin: col });
  if (br) heat(br, x + w - 4, y + h + 38, '700 20px Mono', u, t0 + dur * .6, { cps: 40, fin: col, align: 'right' });
}

// the word assembles from horizontal strips sliding in from random offsets (datamosh build)
export function stripAssemble(s, x, y, font, u, t0, { n = 9, dur = .7, col = INK, align = 'center' } = {}) {
  if (u < t0) return;
  const S = sizeOf(font), W = width(s, font), x0 = left(x, W, align), top = y - S * .8, hh = S * .86 / n;
  for (let i = 0; i < n; i++) {
    const a = t0 + hash(i + 3) * dur * .35, k = seg(Math.floor(u * 30) / 30, a, a + dur * .65); if (k <= 0) continue; // 30 fps steps: digital feel
    g.save(); g.beginPath(); g.rect(x0 - 900, top + i * hh, W + 1800, hh + .6); g.clip();
    g.globalAlpha = cl(k * 3); txt(s, x + (1 - oQuint(k)) * (hash(i * 7 + 1) - .5) * 1000, y, font, col, align); g.restore();
  }
}

// ---------------------------------------------------------------- data
// odometer: digit columns roll like a real counter (a column turns only when the one to its right wraps),
// with motion blur from trailing samples; the right-most column spins fastest
export function odometer(N, x, y, size, u, t0, { dur = 1.8, prefix = '+', suffix = '%', col = INK, sufCol = V, align = 'left' } = {}) {
  const f = `800 ${size}px Inter`, D = String(N).length, cw = width('0', f) * 1.04, LH = size * 1.05;
  const val = (t) => N * oCub(seg(t, t0, t0 + dur)), v = val(u);
  const pos = (p, w) => { const P = 10 ** p, m = w % P; return Math.floor(w / P) + (p ? cl(m - (P - 1)) : w - Math.floor(w)); };
  const pres = (p) => (p ? cl((v / 10 ** p - .6) / .4) : 1); // a column slides in as the value reaches it
  let Wd = 0; for (let p = 0; p < D; p++) Wd += pres(p) * cw;
  const pw = width(prefix, f), W = pw + Wd + width(suffix, f), x0 = left(x, W, align), xr = x0 + pw + Wd;
  txt(prefix, x0, y, f, col);
  g.save(); g.beginPath(); g.rect(x0 + pw - 6, y - size * .92, Wd + 12, size * 1.08); g.clip();
  g.font = f; g.textAlign = 'center'; g.fillStyle = col;
  let acc = 0;
  for (let p = 0; p < D; p++) {
    const cx = xr - (acc + pres(p) / 2) * cw; acc += pres(p);
    for (let j = 4; j >= 0; j--) {
      const q = pos(p, val(u - j * .014)), d0 = Math.floor(q), fr = q - d0;
      g.globalAlpha = pres(p) * (j ? .22 : 1);
      g.fillText(String(d0 % 10), cx, y - fr * LH); g.fillText(String((d0 + 1) % 10), cx, y + (1 - fr) * LH);
    }
  }
  g.restore();
  txt(suffix, xr, y, f, sufCol);
  return v;
}

// donut ring that fills to pct with a glowing head and a counting number
export function donut(cx, cy, R, pct, u, t0, { dur = 1.4, lw = 18, col = V, track = wA(.12), ink = INK, label = '' } = {}) {
  const a = cl(seg(u, t0 - .3, t0 + .1) * 1.2); if (a <= 0) return;
  const e = ioCub(seg(u, t0, t0 + dur)), r = R * oBack(seg(u, t0 - .3, t0 + .2)), a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * pct / 100 * e;
  g.save(); g.globalAlpha = a; g.lineCap = 'round'; g.lineWidth = lw;
  g.strokeStyle = track; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  if (e > 0) { g.strokeStyle = col; g.shadowColor = vA(.7); g.shadowBlur = 20; g.beginPath(); g.arc(cx, cy, r, a0, a1); g.stroke(); }
  g.restore();
  if (e > 0 && e < 1) spark(cx + r * Math.cos(a1), cy + r * Math.sin(a1), 1, 7);
  txt(`${Math.round(pct * e)}%`, cx, cy + R * .16, `800 ${Math.round(R * .5)}px Inter`, ink, 'center');
  if (label) txt(label, cx, cy + R * .42, '600 13px Mono', ink, 'center');
}

// bar chart: axis + grid, bars rise in a travelling wave with overshoot (then keep a gentle ripple),
// last bar is the accent; a trend line then draws across with a tooltip pill riding its head
export function barChart(x, y, w, h, vals, u, t0, o = {}) {
  const { stagger = .07, dur = .7, ink = INK, bar = INK, acc = V, line = BLUE, title = '', months = 'JFMAMJJASOND', fmt = (v) => `↑ ${v.toFixed(1)}k`, trend = vals, labels = true } = o; // labels: false = graphic only, no numbers or text
  const n = vals.length, sw = w / n, bw = sw * .58, ga = seg(u, t0 - .4, t0);
  g.save(); g.globalAlpha = ga; g.lineWidth = 1;
  for (let q = 0; q <= 4; q++) { const yy = y - h * q / 4; g.globalAlpha = ga * (q ? .14 : .5); g.strokeStyle = ink; g.beginPath(); g.moveTo(x, yy + .5); g.lineTo(x + w, yy + .5); g.stroke(); if (labels) { g.globalAlpha = ga * .55; txt(String(q * 25), x - 14, yy + 5, '500 13px Mono', ink, 'right'); } }
  if (title) txt(title, x, y - h - 30, '700 16px Mono', ink);
  if (labels) for (let i = 0; i < n; i++) txt(months[i % months.length], x + (i + .5) * sw, y + 28, '500 13px Mono', ink, 'center');
  g.restore();
  for (let i = 0; i < n; i++) {
    const k = seg(u, t0 + i * stagger, t0 + i * stagger + dur); if (k <= 0) continue;
    const settled = seg(u, t0 + i * stagger + dur, t0 + i * stagger + dur + .4);
    const hh = vals[i] * h * oBack(k, 1.7) * (1 + .03 * settled * Math.sin(u * 4.2 - i * .7));
    rr(x + (i + .5) * sw - bw / 2, y - hh, bw, hh, 3); g.fillStyle = i === n - 1 ? acc : bar; g.fill();
  }
  const ts = t0 + n * stagger + dur * .7, lk = ioCub(seg(u, ts, ts + 1.3)); if (lk <= 0) return;
  const P = trend.map((v, i) => [x + (i + .5) * sw, y - v * h - 24]), hx = lerp(P[0][0], P[n - 1][0], lk);
  const j = Math.min(n - 2, Math.floor((hx - P[0][0]) / sw)), f = (hx - P[j][0]) / sw, hy = lerp(P[j][1], P[j + 1][1], f);
  g.save(); g.strokeStyle = line; g.lineWidth = 3.5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i <= j; i++) g.lineTo(P[i][0], P[i][1]); g.lineTo(hx, hy); g.stroke();
  g.fillStyle = line; g.beginPath(); g.arc(hx, hy, 7, 0, 7); g.fill(); g.restore();
  if (!labels) return;
  const s = fmt(lerp(trend[j], trend[j + 1], f) * 10), tw = width(s, '700 15px Mono') + 26;
  g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 14; rr(hx - tw / 2, hy - 56, tw, 32, 16); g.fillStyle = DARK; g.fill(); g.restore();
  txt(s, hx, hy - 35, '700 15px Mono', INK, 'center');
}

// ---------------------------------------------------------------- 3D
const RAMP = [[30, 16, 80], [76, 29, 149], [139, 92, 246], [221, 208, 255], [255, 255, 255]];
const ramp = (v, dim = 1) => {
  const q = cl(v) * (RAMP.length - 1), i = Math.min(RAMP.length - 2, Math.floor(q)), f = q - i;
  return `rgb(${RAMP[i].map((c, k) => Math.round(lerp(c, RAMP[i + 1][k], f) * dim)).join(',')})`;
};
// tile field: seen from above a heat wave radiates out of the centre node; then the camera tilts low and the tiles
// extrude into boxes riding a radial ripple (mound, trough ring, outer waves); an orb with orbit rings hovers on top
export function tileWave(u, t0, { n = 10, step = 100, tilt = [1.4, 3.0], rise = [1.2, 2.8], A = 200, spin = .1 } = {}) {
  const t = u - t0, el = lerp(Math.PI / 2 - .02, .52, ioCub(seg(t, ...tilt))), D = lerp(1350, 1550, ioCub(seg(t, ...tilt)));
  const cam = { x: 0, y: -D * Math.sin(el), z: -D * Math.cos(el), pitch: el, f: 1100 };
  const rk = ioCub(seg(t, ...rise)), rot = .35 + t * spin, cr = Math.cos(rot), sr = Math.sin(rot), hs = step * .43;
  const front = (t - .15) * 6.5; // radius (in tiles) of the heat wave
  const H = (d) => A * rk * (.42 + .7 * Math.exp(-((d / 1.7) ** 2)) + .4 * Math.cos(1.15 * d - 3.4 * t) * Math.exp(-d / 10));
  const R = (x, z) => [x * cr - z * sr, x * sr + z * cr];
  const boxes = [];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const d = Math.hypot(i, j); if (d > n + .5) continue;
    const [wx, wz] = R(i * step, j * step);
    boxes.push({ i, j, d, h: Math.max(3, H(d)), dist: Math.hypot(wx - cam.x, cam.y, wz - cam.z) });
  }
  boxes.sort((a, b) => b.dist - a.dist);
  const P = (x, y, z) => { const [X, Z] = R(x, z); return proj(X, y, Z, cam); };
  const face = (pts, col) => { const q = pts.map((p) => P(...p)); if (q.some((p) => !p)) return; g.beginPath(); q.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = col; g.fill(); };
  const sees = (nx, nz, fx, fy, fz) => { const [X, Z] = R(fx, fz), [NX, NZ] = R(nx, nz); return NX * (cam.x - X) + NZ * (cam.z - Z) > 0; };
  for (const b of boxes) {
    const x = b.i * step, z = b.j * step, h = b.h, y = -h;
    const wave = Math.exp(-(((b.d - front) / 1.3) ** 2)) * cl(3.2 - t * .8), v = cl(.1 + .62 * (h / A) * rk + (1 - rk) * .3 + .55 * wave - .06 * b.d / n);
    if (h > 4) {
      for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (!sees(nx, nz, x + nx * hs, -h / 2, z + nz * hs)) continue;
        const ax = nz ? hs : 0, az = nx ? hs : 0, cx = x + nx * hs, cz = z + nz * hs;
        face([[cx - ax, 0, cz - az], [cx + ax, 0, cz + az], [cx + ax, y, cz + az], [cx - ax, y, cz - az]], ramp(v, nx ? .55 : .72));
      }
    }
    face([[x - hs, y, z - hs], [x + hs, y, z - hs], [x + hs, y, z + hs], [x - hs, y, z + hs]], ramp(v));
  }
  const c = P(0, -H(0) - 6, 0); // glowing centre node
  if (c) { const r = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], 90); r.addColorStop(0, wA(.95)); r.addColorStop(.25, vA(.6)); r.addColorStop(1, vA(0)); g.fillStyle = r; g.fillRect(c[0] - 90, c[1] - 90, 180, 180); }
  orb(P, -H(0) - 150 - 14 * Math.sin(t * 2.2), t, seg(t, rise[0] + .6, rise[1] + .2), cam);
}
// faceted orb with two tilted orbit rings (back halves behind, front halves in front)
function orb(P, oy, t, k, cam) {
  if (k <= 0) return;
  const c = P(0, oy, 0); if (!c) return;
  const R = 80 * oBack(k), sc = cam.f / c[2], r = R * sc;
  const ring = (tilt, spin, rad) => Array.from({ length: 65 }, (_, i) => {
    const a = i / 64 * Math.PI * 2 + spin; let x = Math.cos(a) * rad, y = 0, z = Math.sin(a) * rad;
    [y, z] = [y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)];
    return [P(x, oy + y, z), z];
  });
  const rings = [ring(.5, t * 1.3, R * 1.75), ring(-1.1, -t * .9, R * 1.5)];
  const stroke = (front) => { g.save(); g.strokeStyle = wA(.85); g.lineWidth = 2; for (const rg of rings) { g.beginPath(); rg.forEach(([p, z], i) => { if (!p) return; const on = front ? z < 0 : z >= 0; on && i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke(); } g.restore(); };
  stroke(false);
  g.save(); g.globalAlpha = cl(k * 2);
  const gr = g.createRadialGradient(c[0] - r * .35, c[1] - r * .4, r * .1, c[0], c[1], r); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(.5, VL); gr.addColorStop(1, V);
  g.shadowColor = vA(.9); g.shadowBlur = 40; g.fillStyle = gr; g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.fill(); g.shadowBlur = 0;
  g.beginPath(); g.arc(c[0], c[1], r, 0, 7); g.clip(); g.strokeStyle = vA(.45); g.lineWidth = 1.5; // facets
  for (let q = -3; q <= 3; q++) { g.beginPath(); g.ellipse(c[0], c[1] + q * r / 3.5, r * Math.sqrt(1 - (q / 3.5) ** 2), r * .12, 0, 0, 7); g.stroke(); }
  for (let q = 0; q < 6; q++) { const a = q / 6 * Math.PI + t * .8; g.beginPath(); g.ellipse(c[0], c[1], Math.abs(Math.cos(a)) * r, r, 0, 0, 7); g.stroke(); }
  g.restore();
  stroke(true);
}

// ---------------------------------------------------------------- particles
// needle particles: flow-field swirl → chaotic ball of needles → concentric dotted rings (breathing) → spiky burst.
// beats are start times after t0 for the ball, the rings and the burst
export function particleMorph(cx, cy, u, t0, { n = 640, beats = [1.5, 2.9, 4.4], callout = '' } = {}) {
  const t = u - t0; if (t < 0) return;
  const [b0, b1, b2] = beats;
  const flow = (i, tt) => { // a swirl around the centre, wobbling like a curl field
    const a = hash(i) * 6.283, r0 = 140 + hash(i + .5) * 900, w = (.35 + 160 / r0) * (hash(i * 3) > .2 ? 1 : -1);
    const th = a + tt * w, r = r0 + 60 * Math.sin(tt * 1.4 + hash(i * 5) * 6.283 + th * 2);
    return [cx + Math.cos(th) * r * 1.35, cy + Math.sin(th) * r * .75];
  };
  const P = [], lw = lerp(1.4, 5, ioCub(seg(t, b1, b1 + .7)) * (1 - seg(t, b2, b2 + .3)));
  for (let i = 0; i < n; i++) {
    const dl = hash(i * 13) * .35, kb = ioCub(seg(t, b0 + dl, b0 + dl + .7)), kr = ioCub(seg(t, b1 + dl * .6, b1 + dl * .6 + .7)), ku = oQuint(seg(t, b2, b2 + .55 + dl * .4));
    let h = flow(i, t), tl = flow(i, t - .16);
    if (kb > 0) { // needles through a sphere, slowly turning
      const rr = 230 * Math.cbrt(hash(i * 5 + 1)), a = hash(i * 7) * 6.283, z = hash(i * 9) * 2 - 1, q = Math.sqrt(1 - z * z);
      const c = [cx + Math.cos(a + t * .4) * q * rr, cy + z * rr], da = hash(i * 11) * 6.283 + t * .7, L = 30 + hash(i * 17) * 120;
      const nh = [c[0] + Math.cos(da) * L, c[1] + Math.sin(da) * L], nt = [c[0] - Math.cos(da) * L, c[1] - Math.sin(da) * L];
      h = [lerp(h[0], nh[0], kb), lerp(h[1], nh[1], kb)]; tl = [lerp(tl[0], nt[0], kb), lerp(tl[1], nt[1], kb)];
    }
    if (kr > 0) { // five rings of dots, alternate directions, breathing
      const ri = i % 5, per = Math.ceil(n / 5), a = Math.floor(i / 5) / per * 6.283 + t * .25 * (ri % 2 ? 1 : -1);
      const R = (110 + ri * 62) * (1 + .06 * Math.sin(t * 3.2 - ri * .9)), d = [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
      h = [lerp(h[0], d[0], kr), lerp(h[1], d[1], kr)]; tl = [lerp(tl[0], d[0], kr), lerp(tl[1], d[1], kr)];
    }
    if (ku > 0) { // spikes out of the core
      const a = hash(i * 19) * 6.283, L = (60 + hash(i * 23) ** 3 * 460) * (1 + .08 * Math.sin(t * 6 + i)), r0 = 36 + hash(i * 29) * 30;
      const s1 = [cx + Math.cos(a) * L, cy + Math.sin(a) * L], s0 = [cx + Math.cos(a) * r0, cy + Math.sin(a) * r0];
      h = [lerp(h[0], s1[0], ku), lerp(h[1], s1[1], ku)]; tl = [lerp(tl[0], s0[0], ku), lerp(tl[1], s0[1], ku)];
    }
    P.push([h, tl]);
  }
  g.save(); g.lineCap = 'round'; g.lineWidth = lw; g.globalAlpha = cl(t * 3);
  for (const [col, sel] of [[wA(.82), 0], [vA(.9), 1]]) { g.strokeStyle = col; g.beginPath(); P.forEach(([h, tl], i) => { if ((i % 9 === 0 ? 1 : 0) !== sel) return; g.moveTo(tl[0], tl[1]); g.lineTo(h[0] + .01, h[1]); }); g.stroke(); }
  g.restore();
  const kc = seg(t, b2, b2 + .4); // violet core of the burst
  if (kc > 0) { const r = g.createRadialGradient(cx, cy, 0, cx, cy, 120 * kc); r.addColorStop(0, wA(1)); r.addColorStop(.3, vA(.95)); r.addColorStop(1, vA(0)); g.fillStyle = r; g.beginPath(); g.arc(cx, cy, 120 * kc, 0, 7); g.fill(); }
  const kl = seg(t, b0 + .6, b0 + 1) * (1 - seg(t, b2 - .2, b2)); // callout line + label at the right
  if (kl > 0 && callout) {
    g.save(); g.globalAlpha = kl; g.strokeStyle = wA(.6); g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx + 250, cy - 60); g.lineTo(cx + 250 + 160 * kl, cy - 160); g.lineTo(cx + 250 + 300 * kl, cy - 160); g.stroke(); g.restore();
    heat(callout, cx + 420, cy - 172, '600 17px Mono', u, t0 + b0 + .8, { cps: 40, fin: wA(.85) });
  }
}

// ---------------------------------------------------------------- UI
// product-UI card: scales in out of a blur over two ghost cards, the cursor flips a toggle and presses Render,
// the button fills with progress and lands on "Done ✓"
export function uiCard(u, t0, { x = 660, y = 300, w = 600, h = 440, title = 'Render queue', sub = 'chip_layout_v3.brd · 1,200 nets', rows = ['Motion blur', 'Frame rate'], btn = 'Render', busy = 'Rendering…' } = {}) {
  const t = u - t0; if (t < 0) return;
  const kin = oCub(seg(t, 0, .55)), s = lerp(.86, 1, kin), ghost = oCub(seg(t, .25, .8));
  g.save(); g.translate(x + w / 2, y + h / 2);
  for (const [dx, rot] of [[-150, -.06], [150, .05]]) { // ghost cards
    g.save(); g.globalAlpha = .28 * ghost; g.rotate(rot * ghost); g.translate(dx * ghost, 16); rr(-w / 2, -h / 2 + 20, w, h - 40, 26); g.fillStyle = VL; g.fill(); g.restore();
  }
  g.scale(s, s); g.translate(-w / 2, -h / 2); g.filter = kin < 1 ? `blur(${((1 - kin) * 18).toFixed(1)}px)` : 'none'; g.globalAlpha = cl(kin * 1.5);
  g.save(); g.shadowColor = 'rgba(10,0,40,.45)'; g.shadowBlur = 60; g.shadowOffsetY = 24; rr(0, 0, w, h, 26); g.fillStyle = '#F7F5FF'; g.fill(); g.restore();
  txt(title, 44, 76, '800 34px Inter', '#17131F'); txt(sub, 44, 106, '500 15px Mono', inkA(.45));
  rr(w - 120, 54, 78, 28, 14); g.fillStyle = vA(.14); g.fill(); g.fillStyle = V; g.beginPath(); g.arc(w - 102, 68, 5, 0, 7); g.fill(); txt('LIVE', w - 92, 74, '700 13px Mono', V);
  g.fillStyle = inkA(.1); g.fillRect(44, 134, w - 88, 1.5);
  const tg = ioCub(seg(t, 1.25, 1.5)); // toggle flips on the first click
  txt(rows[0], 44, 190, '600 24px Inter', '#17131F');
  rr(w - 116, 166, 72, 36, 18); g.fillStyle = tg > .5 ? V : inkA(.15); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(w - 98 + 36 * tg, 184, 14, 0, 7); g.fill();
  txt(rows[1], 44, 254, '600 24px Inter', '#17131F');
  rr(w - 150, 232, 52, 34, 8); g.fillStyle = inkA(.08); g.fill(); txt('30', w - 124, 255, '700 15px Mono', inkA(.5), 'center');
  rr(w - 94, 232, 52, 34, 8); g.fillStyle = '#17131F'; g.fill(); txt('60', w - 68, 255, '700 15px Mono', INK, 'center');
  const pk = seg(t, 2.45, 3.9), done = t >= 3.95, by = h - 116; // the button: progress, then done
  rr(44, by, w - 88, 72, 16); g.fillStyle = pk > 0 ? VD : '#17131F'; g.fill();
  if (pk > 0) { g.save(); rr(44, by, (w - 88) * (done ? 1 : pk), 72, 16); g.fillStyle = V; g.shadowColor = vA(.8); g.shadowBlur = 20; g.fill(); g.restore(); }
  const label = done ? 'Done ✓' : pk > 0 ? `${busy} ${Math.round(pk * 100)}%` : `${btn} ▸`;
  const pop = done ? oBack(seg(t, 3.95, 4.25), 2.2) : 1;
  g.save(); g.translate(w / 2, by + 45); g.scale(pop, pop); txt(label, 0, 0, '700 24px Inter', INK, 'center'); g.restore();
  g.restore();
  // cursor: in from the bottom right → toggle (click 1.2) → button (click 2.4) → away
  const path = [[x + w + 260, y + h + 200, 0], [x + w - 80, y + 186, 1.15], [x + w - 80, y + 186, 1.6], [x + w / 2 + 40, y + h - 76, 2.35], [x + w / 2 + 40, y + h - 76, 3.0], [x + w + 300, y + h + 160, 3.8]];
  let cp = path[0]; for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i]; if (t >= a[2]) { const k = ioCub(seg(t, a[2], b[2])); cp = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; } }
  if (t < .6 || t > 3.8) return;
  for (const tc of [1.2, 2.4]) { const k = seg(t, tc, tc + .35); if (k > 0 && k < 1) { g.save(); g.strokeStyle = vA(1 - k); g.lineWidth = 3; g.beginPath(); g.arc(cp[0], cp[1], 10 + 30 * k, 0, 7); g.stroke(); g.restore(); } }
  const press = 1 - .2 * (Math.exp(-(((t - 1.2) / .06) ** 2)) + Math.exp(-(((t - 2.4) / .06) ** 2)));
  g.save(); g.translate(cp[0], cp[1]); g.scale(press * 1.3, press * 1.3); cursor(0, 0, '#FFFFFF'); g.restore();
}

// ---------------------------------------------------------------- shapes
const MB1 = document.createElement('canvas'), MB2 = document.createElement('canvas');
MB1.width = MB2.width = 960; MB1.height = MB2.height = 540;
// gooey black dots (metaballs: blur + contrast threshold), multiplied onto the frame
function gooDots(dots) {
  const a = MB1.getContext('2d'), b = MB2.getContext('2d');
  a.fillStyle = '#fff'; a.fillRect(0, 0, 960, 540); a.fillStyle = '#000';
  for (const [x, y, r] of dots) { a.beginPath(); a.arc(x / 2, y / 2, r / 2, 0, 7); a.fill(); }
  b.filter = 'none'; b.fillStyle = '#fff'; b.fillRect(0, 0, 960, 540); b.filter = 'blur(7px) contrast(30)'; b.drawImage(MB1, 0, 0); b.filter = 'none';
  g.save(); g.globalCompositeOperation = 'multiply'; g.drawImage(MB2, 0, 0, 1920, 1080); g.restore();
}
// superformula radius, normalised so the outline keeps its size while m changes
const superR = (th, m, n1, n2, n3) => Math.pow(Math.abs(Math.cos(m * th / 4)) ** n2 + Math.abs(Math.sin(m * th / 4)) ** n3, -1 / n1);
// one dot splits into seven gooey dots inside a thin outline; the outline morphs through superformula shapes
// (circle → triangle → star → flower) with the formula label ticking; then everything collapses to one dot that swells
const SHAPES = { circle: [0, 1, 1, 1], triangle: [3, 4.5, 10, 10], star: [5, 2, 7, 7], flower: [8, 2, 4, 4] }; // n2 = n3 keeps each closed
const MAXR = new Map();
const shapeR = (th, p) => {
  if (!MAXR.has(p)) { let mx = 0; for (let i = 0; i < 720; i++) mx = Math.max(mx, superR(i / 720 * 6.283, ...p)); MAXR.set(p, mx); }
  return superR(th, ...p) / MAXR.get(p);
};
export function blobDots(cx, cy, u, t0, { R = 250, line = INK, label = true, keys = [[1.2, 'circle'], [1.9, 'triangle'], [2.7, 'star'], [3.5, 'flower']] } = {}) {
  const t = u - t0; if (t < 0) return;
  const split = oCub(seg(t, .35, 1.0)), merge = ioCub(seg(t, 4.1, 4.6)), swell = oCub(seg(t, 4.7, 5.4));
  const spots = [[0, 0, 46], ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.283 + .4 + hash(i) * .5, r = 120 + hash(i + 4) * 50; return [Math.cos(a) * r, Math.sin(a) * r, 30 + hash(i + 8) * 16]; })];
  const dots = spots.map(([x, y, r], i) => {
    const k = split * (1 - merge), wob = 10 * Math.sin(t * 1.6 + i * 2.1);
    return [cx + (x + wob) * k, cy + (y + wob * .7) * k, lerp(52, r, k) * (i ? cl(split * 3) : 1) * (1 + swell * 5 * (i ? 0 : 1))];
  });
  let A = SHAPES[keys[0][1]], B = A, mk = 0;
  for (let i = 1; i < keys.length; i++) if (t >= keys[i - 1][0]) { A = SHAPES[keys[i - 1][1]]; B = SHAPES[keys[i][1]]; mk = ioCub(seg(t, keys[i - 1][0] + .25, keys[i][0])); }
  const m = lerp(A[0], B[0], mk);
  const ok = seg(t, .9, 1.5) * (1 - seg(t, 3.9, 4.3)); // outline draws on, then fades as the dots merge
  if (ok > 0) {
    const N = 360, pts = [];
    for (let i = 0; i <= N; i++) { const th = i / N * 6.283, a = th + t * .25 + Math.PI / 2; pts.push([th, lerp(shapeR(a, A), shapeR(a, B), mk)]); }
    g.save(); g.strokeStyle = line; g.lineWidth = 2.2; g.globalAlpha = ok; g.shadowColor = wA(.6); g.shadowBlur = 8; g.beginPath();
    const lim = Math.round(N * oCub(seg(t, .9, 1.5)));
    pts.slice(0, lim + 1).forEach(([th, r], i) => { const rr2 = R * r * (1 + .015 * Math.sin(th * 7 + t * 5)), X = cx + Math.cos(th) * rr2, Y = cy + Math.sin(th) * rr2; i ? g.lineTo(X, Y) : g.moveTo(X, Y); });
    g.stroke(); g.restore();
  }
  gooDots(dots);
  if (label && ok > 0) { g.save(); g.globalAlpha = ok * .8; txt('r(θ) = superformula', 170, 830, '500 18px Mono', line); txt(`m = ${m.toFixed(2)}`, 170, 858, '500 18px Mono', line); g.restore(); }
}

// ---------------------------------------------------------------- identity
// logo lockup: ring → ember → name smears out → italic line wipes in → divider grows from the centre → tagline types hot
export function lockup(name, line, tag, cx, y, u, t0, { font = '800 120px Inter' } = {}) {
  const t = u - t0; if (t < 0) return;
  const W = width(name, font), x = cx - W / 2 + 40, ex = x - 44, ey = y - sizeOf(font) * .36;
  const ring = seg(t, 0, .3) * (1 - seg(t, .3, .45)), ember = oBack(seg(t, .3, .55), 2);
  if (ring > 0) { g.save(); g.strokeStyle = vA(ring); g.lineWidth = 2; g.beginPath(); g.arc(ex, ey, 26 - 10 * seg(t, 0, .3), 0, 7); g.stroke(); g.restore(); }
  if (ember > 0) { const r = g.createRadialGradient(ex, ey, 0, ex, ey, 60); r.addColorStop(0, wA(1)); r.addColorStop(.25, VL); r.addColorStop(.5, vA(.5)); r.addColorStop(1, vA(0)); g.fillStyle = r; g.beginPath(); g.arc(ex, ey, 60 * ember, 0, 7); g.fill(); }
  smearIn(name, x, y, font, u, t0 + .55, { dur: .6 });
  wipeIn(line, cx, y + 70, 'italic 56px Serif', u, t0 + 1.15, { align: 'center', dur: .55 });
  const dk = oCub(seg(t, 1.35, 1.85));
  if (dk > 0) { g.fillStyle = wA(.35); g.fillRect(cx - 330 * dk, y + 104, 660 * dk, 1.5); }
  heat(tag, cx, y + 150, '700 22px Mono', u, t0 + 1.55, { cps: 26, align: 'center', fin: V2 });
}

// ending: a field of cross-dots fades in from the centre, an ember drops in from above and lands,
// and a mono sign-off types out under it with a caret
export function dotDrop(cx, cy, s, u, t0, { step = 96, col = wA } = {}) {
  const t = u - t0; if (t < 0) return;
  g.save(); g.lineWidth = 1;
  for (let x = cx % step; x < 1920; x += step) for (let y = cy % step; y < 1080; y += step) {
    const a = cl((t * 1100 - Math.hypot(x - cx, y - cy)) / 300); if (a <= 0) continue;
    g.strokeStyle = col(.08 * a); g.strokeRect(x - step / 2 + .5, y - step / 2 + .5, step, step);
    g.fillStyle = col(.75 * a); g.fillRect(x - 4, y - .75, 8, 1.5); g.fillRect(x - .75, y - 4, 1.5, 8);
  }
  g.restore();
  const k = seg(t, .3, 1.0), fy = lerp(-120, cy, k * k), v = k < 1 ? k : 0; // falls accelerating
  if (k > 0) {
    const L = 30 + 260 * v, gr = g.createLinearGradient(cx, fy - L, cx, fy);
    gr.addColorStop(0, vA(0)); gr.addColorStop(1, VL); g.fillStyle = gr; rr(cx - 7, fy - L, 14, L + 7, 7); g.fill();
    if (k >= 1) spark(cx, cy, 1, 11);
  }
  const lk = seg(t, 1.0, 1.4); if (lk > 0 && lk < 1) { g.save(); g.strokeStyle = vA(1 - lk); g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, 14 + 80 * lk, 0, 7); g.stroke(); g.restore(); }
  if (t > 1.2) {
    const shown = s.slice(0, Math.floor(cl((t - 1.2) * 22, 0, s.length))), W = width(s, '600 24px Mono'), x0 = cx - W / 2;
    txt(shown, x0, cy + 62, '600 24px Mono', INK);
    if (Math.floor(t * 2.5) % 2 === 0 || shown.length < s.length) { g.fillStyle = V; g.fillRect(x0 + width(shown, '600 24px Mono') + 4, cy + 42, 12, 26); }
  }
}

// ---------------------------------------------------------------- frame
// the reel's HUD on every shot: title with a dot, scene counter, category tag, running timecode, corner ticks
export function reelHud(u, { title = 'AI × ELECTRONICS — MOTION KIT 2026', scene = '', tag = '', tc0 = 0, col = wA(.75), dot = V } = {}) {
  const a = seg(u, 0, .3), f = '700 16px Mono';
  g.save(); g.globalAlpha = a;
  g.fillStyle = dot; g.beginPath(); g.arc(76, 66, 5, 0, 7); g.fill(); txt(title, 92, 72, f, col);
  if (scene) txt(scene, 1840, 72, f, col, 'right');
  if (tag) txt(tag, 92, 1022, f, col);
  const fr = Math.floor((tc0 + u) * 24), tc = [Math.floor(fr / 86400), Math.floor(fr / 1440) % 60, Math.floor(fr / 24) % 60, fr % 24].map((v) => String(v).padStart(2, '0')).join(':');
  txt(tc, 1840, 1022, f, col, 'right');
  g.strokeStyle = col; g.lineWidth = 2;
  for (const [x, y, dx, dy] of [[52, 46, 1, 1], [1868, 46, -1, 1], [52, 1036, 1, -1], [1868, 1036, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * 18); g.lineTo(x, y); g.lineTo(x + dx * 18, y); g.stroke(); }
  g.restore();
}
