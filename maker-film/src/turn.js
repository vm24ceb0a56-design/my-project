// The cut-out switch turning in front of the lines, 147-171. The base comes from bakes seen from 43 round to 25 degrees;
// on top of that each row is moved so the stem, its plate and the base stand where they were measured.
import { canvas, key, keys, cl, lerp } from './kit.js';
import { toCanvas } from './filters.js';
import { glints } from './glints.js';
export const POSES = [43, 42, 41, 40, 39, 38, 37, 36, 26, 25];
const RAD = Math.PI / 180, FOV = 9.6, AT = 1.2, RIM = 8.15, PLATE = 3.62;
const AZ = [[147, 43], [155, 36], [169, 26], [171, 25]];
// frame, stem top x and y, plate centre x and width (corrected for the slant the row shift adds), base left and right edge
const PATH = [[147, 643.2, 176, 634.4, 171.1, 451, 845], [148, 645, 174.5, 639.9, 173.9, 444.5, 847], [149, 646.4, 174, 643.0, 175.5, 439.5, 846], [150, 646.7, 172.5, 645.0, 176.0, 435, 844.5], [151, 644.4, 171.5, 645.8, 175.0, 431, 843], [152, 641.8, 170, 646.6, 173.9, 428, 841], [153, 638.4, 169, 646.9, 172.8, 427, 839], [154, 635.9, 168, 647.5, 170.5, 424, 837], [155, 634.4, 166.5, 648.2, 168.2, 422, 834], [169, 640.8, 164, 657.3, 152.9, 420, 830], [170, 646.7, 163, 662.1, 150.2, 419, 829.5], [171, 650.9, 162, 666.0, 147.2, 419, 829]];
// lit parts of the red plastic lean to orange, dark parts stay deep; greys are opened up to the measured level
export function lively(img) {
  const c = toCanvas(img), q = c.getContext('2d'), d = q.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], G = p[i + 1], b = p[i + 2], red = cl((r / Math.max(8, G) - 1.9) / .8) * cl(r / 40), k = lerp(1.5, 1.12, cl((r - 60) / 120)), R = Math.min(246, r * 1.085);
    p[i] = lerp(r * k, R, red); p[i + 1] = lerp(G * k, R * lerp(.18, .37, cl((R - 120) / 105)) + G * .06, red); p[i + 2] = lerp(b * k, R * lerp(.07, .245, cl((R - 120) / 105)) + b * .05, red);
  }
  q.putImageData(d, 0, 0); return c;
}
// slide the columns so both side corners of the base stand level; uprights stay upright
function level(img, az) {
  const c = canvas(img.width, img.height), q = c.getContext('2d'), C = Math.cos(az * RAD), D = Math.sin(az * RAD), s = -(C - D) / (C + D) * Math.sin(25 * RAD);
  q.setTransform(1, s, 0, 1, 0, -s * c.width / 2); q.drawImage(img, 0, 0); return c;
}
export const prepare = (imgs) => imgs.map((m, i) => ({ az: POSES[i], img: level(lively(glints(m, { fov: FOV, atZ: AT, az: POSES[i], roll: 0 })), POSES[i]) }));
// draws the switch into `out` (same shape as the film frame), one device row at a time so no seams show
export function drawTurn(poses, f, out) {
  const az = key(f, AZ), P = poses.reduce((a, b) => (Math.abs(b.az - az) < Math.abs(a.az - az) ? b : a)), [tx, ty, px, pw, l, r] = keys(f, PATH);
  const im = P.img, mm = im.height / (300 * Math.tan(FOV * RAD / 2)), wide = Math.cos(P.az * RAD) + Math.sin(P.az * RAD), up = Math.cos(25 * RAD), q = out.getContext('2d'), S = out.width / 1280;
  const kBase = (r - l) / (2 * RIM * wide), kPlate = pw / (2 * PLATE * wide), ky = 17.9, row = (z) => im.height / 2 - (z - AT) * up * mm, top = row(TOP), y0 = ty - 6;
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, out.width, out.height); q.imageSmoothingQuality = 'high';
  for (let v = Math.floor(y0 * S); v < out.height; v++) {
    const y = v / S, under = Math.max(0, y - ty - 172), sy = top + (y - ty - under * .12) / ky * mm; if (sy < 0 || sy > im.height - 1) continue;
    const a = cl((y - ty) / 80), b = cl((y - ty - 92) / 90), e = b * b * (3 - 2 * b), cx = lerp(lerp(tx, px, a), (l + r) / 2, e), k = lerp(kPlate, kBase, e), w = im.width / mm * k;
    q.drawImage(im, 0, sy, im.width, mm / ky / S, (cx - w / 2) * S, v, w * S, 1);
  }
  return out;
}
const TOP = 11.6; // height of the cross in mm after its scaling in the bake
