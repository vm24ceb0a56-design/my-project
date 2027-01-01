// The wall of websites: fast pans along a cylinder of screens, stops on four sites, then the camera tips over and dives through the ring (frames 183-311).
import { clamp, lerp, hash, smooth, seg, track, picture, W, H } from '../kit.js';
import { makeWall, HALF, ARC, STEP, LENS, RHO } from './wall-gl.js';
import { F0, PATH } from './wall-path.js';
import { makeFire } from './wall-fire.js';
const shutter = (f) => lerp(.62, .26, seg(f, 189, 193)) * (1 - .7 * seg(f, 206.5, 206.9) * seg(f, 209, 208)),  L = { arora: 0, mirea: 1, ember: 2, night: 3, bond: 4, still: 5, burger: 6, map: 7, day: 8, off: 9, near: 10, open: 11, plain: 12, hoop: 13 };
const FILES = ['arora', 'mirea', 'mirea-nav', 'night', 'bond', 'still', 'burger', 'map', 'day', 'off', 'mirea2', 'burger2', 'arora0', 'bond2'];
const ROWS = [ // row (1 = below, 0 = main, -1 and -2 above), its path, and its ten sites from left to right
  [1, 'low', 'night map bond arora ember mirea burger night still still'], [-1, 'up', 'bond burger mirea still map night arora ember bond ember'],
  [-2, 'top', 'arora ember map bond burger ember mirea still night bond'], [0, 'main', 'arora mirea ember night bond still burger night map bond']].map(([r, k, s]) => [r, k, s.split(' ')]);
const at = (k, f) => { if (f < F0) return PATH[k][0] + (f - F0) * (PATH[k][1] - PATH[k][0]); const x = Math.min(f - F0, PATH[k].length - 1), i = Math.min(Math.floor(x), PATH[k].length - 2), a = PATH[k], t = x - i, p = a[Math.max(0, i - 1)], q = a[i], r = a[i + 1], s = a[Math.min(a.length - 1, i + 2)];
  return q + .5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p))); };
// how lit each stop is: [panel, on from, full, dims from, off]
const STOPS = [[0, 206.2, 206.9, 225.5, 228.5], [1, 233, 234.2, 241.2, 242.6], [2, 246.2, 247.2, 253, 254.8], [3, 259, 260.6, 269.5, 271.5]];
const focus = (n, f) => { const s = STOPS.find((q) => q[0] === n); return s ? smooth(seg(f, s[1], s[2])) * (1 - smooth(seg(f, s[3], s[4]))) : 0; };
// how bright each stop's page is, apart from its glow: 0 = as dim as the other screens, 1 = full
const LAMP = [[[203.8, 0], [205.4, .22], [207.4, .78], [209, 1], [226, 1], [227, .78], [228, .64], [229, .42], [230, .2], [231, .02], [232, 0]], [[227, 0], [228, .15], [229, .31], [230, .41], [231, .57], [232, .64], [233, .70], [234.3, 1], [241, 1], [242, .74], [243, .56], [244, .24], [245, .03], [245.5, 0]],
  [[242, 0], [243, .3], [244, .49], [245, .52], [246, .63], [247, 1], [253, 1], [254, .82], [255, .64], [256, .47], [257, .12], [258, .02], [259, 0]], [[259, 0], [260.3, 1]]], lamp = (n, f) => LAMP[n] ? track(LAMP[n], f) : 0;
