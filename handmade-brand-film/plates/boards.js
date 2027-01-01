// Guide pages: heading column at the left, samples at the right. All in 1280 x 720 page coordinates.
import { poly, box, line, lin, text, rr, lerp } from '../kit.js';
import { plate } from '../tex.js';
import { lockup, mark, MARK, NAME, LINE, BANNER, CRAFT, SITE, INK } from '../brand.js';
import { whiteHouse, duskHouse, imagery } from './photos.js';
import { cards } from './cards.js';

export const PAPER = '#fafff8';
export function heart(g, x, y, s) { g.fillStyle = '#f5402a'; g.beginPath(); g.moveTo(x, y + s * .95); g.bezierCurveTo(x - s * 1.5, y - s * .1, x - s * .75, y - s * 1.05, x, y - s * .35); g.bezierCurveTo(x + s * .75, y - s * 1.05, x + s * 1.5, y - s * .1, x, y + s * .95); g.fill(); }
// Left column shared by every page.
export function column(g, title, body, div, o = {}) {
  text(g, title, o.x ?? 43, o.y ?? 92, o.size ?? 56, 500, '#2a2a2d', { ls: -.03, lh: o.lh ?? .995 }); box(g, 0, o.rule ?? 203, div, 1.2, 'rgba(110,112,120,.4)'); box(g, div, 0, 1.2, 720, 'rgba(110,112,120,.4)');
  text(g, body, o.x ?? 43, o.by ?? 258, 11.4, 430, '#66686d', { ls: -.005, lh: 1.52 }); lockup(g, o.x ?? 43, o.fy ?? 658, 17, '#4c4d52', { markColor: '#2b2b2f', weight: 330 }); text(g, 'Copyright ©2026', o.cx ?? 375, 669, 8, 600, '#66686d', { ls: 0 });
}
function post(g, x, w, fn) {
  rr(g, x - 5, 189, w + 11, 342, 5, 'rgba(255,255,253,.72)'); g.fillStyle = '#17181c'; g.beginPath(); g.arc(x + 13, 209, 11.4, 0, 6.3); g.fill(); mark(g, x + 8.6, 203.8, 10.4, '#f4f6f1'); text(g, NAME, x + 29, 213, 9, 430, '#4a4b50', { ls: -.01 });
  g.save(); g.beginPath(); g.rect(x, 229, w, 262); g.clip(); box(g, x, 229, w, 262, '#181a1f'); g.translate(x, 229); fn(); g.restore(); heart(g, x + 12, 511, 6.6);
}
const small = (g, s, x, y, c = '#a9abb0') => text(g, s, x, y, 5.6, 430, c, { ls: -.01, lh: 1.42 });
export function posts(g) {
  post(g, 531, 210, () => { text(g, BANNER, 14, 28, 20.4, 520, '#f4f6f2', { ls: -.035, lh: .97 }); g.save(); g.beginPath(); g.roundRect(11, 125, 187, 125, 2); g.clip(); g.translate(11, 125); whiteHouse(g); g.restore(); });
  post(g, 768, 210, () => { g.save(); g.globalAlpha = .5; g.translate(112, 70); g.scale(1.9, 1.9); poly(g, [[0, 0], [50, 0], [50, 120], [0, 120]], '#1e2026'); g.restore(); text(g, ['Drawing Daylight', 'into Every Room.'], 14, 35, 20.4, 470, '#f4f6f2', { ls: -.035, lh: .97 }); small(g, ['We plan homes from the inside out, with the morning sun in mind.', 'Every wall earns its place and every window frames a view that', 'is worth waking up for.'], 14, 69); small(g, SITE, 14, 251, '#e6e8e4'); });
  post(g, 1006, 213, () => { g.save(); g.translate(120, 0); g.scale(1.02, 1); duskHouse(g); g.restore(); box(g, 0, 0, 120, 262, '#181a1f'); lockup(g, 12, 8, 9.6, '#f4f6f2'); text(g, ['Good', 'walls are', 'quiet', 'company'], 12, 85, 20.4, 520, '#f4f6f2', { ls: -.035, lh: .97 }); small(g, ['A house should lower your', 'voice. We use thick timber,', 'lime plaster and slow', 'daylight, and we leave out', 'whatever makes noise.'], 12, 159); small(g, SITE, 14, 251, '#e6e8e4'); });
}
const bg = (g, a, b) => box(g, -200, -120, 1760, 1000, lin(g, 0, 0, 1280, 0, [[0, a], [1, b]]));
export const SOCIAL_BODY = ['Our posts carry the same calm voice as the houses: one', 'thought, one picture and plenty of empty space, set in the', 'house typeface on Cellar Black.'];
export function socialPage(g) { bg(g, '#f7fdf5', '#f1f5f8'); box(g, 484, -120, 1100, 1000, lin(g, 484, 0, 1280, 0, [[0, '#e9eff0'], [1, '#e6ebf1']])); column(g, ['Social Feed', 'Templates'], SOCIAL_BODY, 484); posts(g); }
export const social = plate('social', [-60, -60, 1980, 1140], 2.05, (g) => { g.save(); g.scale(1.5, 1.5); socialPage(g); g.restore(); });

