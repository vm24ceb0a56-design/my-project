// Light: frames 0-105 (line, eye, light-speed, logo, dot becomes the cursor) and 376-447 (sun, "Build with VYX.").
import { W, H } from '../kit.js';
import { loadEye } from './light-eye.js';
import { streaks, coreGlow, spinV, logo } from './light-logo.js';
import { loadSun } from './light-sun.js';
let eye, sun;
function opening(g, f) {
  if (f < 55) g.drawImage(eye(f), 0, 0, W, H); else if (f < 104 - 1e-6) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
  if (f > 50) { coreGlow(g, f); streaks(g, f); spinV(g, f); logo(g, f); }
}
export const scenes = [{ from: 0, to: 105, z: 5, load() { eye = loadEye(); }, draw: opening },
  { from: 376, to: 447, z: 5, load() { sun = loadSun(); }, draw(g, f) { sun(g, f); } }];
