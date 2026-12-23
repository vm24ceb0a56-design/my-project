// 96-145: the mark becomes a disc, then an app icon; it drops into a dock; the camera pulls back to the tote bag.
import { g, W, H, at, seg, key, keys, alpha, lin, rad, mesh, img, rr, box, poly, layer } from './kit.js';
import { C } from './colors.js';
import { mark, MARK } from './logo.js';
import { drawTote } from './tote.js';
import { horizon } from './shapes.js';
const BGA = mesh(C.icon1), BGB = mesh(C.icon);
export const iconBg = (f) => { img(BGA); alpha(seg(f, 101, 107), () => img(BGB)); };
const face = (h) => lin(0, -h, 0, h, [0, '#f8f9fb'], [.36, '#f8f9f8'], [.44, '#f7f6d6'], [.52, '#f7efa8'], [.6, '#f9d084'], [.68, '#fba44e'], [.79, '#fa8e29'], [.9, '#f27402'], [1, '#e66706']);
export function calvoraIcon(h, r, shade = 1, shine = -9, markA = 1) { // half size h, corner r, centred on 0,0
  g.save(); if (shade) { g.shadowColor = `rgba(6,12,20,${.55 * shade})`; g.shadowBlur = h * .22; g.shadowOffsetY = h * .1; } rr(-h, -h, 2 * h, 2 * h, r); g.fillStyle = face(h); g.fill(); g.restore();
  g.save(); rr(-h, -h, 2 * h, 2 * h, r); g.clip(); g.fillStyle = `rgba(255,255,255,${.97 * markA})`; at(0, 0, h * .445, () => g.fill(MARK));
  if (shine > -5) { const s = shine * h; g.rotate(-.62); g.fillStyle = lin(s - h * .55, 0, s + h * .55, 0, [0, 'rgba(255,244,236,0)'], [.35, 'rgba(255,246,240,.62)'], [.55, 'rgba(255,248,244,.8)'], [1, 'rgba(255,244,236,0)']); g.fillRect(-3 * h, -3 * h, 6 * h, 6 * h); }
  g.restore(); g.save(); rr(-h + 1, -h + 1, 2 * h - 2, 2 * h - 2, r); g.strokeStyle = lin(0, -h, 0, h, [0, 'rgba(255,255,255,.7)'], [.7, 'rgba(255,240,220,.15)'], [1, 'rgba(255,214,160,.75)']); g.lineWidth = 2.2; g.stroke(); g.restore();
}
// 1920 px: [frame, centre x, half size, corner share of half size]
const DISC = [[98.4, 952, 4, 1], [99, 955, 36, 1], [100, 956, 118, 1], [101, 960, 176, 1], [102, 960, 216, .8], [103, 960, 238, .5], [104, 960, 252, .43], [105, 960, 257, .41], [107, 960, 258, .4], [110, 960, 257, .4], [111, 960, 251, .4]];
const SH = [[108.2, -2.1], [109, -1.45], [110, -.55], [111, .6], [112, 2.4]];
export function icon(f) { const [x, h, r] = keys(f, DISC), y = 538; at(x, y, 1, () => calvoraIcon(h, h * r, seg(f, 100.5, 102.5), f > 108 && f < 112.2 ? key(f, SH) : -9, seg(f, 99.4, 101.2))); }
// ---- dock and camera, 1920 px. SX/SS = screen x of the calvora icon and camera scale
const CAMX = [[119, 962, 1], [120, 960, 1], [121, 958, 1], [122, 948, .991], [123, 930, .983], [124, 906, .974], [125, 888, .955], [126, 852, .938], [127, 812, .92], [128, 766, .88], [129, 719, .83], [130, 682, .795], [131, 645, .768], [132, 609, .722], [133, 582, .678], [134, 561, .65], [135, 548, .632], [136, 537, .615], [137, 526, .594], [138, 518, .574], [139, 512, .561], [140, 506, .551], [141, 502, .543], [142, 498, .536], [143, 495, .53], [145, 491, .522], [148, 487, .515]];
const ICON = [[111, 251, 0], [112, 245, 0], [113, 222, -.05], [114, 189, -.045], [115, 172, -.02], [116, 162, 0], [117, 156, 0], [118, 154, 0]]; // half size, tilt
const UPK = [[111, 200], [112, 268], [113, 356], [114, 492], [115, 545], [116, 574], [117, 592], [118, 600]], DNK = [[110.6, 640], [112, 640], [118, 600]], FIN = [[112.4, 60], [113, 160], [114, 296], [115, 336], [116, 368], [117, 380], [118, 385], [119, 387]], GEAR = [[113, 640], [114, 524], [115, 466], [116, 412], [117, 397], [118, 390], [119, 387]];
function needleIcon(h) { // a drawn two-tone compass in the slot of the first app
  g.save(); rr(-h, -h, 2 * h, 2 * h, h * .4); g.clip(); g.fillStyle = lin(0, -h, 0, h, [0, '#f7fbfc'], [1, '#eef6f5']); g.fillRect(-h, -h, 2 * h, 2 * h);
  poly([[-h, -h], [.16 * h, -h], [-.16 * h, h], [-h, h]], lin(0, -h, 0, h, [0, '#1fdad2'], [.5, '#18c4e2'], [1, '#0f9fe6']));
  g.lineWidth = h * .06; g.strokeStyle = 'rgba(35,70,90,.55)'; g.beginPath(); g.arc(0, 0, h * .66, 0, 7); g.stroke(); g.rotate(.62);
  poly([[0, -.56 * h], [.17 * h, 0], [-.17 * h, 0]], '#23465a'); poly([[0, .56 * h], [.17 * h, 0], [-.17 * h, 0]], '#cfe9f1'); g.restore();
}
function dialIcon(h) { // a drawn dial: ticks, ring and three spokes
  box(-h, -h, 2 * h, 2 * h, h * .4, lin(0, -h, 0, h, [0, '#f4f7f8'], [1, '#eceeee'])); const c = '#7f8791'; g.strokeStyle = c;
  g.lineWidth = h * .09; g.setLineDash([h * .045, h * .0403]); g.beginPath(); g.arc(0, 0, h * .8, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); g.lineWidth = h * .055; g.beginPath(); g.arc(0, 0, h * .74, 0, 7); g.stroke();
  g.lineWidth = h * .13; g.strokeStyle = '#9ba2aa'; g.beginPath(); g.arc(0, 0, h * .56, 0, 7); g.stroke(); g.fillStyle = '#b9bfc5'; g.beginPath(); g.arc(0, 0, h * .3, 0, 7); g.fill(); g.strokeStyle = '#f2f4f5'; g.lineWidth = h * .07;
  for (let i = 0; i < 3; i++) { const a = -.02 + i * Math.PI * 2 / 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * h * .7, Math.sin(a) * h * .7); g.stroke(); } g.fillStyle = '#6d757e'; g.beginPath(); g.arc(0, 0, h * .05, 0, 7); g.fill();
}
const GLOW_Y = [300, 400, 460, 520, 600, 680, 760, 860, 960, 1040, 1160], GLOW = [
  [112, [1, 8, 26], [2, 9, 27], [1, 9, 28], [1, 8, 27], [2, 7, 26], [15, 14, 30], [29, 18, 33], [65, 39, 37], [100, 68, 48], [115, 80, 54], [130, 92, 58]],
  [113, [1, 8, 26], [1, 8, 26], [1, 8, 26], [1, 10, 27], [16, 14, 29], [30, 16, 33], [51, 30, 32], [97, 60, 42], [129, 83, 50], [142, 96, 54], [156, 108, 60]],
  [114, [1, 8, 26], [8, 11, 28], [13, 12, 28], [21, 17, 32], [48, 28, 32], [77, 47, 39], [108, 67, 46], [138, 91, 50], [159, 105, 57], [168, 115, 63], [180, 125, 70]],
  [116, [2, 11, 28], [24, 16, 26], [37, 22, 31], [58, 36, 35], [95, 59, 45], [123, 77, 47], [145, 96, 48], [170, 111, 53], [185, 124, 62], [196, 135, 72], [208, 146, 80]],
  [120, [8, 10, 25], [30, 18, 28], [50, 27, 35], [81, 42, 41], [116, 67, 45], [146, 86, 48], [161, 101, 50], [181, 115, 54], [203, 129, 60], [213, 141, 69], [226, 152, 80]],
  [124, [10, 12, 27], [34, 17, 29], [51, 29, 37], [85, 46, 42], [122, 72, 45], [153, 91, 49], [171, 105, 49], [188, 119, 51], [210, 135, 64], [222, 145, 73], [236, 158, 84]],
  [128, [10, 12, 28], [34, 18, 31], [60, 30, 36], [99, 50, 47], [136, 80, 45], [165, 97, 48], [181, 113, 51], [202, 128, 57], [223, 145, 70], [237, 155, 82], [246, 168, 94]],
  [132, [4, 13, 28], [32, 19, 32], [61, 30, 37], [106, 56, 48], [151, 87, 48], [174, 105, 50], [190, 119, 53], [215, 137, 65], [238, 159, 78], [251, 169, 92], [254, 180, 104]],
  [136, [4, 13, 28], [26, 18, 30], [61, 29, 37], [115, 61, 51], [157, 93, 47], [182, 111, 49], [198, 126, 57], [222, 141, 70], [248, 165, 84], [255, 177, 97], [255, 186, 110]]];
