// Colour cards change behind slanted edges, shrink into the palette page, and the camera dives into the black bar.
import { W, H, key, keys, box, lin, rr, rise, text, fade, cam, smooth } from '../kit.js';
import { lockup } from '../brand.js';
import { layer, slant, CHALK } from '../fx.js';
import * as T from '../timing.js';

export const COLOURS = [['Raw Plaster', '#FAFAF2', '250, 250, 242', '0, 0, 3, 2'], ['Cellar Black', '#111111', '17, 17, 17', '0, 0, 0, 93'], ['Slate Eave', '#6B6A70', '107, 106, 112', '4, 5, 0, 56'], ['Pale Mortar', '#F1F2F4', '241, 242, 244', '1, 1, 0, 4']];
const LIGHT = 'rgb(240,245,248)', BLACK = '13,13,15';
const greyFill = (g, x0, y0, x1, y1) => lin(g, x0, y0, x1, y1, [[0, '#a8acb4'], [.5, '#9da0a9'], [1, '#83838f']]);
function face(g, i, f, c) { // one card's type; every line rises on its own
  const [n, h, r] = COLOURS[i], [a, ao] = T.NAMES[i], [b, bo] = T.HEXES[i], [d, dOut] = T.RGBS[i];
  rise(g, f, a, 716, 862, () => text(g, n, 112, 829, 148, 510, c, { ls: -.035 }), ao); rise(g, f, b, 872, 924, () => text(g, h, 118, 911, 37, 460, c, { ls: -.01 }), bo); rise(g, f, d, 872, 924, () => text(g, 'RGB  ' + r, 345, 911, 37, 460, c, { ls: -.01 }), dOut);
}
// A new colour covers everything below (from = 1) or above (from = 0) its slanted, slightly glowing edge.
// The edge has two steps: a half-toned strip runs ahead of the solid colour.
const EDGE = Array.from({ length: 33 }, (_, i) => { const t = i / 32; return [t, .5 * smooth(t / .22) + .5 * smooth((t - .62) / .38)]; });
function cover(g, y, rgb, up) { slant(g, y, up ? -150 : -70, up ? 70 : 150, EDGE.map(([t, a]) => [up ? 1 - t : t, `rgba(${rgb},${a.toFixed(4)})`]).sort((p, q) => p[0] - q[0])); }
export function colourCards(g, f) {
  g.fillStyle = CHALK(g); g.fillRect(0, 0, W, H); if (f < 412) face(g, 0, f, '#17171a');
  if (f > 402.5) { cover(g, key(f, T.EDGE_BLACK), BLACK); if (f <= 414.5) face(g, 1, f, '#eef2ee'); }
  if (f > 414.5) { const y = key(f, T.EDGE_GREY); g.drawImage(layer('grey', (q) => { q.fillStyle = greyFill(q, 0, 0, W, H * .6); q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'destination-in'; cover(q, y, '0,0,0', true); }), 0, 0); face(g, 1, f, '#eef2ee'); face(g, 2, f, '#f6faf6'); }
  if (f > 426) { cover(g, key(f, T.EDGE_LIGHT), '240,245,248'); face(g, 3, f, '#17171a'); }
  fade(g, key(f, T.LABEL), () => text(g, 'Tonal Palette', 1808, 118, 30, 500, f > 407.3 && f < 429.8 ? '#f0f4f0' : '#55565b', { align: 'right' }));
}
const swatch = (g, i, x, y, c, dim, a) => fade(g, a, () => { const [n, ...v] = COLOURS[i]; text(g, n, x, y, 33, 450, c, { ls: -.03 }); ['HEX', 'RGB', 'CMYK'].forEach((k, j) => { text(g, k, x, y + 178.5 + j * 22.5, 16, 470, dim, { ls: -.01 }); text(g, v[j].replaceAll(', ', ','), x + 103, y + 178.5 + j * 22.5, 16, 470, dim, { ls: -.01 }); }); });
export function palettePage(g, f) {
  box(g, -400, -400, W + 800, H + 800, lin(g, 0, 0, W, 0, [[0, '#fbfff9'], [.4, '#fafff8'], [1, '#f7faf6']])); const t = key(f, T.PAGE_TEXT), l = key(f, T.PAGE_LINES), x = key(f, T.HEAD_X);
  fade(g, l * .5, () => { box(g, 720, 0, 1.8, H, '#a9adac'); box(g, 0, 299, 720, 1.8, '#a9adac'); });
  rise(g, f, T.HEAD_AT[0], 44, 152, () => text(g, 'Tonal', x, 126, 88, 480, '#2a2b2e', { ls: -.03 })); rise(g, f, T.HEAD_AT[1], 131, 240, () => text(g, 'Palette', x, 213, 88, 480, '#2a2b2e', { ls: -.03 }));
  fade(g, l, () => { rr(g, 783, 382, 1099, 312, 9, lin(g, 783, 0, 1882, 0, [[0, '#fafdf2'], [1, '#f6f7ec']])); g.strokeStyle = 'rgba(200,204,190,.8)'; g.lineWidth = 1.4; g.stroke(); });
  if (f > 457.6) { const [top, right] = keys(f, T.GREY_BOX); rr(g, 783, top, right - 783, key(f, T.GREY_FOOT) - top, 9, lin(g, 783, 714, 1317, 1026, [[0, '#85848d'], [1, '#716f7b']])); }
  if (f > 456) rr(g, 783, 52 + key(f, T.BLACK_BAR), 1097, 312, 9, lin(g, 783, 52, 1880, 364, [[0, '#1c1d22'], [1, '#17171b']]));
  const [bx, by] = keys(f, T.LIGHT_BOX), [bw, bh] = keys(f, T.LIGHT_END); rr(g, bx, by, bw - bx, bh - by, 9, lin(g, 0, 0, W, H, [[0, LIGHT], [1, '#eff2fb']]));
  swatch(g, 1, 819, 111, '#f0f4f0', '#dadeda', t); swatch(g, 0, 819, 441, '#4b4c50', '#66686b', t); swatch(g, 2, 818, 773, '#f4f8f4', '#e2e4e6', t); swatch(g, 3, 1376, 773, '#5d5e63', '#76787e', t);
  fade(g, t, () => { text(g, ['Four quiet tones carry the whole identity: two light, two', 'dark, all borrowed from lime, stone and old slate.'], 43, 383, 16.6, 440, '#66686d', { ls: -.005, lh: 1.6 }); lockup(g, 40, 1002, 25, '#4c4d52', { markColor: '#2b2b2f', weight: 330 }); text(g, 'Copyright ©2026', 551, 1019, 12, 600, '#66686d', { ls: 0 }); });
  if (f < 455) { face(g, 3, f, '#17171a'); fade(g, key(f, T.LABEL), () => text(g, 'Tonal Palette', 1808, 118, 30, 500, '#55565b', { align: 'right' })); }
}
export function palette(g, f) {
  if (f < 475) return cam(g, ...keys(f, T.PAGE_CAM), () => palettePage(g, f));
  const [x0, x1, y0, y1] = keys(f, T.BAR), s = (x1 - x0) / 1097; g.save(); g.translate(x0 - 783 * s, (y0 + y1) / 2 - 208 * s); g.scale(s, s); palettePage(g, 474); g.restore();
}
