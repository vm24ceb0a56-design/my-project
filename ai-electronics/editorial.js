// Editorial kit: the poster-template look (paper cards, heavy serif, one accent colour) as time-driven elements.
// Fonts: 'Display' is Playfair Display (variable 400–900, roman + italic). Everything is a pure function of u.
import { g, V, inkA, cl, seg, lerp, oCub, oQuint, ioCub, oBack, hash, offsets, width, txt, rr } from './lib.js';
import { sizeOf, left } from './elements.js';

export const PAPER = '#ECE6F7', NIGHT = '#100C1A', INKD = '#17131F';

// a paper card: rounded, shadowed, clipped; fn(w, h) draws the content in card-local units
export function card(x, y, w, h, fn, { fill = PAPER, r = 26, shadow = .5, edge = fill === NIGHT ? 'rgba(245,243,255,.14)' : '' } = {}) {
  g.save(); g.shadowColor = `rgba(0,0,0,${shadow})`; g.shadowBlur = 60; g.shadowOffsetY = 24; rr(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.restore();
  if (edge) { g.save(); rr(x + .5, y + .5, w - 1, h - 1, r); g.strokeStyle = edge; g.lineWidth = 1.5; g.stroke(); g.restore(); }
  g.save(); rr(x, y, w, h, r); g.clip(); g.translate(x, y); fn(w, h); g.restore();
}

// accent tag: a small block pops in, stretches sideways into a pill, and the text slides out of it
export function tagPop(s, x, y, font, u, t0, { bg = V, col = '#FFFFFF', pad = 10, align = 'left' } = {}) {
  const t = u - t0; if (t < 0) return 0;
  const S = sizeOf(font), W = width(s, font) + pad * 2, H = S * 1.3, x0 = left(x, W, align);
  const pop = oBack(seg(t, 0, .18), 2.2), grow = oQuint(seg(t, .22, .62)), w = lerp(H * .45, W, grow), ph = H * pop;
  const bx = align === 'center' ? x - w / 2 : x0, top = y - S * 1.02;
  g.save(); rr(bx, top + (H - ph) / 2, w, ph, 3); g.fillStyle = bg; g.fill(); g.clip();
  g.globalAlpha = grow; txt(s, bx + pad - (1 - grow) * 24, y, font, col); g.restore();
  return W;
}

// the word arrives as a blurred, over-tracked ghost and snaps sharp, leaving one letter knocked out of line
export function ghostSnap(s, x, y, font, u, t0, { dur = .7, col = INKD, kick = 1, align = 'left' } = {}) {
  const t = u - t0; if (t < 0) return;
  const off = offsets(s, font), S = sizeOf(font), n = s.length, x0 = left(x, off[n], align);
  const e = oQuint(seg(t, .3, .3 + dur * .5));
  g.save(); g.font = font; g.fillStyle = col; g.textBaseline = 'alphabetic';
  g.globalAlpha = lerp(.35 * seg(t, 0, .3), 1, e); g.filter = e < 1 ? `blur(${((1 - e) * 10).toFixed(1)}px)` : 'none';
  for (let i = 0; i < n; i++) g.fillText(s[i], x0 + off[i] + (i - n / 2) * S * .08 * (1 - e) + (i >= kick ? S * .14 * e : 0), y + (i === kick ? S * .05 * e : 0));
  g.restore();
}

// letter-spaced caps fade in while their tracking tightens to its final width; returns the current width
export function trackIn(s, x, y, font, u, t0, { track = .22, from = .5, dur = .8, col = INKD, align = 'center' } = {}) {
  const k = seg(u, t0, t0 + dur); if (k <= 0) return 0;
  const off = offsets(s, font), sp = sizeOf(font) * lerp(track + from, track, oCub(k)), W = off[s.length] + sp * (s.length - 1), x0 = left(x, W, align);
  g.save(); g.globalAlpha = oCub(k); g.font = font; g.fillStyle = col; g.textBaseline = 'alphabetic';
  for (let i = 0; i < s.length; i++) g.fillText(s[i], x0 + off[i] + i * sp, y);
  g.restore(); return W;
}

// a word with a sub-word whose letters spread out beneath it to the same width ("NOTION / P A G E")
export function spreadType(main, sub, x, y, font, subFont, u, t0, { col = INKD } = {}) {
  const W = trackIn(main, x, y, font, u, t0, { track: .1, col }), k = oQuint(seg(u, t0 + .45, t0 + 1.1)); if (!W || k <= 0) return;
  const n = sub.length, S = sizeOf(subFont);
  g.save(); g.globalAlpha = k;
  for (let i = 0; i < n; i++) txt(sub[i], lerp(x + (i - (n - 1) / 2) * S * .8, x - W / 2 + (n > 1 ? i / (n - 1) : .5) * W, k), y + S * 1.5, subFont, col, 'center');
  g.restore();
}

// accent wedge: a big diagonal slab slides in from the card's bottom-right corner and settles with a little overshoot
export function wedge(w, h, u, t0, { col = V, dur = .8 } = {}) {
  const k = seg(u, t0, t0 + dur); if (k <= 0) return;
  const d = (1 - oBack(k, 1.2)) * w * 1.1;
  g.save(); g.translate(d, d * .9); g.fillStyle = col;
  g.beginPath(); g.moveTo(w + 10, h * .5); g.lineTo(w + 10, h + 10); g.lineTo(w * .02, h + 10); g.closePath(); g.fill(); g.restore();
}

// a dark strip drops from the top of the card; an italic line fades in at its foot.
// over(col) redraws type in a given colour: drawn on the paper in ink, then knocked out in paper where the strip covers it
export function dropBand(x, w, h, u, t0, { col = INKD, dur = .7, text = '', font = 'italic 30px Display', tcol = 'rgba(236,230,247,.85)', over = null } = {}) {
  const e = oQuint(seg(u, t0, t0 + dur));
  if (over) over(INKD);
  if (e <= 0) return;
  g.fillStyle = col; g.fillRect(x, -10, w, h * e + 10);
  if (over) { g.save(); g.beginPath(); g.rect(x, -10, w, h * e + 10); g.clip(); over(PAPER); g.restore(); }
  if (text) { g.save(); g.globalAlpha = seg(u, t0 + dur * .7, t0 + dur + .3); txt(text, x + w / 2, h * e - 26, font, tcol, 'center'); g.restore(); }
}

// a dark band wipes across and an italic serif line scrolls through it
export function tickerBand(s, y, w, u, t0, { h = 66, font = 'italic 800 38px Display', col = INKD, tcol = PAPER, speed = 90 } = {}) {
  const e = oQuint(seg(u, t0, t0 + .5)); if (e <= 0) return;
  g.save(); g.fillStyle = col; g.fillRect(0, y, w * e, h); g.beginPath(); g.rect(0, y, w * e, h); g.clip();
  const unit = s + '  ·  ', W = width(unit, font), off = ((u - t0) * speed) % W;
  for (let x = -off; x < w; x += W) txt(unit, x, y + h * .7, font, tcol);
  g.restore();
}

// "Some [TAG] it": words fade in, the tag pops, then an elbow leader line draws out to a target point
export function elbowLabel(pre, tag, post, x, y, tx, u, t0, { ty = y, font = '500 22px Mono', bg = V, col = INKD } = {}) {
  if (u < t0) return;
  const S = sizeOf(font), xt = x + width(pre + ' ', font), xp = xt + width(tag, font) + 12 + 6;
  g.save(); g.globalAlpha = seg(u, t0, t0 + .3); txt(pre, x, y, font, col); g.globalAlpha = seg(u, t0 + .45, t0 + .7); txt(post, xp, y, font, col); g.restore();
  tagPop(tag, xt, y, font, u, t0 + .15, { bg, pad: 6 });
  const P = [[xp + width(post, font) + 10, y - S * .35], [tx, y - S * .35], [tx, ty]];
  const L1 = Math.abs(P[1][0] - P[0][0]), L2 = Math.abs(P[2][1] - P[1][1]), d = ioCub(seg(u, t0 + .55, t0 + 1.15)) * (L1 + L2);
  if (d <= 0) return;
  g.save(); g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath(); g.moveTo(...P[0]);
  if (d <= L1) g.lineTo(lerp(P[0][0], P[1][0], d / L1), P[0][1]); else { g.lineTo(...P[1]); g.lineTo(tx, lerp(P[1][1], P[2][1], (d - L1) / L2)); }
  g.stroke(); g.restore();
}

// jigsaw piece path; edges [top, right, bottom, left]: 1 knob out, -1 slot in, 0 flat (traversed clockwise)
function piece(x, y, s, edges) {
  const C = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
  g.beginPath(); g.moveTo(x, y);
  for (let k = 0; k < 4; k++) {
    const P = C[k], Q = C[(k + 1) % 4], d = [(Q[0] - P[0]) / s, (Q[1] - P[1]) / s], n = [d[1], -d[0]], m = edges[k];
    if (m) {
      const A = [lerp(P[0], Q[0], .35), lerp(P[1], Q[1], .35)], B = [lerp(P[0], Q[0], .65), lerp(P[1], Q[1], .65)], o = .42 * s * m, sp = .12 * s;
      g.lineTo(...A); g.bezierCurveTo(A[0] + n[0] * o - d[0] * sp, A[1] + n[1] * o - d[1] * sp, B[0] + n[0] * o + d[0] * sp, B[1] + n[1] * o + d[1] * sp, ...B);
    }
    g.lineTo(...Q);
  }
  g.closePath();
}
// two jigsaw pieces slide in from both sides and click together with a small bump
export function puzzle(cx, cy, s, u, t0, { a = INKD, b = V, dur = .9 } = {}) {
  const t = u - t0; if (t < 0) return;
  const gap = (1 - oCub(seg(t, 0, dur))) * 260, bump = 1 + .07 * Math.exp(-(((t - dur) / .08) ** 2));
  g.save(); g.translate(cx, cy); g.scale(bump, bump); g.globalAlpha = seg(t, 0, .2);
  g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 16; g.shadowOffsetY = 8;
  piece(-s - gap, -s / 2, s, [0, 1, 0, 0]); g.fillStyle = a; g.fill();
  piece(gap, -s / 2, s, [1, 0, 1, -1]); g.fillStyle = b; g.fill();
  g.restore();
}

// a chip at the centre; labels pop out around it on thin leader lines
export function labelBurst(cx, cy, labels, u, t0, { col = INKD, acc = V, font = '700 22px Display' } = {}) {
  const k = oBack(seg(u, t0, t0 + .45), 1.6); if (k <= 0) return;
  const s = 120 * k;
  g.save(); g.strokeStyle = col; g.lineWidth = 3;
  for (let i = 0; i < 5; i++) for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { // pins
    const o = (i - 2) * s * .18, px = cx + (dx ? dx * s / 2 : o), py = cy + (dy ? dy * s / 2 : o);
    g.beginPath(); g.moveTo(px, py); g.lineTo(px + dx * 16 * k, py + dy * 16 * k); g.stroke();
  }
  rr(cx - s / 2, cy - s / 2, s, s, 10); g.fillStyle = col; g.fill();
  rr(cx - s * .28, cy - s * .28, s * .56, s * .56, 6); g.fillStyle = acc; g.fill(); g.restore();
  labels.forEach(([text, dx, dy], i) => {
    const a = t0 + .35 + i * .22, lk = oCub(seg(u, a, a + .35)); if (lk <= 0) return;
    const r0 = s * .75, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, ex = cx + dx * lk, ey = cy + dy * lk;
    g.save(); g.strokeStyle = inkA(.5); g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx + ux * r0, cy + uy * r0); g.lineTo(ex, ey); g.stroke();
    g.fillStyle = acc; g.beginPath(); g.arc(ex, ey, 4, 0, 7); g.fill();
    const p = oBack(seg(u, a + .25, a + .55), 2); g.translate(ex, ey + (dy < 0 ? -18 : 34)); g.scale(p, p); txt(text, 0, 0, font, col, 'center'); g.restore();
  });
}

