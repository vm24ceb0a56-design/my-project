// Second half: one ticket. It flies out of the search box, turns over, comes alive, becomes the night pass and gets its stamp.
import { seg, lerp, smooth, inOut, outCubic, layer, fade, at, pill, trail, launch, flip, turn, goo, tail, drawLine, pointOn, overshoot, lightSweep, stampIn, shake, dust, HIT, swell, field, countUp, ring, rgba } from '../scripts/index.js';
import { C, W, H, wide, type, ground, stars, pointer } from './brand.js';
import { glow } from './scenery.js';
import { SEND, TW, TH, MAP, ROUTE, STEP, pillAt, ticketFront, ticketBack, map, toggle, passCard, stamp, lift } from './ui.js';
import { T } from './beats.js';

const CX = W / 2, CY = 520, LAND = T.trail + .6;
export function makeClosing() {
  const dark = ground('#0a1424', '#101d34', ['#5f83b4', .26], CX, 420, 1100, 6), front = ticketFront(), back = ticketBack(), day = map(false), night = map(true), pass = passCard(), ink = stamp(); stars(dark.getContext('2d'), W, 1080, 130, 17);
  back.getContext('2d').drawImage(day, MAP.x, MAP.y); { const g = back.getContext('2d'); toggle(g, 0, 0, 49, 1, 0); }
  const word = field((g) => type(g, 'Sovna', 500, 262, wide(250, 800), '#000', 'center', -9), 1000, 330, 2.6);
  // drops follow the finger over the map (t in film time), then swell until they are the whole map
  const finger = (t) => { const k = smooth(seg(t, T.goo - .2, T.goo + .72)); return [lerp(1010, 150, k), 230 + Math.sin(k * 6.6) * 128]; };
  const enter = (t) => { const k = smooth(seg(t, LAND - .1, T.goo - .02)), f = finger(t); return [lerp(1500, f[0], k), lerp(900, f[1], k)]; };

  function card(g, t) { // the ticket's back, live, in its own pixels
    g.drawImage(back, 0, 0); const q = t - T.goo, full = smooth(seg(q, .42, .92));
    g.save(); g.translate(MAP.x, MAP.y);
    if (full >= 1) g.drawImage(night, 0, 0);
    else if (q > 0) {
      const drops = tail(enter, t, { n: 10, r: 96 * smooth(seg(q, -.05, .2)), lag: .05 });
      [[930, 90], [640, 350], [400, 70], [170, 330], [820, 420], [90, 80]].forEach(([x, y], i) => drops.push({ x: x + Math.sin(t * 3 + i) * 16, y: y + Math.cos(t * 2.6 + i) * 12, r: 270 * smooth(seg(q, .2 + i * .055, .95)) }));
      const shape = goo(drops, MAP.w, MAP.h, 7); g.save(); pill(g, 0, 0, MAP.w, MAP.h, 28); g.clip(); g.save(); g.clip(shape); g.drawImage(night, 0, 0); g.restore(); g.strokeStyle = C.lamp; g.lineWidth = 5 * (1 - full); g.globalAlpha = .9; if (full < .98) g.stroke(shape); g.restore();
    }
    const p = (t - T.line) / 1.0;
    if (p > 0) { g.fillStyle = C.lamp; g.beginPath(); g.arc(...ROUTE.P[0], 13 * smooth(seg(p, 0, .1)), 0, 7); g.fill(); drawLine(g, ROUTE, Math.min(1, p), { color: C.lamp, width: 9, glow: 20, head: 13 * smooth(seg(p, 0, .12)) }); ring(g, ...pointOn(ROUTE, 1), t - T.line - .97, 74, C.lamp); }
    g.restore();
    const born = smooth(seg(t, T.line - .1, T.line + .3)), s = overshoot(t - T.snap), pull = Math.abs(overshoot(t - T.snap + .012) - overshoot(t - T.snap - .012));
    g.fillStyle = C.white; g.fillRect(0, 500, TW, TH - 500 - 1); toggle(g, t < T.snap ? 0 : s, t < T.snap ? 0 : Math.min(26, pull * 150), lerp(49, 89, seg(countUp(t - T.snap, { to: 1, dur: .5 }), 0, 1)), 1, born);
  }
  function pose(t) { const b = Math.sin((t - LAND) * 1.1) * .004; return { s: lerp(1, 1.05, smooth(seg(t, T.goo, T.snap + .5))), r: b }; }

  function hand(t) { // finger over the map, then to the switch
    const m = [CX - TW / 2 + MAP.x, CY - TH / 2 + MAP.y], a = enter(t), k = smooth(seg(t, T.goo + .72, T.snap - .1)); return [lerp(m[0] + a[0], CX - TW / 2 + pillAt(1) + STEP * .56, k), lerp(m[1] + a[1], CY - TH / 2 + 596, k) - Math.sin(k * Math.PI) * 60];
  }
  // 14 trail, 15 flip, 16 liquid, 17 line, 18 overshoot
  function ticket(g, t) {
    if (t > T.snap + .9) return; // the night pass covers it by now
    const place = (q, z) => { // flight out of the send button
      const k = launch((z - T.trail) / .6), u = 1 - k, P = [SEND, [1860, 150], [860, 90], [CX, CY]], c = [u ** 3, 3 * u * u * k, 3 * u * k * k, k ** 3], x = P.reduce((v, p, i) => v + p[0] * c[i], 0), y = P.reduce((v, p, i) => v + p[1] * c[i], 0);
      if (k <= .004) return; at(q, x, y, lerp(.02, 1, k ** 1.1), lerp(.9, 0, Math.min(1, k)), () => q.drawImage(front, -TW / 2, -TH / 2));
    };
    if (t < T.flip) { trail(g, place, t, { copies: 18, length: .2, strength: .34 }); return; }
    const a = turn(t - T.flip), P = pose(t), live = layer('ticket', TW, TH, (q) => { pill(q, 0, 0, TW, TH, 44); q.clip(); card(q, t); });
    const give = smooth(seg(t, T.sweep - .36, T.sweep));
    at(g, CX, CY, P.s * lerp(1, .9, give), P.r, () => {
      if (a < Math.PI) { flip(g, front, live, a, { x: 0, y: 0, w: TW, h: TH }); return; }
      g.save(); lift(g, 80, 40, .45); g.drawImage(live, -TW / 2, -TH / 2); g.restore();
    });
    fade(g, seg(t, LAND + .1, LAND + .3) * (1 - seg(t, T.snap + .3, T.snap + .45)), () => pointer(g, ...hand(t), 1.15, 1 - Math.abs(seg(t, T.snap - .16, T.snap + .1) * 2 - 1)));
    ring(g, ...hand(T.snap - .04), t - T.snap + .04, 80, C.lamp);
  }
  // 19 the switch's dark pill opens up into the night pass, light runs over it. 20 the stamp lands and everything jolts
  function finale(g, t) {
    const open = inOut(seg(t, T.snap + .42, T.snap + .88)); if (open <= 0) return;
    const j = shake(t - T.stamp - HIT, 34), up = smooth(seg(t, T.end, T.end + .75)), x0 = CX - TW / 2 * 1.05 + pillAt(1) * 1.05 + STEP * .525, y0 = CY + (578 - TH / 2) * 1.05;
    const calm = smooth(seg(t, T.snap + .8, T.stamp)); // the room darkens for the change and comes back slowly
    if (calm < 1) { g.fillStyle = rgba('#070e1b', .62 * open * (1 - calm)); g.fillRect(0, 0, W, H); }
    if (open < 1) { const w = lerp(STEP * 1.05, TW, open), h = lerp(80, TH, open); g.save(); pill(g, lerp(x0, CX, open) - w / 2, lerp(y0, CY, open) - h / 2, w, h, 44); lift(g, 90, 46, .6); g.fillStyle = C.ink; g.fill(); g.shadowColor = 'transparent'; g.clip(); fade(g, smooth(seg(open, .25, .8)), () => at(g, lerp(x0, CX, open), lerp(y0, CY, open), lerp(.8, 1, open), 0, () => g.drawImage(pass, -TW / 2, -TH / 2))); g.restore(); return; }
    const settle = lerp(1, .6, up), cy = lerp(CY, 336, up);
    glow(g, CX, cy, 900 * settle, '#5f83b4', (.2 + .08 * Math.sin(t * 1.6)) * calm);
    at(g, CX + j.x, cy + j.y, settle, j.r - .035 * up, () => {
      const c = layer('pass', TW, TH, (q) => { q.drawImage(pass, 0, 0); }); g.save(); lift(g, 90, 46, .6); g.drawImage(c, -TW / 2, -TH / 2); g.restore();
      lightSweep(g, pass, (t - T.sweep) / .62, { x: -TW / 2, y: -TH / 2, color: '#dfeaff' }); lightSweep(g, pass, (t - T.end - .45) / 1.1, { x: -TW / 2, y: -TH / 2, color: '#ffdfae', power: .4 });
      const s = stampIn(t - T.stamp); if (t >= T.stamp) fade(g, s.alpha, () => at(g, 285, -140, s.scale * .64, -.15, () => g.drawImage(ink, -410, -165)));
      dust(g, 285, -140, t - T.stamp - HIT, { w: 500, h: 200, color: '#ff8a66' });
    });
    if (up <= 0) return;
    // the name swells out of hairlines, like the lettering in the reference
    const k = seg(t, T.end + .3, T.end + .95); if (k > 0) at(g, CX - 500, 596, 1, 0, () => { const real = seg(k, .82, 1); fade(g, 1 - real ** 3, () => { g.fillStyle = C.moon; g.fill(swell(word, k)); }); fade(g, real, () => type(g, 'Sovna', 500, 262, wide(250, 800), C.moon, 'center', -9)); });
    fade(g, smooth(seg(t, T.end + .62, T.end + .95)), () => type(g, 'Take the sleepover.', CX, 936 + 18 * (1 - outCubic(seg(t, T.end + .62, T.end + 1.1))), wide(46, 600), C.lamp, 'center', -1));
  }
  return { dark, ticket, finale };
}
