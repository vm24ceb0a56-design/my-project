// Leather, stitches and cards: the still surfaces of piece A.
import { canvas, group, rr, lin, rad, shade, rgba, mix, txt, font, mark, markPath, scaleOf, hash, cl, lerp } from './kit.js';

export const LEATHERS = [['Cobalt', '#4f7fe0'], ['Chestnut', '#6f3f3a'], ['Graphite', '#454348'], ['Silver', '#a9a9b4'], ['Saddle', '#c47a43']];
const SWATCH = ['#6496f5', '#945c54', '#514f54', '#bfbfc9', '#d88b53'];
const HALF = 176.5, TAB = 212, SHOULDER = 190, D = 2727, plates = new Map();

let grainTile = null;
function grain() {
  if (grainTile) return grainTile;
  const c = canvas(256, 256), x = c.getContext('2d'), d = x.createImageData(256, 256);
  for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const k = (j * 256 + i) * 4, a = hash(i + j * 256.7), b = hash((i >> 1) * 1.7 + (j >> 1) * 91.3), v = a * .55 + b * .45 > .5 ? 255 : 0; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = Math.abs(a * .55 + b * .45 - .5) * 17; }
  x.putImageData(d, 0, 0); grainTile = c; return c;
}
const rough = (g, x, y, w, h, u) => group(g, () => { g.scale(1 / u, 1 / u); g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(x * u, y * u, w * u, h * u); });

