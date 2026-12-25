// Part B: the wordmark on black, the waiting-list field on silk, the garden prompt, the laptop on the blue desk, the liquid rings.
import { loadUi } from './warm-ui.js';
import { loadSilk, drawSilk } from './warm-silk.js';
import { drawLogo } from './warm-logo.js';
import { loadGarden, drawClose, drawWide } from './warm-garden.js';
import { loadDesk, drawDesk } from './warm-desk.js';
import { drawRings } from './warm-rings.js';
export const scenes = [
  { from: 270, to: 277, load: loadUi, draw: drawLogo },
  { from: 277, to: 303, load: loadSilk, draw: drawSilk },
  { from: 336, to: 355, load: loadGarden, draw: drawClose },
  { from: 355, to: 380, draw: drawWide },
  { from: 380, to: 397, load: loadDesk, draw: drawDesk },
  { from: 397, to: 433, draw: drawRings },
];
