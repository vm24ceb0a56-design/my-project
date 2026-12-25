// Final look: uneven screen light, a thin dark rim, lifted blacks, fine dither. Works on the averaged frame.
import { W, H, key, hash, lerp } from './kit.js';
const FX = [[0, .95], [15, .963], [320, 1], [640, .93], [960, .85], [1262, .735], [1280, .72]], FY = [[0, .9], [20, .915], [180, .97], [360, 1], [540, .995], [700, .93], [720, .92]];
const fall = new Float32Array(W * H * 3), lift = new Float32Array(W * 3), noise = new Float32Array(65536);
for (let i = 0; i < noise.length; i++) noise[i] = hash(i) + hash(i + .5) - 1;
const cx = Array.from({ length: W }, (_, x) => key(x / 1.5, FX)), cy = Array.from({ length: H }, (_, y) => key(y / 1.5, FY));
for (let x = 0; x < W; x++) { const k = x / W; lift[x * 3] = lerp(10.5, 7, k); lift[x * 3 + 1] = lerp(9.5, 7, k); lift[x * 3 + 2] = lerp(10, 7.4, k); }
for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 3) {
  const u = x / W * 2 - 1, v = y / H * 2 - 1, d = Math.min(x + .5 - 1.6 * u * u * 0 - 2.2 * v * v, W - x - .5 - 2.2 * v * v, y + .5 - 2 * u * u, H - y - .5 - 2 * u * u), rim = Math.min(1, Math.max(.12, d / 3.2)), k = cx[x] * cy[y] * rim, cool = Math.max(0, (x / W - .5) * .5 + (y / H - .5) * .3);
  fall[i] = k * (1 - cool * .045); fall[i + 1] = k; fall[i + 2] = k * (1 + cool * .05);
}
export function grade(src, out, expo, frame) {
  const im = src.getImageData(0, 0, W, H, { pixelFormat: 'rgba-float16' }), s = im.data, k = s instanceof Uint8ClampedArray ? 1 : 255, o = out.createImageData(W, H), d = o.data; let n = (frame * 7919) & 65535;
  for (let y = 0, i = 0, j = 0; y < H; y++) for (let x = 0, l = 0; x < W; x++, i += 4, j += 3, l += 3) {
    const z = noise[n = (n + 1) & 65535] * .75; if (x === 0) n = (n * 31 + 977 + y * 13) & 65535;
    d[i] = Math.max(lift[l], s[i] * k * fall[j] * expo) + z; d[i + 1] = Math.max(lift[l + 1], s[i + 1] * k * fall[j + 1] * expo) + z; d[i + 2] = Math.max(lift[l + 2], s[i + 2] * k * fall[j + 2] * expo) + z; d[i + 3] = 255;
  }
  out.putImageData(o, 0, 0);
}
