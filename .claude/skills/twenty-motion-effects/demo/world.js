// The night line crossing the pass: seven painted layers for the parallax, one live train. Layers are wide enough for the camera's trip.
import { picture, parallax } from '../scripts/index.js';
import { W, H, stars, grain, ground } from './brand.js';
import { mountain, hills, forest, pine, water, train, viaduct, glow } from './scenery.js';

const wideLayer = (depth, paint, extra = 0) => { const w = W + Math.ceil(1500 * depth) + 200 + extra; return { depth, x: -60, pic: picture(w, H + 500, (g) => paint(g, w)) }; };
export function makeWorld() {
  const sky = ground('#0a1528', '#e88f62', ['#ffc27a', .85], 1180, 700, 900, 3), g = sky.getContext('2d');
  const v = g.createLinearGradient(0, 0, 0, 760); [[0, '#081122'], [.4, '#1a3159'], [.72, '#5d6f96'], [.9, '#e0977a'], [1, '#ffc584']].forEach(([o, c]) => v.addColorStop(o, c)); g.fillStyle = v; g.fillRect(0, 0, W, H); glow(g, 1180, 700, 760, '#ffc27a', .55); stars(g, W, 420, 240, 5); grain(g, W, H, 6, 3);
  const far = wideLayer(.07, (q, w) => { [[.08, 330, 700], [.3, 420, 820], [.55, 350, 760], [.78, 450, 860], [.98, 340, 700]].forEach(([x, h, ww], i) => mountain(q, w * x, 730, ww, h, { lit: '#8296b8', shade: '#566c94', haze: '#d9a08c', snow: ['#dfe6ee', '#8ea3c3'], seed: 21 + i * 7 })); });
  const mid = wideLayer(.16, (q, w) => { [[.18, 420, 880], [.62, 500, 960], [.95, 400, 800]].forEach(([x, h, ww], i) => mountain(q, w * x, 800, ww, h, { lit: '#5d79a4', shade: '#2d4870', haze: '#8d87a0', snow: ['#eef3f7', '#7690b6'], seed: 60 + i * 11 })); hills(q, 770, 60, 8, ['#4b6087', '#7d7f9c'], w, 900, .6); });
  const lake = wideLayer(.3, (q, w) => { water(q, 770, 320, w, '#c98f83', '#182d50', '#ffe0ae', 1290, 7); hills(q, 806, 44, 14, ['#24406a', '#1b3258'], w, 830, 1); });
  const near = wideLayer(.52, (q, w) => { hills(q, 905, 100, 31, ['#1d3558', '#132643'], w, H + 500, .8); forest(q, 900, 74, 92, '#142a49', 40, w, 60); });
  const bridge = wideLayer(1, (q, w) => viaduct(q, 838, w, 640, '#2a4165', '#0b172b'));
  const trees = wideLayer(1.55, (q, w) => { forest(q, 1190, 46, 300, '#0c1a30', 71, w, 90); hills(q, 1120, 60, 81, ['#0c1a30', '#081222'], w, H + 500, 1); });
  const front = wideLayer(2.7, (q, w) => { [260, 860, 1080, 3900, 4130, 5400].forEach((x, i) => pine(q, x, 1330, 900 + 150 * (i % 2), '#060d1a', i + 3)); });
  // moon(g) is painted between sky and mountains; nose = where the front of the train is, in screen pixels at camera 0
  return (g2, { camera, rise = 0, nose, moon, dawn = 1 }) => {
    g2.save(); g2.globalAlpha *= dawn; g2.drawImage(sky, 0, 0); g2.restore(); if (moon) moon(g2);
    parallax(g2, [far, mid, lake, near], camera, { rise });
    parallax(g2, [bridge], camera, { rise }); g2.save(); g2.translate(0, rise); train(g2, nose, 838, 1.4); g2.restore();
    parallax(g2, [trees, front], camera, { rise });
  };
}