const BODY = ['A short page that shows one part of the identity in use,', 'so that every new piece looks like it belongs.'];
const page = (g, title, div = 484) => { box(g, 0, 0, 1280, 720, '#f8fdf6'); box(g, div, 0, 1280 - div, 720, '#edf2f4'); column(g, title, BODY, div); };
export const PAGES = {
  banners(g) { page(g, ['Social Page', 'Banners']); rr(g, 580, 180, 640, 380, 6, '#fbfefb'); mark(g, 1090, 188, 118, INK); text(g, CRAFT, 830, 236, 26, 470, '#3a3b40', { ls: -.03, lh: 1 }); box(g, 600, 248, 92, 92, '#151519'); mark(g, 623, 268, 52, '#fff'); text(g, NAME, 602, 372, 20, 600, '#2a2a2e'); small(g, 'Architecture and interiors. Built slowly.', 602, 390, '#777'); rr(g, 602, 440, 100, 28, 14, '#1f6fd0'); rr(g, 716, 440, 120, 28, 14, '#e6eaef'); rr(g, 850, 440, 70, 28, 14, '#e6eaef'); ['Home', 'About', 'Posts', 'People'].forEach((s, i) => text(g, s, 604 + i * 66, 526, 13, 520, '#55565b')); },
  imagery(g) { page(g, ['Light and', 'Shelter'], 480); g.save(); g.translate(480, 0); g.scale(800 / 180, 720 / 162); imagery(g); g.restore(); },
  cardpage(g) { box(g, 0, 0, 1280, 720, '#f8fdf6'); g.save(); g.beginPath(); g.rect(484, 0, 796, 720); g.clip(); g.translate(484, 40); g.scale(.62 / 1.5, .62 / 1.5); g.translate(40, 60); box(g, -200, -200, 2400, 2200, '#e7eae6'); box(g, -200, -200, 2400, 200, '#100f13'); cards.draw(g); box(g, 682.5, 1155, 978, 70, '#fff'); g.restore(); column(g, ['Business', 'Cards'], BODY, 484); },
  typepage(g) { page(g, ['Lettering', 'Sizes']); hierarchy(g, '#1f2024', '#9a9ca2'); },
  typeface(g) { page(g, ['House', 'Lettering']); text(g, 'Aa', 560, 420, 380, 480, '#1d1e22', { ls: -.05 }); text(g, NAME + ' Grotesk', 564, 560, 52, 430, '#1d1e22'); },
  wordmark(g) { box(g, 0, 0, 1280, 720, '#f4f9f3'); lockup(g, 420, 300, 118, '#1b1c20'); small(g, 'Copyright ©2026', 1130, 690); },
  pattern(g) { box(g, 0, 0, 1280, 720, '#0b0b0d'); for (let j = 0; j < 6; j++) for (let i = 0; i < 12; i++) { g.save(); g.translate(28 + i * 104, 52 + j * 106); if (j % 2) { g.translate(100, 0); g.scale(-1, 1); } g.scale(.96, .82); g.fillStyle = '#f6faf4'; g.fill(MARK); g.restore(); } },
};
export function hierarchy(g, ink, dim) { [['Rooftop Title', 100, 100, '8.0'], ['Upper Storey', 60, 196, '5.5'], ['Main Storey', 46, 274, '4.0'], ['Window Line', 36, 344, '3.2'], ['Stair Line', 20, 398, '1.9'], ['Letters, Plans & Long Reads', 16, 442, '1.3'], ['Door Tags', 13, 484, '1.0']].forEach(([s, z, y, times]) => { text(g, s, 520, y, z, 500, ink, { ls: -.03 }); text(g, `× ${times}`, 1220, y - z * .3, 14, 430, dim, { align: 'right' }); }); }
