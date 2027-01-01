// Every mock-up page with its slow camera drift, and the three-panel and grid pages built from them.
import { W, H, key, keys, box, rr, cam, text, line } from '../kit.js';
import { MARK, SITE, mark, lockup } from '../brand.js';
import { billboard } from '../plates/billboard.js';
import { badge, metal } from '../plates/badge.js';
import { facade } from '../plates/facade.js';
import { boxes } from '../plates/box.js';
import { cards } from '../plates/cards.js';
import { sign, felt } from '../plates/sign.js';
import { idcard } from '../plates/idcard.js';
import { tote } from '../plates/tote.js';
import { hall } from '../plates/hall.js';
import { building, buildingLit, siteOnBuilding } from '../plates/building.js';
import { social } from '../plates/boards.js';
import { tabletPage } from './devices.js';
import * as T from '../timing.js';

const drift = (plate, K) => (g, f) => cam(g, ...keys(f, K), () => plate.draw(g));
export const billPage = drift(billboard, T.BILL_CAM), facadePage = drift(facade, T.FACADE_CAM), boxPage = drift(boxes, T.BOX_CAM), cardsPage = drift(cards, T.CARDS_CAM), idPage = drift(idcard, T.ID_CAM), totePage = drift(tote, T.TOTE_CAM);
const cell = (g, x, y, w, h, fn) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); fn(); g.restore(); };
const split = (a, b, K, x) => (g, f) => { const c = keys(f, K); box(g, 0, 0, W, H, '#121216'); cell(g, 0, 0, x, H, () => cam(g, ...c, () => a.draw(g))); cell(g, x, 0, W - x, H, () => cam(g, ...c, () => b.draw(g))); };
export const signPage = split(sign, felt, T.PAIR_CAM, 960), badgePage = split(badge, metal, T.BADGE_CAM, 957);
export function socialPage(g, f) { const [s, cx] = keys(f, T.SOCIAL_CAM), z = s / .6054; cam(g, z, cx - 354 * z, 0, () => social.draw(g)); }

export const houseCard = (g, siteY, plate = building) => { plate.draw(g); siteOnBuilding(g, siteY); lockup(g, 667, 466, 120, '#fbfefa'); };
export function logoPanel(g) { // icon on its drawing grid above, address pill below
  box(g, -60, -60, 760, 600, '#f8fdf8'); const X = 235, Y = 150, S = 180, c = 'rgba(70,72,80,.55)'; g.lineWidth = 1.3; g.strokeStyle = c; rr(g, X, Y, S, S, 40); g.stroke(); g.beginPath(); g.arc(X + 90, Y + 90, 78, 0, 6.3); g.stroke(); g.beginPath(); g.arc(X + 90, Y + 90, 47, 0, 6.3); g.stroke(); [30, 90, 150].forEach((d) => { line(g, [[X + d, Y], [X + d, Y + S]], c, 1); line(g, [[X, Y + d], [X + S, Y + d]], c, 1); }); line(g, [[X + 12, Y + 12], [X + 168, Y + 168]], c, 1); line(g, [[X + 168, Y + 12], [X + 12, Y + 168]], c, 1); mark(g, X + 52, Y + 44, 91, '#141417');
  box(g, -60, 537, 760, 640, '#0c0c0e'); rr(g, 105, 775, 435, 110, 55, '#fbfffa'); g.fillStyle = '#111113'; g.beginPath(); g.arc(162, 830, 48, 0, 6.3); g.fill(); mark(g, 143, 806, 47, '#f6faf4'); text(g, SITE, 228, 843, 39, 420, '#2a2b2e', { ls: -.035 });
}
const PANELS = {
  720: [[badge, .8393, -203, -5.2], [tote, .5873, 43.1, 59.4], [{ draw: (g) => tabletPage(g) }, .715, 771.5, 15.2]],
  930: [[{ draw: (g) => houseCard(g, 1221, buildingLit) }, .729, -640.5, 29.2], [boxes, .768, -41.2, 7.2], [facade, .7814, 822, 52.9]],
  1130: [[{ draw: logoPanel }, 1, 0, 0], [billboard, .6317, 133.3, -16.2], [{ draw(g) { hall.draw(g); } }, .2972, 638, -6.4]],
};
export const panels = (base, f) => PANELS[base].map(([p, s, x, y], i) => (g) => { box(g, -20, -20, W + 40, H + 40, '#0d0d0f'); cam(g, key(f, T.TRIO_CAM[base]), 0, 0, () => { g.translate(0, key(f, T.TRIO_SLIDE[base]) * (i === 1 ? -1 : 1)); cam(g, s, x, y, () => p.draw(g)); }); });
export function bento(g, f) {
  const put = (x, y, w, h, p, s, cx, cy) => cell(g, x, y, w, h, () => cam(g, s, cx, cy, () => p.draw(g))); box(g, 0, 0, W, H, '#0c0c0e');
  cam(g, key(f, T.BENTO_CAM), key(f, T.BENTO_SLIDE), 0, () => { put(-90, -60, W + 180, 598, tote, .9428, 4, -554); put(-90, 540, 1048, 620, felt, .9816, -985.4, 442.8); put(960, 540, 1050, 620, sign, .991, 987, 442.6); });
}
