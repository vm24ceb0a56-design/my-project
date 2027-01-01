// The stills baked by bake/ (path-traced distance fields) and every treatment made from them once at start-up.
import { canvas, load, hash, key, cl, lerp } from './kit.js';
import { toCanvas, crush, duotone, drawing, emboss, cells, inkBox } from './filters.js';
import { rimmed, bareSteel, rimCrop, tipCrop, templeCrop } from './crops.js';
import { lit } from './glass.js';
import { sketch } from './sketch.js';
import { xrayPicture } from './xray.js';
import { POSES, prepare } from './turn.js';
import { glints, openCap } from './glints.js';
export const A = {};
const BLUE = [[0, 3, 27, 96], [.16, 6, 52, 158], [.42, 8, 104, 232], [.72, 92, 178, 255], [1, 246, 252, 255]];
const FLAT = [[0, 10, 96, 214], [.25, 48, 132, 230], [.6, 84, 164, 246], [.86, 60, 132, 218], [1, 34, 92, 180]]; // bright metal turns dark
// where a height z (mm) and the axis land in a bake: camera 31 degrees above the horizon, 150 mm away
const lens = (img, fov, z0) => { const mm = img.height / (300 * Math.tan(fov * Math.PI / 360)); return { mm, at: (z, w, h = w) => ({ img, cx: img.width / 2, cy: img.height / 2 - (z - z0) * .857 * mm, w: w * mm, h: h * mm }) }; };
const cut = (img, x, y, w, h, out) => { const c = canvas(out, out * h / w), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(img, x * img.width, y * img.height, w * img.width, h * img.height, 0, 0, c.width, c.height); return c; };
const turned = (c) => { const o = canvas(c.height, c.width), q = o.getContext('2d'); q.translate(0, c.width); q.rotate(-Math.PI / 2); q.drawImage(c, 0, 0); return o; };
const boxed = (img, th) => ({ img, box: inkBox(img, th) });