// The flap's outline. x from its middle, y downwards from the top of the tab; `o` pulls it inwards for the stitches.
function flapPath(g, o) {
  const w = HALF - o, b = TAB - o, s = TAB - SHOULDER + o, r = 34 - o * .55, rb = 33 - o * .55, t = o;
  g.beginPath(); g.moveTo(-w, s + r); g.bezierCurveTo(-w, s + r * .42, -w + r * .42, s, -w + r, s);
  g.lineTo(-88 + o * .1, s); g.bezierCurveTo(-72 + o * .3, s, -70 + o * .5, t, -51 + o * .6, t); g.lineTo(58 - o * .6, t); g.bezierCurveTo(77 - o * .5, t, 79 - o * .3, s, 95 - o * .1, s); g.lineTo(w - r, s);
  g.bezierCurveTo(w - r * .42, s, w, s + r * .42, w, s + r); g.lineTo(w - 3.5, b - rb); g.bezierCurveTo(w - 4, b - rb * .4, w - rb * .5 - 4, b, w - rb - 4, b); g.lineTo(-w + rb + 4, b); g.bezierCurveTo(-w + rb * .5 + 4, b, -w + 4, b - rb * .4, -w + 3.5, b - rb); g.closePath();
}
const PW = 380, PH = 224, OX = 190, OY = 6;
function flapPlate(i, u) {
  const id = `${i}@${u.toFixed(2)}`; if (plates.has(id)) return plates.get(id);
  const c = canvas(PW * u, PH * u), g = c.getContext('2d'), col = LEATHERS[i][1]; g.scale(u, u); g.translate(OX, OY);
  flapPath(g, 0); g.fillStyle = lin(g, -46, 0, 26, TAB, [0, shade(col, 1.07)], [.45, shade(col, 1)], [1, shade(col, .87)]); g.fill();
  g.save(); g.clip(); rough(g, -190, -6, 380, 224, u);
  g.fillStyle = rad(g, -110, 34, 200, [0, 'rgba(255,225,215,.06)'], [1, 'rgba(255,225,215,0)']); g.fillRect(-190, -6, 380, 224);
  flapPath(g, 0); g.strokeStyle = shade(col, .62); g.lineWidth = 5; g.stroke(); flapPath(g, 3.6); g.strokeStyle = rgba('#ffe3dc', .36); g.lineWidth = 1.5; g.stroke(); flapPath(g, 6); g.strokeStyle = rgba('#000000', .12); g.lineWidth = 2; g.stroke();
  // pressed mark
  g.save(); g.shadowColor = 'rgba(255,220,210,.4)'; g.shadowBlur = 1.5 * u; g.shadowOffsetY = 1.4 * u; mark(g, 4, 100, 68); g.fillStyle = shade(col, .72); g.fill(); g.restore();
  g.save(); mark(g, 4, 100, 68); g.clip(); g.shadowColor = 'rgba(20,2,2,.75)'; g.shadowBlur = 9 * u; g.shadowOffsetY = 4 * u; g.beginPath(); g.rect(-200, -100, 400, 400); markPath(g, 4, 100, 68); g.fillStyle = '#000'; g.fill('evenodd'); g.restore();
  g.restore();
  stitches(g, () => flapPath(g, 11.6)); plates.set(id, c); return c;
}
function stitches(g, path) {
  g.setLineDash([8, 4]); g.lineCap = 'round'; path(); g.strokeStyle = 'rgba(20,4,2,.45)'; g.lineWidth = 2.6; g.stroke();
  path(); g.strokeStyle = 'rgba(214,164,154,.95)'; g.lineWidth = 1.55; g.stroke(); g.setLineDash([]);
}
const work = canvas(1, 1).getContext('2d');
// Folds the flat flap about its bottom edge towards the viewer, one device row at a time.
export function drawFlap(g, L, { th, skew, cx, bottom, open }) {
  const u = scaleOf(g), cos = Math.cos(th), sin = Math.sin(th), kTop = D / (D - TAB * sin), top = TAB * cos * kTop, thick = 3.4 + 3.4 * sin * sin;
  const w = Math.ceil(PW * 1.12 * u), h = Math.ceil((top + thick + 8) * u), c = work.canvas; if (c.width !== w || c.height < h) { c.width = w; c.height = Math.ceil(240 * u); }
  const fold = (dy, tone) => {
    work.setTransform(1, 0, 0, 1, 0, 0); work.globalCompositeOperation = 'source-over'; work.clearRect(0, 0, w, c.height); work.imageSmoothingQuality = 'high';
    [[L.was, 1], [L.now, L.k]].forEach(([i, a]) => {
      if (a <= 0 || (i === L.was && L.k >= 1 && L.was !== L.now)) return;
      const p = flapPlate(i, u); work.globalAlpha = a;
      for (let y = 0; y < h; y++) {
        const up = (h - y - .5) / u - dy; if (up < -.5) break;
        const e = Math.max(0, up), H = (e * D) / (cos * D + e * sin); if (H > TAB + 6) continue;
        const k = D / (D - H * sin), H1 = ((e + .5 / u) * D) / (cos * D + (e + .5 / u) * sin), sh = Math.max(1, (H1 - H) * 2 * u), sy = (OY + TAB - H) * u - sh / 2;
        work.drawImage(p, 0, cl(sy, 0, p.height - 1), p.width, Math.min(sh, p.height - Math.max(0, sy)), w / 2 + skew * (H / 208) * u - OX * k * u, y, PW * k * u, 1.02);
      }
    });
    work.globalAlpha = 1; work.globalCompositeOperation = 'source-atop'; tone(); work.globalCompositeOperation = 'source-over';
    g.drawImage(c, 0, 0, w, h, cx - w / 2 / u, bottom - h / u, w / u, h / u);
  };
  fold(thick, () => { work.fillStyle = `rgba(48,14,14,${lerp(.62, .34, sin)})`; work.fillRect(0, 0, w, h); });
  group(g, () => { g.shadowColor = `rgba(30,4,4,${.5 * open})`; g.shadowBlur = 7 * u; g.shadowOffsetY = -3 * u; fold(0, () => { const q = work.createLinearGradient(0, 0, 0, h); q.addColorStop(0, `rgba(66,46,44,${.32 * open})`); q.addColorStop(1, `rgba(46,26,26,${.42 * open})`); work.fillStyle = q; work.fillRect(0, 0, w, h); }); });
}
export function drawBack(g, L, open) {
  const u = scaleOf(g);
  [[L.was, 1], [L.now, L.k]].forEach(([i, a]) => {
    if (a <= 0) return; const col = LEATHERS[i][1]; g.save(); g.globalAlpha *= a;
    rr(g, 189.5, 383, 348, 262, [27, 27, 30, 30]); g.fillStyle = lin(g, 0, 383, 0, 600, [0, shade(col, .94)], [1, shade(col, .78)]); g.fill(); g.save(); g.clip(); rough(g, 189, 383, 350, 262, u); g.restore();
    rr(g, 190.7, 384.2, 345.6, 262, [26, 26, 30, 30]); g.strokeStyle = shade(col, .55); g.lineWidth = 2.6; g.stroke(); rr(g, 192.6, 386, 341.8, 262, [25, 25, 30, 30]); g.strokeStyle = 'rgba(255,225,215,.2)'; g.lineWidth = 1; g.stroke();
    g.beginPath(); g.rect(180, 380, 370, 255); g.clip(); stitches(g, () => rr(g, 200, 393, 327, 262, [18, 18, 30, 30])); g.restore();
  });
}

