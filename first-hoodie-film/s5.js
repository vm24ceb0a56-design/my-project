// Frames 368-484: grading over the 3D sewing shots, then back out from the thread to the finished name.
import { g, smooth, seg, key, key2, lin, rad, fill, alpha } from './kit.js';
import { sew, edge } from './stitch3d.js';
import { satin } from './satin.js';
import { fleece, weave } from './cloth.js';
import { DAY2 } from './tracks.js';
import { melt } from './melt.js';
export function sewing(f) {
  const soft = 1 - seg(f, 369.6, 372.4), early = f < 373;
  const calm = f < 400 ? 0 : 1 - smooth(seg(f, 424, 430)); // the passing glints of the second shot, held just under a flash
  g.save(); g.filter = `contrast(1.12) brightness(${1 - .08 * calm})${soft > 0 ? ` blur(${soft * 9}px)` : ''}`; g.drawImage(sew(f, early ? 'back' : ''), -6, -4, 1292, 728); g.restore();
  if (f < 371) alpha(.75 * (1 - seg(f, 368.8, 371)), () => { g.fillStyle = '#02050c'; g.fillRect(0, 0, 1280, 720); });
  const low = f < 400 || f >= 436; g.save();
  if (low) { g.fillStyle = lin(0, 0, 0, 300, [0, 'rgba(1,3,8,.5)'], [.45, 'rgba(2,6,14,.24)'], [1, 'rgba(2,6,14,0)']); g.globalCompositeOperation = 'multiply'; g.fillRect(0, 0, 1280, 300); }
  g.globalCompositeOperation = 'source-over'; g.fillStyle = rad(700, 380, 860, [0, 'rgba(0,2,8,0)'], [.5, 'rgba(0,2,8,.08)'], [1, 'rgba(0,3,12,.74)']); g.fillRect(0, 0, 1280, 720); g.restore();
  if (early) melt(f, () => sew(f, 'band'), edge());
}
// start x, baseline y, size
const BACK = [[463, -700, 800, 2560], [464, -585, 785, 2280], [465, -345, 768, 1840], [466, -170, 740, 1432], [467, -112, 723, 1200], [468, 33, 663, 874], [469, 118, 588, 645], [470, 147, 523, 514], [471, 150, 488, 435], [472, 157, 456, 374], [473, 157, 445, 340], [474, 157, 437, 316], [475, 158, 428, 297], [476, 158.4, 421.5, 281.1]];
export function macro(f) {
  // one wide, soft light lies on the fleece; it settles near the middle while the camera backs away
  const c = key(f, [[466, 1120], [472, 960], [475, 790], [478, 768], [484, 748]]), lit = seg(f, 463, 470), G = (d) => `rgb(${[19, 20, 22].map((v, i) => v + [20, 20, 23][i] * lit * Math.exp(-((d / (d < 0 ? 292 : 255)) ** 2)))})`;
  g.fillStyle = lin(c - 640, 0, c + 640, 60, ...Array.from({ length: 17 }, (_, i) => [i / 16, G((i / 8 - 1) * 640)])); g.fillRect(0, 0, 1280, 720); weave(fleece(), .5, 0, 0, 1280, 720, key(f, [[463, 1.6], [470, .9], [484, .5]]));
  if (f < 475.4) { const [x, y, z] = key2(f, BACK); const w = 1 - seg(f, 463.6, 467), m = (p, q) => p.map((v, i) => v + (q[i] - v) * w); satin('dry', x, y, z, { pitch: z > 900 ? 2.6 : 2.8, half: key(z, [[300, 19], [640, 20.5], [1200, 22], [2600, 23]]), hot: m([252, 104, 32], [255, 156, 84]), mid: m([238, 82, 20], [240, 102, 50]), low: m([168, 40, 8], [150, 42, 18]) }); }
  else { const [cx, cy, z, r] = key2(f, DAY2), a = r * Math.PI / 180, u = z / 400; g.save(); g.translate(cx, cy); g.rotate(a); satin('dry', -643 * u, 98 * u, z, { pitch: 2.8, half: 19, all: true }); g.restore(); }
  const d = 1 - seg(f, 463.4, 466.6); if (d <= 0) return; // the light of the last shot dies away over the thread
  g.save(); g.globalCompositeOperation = 'overlay'; g.fillStyle = lin(300, 720, 860, 240, [0, `rgba(255,214,140,${.55 * d})`], [.35, `rgba(255,196,120,${.5 * d})`], [.7, `rgba(255,150,130,${.46 * d})`], [1, `rgba(200,70,90,${.5 * d})`]); g.fillRect(0, 0, 1280, 720); g.globalCompositeOperation = 'source-over';
  const away = 1 - seg(f, 463.2, 466.2); g.fillStyle = lin(938, 250, 1036, 271, [0, 'rgba(14,13,16,0)'], [1, `rgba(14,13,16,${Math.min(1, away * 1.15)})`]); g.fillRect(0, 0, 1280, 720); // the next letter is still in the dark
  g.save(); g.translate(620, 480); g.rotate(-.72); g.fillStyle = lin(0, -420, 0, -90, [0, `rgba(20,21,27,${d})`], [.55, `rgba(20,21,27,${d * .97})`], [1, 'rgba(20,21,27,0)']); g.fillRect(-1300, -1400, 2600, 1310); g.fillStyle = lin(120, 0, 400, 0, [0, 'rgba(20,21,27,0)'], [1, `rgba(20,21,27,${d})`]); g.fillRect(120, -1400, 1400, 2600); g.restore();
  g.restore();
}