// a grid of small crosses that fades in along a diagonal sweep (poster backgrounds)
export function crossGrid(x, y, w, h, u, t0, { step = 38, col = inkA, a = .35 } = {}) {
  g.save(); g.lineWidth = 1.2;
  for (let gx = x; gx <= x + w; gx += step) for (let gy = y; gy <= y + h; gy += step) {
    const k = cl(((u - t0) * 1100 - (gx - x + gy - y)) / 220); if (k <= 0) continue;
    g.strokeStyle = col(a * k); g.beginPath(); g.moveTo(gx - 4, gy); g.lineTo(gx + 4, gy); g.moveTo(gx, gy - 4); g.lineTo(gx, gy + 4); g.stroke();
  }
  g.restore();
}

// barcode that prints bar by bar, left to right, with deterministic widths
export function barcode(x, y, w, h, u, t0, { col = INKD, dur = .6, seed = 1 } = {}) {
  const end = x + w * ioCub(seg(u, t0, t0 + dur)); g.fillStyle = col;
  for (let xx = x, i = 0; xx < end; i++) {
    const bw = 2 + Math.floor(hash(seed * 97 + i) * 4) * 2; g.fillRect(xx, y, Math.min(bw, end - xx), h); xx += bw + 2 + Math.floor(hash(seed * 53 + i) * 3) * 2;
  }
}

