// The mark turns into an app icon, the phone appears around it, we dive into the icon; then the slogan lands on a tablet.
import { W, H, key, keys, rr, lin, lerp, seg, smooth, cam, rise, text, FONT } from '../kit.js';
import { MARK, NAME, LINE, lockup } from '../brand.js';
import { phone, PLANE, SLOT } from '../plates/phone.js';
import { tablet, onScreen, HEAD } from '../plates/tablet.js';
import { house, markBox } from './open.js';
import { door, CHALK } from '../fx.js';
import * as T from '../timing.js';

const MID = [(SLOT[0] + 50 * (PLANE.ax + PLANE.bx)) * 1.5, (SLOT[1] + 50 * (PLANE.ay + PLANE.by)) * 1.5];
function phoneCam(f) { if (f <= 275) return keys(f, T.PHONE_CAM); const [s, u, v] = keys(f, T.DIVE); return [s, u * W - 960 - (MID[0] - 960) * s, v * H - 540 - (MID[1] - 540) * s]; }
function icon(g, f, c) {
  const [u, v, w] = keys(f, T.ICON), k = key(f, T.ICON_SKEW), a = key(f, T.ICON_TILT) * Math.PI / 180, S = w * W / 100, s = c[0] * 1.5, mx = (p, q) => lerp(p, q, k); let x = u * W, y = v * H;
  const slot = [960 + c[1] + (MID[0] - 960) * c[0], 540 + c[2] + (MID[1] - 540) * c[0]], on = smooth(seg(f, 227, 230)); x = lerp(x, slot[0], on); y = lerp(y, slot[1], on);
  const [bx, by, bh] = markBox(f), off = 1 - smooth(seg(f, 206.5, 210)); x = lerp(x, bx + bh * 50 / 120, off); y = lerp(y, by + bh / 2, off);
  g.save(); g.transform(mx(S * Math.cos(a), PLANE.ax * s), mx(S * Math.sin(a), PLANE.ay * s), mx(-S * Math.sin(a), PLANE.bx * s), mx(S * Math.cos(a), PLANE.by * s), x, y); g.translate(-50, -50);
  g.save(); g.globalAlpha *= key(f, T.ICON_IN); rr(g, 0, 0, 100, 100, 23, lin(g, 0, 0, 100, 100, [[0, '#fffff6'], [1, '#f6faf0']])); g.restore();
  const d = key(f, T.ICON_DARK), t = Math.round(lerp(250, 13, d)); g.translate(27.5, 23); g.scale(.45, .45); g.fillStyle = `rgb(${t},${t},${t})`; g.fill(MARK); g.restore();
}
export function iconScene(g, f) {
  const c = phoneCam(f), b = key(f, T.BUILDING_OUT);
  if (f < 227) { g.save(); const blur = 9 * smooth(seg(f, 207, 213)); if (blur > .2) g.filter = `blur(${blur.toFixed(2)}px)`; house(g, f, b); g.restore(); const l = key(f, T.LOCK_OUT); if (l > .01) { const [x, y, h] = markBox(f); g.save(); g.globalAlpha = l; if (blur > .2) g.filter = `blur(${(blur * .7).toFixed(2)}px)`; lockup(g, x, y, h, '#fbfefa', { markColor: 'rgba(0,0,0,0)' }); g.restore(); } }
  const p = key(f, T.PHONE_IN); if (p > .003) { g.save(); g.globalAlpha = p; cam(g, ...c, () => phone.draw(g)); g.restore(); }
  icon(g, f, c); const k = key(f, T.DIVE_OUT); if (k > 0) { g.fillStyle = `rgba(11,11,12,${k})`; g.fillRect(0, 0, W, H); }
}

const tone = (f) => { const k = key(f, T.SLOGAN_LEVEL); return `rgb(${Math.round(228 * k)},${Math.round(232 * k)},${Math.round(224 * k)})`; };
// Headline in its own units: 100 px type, first baseline at 0, second at 115.
const FLAT = [1.18, 0, 0, 1.18, 290, 474];
const plane = (() => { const o = onScreen(HEAD.x, HEAD.y), x = onScreen(HEAD.x + 100, HEAD.y), y = onScreen(HEAD.x, HEAD.y + 100), z = HEAD.size / 100; return [(x[0] - o[0]) / 100 * z, (x[1] - o[1]) / 100 * z, (y[0] - o[0]) / 100 * z, (y[1] - o[1]) / 100 * z, o[0], o[1]]; })();
export function tabletPage(g, k = 1) { tablet.draw(g); if (k) { g.save(); g.transform(...plane); text(g, LINE, 0, 0, 100, 430, '#dfe2da', { ls: -.035, lh: 1.12 }); g.restore(); } }
export function slogan(g, f) {
  const words = LINE.map((l) => l.split(' ')); let n = 0;
  cam(g, ...keys(f, T.SLOGAN_CAM), () => { g.transform(...FLAT); g.font = `300 100px ${FONT}`; g.letterSpacing = '-3.5px'; words.forEach((row, j) => { let x = 0; row.forEach((w) => { const t0 = T.WORDS[n++], X = x; x += g.measureText(w + ' ').width; rise(g, f, t0, j * 112 - 76, j * 112 + 27, () => text(g, w, X, j * 112, 100, 300, tone(f), { ls: -.035 })); }); }); });
}
export function tabletScene(g, f) {
  const c = keys(f, T.TABLET_CAM), k = key(f, T.FLY); if (f > 339) { cam(g, ...c, () => tablet.draw(g)); if (f < 346.5) { const q = g.createLinearGradient(0, 0, 0, H); for (let i = 0; i <= 10; i++) q.addColorStop(i / 10, `rgba(9,9,10,${(1 - key(f - .8 + 2.6 * (i / 10) ** 3, T.TABLET_IN)).toFixed(4)})`); g.fillStyle = q; g.fillRect(0, 0, W, H); } }
  const [s, cx, cy] = c, land = [plane[0] * s, plane[1] * s, plane[2] * s, plane[3] * s, 960 + cx + (plane[4] - 960) * s, 540 + cy + (plane[5] - 540) * s], q = key(f, T.SLOGAN_CAM), fl = [FLAT[0] * q, 0, 0, FLAT[3] * q, 960 + (FLAT[4] - 960) * q, 540 + (FLAT[5] - 540) * q];
  g.save(); g.transform(...fl.map((v, i) => lerp(v, land[i], k))); text(g, LINE, 0, 0, 100, Math.round(lerp(300, 430, k)), tone(f), { ls: -.035, lh: 1.12 }); g.restore();
  if (f < 392) return; const w = key(f, T.WIN0_FILL); if (w > 0) { g.save(); g.globalAlpha = w; g.fillStyle = CHALK(g); g.fillRect(0, 0, W, H); g.restore(); } door(g, key(f, T.WIN0), .505 * W, 540, { color: CHALK(g) });
}