const waves = (g, x, y, c) => { g.strokeStyle = c; g.lineWidth = 2.4; g.lineCap = 'round'; [5.5, 10.5, 15.5, 20.5].forEach((r, i) => { g.beginPath(); g.arc(x - 5, y, r, -.5 - i * .015, .5 + i * .015); g.stroke(); }); };
// One bank card, 307.5 x 193.5 units before scaling. `light` is where the pointer is: the sheen follows it.
export function drawCard(g, kind, x, y, w, h, light, lift) {
  const u = scaleOf(g), dark = kind === 'black', k = w / 307.5;
  g.save(); g.shadowColor = dark ? 'rgba(28,22,46,.42)' : 'rgba(60,52,84,.3)'; g.shadowBlur = (8 + lift) * k * u; g.shadowOffsetY = (3 + lift * .5) * k * u; rr(g, x, y, w, h, 11 * k); g.fillStyle = dark ? '#1f2024' : '#f1eff4'; g.fill(); g.restore();
  g.save(); g.translate(x, y); g.scale(k, k); rr(g, 0, 0, 307.5, 193.5, 11); g.clip();
  if (dark) {
    const m = (light - 425) * -.1; g.fillStyle = lin(g, -14 + m, 42, 322 + m, 152, [0, '#1a1b1f'], [.2, '#1f2024'], [.38, '#3c3d42'], [.5, '#70727d'], [.565, '#92939d'], [.64, '#6c6e7a'], [.77, '#44454b'], [1, '#26262a']); g.fillRect(0, 0, 308, 194);
    g.fillStyle = lin(g, 0, 0, 0, 194, [0, 'rgba(255,255,255,.07)'], [.3, 'rgba(255,255,255,0)'], [1, 'rgba(0,0,0,.16)']); g.fillRect(0, 0, 308, 194);
  } else {
    g.fillStyle = lin(g, 0, 0, 60, 194, [0, '#fbf9fc'], [.3, '#f3f1f6'], [.62, '#f2f0f5'], [1, '#e3e2e7']); g.fillRect(0, 0, 308, 194);
    const m = (light - 425) * .05; g.filter = `blur(${(9 * u * k).toFixed(1)}px)`; g.lineWidth = 17; g.strokeStyle = 'rgba(216,214,223,.42)'; g.beginPath(); g.moveTo(-20, 98 + m); g.bezierCurveTo(90, 100 + m, 130, 62 + m, 330, 48 + m); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-20, 130 + m); g.bezierCurveTo(100, 132 + m, 180, 92 + m, 330, 84 + m); g.stroke(); g.filter = 'none';
  }
  const ink = dark ? '#f1f0f3' : '#a3a1a8';
  mark(g, 27, 32.5, 17); g.fillStyle = ink; g.fill(); txt(g, 'sundry', 38.5, 40, font(500, 26, 'DM Sans'), ink, 'left', -.6); waves(g, 263, 33, ink);
  const n = dark ? 'rgba(214,212,220,.75)' : '#8f8d95';
  g.fillStyle = n; const dots = dark ? 3 : 2; for (let b = 0; b < dots; b++) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(22 + b * 47 + i * 9.6, 163, 2.5, 0, 7); g.fill(); }
  txt(g, dark ? '2604' : '7190', 19 + dots * 47, 168.2, font(500, 14.6), n, 'left', 1.6);
  if (dark) txt(g, 'orro', 282, 170, font(800, 24, 'Inter', 'italic'), '#f1f0f3', 'right', -1);
  else { rr(g, 239, 153.5, 47.5, 18.5, 3.5); g.strokeStyle = '#aeacb3'; g.lineWidth = 1.2; g.stroke(); txt(g, 'TALLOW', 263, 161.7, font(700, 7), '#a3a1a8', 'center', .9); txt(g, 'CIRCLE', 263, 169, font(700, 7), '#a3a1a8', 'center', .9); }
  rr(g, .6, .6, 306.3, 192.3, 10.6); g.strokeStyle = dark ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.75)'; g.lineWidth = 1.2; g.stroke(); g.restore();
}
export function swatch(g, x, y, i, on) {
  const u = scaleOf(g), c = SWATCH[i];
  if (on > .01) { g.beginPath(); g.arc(x, y, lerp(28, 35.5, on), 0, 7); g.fillStyle = `rgba(246,246,249,${.85 * on})`; g.save(); g.shadowColor = 'rgba(90,88,110,.2)'; g.shadowBlur = 8 * u; g.shadowOffsetY = 3 * u; g.fill(); g.restore(); }
  g.save(); g.shadowColor = 'rgba(60,58,80,.28)'; g.shadowBlur = 6 * u; g.shadowOffsetY = 3 * u; g.beginPath(); g.arc(x, y, 28.5, 0, 7); g.fillStyle = lin(g, 0, y - 28, 0, y + 28, [0, shade(c, 1.03)], [.55, shade(c, .95)], [1, shade(c, .8)]); g.fill(); g.restore();
  g.save(); g.beginPath(); g.arc(x, y, 28.5, 0, 7); g.clip(); rough(g, x - 29, y - 29, 58, 58, u); g.restore();
  g.setLineDash([4, 2.6]); g.beginPath(); g.arc(x, y, 23.4, 0, 7); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1.8; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = .9; g.stroke(); g.setLineDash([]);
  if (on > .01) { g.save(); g.globalAlpha *= cl(on); g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 10.5, y + .5); g.lineTo(x - 3, y + 8); g.lineTo(x + 11, y - 6.5); g.stroke(); g.restore(); }
}