const whip = (f, lead = 0) => Math.max(seg(f, 226 - lead, 228) * seg(f, 234, 233), seg(f, 241, 242) * seg(f, 247, 246), seg(f, 253, 254) * seg(f, 260, 258)); // 1 while the camera whips from stop to stop
const haze = (f) => track([[304, 1], [306, .88], [308, .65], [311, .65]], f); // the screens and the glow around the ring sink as it rushes past
const wrap = (x) => x - 10 * Math.round(x / 10);
const ZOOM = [[226, .83], [230, .88], [234, .93], [236, .96], [238, 1], [240, 1.065], [242, 1.12], [246, 1.26], [248, 1.34], [250, 1.48], [254, 1.75], [257, 1.95]]; // the perfume page pushes in
let wall, fire;
export function state(f) { // everything the renderer needs at one instant
  const m = clamp(at('m', f), 0, 1), cam = ['pit', 'roll', 'cy', 'off'].map((k) => at(k, f)), tunnel = seg(f, 277.5, 283), calm = seg(f, 207, 206) + seg(f, 226, 229) * seg(f, 234, 233) + seg(f, 241, 242) * seg(f, 247, 246) + seg(f, 253, 254) * seg(f, 260, 259) + seg(f, 269, 272), list = [];
  for (const [row, key, sites] of ROWS) { if (row === -2 && f < 278) continue; if (row === -1 && f > 271.5 && f < 278) continue;
    const ph = at(key, f), one = sites.map((s, i) => { const x = wrap(ph + i), F = row === 0 ? focus(i, f) : 0, lit = row === 0 ? lamp(i, f) : 0, light = lerp(lerp(.29, f < 206 ? lerp(lerp(.55, .36, seg(f, 205.5, 203)), .75, seg(f, 194, 190)) : f < 226 || f > 262 ? .55 : .30, clamp(calm)), 1, Math.max(lit, tunnel)) * haze(f) * (1 - .32 * seg(f, 308, 309)) * (row === 1 ? 1 - .4 * whip(f) : 1) * (s === 'bond' && row === 0 ? 1 - .15 * seg(f, 255, 256) * seg(f, 260, 259) : 1) * (s === 'still' && row === 0 && f < 206 ? 1.6 : 1) * (s === 'bond' && f < 206 ? 1.7 : 1) * (s === 'mirea' && f < 226 && f > 206 ? .72 : s === 'mirea' && f > 256 && row === 0 ? .8 : 1) * (row === -1 && f > 206 && f < 271 && s === 'burger' ? .55 : row === -1 && f > 250 && f < 271 && s === 'mirea' ? .85 : 1) * (s === 'night' && row !== 0 && f < 270 ? .5 : 1), edge = lerp(1, row !== 0 ? .62 : i === 3 ? 1.6 : 1, seg(f, 270, 272) * seg(f, 283, 279)) * lerp(1, .42, seg(f, 206, 204)) * haze(f); let layer = L[s], mix = 0, two = 0;
      if (s === 'still') { mix = 1 - seg(f, 271, 286); two = L.day; }
      if (s === 'night' && f < 275) { mix = row === 0 && i === 3 ? 1 - track([[256, 0], [257, .035], [258, .06], [259, .085], [260, .7], [260.8, 1]], f) : 1; two = L.off; }
      if (s === 'mirea' && (row !== 0 || f > 256)) layer = L.near;
      if (s === 'arora' && f < 201) layer = L.plain;
      if (s === 'bond' && f < (row === -1 ? 262 : 230)) layer = L.hoop;
      if (s === 'burger' && f < 260) { layer = L.open; mix = seg(f, 258.2, 259.8); two = L.burger; }
      return { x, F, p: [row, x * STEP, layer, light, F, edge, mix, two] }; }).filter((p) => m > .02 || Math.abs(p.x) < 1.75).sort((a, b) => a.F - b.F || Math.abs(b.x) - Math.abs(a.x));
    list.push(...one.map((p) => p.p)); }
  const z = HALF - cam[2], grow = LENS / Math.max(z, .05) / 243;
  return { cam, m, panels: list, zoom: track(ZOOM, f), ring: [track([[278, .505], [279, .525], [280, .55], [281, .565], [284, .54], [287, .534], [311, .534]], f), Math.max(1, grow ** 1.12) * track([[278, .55], [284, 1]], f), track([[277.2, 0], [278, .2], [279, .55], [280, .8], [282, .95], [286, 1], [311, 1]], f)], haze: haze(f), glow: track([[278, 0], [284, .4], [287, 1], [292, 1], [299, .55], [302, .1], [311, 0]], f) };
}
const project = (x, y, z, [pit, roll, cy, off]) => { y -= cy; z += off; let c = Math.cos(pit), s = Math.sin(pit); [y, z] = [y * c - z * s, y * s + z * c]; c = Math.cos(roll); s = Math.sin(roll); [x, y] = [x * c - y * s, x * s + y * c]; return [W / 2 + LENS * x / z, H / 2 + LENS * y / z, z]; };
const DUST = Array.from({ length: 680 }, (_, i) => ({ r: i < 420 || i > 489 ? lerp(.12, .92, Math.sqrt(hash(i, 1))) : lerp(.5, 1.9, hash(i, 1)), a: hash(i, 2) * 2 * Math.PI, y: i < 420 || i > 489 ? lerp(-.55, .62, hash(i, 3)) : lerp(-1.6, .3, hash(i, 3)), s: lerp(.55, 1, hash(i, 4)) * (hash(i, 5) > .8 ? 1.9 : 1), w: hash(i, 6) * 6.28, rest: i > 489 }));
function dustAt(d, f, cam) { const a = d.a + at('main', f) * STEP * .52 + .01 * Math.sin(f * .05 + d.w), y = d.y - .0009 * (f - 200) * d.s; return project(d.r * Math.sin(a), y, d.r * Math.cos(a), cam); }
function sparks(g, f) {
  const h2 = shutter(f) / 2, a = f - h2, b = f + h2, dive = seg(f, 309.3, 305), pale = Math.max(seg(f, 226.5, 228) * seg(f, 233.5, 232), seg(f, 254.5, 256) * seg(f, 259.5, 258)), ca = state(a).cam, cb = state(b).cam; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; if (f < 192) g.filter = 'blur(2.5px)';
  if (f < 309.3) for (const d of DUST) { if (d.rest && (f < 206 || f > 270)) continue; const few = hash(d.w, 3) < .34 ? 1 - pale : 1; if (few < .02) continue; const p = dustAt(d, a, ca), q = dustAt(d, b, cb); if (p[2] < .1 || q[2] < .1 || Math.min(p[0], q[0]) > W + 20 || Math.max(p[0], q[0]) < -20 || Math.min(p[1], q[1]) > H + 20 || Math.max(p[1], q[1]) < -20) continue;
    const z = (p[2] + q[2]) / 2, s = clamp((f > 206 && f < 270 ? 2.6 : 2.0) * d.s / z, .6, 6.5), len = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, al = clamp(1.15 - z * .11, .35, 1) * seg(z, .1, .3) * (f > 276 && Math.hypot(x - W / 2, y - H / 2) < 330 ? (hash(d.w, 9) > .75 ? .8 : 0) : 1) * few * (1 - .15 * pale);
    if (f > 273 && f <= 303 && hash(d.w, 5) > .5) continue;
    if (len > 260 || (f > 303 && (hash(d.w, 7) > .3 || len > 90))) continue;
    if (len < 3) { const R = s * 5, h = g.createRadialGradient(x, y, 0, x, y, R); h.addColorStop(0, `rgba(255,140,50,${.42 * al})`); h.addColorStop(.35, `rgba(200,80,20,${.16 * al})`); h.addColorStop(1, 'rgba(120,40,8,0)'); g.fillStyle = h; g.fillRect(x - R, y - R, 2 * R, 2 * R);
      g.fillStyle = `rgba(255,214,170,${al})`; g.beginPath(); g.moveTo(x, y - s * 1.15); g.lineTo(x + s, y); g.lineTo(x, y + s * 1.15); g.lineTo(x - s, y); g.fill(); }
    else { const k = al * clamp(1.05 - len / 260) * (f > 303 ? .25 + .45 * dive : f < 191 ? .45 : f > 273 ? .75 : 1); g.strokeStyle = `rgba(200,90,25,${.22 * k})`; g.lineWidth = s * 2.6; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); g.strokeStyle = `rgba(255,${lerp(s > 1.6 ? 184 : 196, 214, pale)},${lerp(s > 1.6 ? 112 : 160, 170, pale)},${.86 * k})`; g.lineWidth = s * 1.15; g.stroke(); } }
  g.restore();
}
function moved(a, b) { // how far, in pixels, the screens in view travel between two instants
  let best = 0; for (const [row, key] of ROWS) { if (row === -2 && a < 280) continue; for (let i = 0; i < 10; i++) { const pt = (f, s) => { const m = clamp(at('m', f), 0, 1), th = wrap(at(key, f) + i) * STEP, r = RHO ** (-row * m) * (1 + .4 * m), y = lerp(row * .3872, HALF, m); return project(r * Math.sin(th), y, r * Math.cos(th), s.cam); }, p = pt(a, state(a)), q = pt(b, state(b));
    if (p[2] > .2 && q[2] > .2 && p[0] > -250 && p[0] < W + 250 && p[1] > -150 && p[1] < H + 150) best = Math.max(best, Math.hypot(p[0] - q[0], p[1] - q[1])); } } return best * 1.5; }
