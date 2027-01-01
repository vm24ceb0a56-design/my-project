// Part A: frames 0-187 and 205-269. Each shot lives in its own title-*.js file.
import { loadLetters, drawSh, drawRe, drawTitle } from './title-letters.js';
import { loadTwo, drawMeet, drawStudio } from './title-two.js';
import { loadWater, drawWater } from './title-water.js';
import { drawVelvet } from './title-velvet.js';
import { loadCard, drawCard } from './title-card.js';
import { drawGlare } from './title-phone.js';
import { loadLying, drawLying } from './title-lying.js';
import { loadHeld, drawHeld } from './title-laptop.js';
import { font } from '../kit.js';
export const scenes = [
  { from: 0, to: 20, load: loadLetters, draw: drawSh },
  { from: 20, to: 40, draw: drawRe },
  { from: 40, to: 92, draw: drawTitle },
  { from: 92, to: 101, load: async () => { loadTwo(); await font('Outfit', 'fonts/outfit-latin-wght-normal.woff2'); }, draw: drawMeet },
  { from: 101, to: 110, draw: drawStudio },
  { from: 110, to: 123, load: async () => { await font('Caveat', 'fonts/Caveat-400.woff2', '400'); await font('Inter Tight', 'fonts/inter-tight-latin-wght-normal.woff2'); loadWater(); }, draw: drawWater },
  { from: 123, to: 165, draw: drawVelvet },
  { from: 165, to: 188, load: loadCard, draw: drawCard },
  { from: 205, to: 221, draw: drawGlare },
  { from: 221, to: 234, load: loadLying, draw: drawLying },
  { from: 234, to: 270, load: loadHeld, draw: drawHeld },
];
