// Painted entrance: pale brick wall, deep porch, timber cladding, dark glass door. Coordinates: 1280 px reference frame 200, scaled by 1.5.
import { poly, box, line, lin, rad, rng, lerp, smooth } from '../kit.js';
import { plate, lay, inside, noise } from '../tex.js';
import { site } from '../brand.js';

const roofY = (x) => 125 - .379 * x, eave = (x) => 104 - .316 * (x - 335);
// Courses run level near the ground and climb towards the roof line.
const course = (y, k) => y + (694 - y) * .1835 * k;

export function foliage(g, x0, y0, x1, y1, n, seed, dark, mids) {
  const r = rng(seed); box(g, x0, y0, x1 - x0, y1 - y0, dark);
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), lit = noise(x / 26, y / 22), c = mids[Math.min(mids.length - 1, Math.floor(lit * mids.length * 1.15 * (.55 + .45 * i / n)))], s = 2 + 4.5 * r(), a = r() * 6.3;
    g.fillStyle = c; g.globalAlpha = .55 + .45 * r(); g.beginPath(); g.ellipse(x, y, s, s * .5, a, 0, 6.3); g.fill();
  }
  g.globalAlpha = 1;
}
function brickSide(g, x0, x1, y0, y1, h, seed) {
  const r = rng(seed); for (let y = y0, n = 0; y < y1; y += h, n++) for (let x = x0 - (n % 2) * 27; x < x1; x += 54) { g.fillStyle = `rgba(${r() > .5 ? '255,236,205' : '70,50,30'},${(.03 + .12 * r()).toFixed(3)})`; g.fillRect(x + 1, y + 1, 52, h - 2.2); g.fillStyle = 'rgba(60,42,26,.17)'; g.fillRect(x, y, 1.1, h); }
  for (let y = y0; y < y1; y += h) box(g, x0, y, x1 - x0, 1.2, 'rgba(62,44,28,.2)');
}
function wall(g) {
  const W0 = [[-20, roofY(-20)], [335, roofY(335)], [335, 712], [-20, 720]];
  inside(g, W0, () => {
    box(g, -40, -180, 400, 920, lin(g, 0, 60, 335, 640, [[0, '#dfe1e3'], [.5, '#dedddc'], [1, '#cdc9c3']]));
    const r = rng(5);
    for (let y = -30, n = 0; y < 720; y += 15.2, n++) {
      line(g, [[0, course(y, 1)], [335, y]], 'rgba(110,108,118,.17)', 1.2); line(g, [[0, course(y + 1.4, 1)], [335, y + 1.4]], 'rgba(255,255,255,.3)', 1);
      for (let x = -(n % 2) * 24; x < 335; x += 48) { const k = 1 - x / 335, a = course(y, k), b = course(y + 15.2, k); line(g, [[x, a], [x, b]], 'rgba(110,108,118,.13)', 1); if (r() > .55) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.16)' : 'rgba(120,118,128,.07)'; g.fillRect(x + 1, a + 1, 46, 13); } }
    }
    // Soft light flecks through the trees.
    [[205, 150, 26, 160, .5], [128, 320, 22, 70, .42], [60, 210, 40, 90, .25], [250, 470, 46, 150, .22]].forEach(([x, y, w, h, a]) => { g.save(); g.translate(x, y); g.rotate(.1); g.scale(w / 100, h / 100); g.fillStyle = rad(g, 0, 0, 100, [[0, `rgba(255,255,255,${a})`], [.5, `rgba(255,255,255,${a * .5})`], [1, 'rgba(255,255,255,0)']]); g.fillRect(-100, -100, 200, 200); g.restore(); });
    lay(g, 'concrete', .22, 'overlay', .9);
  });
}
function porch(g) {
  poly(g, [[335, 100], [496, 60], [496, 716], [335, 712]], lin(g, 335, 0, 496, 0, [[0, '#b9a588'], [.5, '#b8a48b'], [1, '#a08c72']]));
  inside(g, [[335, 100], [496, 60], [496, 716], [335, 712]], () => {
    brickSide(g, 335, 496, 104, 716, 22.5, 9);
    g.filter = 'blur(5px)'; poly(g, [[330, 96], [500, 40], [500, 196], [420, 150]], 'rgba(46,34,24,.62)'); poly(g, [[335, 118], [350, 118], [500, 214], [500, 236]], 'rgba(255,238,205,.35)'); g.filter = 'none';
    box(g, 335, 90, 161, 640, lin(g, 0, 90, 0, 716, [[0, 'rgba(60,44,30,.16)'], [.3, 'rgba(60,44,30,0)'], [1, 'rgba(255,240,220,.08)']])); lay(g, 'concrete', .35, 'overlay', .8);
    g.filter = 'blur(6px)'; box(g, 452, 280, 15, 112, 'rgba(50,34,20,.45)'); g.filter = 'none';
  });
  // Copper lamp.
  box(g, 434, 268, 22, 95, lin(g, 434, 0, 456, 0, [[0, '#5f3a1d'], [.3, '#b87a45'], [.55, '#8f5b2e'], [1, '#4c2d16']])); g.fillStyle = '#c98f58'; g.beginPath(); g.ellipse(445, 268, 11, 3, 0, 0, 6.3); g.fill();
}
function roof(g, lit) {
  // Soffit, then the pale fascia in front of it.
  const under = [[335, 103], [1160, eave(1160) - 1], [1160, 0], [985, 28], [745, 68], [530, 54], [495, 62], [495, 116], [345, 108]];
  poly(g, under, lin(g, 340, 90, 1000, 0, lit ? [[0, '#93826c'], [.35, '#8f7e68'], [.75, '#8a7963'], [1, '#746450']] : [[0, '#8a7a67'], [.4, '#6d5f50'], [.75, '#76675a'], [1, '#4a3d31']]));
  inside(g, under, () => { lay(g, 'concrete', lit ? .3 : .5, 'overlay', 1); lay(g, 'cloud', lit ? .2 : .35, 'overlay', .6); });
  const F = [[-20, roofY(-20)], [335, roofY(335)], [760, -163], [1160, -315], [1160, eave(1160)], [335, eave(335)], [335, 101]];
  poly(g, [[250, roofY(250)], [335, roofY(335)], [1160, -315], [1160, eave(1160)], [335, eave(335)]], lin(g, 300, 0, 700, -100, [[0, '#e1dfdc'], [.4, '#d6d1c6'], [1, '#c8c0b2']]));
  inside(g, F, () => { lay(g, 'concrete', .4, 'overlay', .9); g.filter = 'blur(9px)'; [[440, -20, 70, 10], [590, -76, 60, 9], [400, 30, 34, 8]].forEach(([x, y, w, h]) => { g.fillStyle = 'rgba(255,252,240,.35)'; g.beginPath(); g.ellipse(x, y, w, h, -.35, 0, 6.3); g.fill(); }); g.filter = 'none'; });
  line(g, [[-20, roofY(-20)], [335, roofY(335)], [1160, -315]], 'rgba(40,36,34,.8)', 2.6); line(g, [[335, eave(335)], [1160, eave(1160)]], 'rgba(60,46,34,.5)', 1.6);
}
function cladding(g) {
  box(g, 495, 55, 34, 664, lin(g, 495, 0, 529, 0, [[0, '#d5d0ca'], [.7, '#dcd7d0'], [1, '#bfb3a4']])); box(g, 495, 55, 34, 60, lin(g, 0, 55, 0, 115, [[0, 'rgba(70,56,44,.45)'], [1, 'rgba(70,56,44,0)']]));
  for (let x = 504; x < 529; x += 9) box(g, x, 60, .8, 660, 'rgba(120,108,96,.35)');
  const P = [[528, 52], [745, 66], [745, 712], [528, 718]];
  poly(g, P, lin(g, 528, 60, 700, 715, [[0, '#8b7761'], [.3, '#a08b72'], [.72, '#b39d80'], [1, '#c9b79c']]));
  inside(g, P, () => {
    const r = rng(3), n = 8.6; for (let i = 0; i < 9; i++) { const x = 528 + i * 25.2; box(g, x, 40, 25.2, 690, `rgba(${r() > .5 ? '40,26,14' : '255,232,200'},${.05 + .06 * r()})`); box(g, x, 40, 1.7, 690, 'rgba(38,26,16,.75)'); box(g, x + 1.7, 40, 1.2, 690, 'rgba(255,236,205,.18)'); }
    lay(g, 'brushed', .4, 'overlay', .8, 90);
    // Leaf shadow over the upper boards, sun patches lower down.
    g.filter = 'blur(13px)'; poly(g, [[520, 40], [760, 40], [760, 430], [700, 330], [640, 210], [585, 150], [520, 118]], 'rgba(28,18,10,.62)');
    [[565, 122, 40, 7, .5], [612, 168, 10, 52, .4], [648, 232, 52, 8, .42], [590, 262, 40, 8, .3], [700, 300, 30, 7, .25], [560, 330, 34, 10, .22], [690, 430, 50, 70, .16], [600, 480, 70, 80, .2]].forEach(([x, y, w, h, a]) => { g.fillStyle = `rgba(255,226,176,${a})`; g.beginPath(); g.ellipse(x, y, w, h, .5, 0, 6.3); g.fill(); }); g.filter = 'none';
    box(g, 700, 40, 46, 690, lin(g, 700, 0, 746, 0, [[0, 'rgba(30,20,12,0)'], [1, 'rgba(30,20,12,.42)']]));
  });
}
function door(g) {
  poly(g, [[745, 66], [1002, 18], [1002, 720], [745, 712]], lin(g, 745, 60, 1002, 700, [[0, '#8a715b'], [.5, '#a78c74'], [1, '#c2a990']]));
  poly(g, [[762, 108], [971, 64], [971, 690], [762, 676]], lin(g, 762, 100, 900, 690, [[0, '#191210'], [.45, '#2e2219'], [1, '#3e3026']]));
  inside(g, [[762, 108], [971, 64], [971, 690], [762, 676]], () => {
    for (let x = 776; x < 971; x += 19.5) { box(g, x, 60, 1.4, 640, 'rgba(12,8,5,.7)'); box(g, x + 2, 60, 5, 640, 'rgba(130,98,64,.09)'); }
    g.filter = 'blur(10px)'; poly(g, [[800, 260], [980, 160], [980, 300], [820, 420]], 'rgba(120,88,52,.24)'); poly(g, [[860, 470], [980, 400], [980, 660], [880, 690]], 'rgba(140,108,74,.2)'); g.filter = 'none'; box(g, 762, 60, 210, 46, lin(g, 762, 0, 971, 0, [[0, 'rgba(90,110,110,.0)'], [1, 'rgba(126,144,140,.35)']]));
  });
  line(g, [[762, 108], [971, 64]], 'rgba(20,12,8,.8)', 3); line(g, [[762, 108], [762, 676], [971, 690]], 'rgba(20,12,8,.7)', 2.4); line(g, [[971, 64], [971, 690]], 'rgba(255,226,190,.35)', 2);
  box(g, 971, 40, 30, 672, lin(g, 971, 0, 1001, 0, [[0, '#8d7360'], [.4, '#c2a386'], [1, '#6c5542']])); g.filter = 'blur(6px)'; box(g, 973, 122, 26, 220, 'rgba(255,214,150,.45)'); box(g, 973, 380, 26, 320, 'rgba(60,46,40,.32)'); g.filter = 'none';
  inside(g, [[745, 66], [1002, 18], [1002, 720], [745, 712]], () => lay(g, 'brushed', .25, 'overlay', .9, 90));
}
function glass(g) {
  box(g, 1001, -60, 146, 790, lin(g, 1001, 0, 1147, 0, [[0, '#241a12'], [.25, '#0f0d0c'], [1, '#0b0b0c']]));
  inside(g, [[1001, -60], [1147, -60], [1147, 730], [1001, 730]], () => {
    g.filter = 'blur(4px)'; box(g, 1008, 146, 26, 170, 'rgba(148,112,44,.75)'); box(g, 1010, 320, 14, 260, 'rgba(110,80,40,.35)'); poly(g, [[1034, 640], [1147, 645], [1147, 663], [1030, 658]], 'rgba(122,132,56,.75)'); poly(g, [[1034, 560], [1147, 566], [1147, 640], [1034, 640]], 'rgba(70,84,84,.28)'); poly(g, [[1040, 10], [1147, -10], [1147, 90], [1060, 100]], 'rgba(66,74,70,.38)');
    const r = rng(21); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${r() > .5 ? '96,104,60' : '60,66,62'},.3)`; g.beginPath(); g.ellipse(1030 + r() * 110, 120 + r() * 400, 3 + r() * 8, 2 + r() * 5, r() * 3, 0, 6.3); g.fill(); } g.filter = 'none';
  });
}
function rightWall(g) {
  const P = [[1145, -60], [1300, -60], [1300, 730], [1145, 730]]; poly(g, P, lin(g, 1145, 0, 1280, 0, [[0, '#827d88'], [.3, '#908b97'], [1, '#9a95a2']]));
  inside(g, P, () => {
    for (let y = -60, n = 0; y < 740; y += 24, n++) { line(g, [[1145, y], [1300, y + 6]], 'rgba(48,44,56,.32)', 2); for (let x = 1145 + (n % 2) * 32; x < 1300; x += 64) line(g, [[x, y], [x, y + 25]], 'rgba(48,44,56,.26)', 2); }
    lay(g, 'rough', .13, 'overlay', .7); lay(g, 'concrete', .3); lay(g, 'cloud', .3, 'overlay', .5); g.fillStyle = rad(g, 1268, 690, 150, [[0, 'rgba(246,240,255,.85)'], [.45, 'rgba(240,234,250,.45)'], [1, 'rgba(240,234,250,0)']]); g.fillRect(1100, 500, 200, 240);
  });
  box(g, 1143, -60, 4, 790, 'rgba(20,18,24,.7)');
}
function ground(g) {
  poly(g, [[-20, 712], [335, 708], [1300, 716], [1300, 760], [-20, 752]], lin(g, 0, 700, 0, 760, [[0, '#d3c7b5'], [1, '#c3b4a4']])); poly(g, [[335, 704], [1002, 712], [1002, 722], [335, 714]], '#d9cdbd');
  box(g, -20, 752, 1320, 100, lin(g, 0, 752, 0, 850, [[0, '#cbb9a0'], [.25, '#d8cab2'], [1, '#c4b097']])); inside(g, [[-20, 704], [1300, 704], [1300, 850], [-20, 850]], () => { lay(g, 'concrete', .5, 'overlay', 1); lay(g, 'cloud', .5, 'overlay', .7); g.filter = 'blur(7px)'; [[720, 742, 60, 10], [600, 772, 80, 12], [840, 780, 70, 9]].forEach(([x, y, w, h]) => { g.fillStyle = 'rgba(255,248,230,.5)'; g.beginPath(); g.ellipse(x, y, w, h, -.05, 0, 6.3); g.fill(); }); g.filter = 'none'; });
  const r = rng(8); for (let i = 0; i < 420; i++) { g.fillStyle = r() > .7 ? '#3d4224' : '#14170d'; g.beginPath(); g.ellipse(828 + r() * 190, 812 + r() * 34, 5, 2.4, r() * 6, 0, 6.3); g.fill(); }
  // Low plants against the wall.
  [[18, 706, 1], [98, 704, 1.35], [205, 704, 1.6]].forEach(([x, y, k], j) => { const q = rng(31 + j); for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (q() - .5) * 2.3, l = (16 + q() * 16) * k, bx = x + (q() - .5) * 40 * k; g.fillStyle = q() > .75 ? '#4a5134' : '#1a1d14'; g.save(); g.translate(bx + Math.cos(a) * l * .6, y + 14 + Math.sin(a) * l * .8); g.rotate(a); g.beginPath(); g.ellipse(0, 0, l * .42, 3.1 * k, 0, 0, 6.3); g.fill(); g.restore(); } });
}
// The panel page shows more of the roof, with sun thrown back onto its underside (lit).
const paint = (name, lit) => plate(name, [-30, -375, 1950, 1275], 1.25, (g) => {
  g.save(); g.scale(1.5, 1.5);
  foliage(g, -30, -260, 420, 140, 5200, 4, '#23270f', ['#2c3214', '#434a1e', '#6d702c', '#94893f', '#b3a75c', '#c4bb78']); box(g, 420, -260, 900, 260, '#2a2e14'); foliage(g, 400, -260, 900, 10, 6400, 6, '#23270f', ['#2c3214', '#434a1e', '#6d702c', '#94893f', '#b3a75c', '#c4bb78']); foliage(g, 900, -260, 1310, -120, 1600, 9, '#23270f', ['#2c3214', '#434a1e', '#6d702c', '#94893f']);
  wall(g); porch(g); door(g); glass(g); cladding(g); roof(g, lit); rightWall(g); ground(g); g.restore();
});
export const building = paint('building', false), buildingLit = paint('buildingLit', true);
export const siteOnBuilding = (g, y = 1005) => { g.save(); const onPaving = y > 1100; g.shadowColor = onPaving ? 'rgba(48,30,14,.75)' : 'rgba(20,14,8,.35)'; g.shadowBlur = onPaving ? 16 : 6; site(g, 960, y, 47, '#fffef8', 520, 'center'); g.restore(); };
