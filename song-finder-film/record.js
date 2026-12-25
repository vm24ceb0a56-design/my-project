// The glossy blue record. Body colour is a polar table measured on the reference (24 angles x 5 radii), for the bright and the dark lighting.
import { g, canvas, on, cl, lerp, hash, at, alpha, disc, rad, lin, mode, noise } from './kit.js';
import { mark } from './mark.js';
const HOT = ['19429d18419c1644a12971e31b51b3153b8d143885193f8b74c0f53069b8163b7f122d6a112d67102e6c1331712462b31f55a21949931436811339854281e23681ea2763c818419c',
  '1844a21b4aac1c4fb52b77ec215cc419449c163b8c163b8770b6fd224cad142e75112c69113070133578173a82275fc11d4da41f50a0163b8a153c864580e6266ad21f50b318419a',
  '205ac82669e52b76f74289fd3177fc2160cf1b4aa8173d8c5d99e72445a3112d6e12307017418f2152b0255fc83576f32d6be5256ad31c4fac194298467de92858cb1d4ab01b47a6',
  '73b7e266d3ff43aefb42b6f93490f9256ce61b4fb3183e8e68b9ee2a70b71c47863365ad39a4d6388aeb327def46affd3484f6307eef1d57bd1846a454b2f2479ff03476d4397ad9'];
const DARK = ['152b66132d6c142f6f305aac21459015306d0f275b10285d5c8bdc335ca5183066101e4b0d1d470d1e47112555365798122656 0f2b550c204e1225555889db375cac264a940f2966',
  '142f6e163679163b852f4eb920459e1536730f29640e26594d77cb223a901a28690d1f490d21510f2656182e692e45ab182f6c1534641124551024524267b8263d981f3e8e112964',
  '1940902050aa265ac43c92f82f6fd61f51a8163c88122c614371bb274d901b2e610f275b142f6b1d428c2454b13f8aed2658ad1f4f9715357215285b436cb22c4e8f24498e143271',
  '2355a82666ca2b78e64aa4f33c94e72568c81a50a30e34776492d325519a17366d0e2d611a3c771d4fa3326dd4509ef12f7bda2573bc134d971047895a8fc83b5b9f3e5ba6224484'];
const RR = [.5, .75, .92, .98], N = 760, C = N / 2, R0 = C - 4;
function bake(T) {
  const tab = T.map((s) => s.replace(/ /g, '').match(/../g).map((x) => parseInt(x, 16))), c = canvas(N, N), k = c.getContext('2d'), im = k.createImageData(N, N), d = im.data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x + .5 - C, dy = y + .5 - C, r = Math.hypot(dx, dy) / R0, o = (y * N + x) * 4; if (r > 1.01) continue;
    const an = ((Math.atan2(dy, dx) / (2 * Math.PI) + 1) % 1) * 24, i = Math.floor(an) % 24, u = an - Math.floor(an), j = (i + 1) % 24, w = r < RR[1] ? 0 : r < RR[2] ? 1 : 2, v = cl((r - RR[w]) / (RR[w + 1] - RR[w]));
    const gr = (hash(Math.floor(r * 230)) - .5), gap = Math.abs(((r * 9.3) % 1) - .5) < .035 && r > .42 && r < .93; let lum = 0;
    const px = [0, 1, 2].map((q) => lerp(lerp(tab[w][i * 3 + q], tab[w][j * 3 + q], u), lerp(tab[w + 1][i * 3 + q], tab[w + 1][j * 3 + q], u), v)); lum = px[2] / 255;
    const s = lum > .62 ? 1 + (lum - .62) * .5 : .84 + lum * .26; // a little more contrast than the averaged table
    for (let q = 0; q < 3; q++) d[o + q] = px[q] * s * (1 + gr * .16 * lum + (gap ? (lum > .7 ? .16 : -.1) : 0)) * (r > .985 ? 1.12 : 1);
    d[o + 3] = 255 * cl((1.005 - r) * R0 / 1.5);
  }
  k.putImageData(im, 0, 0); return c;
}
const hot = bake(HOT), dark = bake(DARK);
const label = canvas(400, 400); on(label.getContext('2d'), () => {
  g.translate(200, 200); disc(0, 0, 198, 'rgba(6,20,80,.55)'); disc(0, 0, 188, lin(-120, -150, 130, 150, [0, '#12c4f6'], [.5, '#0b9af8'], [1, '#0a6af0']));
  g.strokeStyle = 'rgba(120,230,255,.75)'; g.lineWidth = 2.5; for (const r of [186, 176, 146]) { disc(0, 0, r); g.stroke(); }
  for (let i = 0; i < 120; i++) { g.save(); g.rotate(i / 120 * Math.PI * 2); g.strokeStyle = `rgba(170,245,255,${.25 + .6 * noise(i / 7, 3)})`; g.lineWidth = 3; g.beginPath(); g.moveTo(154, 0); g.lineTo(169, 0); g.stroke(); g.restore(); }
  disc(0, 0, 143, lin(-90, -110, 90, 110, [0, '#10b2fb'], [.55, '#0a96fb'], [1, '#0a84f6']));
});
// x, y, rx, ry, tilt of the ellipse; hi = rotation of the light, spin = label rotation, dk = 0 bright .. 1 dark body
export function record(x, y, rx, ry, { tilt = 0, hi = 0, spin = 0, dk = 1, logo = 0, shadow = .5, lab = .355, sh = [10, 14] } = {}) {
  if (shadow) { g.save(); g.shadowColor = `rgba(2,8,40,${shadow})`; g.shadowBlur = 46 + rx * .16; g.shadowOffsetX = sh[0] * 2; g.shadowOffsetY = sh[1] * 2; g.beginPath(); g.ellipse(x, y, rx * .97, ry * .97, tilt, 0, 7); g.fillStyle = '#0a1c50'; g.fill(); g.restore(); }
  at(x, y, () => {
    g.save(); g.scale(rx / R0, ry / R0); g.rotate(hi); g.drawImage(hot, -C, -C); alpha(dk, () => g.drawImage(dark, -C, -C)); g.restore();
    g.save(); g.scale(rx, ry); g.rotate(spin); g.drawImage(label, -lab, -lab, lab * 2, lab * 2); g.scale(lab / 200, lab / 200); if (logo > .01) alpha(logo, () => { g.scale(.92, .92); mark('#fff'); }); alpha(1 - logo, () => { disc(0, 0, 9, '#0a3aa8'); disc(0, 0, 4, '#031040'); }); g.restore();
    mode('screen', () => { g.beginPath(); g.ellipse(0, 0, rx * .988, ry * .988, 0, 0, 7); g.lineWidth = Math.max(1, rx * .013); g.strokeStyle = lin(-rx, -ry, rx, ry, [0, 'rgba(90,210,255,.75)'], [.35, 'rgba(60,130,240,.3)'], [.65, 'rgba(60,150,250,.35)'], [1, 'rgba(110,235,255,.95)']); g.stroke(); });
  }, tilt);
}