const LENS = 'M0 128C120 170 250 216 330 270C420 330 470 400 498 500C512 560 515 640 530 720L0 720Z';
// macro picture: blacks closed, then dust on the upper edge and on the lens (image units of 1280x720)
function dusty(img) {
  const c = toCanvas(img, 1664), q = c.getContext('2d'), k = c.width / 1280; q.globalCompositeOperation = 'difference'; q.fillStyle = 'rgb(5,5,5)'; q.fillRect(0, 0, c.width, c.height); q.scale(k, k);
  q.globalCompositeOperation = 'lighter'; const gl = q.createLinearGradient(40, 130, 330, 700); gl.addColorStop(0, 'rgb(37,35,38)'); gl.addColorStop(1, 'rgb(5,6,4)'); q.fillStyle = gl; q.fill(new Path2D(LENS));
  const rim = q.createLinearGradient(0, 0, 420, 0); rim.addColorStop(0, 'rgba(96,94,92,.7)'); rim.addColorStop(1, 'rgba(60,60,66,0)'); q.strokeStyle = rim; q.lineWidth = 6; q.stroke(new Path2D('M-10 124C120 168 250 214 330 268C380 302 420 340 450 385'));
  q.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 2600; i++) { const u = hash(i, 1) ** .72, d = -Math.log(1 - hash(i, 2) * .97) * 13 * (.35 + u), x = 60 + u * 640 + (hash(i, 3) - .5) * 14, y = 72 + (x - 0) * .468 - 4 - d; if (x > 675) continue; const s = .5 + 1.5 * hash(i, 4) ** 4, v = 70 + 130 * hash(i, 5) ** 2; q.fillStyle = `rgba(${v},${v},${v + 22},${.35 + .55 * hash(i, 6)})`; q.fillRect(x, y, s * (1 + hash(i, 7)), s); }
  for (let i = 0; i < 210; i++) { const x = hash(i, 11) * 505, y = 130 + hash(i, 12) * 590; if (y < 150 + x * .55 || x > 470 + (y - 400) * .1) continue; const s = .8 + 1.7 * hash(i, 13) ** 3; q.fillStyle = `rgba(150,146,162,${.12 + .4 * hash(i, 14)})`; q.beginPath(); q.arc(x, y, s, 0, 7); q.fill(); }
  return c;
}
// fine blue grain in the empty parts of the surface crops
function grainy(c) { const q = c.getContext('2d'), k = c.width / 1280; q.scale(k, k); for (let i = 0; i < 26000; i++) { const x = 520 + hash(i, 21) * 380, y = 90 + hash(i, 22) * 560, m = Math.exp(-(((x - 800) / 95) ** 2 + ((y - 215) / 62) ** 2)) + .75 * Math.exp(-(((x - 715) / 80) ** 2 + ((y - 560) / 70) ** 2)); if (hash(i, 23) > m) continue; q.fillStyle = `rgba(20,92,214,${.12 + .42 * hash(i, 24)})`; q.fillRect(x, y, 1.6, 1.2); } return c; }
// shape of the black frame in the macro picture: flat in the relief, everything around it is grained
const FRAME = new Path2D('M0 68L660 382L745 360L752 425L640 490L600 560L583 720L535 720L515 600L470 400L400 305L250 210L0 125Z');
const leather = (c) => { const n = canvas(c.width, c.height), q = n.getContext('2d'), d = q.createImageData(n.width, n.height), W1 = n.width >> 1; for (let i = 0; i < d.data.length; i += 4) { const x = (i >> 2) % n.width, y = ((i >> 2) / n.width) | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = 6 * hash((x >> 1) + (y >> 1) * W1, 31) + 2 * hash(x + y * n.width, 32); } q.putImageData(d, 0, 0); const o = toCanvas(c), p = o.getContext('2d'), h = canvas(n.width, n.height), m = h.getContext('2d'); m.filter = 'blur(.8px)'; m.drawImage(n, 0, 0); m.filter = 'none'; m.globalCompositeOperation = 'destination-out'; m.scale(n.width / 1280, n.width / 1280); m.fill(FRAME); p.drawImage(h, 0, 0); p.globalCompositeOperation = 'lighter'; p.scale(n.width / 1280, n.width / 1280); p.fillStyle = 'rgba(255,255,255,.10)'; p.fill(new Path2D('M756 340L1280 128V216L775 408Z')); for (let i = 0; i < 90; i++) { const a = hash(i, 71) * 500, b = hash(i, 72) * 74; p.strokeStyle = `rgba(255,255,255,${.1 + .2 * hash(i, 73)})`; p.lineWidth = .8; p.beginPath(); p.moveTo(765 + a, 336 + b - a * .405); p.lineTo(785 + a + 60 * hash(i, 74), 328 + b - (a + 60 * hash(i, 74)) * .405); p.stroke(); } return o; };
// red parts read dark in the blue pictures
const cool = (img) => { const c = toCanvas(img), q = c.getContext('2d'); q.globalCompositeOperation = 'multiply'; q.fillStyle = 'rgb(70,255,255)'; q.fillRect(0, 0, c.width, c.height); return c; };
// the hollow of the keycap and the middle of its sides fall into shade
function dished(img) {
  const c = toCanvas(img), q = c.getContext('2d'), w = c.width, h = c.height; q.filter = `blur(${w * .010}px)`;
  [['rgba(0,0,0,.86)', [.20, .205, .49, .105, .81, .205, .50, .325]], ['rgba(0,0,0,.55)', [.17, .27, .44, .385, .43, .55, .13, .41]], ['rgba(0,0,0,.55)', [.83, .27, .57, .385, .58, .55, .87, .41]]].forEach(([col, p]) => { q.fillStyle = col; q.beginPath(); for (let i = 0; i < 8; i += 2) q.lineTo(p[i] * w, p[i + 1] * h); q.fill(); }); return c;
}
// table picture: low light, falling off to the corners
function toned(img) { const c = toCanvas(img), q = c.getContext('2d'), v = q.createRadialGradient(c.width * .42, c.height * .22, 0, c.width * .42, c.height * .3, c.width * .5); v.addColorStop(0, 'rgb(170,170,172)'); v.addColorStop(1, 'rgb(84,84,86)'); q.globalCompositeOperation = 'multiply'; q.fillStyle = v; q.fillRect(0, 0, c.width, c.height); return c; }
// the contact is worn bronze, not bright brass
function bronze(img) {
  const c = toCanvas(img), q = c.getContext('2d'), d = q.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) if (p[i] > 30 && p[i + 1] > p[i + 2] * 1.2 && p[i + 1] > p[i] * .5) { p[i] *= .89; p[i + 1] *= .80; p[i + 2] *= .68; }
  q.putImageData(d, 0, 0); return c;
}
// a lamp catching the rolled lip and the bent tab of the contact
function glint(img, L) {
  const c = toCanvas(img), q = c.getContext('2d'), d = q.getImageData(0, 0, c.width, c.height), p = d.data, { cx, cy } = L.at(-5.7, 1);
  for (let i = 0; i < p.length; i += 4) { if (p[i] < p[i + 2] * 1.3) continue; const n = i >> 2, x = (n % c.width - cx) / L.mm, y = ((n / c.width | 0) - cy) / L.mm, k = 1 + .75 * Math.exp(-(((x + 2.4) / 1) ** 2 + ((y + 1.4) / .9) ** 2)) + .5 * Math.exp(-(((x - 3.6) / 1) ** 2 + ((y + 4) / 1.5) ** 2)); p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; }
  q.putImageData(d, 0, 0); return c;
}
// red plastic under tungsten light: the red parts lean to orange, everything is scaled by `k`
function warm(img, k, lift = 0) {
  const c = toCanvas(img), q = c.getContext('2d'), d = q.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const red = Math.max(0, p[i] - Math.max(p[i + 1], p[i + 2]) * 1.6); p[i] = (p[i] + red * lift) * k; p[i + 1] = (p[i + 1] + red * .08) * k; p[i + 2] = p[i + 2] * k; }
  q.putImageData(d, 0, 0); return c;
}
// deep reds sink, lit reds open up to orange: `curve` maps red in to red out
function ember(img, curve, k = 1) {
  const c = toCanvas(img), q = c.getContext('2d'), d = q.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], w = cl((r / Math.max(4, p[i + 1]) - 1.45) / .5) * cl(r / 24), R = key(r, curve), t = cl((R - 120) / 95, -.4, 1); p[i] = lerp(r * k, R, w); p[i + 1] = lerp(p[i + 1] * k, R * (.16 + .28 * t), w); p[i + 2] = lerp(p[i + 2] * k, R * Math.max(.02, .035 + .24 * t * Math.max(0, t)), w);
  }
  q.putImageData(d, 0, 0); return c;
}
// the red stem alone: warmer, its body sinking into the dark towards the legs
function fading(img, E) {
  const c = toCanvas(img), q = c.getContext('2d'), y = (z) => E.at(z, 1).cy, v = q.createLinearGradient(0, y(24.5), 0, y(15.5)); v.addColorStop(0, '#fff'); v.addColorStop(.45, '#a8a8a8'); v.addColorStop(1, '#282828');
  q.globalCompositeOperation = 'multiply'; q.fillStyle = v; q.fillRect(0, y(24.5), c.width, c.height); return ember(c, [[0, 0], [60, 45], [100, 84], [130, 138], [146, 180], [165, 196], [200, 214], [255, 232]]);
}
export async function init() {
  const names = ['glasses', 'glasses_front', 'glasses_open', 'glasses_far', 'glasses_table', 'macro', 'exploded', 'keycap', 'leaf', 'clear', 'cutcap', ...POSES.map((a) => `cutout${a}`)];
  const [side, face, open, far, table, mac0, ex0, key0, leaf0, clear0, cap0, ...poses] = await Promise.all(names.map((n) => load(`assets/${n}.webp`)));
  const mac = dusty(mac0), key = warm(dished(key0), 1, -.75), ex = bronze(crush(ex0, 24)), leaf = bronze(crush(leaf0, 16)), clear = lit(clear0);
  // spectacles
  Object.assign(A, { side: boxed(side), face: boxed(face), open: boxed(open), far: boxed(far) });
  A.blueSide = { img: duotone(side, FLAT, { gain: 2.7, gamma: 1.1, lift: -.10 }), box: A.side.box }; A.blueTrail = { img: duotone(side, [[0, 47, 114, 192], [.6, 53, 124, 204], [1, 16, 44, 86]], { gain: 3 }), box: A.side.box };
  const [a, b, c, d] = A.side.box, grid = (n) => { const w = (c - a) / n, rows = Math.ceil((d - b) / w); return { w, list: cells(side, a, b, w * n, w * rows, n, rows).map((q) => q) }; };
  A.gridS = grid(56); A.gridL = grid(41);
  A.gridS.list = A.gridS.list.map((q) => ({ ...q })); // cell coordinates count from the ink box
  // macro
  A.macro = mac; A.macroBlue = grainy(duotone(mac, BLUE, { gain: 1.75, gamma: .9, lift: -.02 })); A.macroHot = duotone(mac, BLUE, { gain: 2.1, gamma: 1.05 });
  A.rimBlue = rimmed(A.macroBlue); A.macroHot = bareSteel(A.macroHot);
  A.relief = emboss(leather(mac), { gain: 620, tint: .42, base: 38, blur: .6, step: 2 }); A.dark = cells(mac, 0, 0, mac.width, mac.height, 48, 27);
  // the table picture and its blue details
  A.table = toned(table); A.tableView = [table.width * .16, table.height * .12, table.width * .60, table.width * .60 * 9 / 16];
  const soft = { gain: 1.45, gamma: .75, lift: -.06 };
  A.crops = [rimCrop(), tipCrop(), duotone(cut(table, .55, .80, .10, .163, 320), BLUE, soft), templeCrop()];
  // the switch
  A.cap = boxed(openCap(glints(cap0, { fov: 11.5, atZ: 2.8, top: 5 }))); A.poses = prepare(poses);
  A.xray = xrayPicture();
  const E = lens(ex, 22.8, 17.5), L = lens(leaf, 7.2, 1.2), C = lens(clear, 9.4, 3.4), K = lens(key, 10.2, 4.2);
  A.cards = [{ ...K.at(4, 21.4), top: K.at(18.1, 1).cy }, E.at(22.0, 14.4, 17.7), E.at(7.4, 14.4, 18.5), E.at(.5, 25, 36), L.at(-5.4, 8.0, 13)];
  const blue = duotone(cool(clear), BLUE, { gain: 1.62, gamma: .9, solid: true });
  A.blueClear = { img: blue, box: inkBox(clear.width ? toCanvas(clear) : clear) };
  const CB = lens(blue, 9.4, 3.4), line = turned(sketch(ex));
  A.blueClear.box = [CB.at(0, 1).cx - 10.95 * CB.mm, CB.at(10.6, 1).cy, CB.at(0, 1).cx + 10.95 * CB.mm, 0];
  A.windows = { stem: { ...Object.assign(E.at(21.7, 14.6), { img: fading(ex, E) }) }, top: { ...E.at(31.8, 30), img: ember(ex, [[0, 0], [80, 60], [130, 126], [165, 178], [185, 205], [255, 226]], .86) }, clear: { ...C.at(-1.6, 25.4), img: ember(clear, [[0, 0], [40, 34], [70, 72], [88, 104], [105, 137], [122, 160], [255, 200]], .84) }, spring: E.at(6.7, 16.4), table: { img: A.table, cx: table.width * .475, cy: table.height * .52, w: table.width * .56, h: 0 }, leaf: { ...L.at(-5.7, 11), img: glint(leaf, L) }, blue: { ...CB.at(.35, 21.1), bg: '#041d63' }, drawing: { img: line, cx: line.width * .5, cy: line.height / 2, w: line.width * 1.0, bg: '#f9faf4', wide: true } };
}
