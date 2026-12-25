// The closing line drawing: edges of the exploded switch, dense hatching on the housing, worn texture on the contact, loose crumbs.
import { hash, cl } from './kit.js';
import { toCanvas, drawing, cloud } from './filters.js';
// the bake stands upright and is turned a quarter to the right afterwards: here x is across, y runs along the finished picture
const HOUSING = [[.500, .098], [.80, .152], [.925, .229], [.925, .250], [.500, .312], [.075, .250], [.075, .229], [.20, .152]]; // shares of width and height
const CRUMBS = [[.70, .800, 26, 7], [.35, .845, 18, 12], [.62, .872, 14, 5], [.44, .862, 9, 6], [.30, .812, 20, 11], [.56, .858, 6, 6], [.38, .815, 10, 7], [.52, .872, 7, 5]];
const inside = (p, x, y) => { let k = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) k = !k; return k; };
const smooth = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function sketch(ex) {
  const src = toCanvas(ex), w = src.width, h = src.height, q = src.getContext('2d'), k = w / 675;
  CRUMBS.forEach(([x, y, a, b], i) => { q.save(); q.translate(x * w, y * h); q.rotate(.5 + hash(i, 3) * 2); q.fillStyle = '#3a3a3a'; q.beginPath(); q.moveTo(-a * k / 2, -b * k / 2); q.lineTo(a * k / 2, -b * k * .3); q.lineTo(a * k * .42, b * k / 2); q.lineTo(-a * k * .5, b * k * .36); q.fill(); q.restore(); });
  const p = q.getImageData(0, 0, w, h).data;
  const extra = (x, y, i) => {
    const X = x / w, Y = y / h, u = x / k, v = y / k;
    if (Y < .32) { if (!inside(HOUSING, X, Y)) return [0, 1];
      // strokes follow the faces, each patch at its own density; paper shows between them
      const side = X < .5 ? 1 : -1, across = u + side * v * .28, along = v - side * u * .28, bend = 2.5 * cloud(u * .02, v * .02), n = cloud(across * .20 + bend, along * .022), m = cloud(across * .55 + 30, along * .03 + 11), dens = cloud(u * .021 + 5, v * .021 + 8);
      return [cl(.13 * smooth(.3, .6, dens) + .85 * smooth(.665 - .22 * dens, .785 - .16 * dens, n) + .55 * smooth(.60, .72, m) * smooth(.38, .6, dens)), 1.25]; }
    const o = i * 4, R = p[o], G = p[o + 1], B = p[o + 2];
    if (R > 40 && G > B * 1.45 && G > R * .5) return [cl(.10 + .8 * smooth(.50, .60, 1 - Math.abs(cloud(u * .16, v * .16) - .5) * 5) * smooth(.4, .6, cloud(u * .06, v * .06))), 1]; // gold: pitted
    if (R > 60 && G < R * .5) return [.02 + .06 * cloud(u * .04, v * .04), Y > .455 ? cl(1 - (Y - .455) * 11, .28, 1) : 1.1]; // stem: the body pales away
    if (R > 16 && Y > .70) return [.16 + .30 * smooth(.45, .7, cloud(u * .09, v * .09)), 1.3];
    return [0, Y > .455 && Y < .54 ? cl(1 - (Y - .455) * 11, .28, 1) : 1];
  };
  return drawing(src, [230, 50, 54], { gain: 13, floor: .02, blur: .7, extra });
}
