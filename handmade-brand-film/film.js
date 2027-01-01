// Which scene is on screen at reference frame f.
import { CUT as C, DIM_DEPTH, SWEEP, WHIP1, WHIP2, WHIP3, WIN1, WIN1_MIX, WIN2, WIN2_MIX } from './timing.js';
import { key, fade, W } from './kit.js';
import { open } from './scenes/open.js';
import { iconScene, slogan, tabletScene } from './scenes/devices.js';
import { colourCards, palette } from './scenes/colour.js';
import { typeScene, pattern, hallPage } from './scenes/type.js';
import * as P from './scenes/pages.js';
import { finale } from './scenes/finale.js';
import { sweep, whip, swing, trio, door } from './fx.js';

const at = (page, f) => (g) => page(g, f), three = (base, t0, prev) => (g, f) => trio(g, f - t0, at(prev, f), P.panels(base, f), DIM_DEPTH[base]);
const doorway = (g, f, win, mix, prev, next) => { const m = key(f, mix); if (m < 1) prev(g, f); if (m > 0) fade(g, m, () => next(g, f)); door(g, key(f, win), W * .49, 540); };
const trio1 = three(720, C.trio1, P.billPage), trio2 = three(930, C.trio2, P.signPage), trio3 = three(1130, C.trio3, P.bento);
const SCENES = [
  [C.icon, open], [C.zoomEnd, iconScene], [C.fly, slogan], [C.tabletEnd, tabletScene], [C.palette, colourCards], [C.black, palette], [C.pattern, typeScene], [C.bill - 4, pattern],
  [C.bill + 9, (g, f) => sweep(g, f - C.bill, at(hallPage, f), at(P.billPage, f))], [C.trio1 - 3, P.billPage], [C.facade, trio1], [C.facade + 9, (g, f) => swing(g, f - C.facade + .75, at(trio1, f), at(P.facadePage, f))],
  [C.whip1, P.facadePage], [C.whip1 + 14, (g, f) => whip(g, key(f, WHIP1), at(P.facadePage, f), at(P.boxPage, f))], [C.beam2 - 4, P.boxPage], [C.beam2 + 9, (g, f) => sweep(g, f - C.beam2, at(P.boxPage, f), at(P.cardsPage, f))],
  [C.win1, P.cardsPage], [C.win1 + 12, (g, f) => doorway(g, f, WIN1, WIN1_MIX, P.cardsPage, P.signPage)], [C.trio2 - 3, P.signPage], [C.whip2, trio2], [C.whip2 + 13, (g, f) => whip(g, key(f, WHIP2), at(trio2, f), at(P.badgePage, f))],
  [C.id - 1, P.badgePage], [C.id + 8, (g, f) => swing(g, f - C.id + 1, at(P.badgePage, f), at(P.idPage, f))], [C.beam3 - 4, P.idPage], [C.beam3 + 9, (g, f) => sweep(g, f - C.beam3, at(P.idPage, f), at(P.totePage, f))],
  [C.win2, P.totePage], [C.win2 + 12, (g, f) => doorway(g, f, WIN2, WIN2_MIX, P.totePage, P.bento)], [C.trio3 - 3, P.bento], [C.whip3, trio3], [C.whip3 + 12, (g, f) => whip(g, key(f, WHIP3), at(trio3, f), at(P.socialPage, f))], [C.wall, P.socialPage], [Infinity, finale],
];
export const draw = (g, f) => SCENES.find(([end]) => f < end)[1](g, f);
