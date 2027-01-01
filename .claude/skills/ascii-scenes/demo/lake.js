// An original painted lakeside: a willow, a swing, water. season 0 summer, 1 autumn, 2 winter; night 0..1. Same t, same picture.
const rand = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mix = (a, b, k) => a + (b - a) * k, mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k)), clamp = (x) => Math.min(1, Math.max(0, x));
const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(Math.min(255, Math.max(0, v)))).join(',')},${a})`;
const PAL = { // summer, autumn, winter
  sky: [[128, 196, 214], [236, 190, 140], [196, 208, 222]], low: [[214, 238, 224], [252, 226, 176], [232, 236, 242]], far: [[70, 128, 124], [150, 104, 84], [138, 154, 176]], near: [[36, 92, 84], [122, 66, 48], [96, 116, 144]],
  water: [[46, 134, 156], [150, 112, 96], [112, 140, 168]], leaf: [[92, 156, 38], [214, 104, 22], [206, 220, 234]], lit: [[206, 230, 84], [255, 190, 56], [255, 255, 255]], dark: [[22, 62, 26], [104, 34, 16], [104, 126, 154]], grass: [[96, 160, 48], [184, 126, 50], [226, 234, 242]],
};
const at = (name, s) => (s < 1 ? mix3(PAL[name][0], PAL[name][1], s) : mix3(PAL[name][1], PAL[name][2], s - 1));

const TREE = [.80, .72], LIMB = (u) => [mix(.80, .30, u), .26 - .11 * Math.sin(Math.min(1, u * 1.15) * Math.PI * .62) + .05 * u * u]; // the long branch
const STRANDS = Array.from({ length: 330 }, (_, i) => ({ u: rand(i), y: (rand(i + 900) - .6) * .09, len: mix(.10, .40, rand(i + 300) ** 1.5) * mix(.7, 1.15, rand(i + 7)), ph: rand(i + 50) * 6.28, tone: rand(i + 60) }));
const CROWN = Array.from({ length: 1500 }, (_, i) => { const a = rand(i + 2e3) * 6.283, r = Math.sqrt(rand(i + 3e3)); return { x: .72 + Math.cos(a) * r * .46, y: .09 + Math.sin(a) * r * .21, s: mix(.007, .022, rand(i + 4e3)), tone: rand(i + 5e3), ph: rand(i + 6e3) * 6.28 }; }).sort((a, b) => a.y - b.y);
const GRASS = Array.from({ length: 1500 }, (_, i) => ({ x: rand(i + 7e3) * 1.1 - .05, d: rand(i + 8e3) ** .8, tone: rand(i + 9e3), ph: rand(i + 1e4) * 6.28 })).sort((a, b) => a.d - b.d);
const FALL = Array.from({ length: 150 }, (_, i) => ({ x: rand(i + 11e3) * 1.2, y: rand(i + 12e3), v: mix(.05, .12, rand(i + 13e3)), ph: rand(i + 14e3) * 6.28, s: mix(.6, 1.5, rand(i + 15e3)) }));
const bankY = (x) => .735 - .045 * Math.sin(x * 3.1 + .2) + .02 * Math.sin(x * 9);

export function lake(g, W, H, t, { season = 0, night = 0 } = {}) {
  const dim = (c, k = 1) => mix3(c, [c[0] * .13 + 6, c[1] * .17 + 10, c[2] * .30 + 22], night * k), P = (n, k) => dim(at(n, season), k), snow = clamp(season - 1), S = W / 480;
  const X = (x) => x * W, Y = (y) => y * H, dab = (x, y, r, ry, c, a = 1) => { g.fillStyle = css(c, a); g.beginPath(); g.ellipse(X(x), Y(y), r, ry, 0, 0, 7); g.fill(); };
  const HOR = .47, sky = g.createLinearGradient(0, 0, 0, Y(HOR)); sky.addColorStop(0, css(P('sky'))); sky.addColorStop(1, css(P('low'))); g.fillStyle = sky; g.fillRect(0, 0, W, Y(HOR) + 2);
  for (let i = 0; i < 26; i++) { const x = ((rand(i + 400) * 1.4 + t * .006) % 1.4) - .2; dab(x, .11 + rand(i + 420) * .2, S * mix(16, 46, rand(i + 440)), S * mix(4, 10, rand(i + 460)), dim([255, 252, 246]), .30 * (1 - night * .8)); }
  const moon = [.20 + t * .008, .30 - t * .012]; // sun by day, moon by night
  const glow = g.createRadialGradient(X(moon[0]), Y(moon[1]), 0, X(moon[0]), Y(moon[1]), W * .3), lamp = mix3([255, 246, 206], [255, 186, 92], night); glow.addColorStop(0, css(lamp, .62)); glow.addColorStop(1, css(lamp, 0)); g.fillStyle = glow; g.fillRect(0, 0, W, Y(HOR)); dab(moon[0], moon[1], S * mix(11, 17, night), S * mix(11, 17, night), mix3([255, 252, 232], [255, 196, 104], night));
  for (const [name, base, amp, f] of [['far', .40, .055, 5], ['near', .445, .03, 11]]) { g.fillStyle = css(P(name)); g.beginPath(); g.moveTo(0, Y(HOR)); for (let i = 0; i <= 80; i++) { const x = i / 80; g.lineTo(X(x), Y(base - amp * (.5 + .5 * Math.sin(x * f + (name === 'far' ? 1 : 3))) - .008 * Math.sin(x * 47))); } g.lineTo(W, Y(HOR)); g.fill(); }
  // the lake mirrors the far shore in wavering rows
  const top = Math.round(Y(HOR)), bottom = Math.round(Y(.80)), water = P('water'), pad = S * 6;
  for (let y = top; y < bottom; y++) { const k = (y - top) / (bottom - top), sy = Math.max(0, top - 3 - (y - top) * 1.25), wob = Math.sin(y * .9 / S + t * 2.6) * (1 + k * 5) * S * .8; g.drawImage(g.canvas, 0, sy, W, 1, wob - pad, y, W + 2 * pad, 1); }
  const veil = g.createLinearGradient(0, top, 0, bottom); veil.addColorStop(0, css(water, .28)); veil.addColorStop(1, css(mix3(water, [0, 20, 30], .3), .86)); g.fillStyle = veil; g.fillRect(-9, top, W + 18, bottom - top);
  for (let i = 0; i < 260; i++) { const k = rand(i + 500) ** 1.3, y = mix(HOR + .01, .78, k), x = (rand(i + 700) + t * .012 * (rand(i) - .5)) % 1, on = .5 + .5 * Math.sin(t * mix(1.6, 3.4, rand(i + 800)) + i), path = Math.exp(-(((x - moon[0]) / (.05 + k * .10)) ** 2)); dab(x, y, S * mix(2, 13, k) * (.6 + path), S * mix(.5, 1.2, k), mix3(lamp, [255, 255, 255], .4), on * (.10 + path * .75) * mix(1, .8, night)); }
  g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = .30 + i * .085, a = (.075 + .035 * Math.sin(t * .7 + i * 2)) * (1 - night * .75) * (1 - snow * .4), ray = g.createLinearGradient(X(x), 0, X(x + .18), Y(.8)); ray.addColorStop(0, css([255, 244, 190], a)); ray.addColorStop(1, css([255, 244, 190], 0)); g.fillStyle = ray; g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x + .035), 0); g.lineTo(X(x + .25), Y(.8)); g.lineTo(X(x + .13), Y(.8)); g.fill(); } g.restore();
  // bank and grass
  const bank = g.createLinearGradient(0, Y(.68), 0, H), grass = P('grass'), shade = P('dark'); bank.addColorStop(0, css(grass)); bank.addColorStop(1, css(mix3(grass, shade, .72))); g.fillStyle = bank; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 60; i++) g.lineTo(X(i / 60), Y(bankY(i / 60))); g.lineTo(W, H); g.fill();
  dab(.62, .865, W * .30, H * .055, shade, .5);
  g.lineCap = 'round'; for (const b of GRASS) { const y = mix(bankY(b.x) + .01, 1.03, b.d), h = mix(3, 15, b.d) * S * (1 - snow * .55), sway = Math.sin(t * 1.7 + b.ph + b.x * 5) * h * .22; g.strokeStyle = css(mix3(shade, b.tone > .62 ? P('lit') : grass, .35 + b.tone * .65), .9); g.lineWidth = S * mix(.8, 1.7, b.d); g.beginPath(); g.moveTo(X(b.x), Y(y)); g.quadraticCurveTo(X(b.x), Y(y) - h * .6, X(b.x) + sway + (b.tone - .5) * h * .5, Y(y) - h); g.stroke(); }
  // swing, behind the hanging leaves
  const bark = dim(mix3([84, 58, 40], [70, 66, 74], snow)), a = Math.sin(t * 1.55) * .16, hang = LIMB(.60), rope = .43, seat = [X(hang[0]) + Math.sin(a) * rope * H, Y(hang[1]) + Math.cos(a) * rope * H], half = W * .034;
  dab(hang[0] + Math.sin(a) * .15, .835, W * .045, H * .010, [0, 0, 0], .32);
  g.strokeStyle = css(dim([206, 172, 112], .7)); g.lineWidth = S * 1.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(hang[0]) + s * half * .92, Y(hang[1])); g.lineTo(seat[0] + s * half * .92 * Math.cos(a), seat[1] + s * half * .92 * Math.sin(a) * -1); g.stroke(); }
  g.save(); g.translate(...seat); g.rotate(-a); g.fillStyle = css(dim([150, 98, 54], .8)); g.fillRect(-half * 1.15, -S * 2, half * 2.3, S * 5); g.fillStyle = css(dim(mix3([222, 168, 104], [250, 252, 255], snow), .7)); g.fillRect(-half * 1.15, -S * 3, half * 2.3, S * 2); g.restore();
  // trunk and limb
  g.fillStyle = css(bark); g.beginPath(); g.moveTo(X(.755), Y(.80)); g.bezierCurveTo(X(.80), Y(.70), X(.775), Y(.45), X(.785), Y(.10)); g.lineTo(X(.79), Y(-.05)); g.lineTo(X(.875), Y(-.05)); g.bezierCurveTo(X(.87), Y(.45), X(.875), Y(.68), X(.945), Y(.82)); g.closePath(); g.fill();
  for (let i = 0; i < 70; i++) { const u = rand(i + 21e3), y = .12 + rand(i + 22e3) * .64, w = .044; g.strokeStyle = css(mix3(bark, u < .4 ? dim([190, 150, 104]) : [10, 8, 10], .5), .7); g.lineWidth = S * 1.3; g.beginPath(); g.moveTo(X(.78 + u * w * 1.9), Y(y)); g.quadraticCurveTo(X(.782 + u * w * 1.9), Y(y + .03), X(.779 + u * w * 1.9 + (y > .6 ? (u - .4) * .04 : 0)), Y(y + .07)); g.stroke(); }
  for (let i = 0; i < 40; i++) { const u = i / 40, p = LIMB(u), q = LIMB(u + .026); g.strokeStyle = css(bark); g.lineWidth = H * mix(.055, .008, u); g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); g.lineTo(X(q[0]), Y(q[1])); g.stroke(); if (snow) { g.strokeStyle = css(dim([250, 252, 255], .7), snow); g.lineWidth *= .35; g.beginPath(); g.moveTo(X(p[0]), Y(p[1]) - H * mix(.02, .003, u)); g.lineTo(X(q[0]), Y(q[1]) - H * mix(.02, .003, u)); g.stroke(); } }
  // leaves: crown, then hanging strands
  const leaf = P('leaf'), lit = P('lit'), tone = (k) => (k < .45 ? mix3(shade, leaf, k / .45) : mix3(leaf, lit, (k - .45) / .55)), bare = snow * .62;
  for (const c of CROWN) if (c.tone >= bare) dab(c.x + Math.sin(t * 1.3 + c.ph) * .0022, c.y + Math.cos(t + c.ph) * .002, c.s * W * .55, c.s * W * .42, tone(clamp(c.tone * .75 + (.72 - c.x) * .5 + (.12 - c.y))), .95);
  for (const s of STRANDS) { if (s.tone < bare) continue; const p = LIMB(s.u * 1.02), n = Math.round(s.len * 74); for (let i = 0; i < n; i++) { const k = i / n, sway = Math.sin(t * 1.25 + s.ph * .35 + k * 1.7 + s.u * 4) * .017 * k * k + Math.sin(t * 2.7 + s.ph) * .003 * k; dab(p[0] + (s.tone - .5) * .05 + sway, p[1] + s.y + s.len * k, S * mix(3.1, 1.3, k), S * mix(3.6, 2.4, k), tone(clamp(s.tone * .8 + .18 * Math.sin(i * 2.3 + s.ph) + (1 - s.u) * -.12 + .14)), .92); } }
  // what falls: a few leaves in autumn, snow in winter
  const autumn = 1 - Math.abs(season - 1); for (const [i, f] of FALL.entries()) { const amount = snow > .02 ? snow : autumn * .45; if (i / FALL.length > amount) continue; const y = (f.y + t * f.v * (snow ? 1.3 : 1)) % 1, x = (f.x + Math.sin(t * 1.4 + f.ph) * .025 - t * .012 + 2) % 1.2 - .1; dab(x, y, S * f.s * (snow ? 1.3 : 2.4), S * f.s * (snow ? 1.3 : 1.2 + Math.sin(t * 5 + f.ph)* .8), snow ? dim([255, 255, 255], .4) : tone(.5 + f.ph / 13), .95); }
  if (night > .3) for (let i = 0; i < 26; i++) { const on = Math.max(0, Math.sin(t * mix(.8, 1.8, rand(i + 31e3)) + i * 2.4)) * (1 - snow); dab(rand(i + 32e3) + Math.sin(t * .6 + i) * .02, .55 + rand(i + 33e3) * .36 + Math.cos(t * .5 + i) * .015, S * 1.7, S * 1.7, [236, 255, 128], on * night); }
}
