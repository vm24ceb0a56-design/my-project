// The guide pages become one wall, the door closes over it, and the mark settles into the end card.
import { W, H, key, keys, canvas, rr, box, cam, seg, smooth, rise, text } from '../kit.js';
import { LINE, SITE, lockup, lockWidth, MH } from '../brand.js';
import { social, PAGES } from '../plates/boards.js';
import { phone, SLOT, onPlane, brandIcon } from '../plates/phone.js';
import { palettePage } from './colour.js';
import { tallMark } from './type.js';
import * as P from './pages.js';
import { building } from '../plates/building.js';
import { billboard } from '../plates/billboard.js';
import { facade } from '../plates/facade.js';
import { boxes } from '../plates/box.js';
import { tote } from '../plates/tote.js';
import { hall } from '../plates/hall.js';
import { door } from '../fx.js';
import * as T from '../timing.js';

const page = (n) => (g) => { g.scale(1.5, 1.5); PAGES[n](g); }, plain = (p) => (g) => p.draw(g);
const ART = {
  ...Object.fromEntries(Object.keys(PAGES).map((n) => [n, page(n)])), social: plain(social), tote: plain(tote), facade: plain(facade), bill: (g) => cam(g, .82, 60, -10, () => billboard.draw(g)), box: plain(boxes), hall: plain(hall), house: P.houseCard, house2: P.houseCard,
  palette: (g) => palettePage(g, 474), badge: (g) => P.badgePage(g, 968),
  icon(g) { [[0, 538, 325, 240, 272], [538, 542, 322, 830, 808]].forEach(([top, h, x, y, to]) => { g.save(); g.beginPath(); g.rect(0, top, 960, h); g.clip(); box(g, 0, top, 960, h, top ? '#0c0c0e' : '#f8fdf8'); g.translate(480 - x * 1.27, to - y * 1.27); g.scale(1.27, 1.27); P.logoPanel(g); g.restore(); }); g.save(); g.beginPath(); g.rect(960, 0, 960, H); g.clip(); cam(g, .85, 130, 10, () => { phone.draw(g); g.scale(1.5, 1.5); onPlane(g, ...SLOT, () => brandIcon(g)); }); g.restore(); },
};
// Rows of tiles: x of the middle tile, then names from three to the left to three to the right.
const ROWS = [[-2, 414, ['imagery', 'box', 'wordmark', 'bill', 'typepage', 'box', 'typeface']], [-1, 630, ['typepage', 'facade', 'banners', 'tote', 'imagery', 'badge', 'wordmark']], [0, 702, ['bill', 'pattern', 'icon', 'social', 'palette', 'house', 'typeface']], [1, 630, ['palette', 'facade', 'cardpage', 'hall', 'typepage', 'box', 'banners']], [2, 411, ['tote', 'badge', 'banners', 'house2', 'imagery', 'badge', 'typeface']]];
const TW = 433, TH = 243.6, SS = 2.2, tiles = {};
function tile(n) { if (tiles[n]) return tiles[n]; const c = canvas(TW * SS, TH * SS), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.beginPath(); g.roundRect(0, 0, c.width, c.height, 7 * SS); g.clip(); g.scale(c.width / W, c.height / H); ART[n](g); return (tiles[n] = c); }
export function wall(g, f) {
  const [s, cx] = keys(f, T.WALL_CAM); box(g, 0, 0, W, H, '#0a0a0b');
  cam(g, s, cx, 0, () => ROWS.forEach(([r, x0, names]) => names.forEach((n, i) => { const x = x0 + (i - 3) * 448.5, y = 418 + r * 260, X = 960 + cx + (x - 960) * s, Y = 540 + (y - 540) * s; if (X > W || X + TW * s < 0 || Y > H || Y + TH * s < 0) return;
    if (n === 'social' && s > 1.6) { g.save(); rr(g, x, y, TW, TH, 7 * (1 - seg(s, 3.4, 4.4))); g.clip(); g.translate(x, y); g.scale(TW / W, TH / H); social.draw(g); g.restore(); } else g.drawImage(tile(n), x, y, TW, TH); })));
}
function endCard(g, f) {
  const half = key(f, T.LAST_WIN), s = half * W / 20, [cx, cy] = keys(f, T.LAST_POS), h = s * MH, w = lockWidth(g, h), shift = (5.55 * 167 - lockWidth(g, 167)) / 2 * smooth(seg(f, 1276, 1285)), up = 6 * s * (1 - smooth(seg(f, 1272, 1278)));
  const x = cx - 50 * s + shift, y = cy - 60 * s - up; g.save(); g.translate(x, y); g.scale(s, s); tallMark(g, key(f, T.ROOF), '#f6faf4'); g.restore();
  if (f < T.LAST_LETTERS(0)) return; lockup(g, x, y, h, '#f6faf4', { f, at: T.LAST_LETTERS, markColor: 'rgba(0,0,0,0)' });
  rise(g, f, T.LAST_LINE, 640, 700, () => text(g, LINE.join(' '), 962, 684, 40.5, 480, '#eef2eb', { align: 'center', ls: -.02 })); rise(g, f, T.LAST_SITE, 734, 786, () => text(g, SITE, 962, 772, 32, 430, '#8b8f8c', { align: 'center', ls: -.01 }));
}
export function finale(g, f) {
  if (f >= T.CUT.black2) return endCard(g, f); wall(g, f); if (f < T.CUT.close) return;
  const k = 1 - key(f, T.WALL_OUT); if (k > 0) { g.fillStyle = `rgba(11,11,12,${k})`; g.fillRect(0, 0, W, H); } const [cx, cy] = keys(f, T.LAST_POS); door(g, key(f, T.LAST_WIN), cx, cy, { alpha: key(f, T.LAST_WHITE), blur: key(f, T.LAST_BLUR) });
}