export const scenes = [{ from: 183, to: 311, z: 1,
  async load() { const pics = await Promise.all(FILES.map((n) => picture(`img/${n}.jpg`))); wall = makeWall(pics); fire = await makeFire(wall.gl); },
  draw(g, f) { if (f > 309.6) return; const h2 = shutter(f) / 2, a = f - h2, b = f + h2, n = clamp(Math.ceil(moved(a, b) / 3), 1, 56), soft = seg(f, 193, 189), shape = Array.from({ length: n }, (_, i) => 1 - soft * Math.cos(2 * Math.PI * (i + .5) / n)), sum = shape.reduce((p, q) => p + q), states = shape.map((w, i) => ({ ...state(lerp(a, b, (i + .5) / n)), weight: w / sum })); // soft-edged shutter in the first, fastest frames
    const mid = project(0, 0, 1, state(f).cam), turn = (at('main', b) - at('main', a)) * STEP / n, step = f < 262 && n > 1 && Math.abs(turn) * LENS > .7 ? project(Math.sin(turn), 0, Math.cos(turn), state(f).cam).map((v, i) => v - mid[i]) : [0, 0]; // one sub-frame step, blurred over so the samples leave no ribs
    const c = wall.render(states, { step, hole: f >= 301, ember: fire.at(f), seed: (Math.round(f * 2) % 97) * .37 }); g.drawImage(c, 0, 0, W, H); sparks(g, f); } }];
