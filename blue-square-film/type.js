// Type set letter by letter, so single letters can rise, leave or change size.
import { g, at, out, cl, canvas } from './kit.js';
const M = canvas(8, 8).getContext('2d');
export const SANS = 'Inter', NUM = 'Outfit';
export const font = (size, weight = 600, fam = SANS) => `${weight} ${size}px ${fam}`;
const TRACK = -.0425; // em, measured on the headlines
const ink = (s, f, ls) => { M.font = f; M.letterSpacing = ls + 'px'; const m = M.measureText(s); return [-m.actualBoundingBoxLeft, m.actualBoundingBoxRight - 0, m.width]; };

// Set a line with its first ink at x0. Give x1 to stretch the tracking until the last ink lands there (used to copy measured widths).
export function set(text, { size, weight = 600, fam = SANS, x0, x1, track = TRACK }) {
  const f = font(size, weight, fam); let ls = track * size;
  if (x1 !== undefined) { const [a, b] = ink(text, f, 0); ls = (x1 - x0 - (b - a)) / (text.length - 1); }
  const lsb = ink(text, f, ls)[0], org = x0 - lsb;
  const L = [...text].map((ch, i, all) => {
    const w = ink(ch, f, ls)[2], x = org + ink(all.slice(0, i + 1).join(''), f, ls)[2] - w, [a, b] = ink(ch, f, 0);
    return { ch, i, x, w, l: x + a, r: x + b };
  });
  const last = L[L.length - 1];
  return { text, f, size, ls, L, x0, x1: last.r, mid: (i) => (L[i].l + L[i].r) / 2 };
}
// full stops are drawn as true squares: the hero stands in for them, so they must have its shape
const put = (ch, x, y) => {
  if (ch !== '.') return g.fillText(ch, x, y);
  const m = g.measureText(ch), a = -m.actualBoundingBoxLeft, w = m.actualBoundingBoxRight - a; g.fillRect(x + a, y - w, w, w);
};
const prep = (T, c) => { g.font = T.f; g.letterSpacing = '0px'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; if (c) g.fillStyle = c; };
export function line(T, y, c, n = T.L.length) { prep(T, c); for (let i = 0; i < n; i++) put(T.L[i].ch, T.L[i].x, y); }
export const box = (T, y, fn, under = .29) => { g.save(); g.beginPath(); g.rect(T.x0 - T.size, y - T.size * 1.02, T.x1 - T.x0 + T.size * 2, T.size * (1.02 + under)); g.clip(); fn(); g.restore(); };

// Letters rise out of an invisible line one after another. drop: how far below they start; rate: how hard they brake.
export function rise(T, y, c, f, start, stag = .6, { drop = T.size * 1.02, rate = 1.4, from = 0, to = T.L.length, under } = {}) {
  if (f < start) return;
  const done = f > start + stag * T.L.length + 7;
  const go = () => { prep(T, c); for (let i = from; i < to; i++) { const dt = f - start - stag * (i - from); if (dt > 0) put(T.L[i].ch, T.L[i].x, y + drop * (1 - out(dt, rate))); } };
  if (done) go(); else box(T, y, go, under);
}
// Letters let go: up, tilting back and fading, left to right.
export function leave(T, y, c, f, start, stag = .22) {
  prep(T, c);
  for (const { ch, i, x, w } of T.L) {
    const k = Math.max(0, f - start - stag * i), a = 1 - .22 * k * k; if (a <= .01) continue;
    g.save(); g.globalAlpha *= a; g.translate(x + w / 2, y - 12 * k * k); g.rotate(-.07 * k * k); put(ch, -w / 2, 0); g.restore();
  }
}
// One line becomes another setting of itself (place and size), letter by letter: from A at yA to B at yB.
export function morph(A, yA, B, yB, c, f, start, { drag = .03, rate = .92, alphaOf } = {}) {
  prep(A, c);
  for (const l of A.L) {
    const k = out(f - start, rate * (1 - drag * l.i)), m = B.L[l.i], s = 1 + (B.size / A.size - 1) * k, a = alphaOf ? alphaOf(l) : 1; if (a <= 0) continue;
    g.save(); g.globalAlpha *= cl(a); at(l.x + (m.x - l.x) * k, yA + (yB - yA) * k, s, () => put(l.ch, 0, 0)); g.restore();
  }
}
