// Frames 334-363 (to 423 with the creative layer): red card, the halves join, the name and the tagline rise.
import { g, W, H, M, RED, key, seg, smooth, full, group, alpha, txt, font } from './kit.js';
import { mark, wordmark, MW } from './brand.js';
import { EXTRAS } from './switch.js';
import { lockHeat, seamGlow, curves, lastEmbers } from './heat.js';
import * as T from './times.js';
const WORDS = ['Work', 'that', 'keeps', 'its', 'pace.'];
// Our own ending, all of it behind the lettering: long curves of light leave the mark and pass above and below the words, a few embers rise and die. From frame 409 on nothing moves.
function behind(f) {
  curves(f, T.END_LOCK - .4, 465.5, 349, .85);
  lastEmbers(f, 349, 407);
}
export function endCard(f) {
  full(RED); if (EXTRAS) behind(f); const s = key(f, T.END_ZOOM), w = 170, dx = key(f, T.END_JOIN);
  group(() => {
    g.translate(645, 349); g.scale(s, s); g.translate(-645, -349);
    alpha(smooth(seg(f, ...T.END_IN)), () => mark(465.5, 349, w, '#fff', dx / .829 * MW / w)); if (EXTRAS) { lockHeat(f, T.END_LOCK, 465.5, 349, w / MW, 60); seamGlow(465.5, 349, w / MW, .8 * Math.sin(Math.PI * seg(f, 374, 398)) ** 2, .8); }
    if (f > T.END_LETTERS - 1.6) wordmark(579.5, 910.5, 388, '#fff', (i) => key(f - T.END_LETTERS - i * T.END_LETTER_GAP, T.LETTER_UP) * .925, 430);
    const face = font(430, 27.5, 'Inter Tight'); g.font = face; g.letterSpacing = '0px'; const full2 = g.measureText(WORDS.join(' ')).width; let x = 646 - full2 / 2;
    group(() => { g.beginPath(); g.rect(300, 440, 700, 57); g.clip(); WORDS.forEach((q, i) => { const t = f - T.TAG_WORDS[i]; g.font = face; g.letterSpacing = '0px'; const adv = g.measureText(`${q} `).width; if (t > -1) txt(q, x, 488 + key(t, T.TAG_UP), face, '#fff'); x += adv; }); });
  });
  alpha(smooth(seg(f, ...T.CORNERS_IN)), () => { txt('Tylga Brand Handbook', 84, 659, font(430, 16.5, 'Inter Tight'), '#fff', 'left', .1); txt('Edition 01', 1200, 659, font(430, 16.5, 'Inter Tight'), '#fff', 'right', .1); });
}