// a giant glyph drops in: shrinks out of a blur with a slight turn, settles, then breathes
export function bigGlyph(s, x, y, font, u, t0, { col = V, dur = .6 } = {}) {
  const k = seg(u, t0, t0 + dur); if (k <= 0) return;
  const S = sizeOf(font), sc = lerp(1.8, 1, oBack(k, 1.6)) * (1 + .015 * Math.sin((u - t0) * 3));
  g.save(); g.translate(x, y); g.rotate((1 - k) * -.25); g.scale(sc, sc); g.globalAlpha = cl(k * 2);
  g.filter = k < 1 ? `blur(${((1 - k) * 14).toFixed(1)}px)` : 'none'; txt(s, 0, S * .35, font, col, 'center'); g.restore();
}

// four-point sparkles that grow in, turn slowly and drift up (poster ornaments); pts = [[x, y, r], ...]
export function sparkles(pts, u, t0, { col = INKD } = {}) {
  const t = u - t0;
  pts.forEach(([x, y, r], i) => {
    const k = oBack(seg(t, i * .15, i * .15 + .5), 1.8); if (k <= 0) return;
    g.save(); g.translate(x + 8 * Math.sin(t * .7 + i), y - t * 6); g.rotate(t * .3 * (i % 2 ? 1 : -1)); g.scale(k, k);
    g.fillStyle = col; g.beginPath(); g.moveTo(r, 0);
    for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2, b = a + Math.PI / 2; g.quadraticCurveTo(Math.cos(a + Math.PI / 4) * r * .14, Math.sin(a + Math.PI / 4) * r * .14, Math.cos(b) * r, Math.sin(b) * r); }
    g.fill(); g.restore();
  });
}

// tiny grey paragraph lines (poster body copy) that type on row by row
export function bodyCopy(x, y, w, rows, u, t0, { col = inkA(.45), font = '500 12px Inter', text = 'AI reads every signal, every test and every board, and learns from each one so the next is better.' } = {}) {
  for (let r = 0; r < rows; r++) {
    const k = seg(u, t0 + r * .08, t0 + r * .08 + .3), lh = sizeOf(font) * 1.42; if (k <= 0) continue;
    g.save(); g.beginPath(); g.rect(x, y + r * lh - lh * .78, w * k * (r === rows - 1 ? .6 : 1), lh); g.clip();
    txt(text.slice((r * 23) % 40) + ' ' + text, x, y + r * lh, font, col); g.restore();
  }
}
