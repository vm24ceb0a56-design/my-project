// Two floating business cards, and the small screens that share their type. 1280 px coordinates of reference frame 835.
import { box, lin, text } from '../kit.js';
import { plate, lay } from '../tex.js';
import { lockup, SITE } from '../brand.js';
export const PERSON = 'Ines Marrow', ROLE = 'Design Director';
export const cards = plate('cards', [-100, -80, 2020, 1160], 1.25, (g) => {
  g.save(); g.scale(1.5, 1.5); box(g, -80, -60, 1440, 860, lin(g, 0, 0, 0, 720, [[0, '#100f13'], [.1, '#141317'], [.167, '#232225'], [.28, '#4a4a4d'], [.38, '#7e7f81'], [.52, '#a3a4a5'], [.68, '#c6c8c7'], [.83, '#dfe2df'], [1, '#e7eae6']]));
  g.save(); g.shadowColor = 'rgba(16,14,22,.6)'; g.shadowBlur = 90; g.shadowOffsetX = 16; g.shadowOffsetY = 34; box(g, 248, -60, 652, 466, '#222'); g.restore();
  g.save(); g.shadowColor = 'rgba(40,40,50,.35)'; g.shadowBlur = 60; g.shadowOffsetX = 12; g.shadowOffsetY = 20; box(g, 455, 406, 652, 460, '#fff'); g.restore();
  box(g, 455, 406, 652, 460, lin(g, 0, 406, 0, 720, [[0, '#d2d2d1'], [.06, '#e0e1df'], [.2, '#f1f3f0'], [.45, '#fdfffb'], [1, '#ffffff']]));
  box(g, 248, -60, 652, 466, lin(g, 248, 0, 900, 406, [[0, '#1c1c1d'], [.5, '#212022'], [1, '#29272a']])); lay(g, 'fine', .06); lockup(g, 273, 15.5, 48, '#ffffff');
  text(g, PERSON, 490, 484, 56, 330, '#19191b', { ls: -.03 }); text(g, ROLE, 489, 591, 21.5, 340, '#77787a', { ls: -.02 }); text(g, 'ines@' + SITE, 489, 620, 21.5, 340, '#2e2e31', { ls: -.02 }); g.restore();
});