// the glow is a wide flat horizon fixed to the screen: colour rows measured at x = 300, bent by [frame, centre x, curvature]
const BEND = [[112, 960, 2.42], [116, 960, 2.4], [120, 955, 2.42], [124, 915, 2.5], [128, 797, 2.8], [132, 640, 3.3], [136, 575, 3.85], [140, 547, 4.12]];
const dockGlow = (f) => horizon([[0, 0, 7, 26], ...GLOW_Y.map((y, j) => [y, ...[0, 1, 2].map((n) => key(f, GLOW.map((r) => [r[0], r[j + 1][n]])))])], 300, ...keys(f, BEND));
export function dockScene(f) {
  const [cx, z] = keys(f, CAMX), cy = 537; dockGlow(f); g.save(); g.translate(cx, cy); g.scale(z, z);
  g.save(); g.translate(key(f, [[122, 926], [126, 894], [130, 890], [134, 902], [138, 918], [142, 928]]), 0); drawTote(); g.restore();
  const up = key(f, UPK), dn = key(f, DNK), w = 234, [h, tilt] = keys(f, ICON), fi = key(f, FIN), ge = key(f, GEAR);
  g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 24; rr(-w, -up, 2 * w, up + dn, 88); g.fillStyle = lin(0, -600, 0, 600, [0, '#7f98b0'], [.35, '#9fb2c2'], [.62, '#c6d0d4'], [1, '#f2f6f4']); g.fill(); if (f < 113) alpha(1 - seg(f, 111.2, 113), () => { g.fillStyle = '#66809e'; g.fill(); }); g.restore();
  g.save(); rr(-w + 1.5, -up + 1.5, 2 * w - 3, up + dn - 3, 87); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.stroke(); g.clip();
  if (f > 112.4) at(0, -fi, 1, () => needleIcon(152)); if (f > 113) at(0, ge, 1, () => dialIcon(152)); g.restore();
  g.save(); g.rotate(tilt); calvoraIcon(h, h * .4, 1 - seg(f, 112, 119) * .8, f < 112.2 ? key(f, SH) : -9); g.restore(); g.restore();
}
export function iconToDock(f) { // 110.6-112.6: the dark scene opens from behind the icon as a soft circle
  if (f < 110.4) { iconBg(f); icon(f); return; } const r = key(f, [[110.4, 0], [111, 430], [112, 1500], [112.8, 2600]]);
  iconBg(f); if (r > 0) DOCKLAYER(f, r); if (f < 112) icon(f);
}

const DOCKLAYER = (f, r) => layer(() => dockScene(f), () => { g.fillStyle = rad(960, 520, r, [0, '#000'], [.55, '#000'], [.8, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']); g.fillRect(0, 0, W, H); });
