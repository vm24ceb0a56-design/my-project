// Scene 4 (129-199): phone, watch and card side by side. Plain shop-display pieces hold them: a stand, a cylinder cushion and a slim clip.
import { g, W, H, key, at, rect, img, mesh, sprite, blur, box, rr, clip, lin, rad, poly, glow, txt, F, disc, line, blob } from './kit.js';
import { mark, PAL } from './brand.js';
import { phone, cardArt } from './mock.js';
import { T } from './timing.js';
const R = 2; const P = []; const PX = [0, 430, 851], PW = [430, 421, 429];
function phonePanel() {
  img(mesh(['77ebe6 7eeae7 8cebea 9aece9 a2ece9 aaedeb', '87eae8 96eae9 a6ebed b0ebea bdedec c9edea', '9bebe9 adeceb c0eeec cdeeed daefee e3efec', 'b2eaea c0ecea d2eeec dfefee e7efee ecefed', 'c6eceb d2edec dfeeed e7eeee edefee efefed', 'd9eded e1efee e7efee ecefee eeefee efefed', 'e5edee eaefef ecefef eeefee efefee efefed', 'f0f2f1 f0f2f1 f0f2f1 f0f1f0 f0f1f0 f0f0ef']), 0, 0, 430, 720);
  // display stand: a dark back plate and a solid base block, square edges throughout
  const plate = [[262, 300], [392, 300], [414, 640], [262, 640]], base = [[120, 640], [430, 560], [430, 740], [120, 740]];
  blur(18, () => { poly(plate.map(([x, y]) => [x + 10, y + 16]), 'rgba(40,70,90,.34)'); poly([[70, 676], [440, 590], [440, 750], [70, 750]], 'rgba(40,70,90,.30)'); rr(112, 160, 226, 480, 34); g.fillStyle = 'rgba(20,80,92,.40)'; g.fill(); });
  poly(plate, lin(328, 0, 412, 0, [0, '#0d0f1b'], [.55, '#2a2c3d'], [.93, '#3c3f53'], [1, '#6d7187'])); poly([[262, 300], [392, 300], [392.4, 305], [262, 305]], '#8d92a6');
  poly(plate, lin(0, 420, 0, 640, [0, 'rgba(14,14,26,0)'], [1, 'rgba(14,14,26,.85)']));
  poly([[120, 640], [430, 566], [430, 612], [120, 690]], lin(120, 0, 430, 0, [0, '#3d4054'], [.5, '#2b2d3e'], [1, '#1b1c2b'])); poly([[120, 690], [430, 612], [430, 740], [120, 740]], lin(0, 612, 0, 730, [0, '#141522'], [1, '#0b0b16'])); line(120, 690, 430, 612, 'rgba(150,158,184,.55)', 1.2);
  phone(107, 128, 223);
}
function watchPanel() {
  g.translate(-430, 0);
  img(mesh(['f0f4f1 f2f4f3 f3f3f1 f2f4f3', 'f1f1ef f1f1ef f3f3f1 f3f3f1', 'efefed efefed efefed efefed', 'eef2f1 f0f2f1 f0f2f1 f0f2f1']), 430, 0, 421, 720);
  // cylinder cushion on its side: grey cloth between two dark end collars with crisp edges
  const A = -.49, RR = 152; // axis angle and radius; local x runs along the axis, the watch sits near 0
  const tube = (x0, x1) => { g.beginPath(); g.moveTo(x0, -RR); g.lineTo(x1, -RR); g.ellipse(x1, 0, 34, RR, 0, -Math.PI / 2, Math.PI / 2); g.lineTo(x0, RR); g.ellipse(x0, 0, 34, RR, 0, Math.PI / 2, -Math.PI / 2, true); g.closePath(); };
  blur(16, () => at(632, 372, 1, () => { tube(-330, 330); g.fillStyle = 'rgba(60,62,90,.24)'; g.fill(); }, A));
  at(626, 334, 1, () => {
    tube(-330, 330); g.fillStyle = lin(0, -RR, 0, RR, [0, '#5a5d6e'], [.07, '#a3a6b6'], [.2, '#dfe1ea'], [.36, '#f4f5f9'], [.52, '#e9ebf1'], [.68, '#bfc2cf'], [.85, '#7b7e90'], [1, '#34364a']); g.fill();
    g.save(); tube(-330, 330); g.clip(); for (let x = -330; x < 330; x += 5) { g.strokeStyle = 'rgba(70,74,96,.055)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, 0, 34, RR, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); } g.restore();
    const collar = lin(0, -RR, 0, RR, [0, '#0d0e19'], [.22, '#33364a'], [.36, '#44485e'], [.6, '#1f2132'], [1, '#090911']);
    [[172, 330], [-360, -196]].forEach(([a, b]) => { blur(5, () => { g.strokeStyle = 'rgba(30,32,52,.5)'; g.lineWidth = 8; g.beginPath(); g.ellipse(a < 0 ? b : a, 0, 34, RR - 3, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); }); tube(a, b); g.fillStyle = collar; g.fill(); });
    g.strokeStyle = 'rgba(150,156,182,.6)'; g.lineWidth = 1.3; [172, -196].forEach((x) => { g.beginPath(); g.ellipse(x, 0, 34, RR, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); });
  }, A);
  // strap: two dark bands that hug the roll
  const strap = lin(480, 230, 740, 500, [0, '#0f161d'], [.5, '#23303b'], [1, '#091016']);
  blob([[486, 262], [500, 232], [560, 212], [590, 210], [640, 236], [560, 320], [500, 300], [486, 284]], strap);
  blob([[600, 430], [650, 420], [724, 372], [730, 410], [734, 490], [726, 512], [660, 534], [640, 530], [634, 500], [610, 450]], strap);
  at(615, 326, 1, () => {
    blur(9, () => { rr(-92, -96, 192, 206, 52); g.fillStyle = 'rgba(20,13,41,.5)'; g.fill(); });
    box(92, -62, 11, 34, 5, '#29333d'); box(-96, -104, 192, 208, 54, '#091119'); rr(-94.5, -102.5, 189, 205, 52); g.strokeStyle = 'rgba(124,186,222,.45)'; g.lineWidth = 1.4; g.stroke();
    const scr = () => rr(-88, -96, 176, 192, 46); scr(); g.fillStyle = lin(-88, 0, 88, 0, [0, '#049eeb'], [.35, '#02b5ea'], [.8, '#019eea'], [1, '#0080f0']); g.fill();
    clip(scr, () => { blur(5, () => { scr(); g.strokeStyle = '#0058f1'; g.lineWidth = 13; g.stroke(); }); });
    box(-66, -74, 54, 54, 12, '#f7fbfc'); mark(-39, -47, 21, '#03a9e2', '#0458e9'); txt('1m ago', 64, -55, F(600, 9.5), '#d6f3fc', 0, 'right');
    txt('Ferrowick', -66, 6, F(700, 14.5), '#f3fbff'); txt('Your pay has arrived.', -66, 23, F(500, 12.4), '#e0f6fc'); box(-68, 42, 136, 34, 13, 'rgba(0,100,195,.55)'); txt('Dismiss', 0, 64, F(600, 13), '#e9f9ff', 0, 'center');
  }, -.42);
}
const cardBack = () => mesh(['000c3b 020a47 010a49 000a48 000d48 010b50', '001172 021787 021c88 011b83 011982 001780', '0227b2 0127bb 0124bd 0024be 0022ba 0021b9', '0031d5 0133da 0031d8 0031d6 012fd6 0134d6', '0141f0 0244e7 014dee 0144f1 0043f0 0144ef', '015cef 0161ed 0165ef 0163f1 025df4 0169f5', '08a4ee 06a2ed 04a2ee 04a3ef 03a7f1 03b1ee', '4ae4e8 3edbe7 36d6e9 30d6e9 2cd8e9 28dae9', '9cefe9 95eee9 95ede9 8feee9 80eee9 72ede9', 'cdede9 c9ede9 c6ede9 bdeee8 acedec 9eeeec', 'e1f0ec e3f0ee e0efec d5efee cbefec bdefed', 'e4f2ef e4f2ef dff2f0 dbf1ee cef0ed a3e6e7']);
function cardPanel() {
  g.translate(-851, 0);
  // slim dark clip on an angular arm, in silhouette and lit from behind
  const arm = [[830, 430], [936, 352], [966, 352], [966, 414], [900, 494], [830, 640]], jaw = () => { rr(934, 322, 34, 112, 5); };
  const sil = () => { g.beginPath(); arm.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); }, INKY = lin(850, 340, 980, 560, [0, '#000a20'], [.6, '#000b25'], [1, '#00143c']);
  blur(10, () => { g.strokeStyle = 'rgba(0,140,255,.6)'; g.lineWidth = 7; sil(); g.stroke(); jaw(); g.stroke(); }); sil(); g.fillStyle = INKY; g.fill();
  g.save(); sil(); g.clip(); blur(1.1, () => { sil(); g.strokeStyle = 'rgba(20,150,255,.8)'; g.lineWidth = 2.6; g.stroke(); }); g.restore();
  blur(5, () => { rr(964, 312, 258, 146, 10); g.fillStyle = 'rgba(0,22,93,.4)'; g.fill(); });
  cardArt(953, 296, 275, 161, ['#06bfed', '#004af2', '#0062f3', '#0598ed', '#0028f7'], 9); rr(953.5, 296.5, 274, 160, 9); g.strokeStyle = 'rgba(111,212,255,.55)'; g.lineWidth = 1; g.stroke();
  // the clip closes over the card's left edge
  jaw(); g.fillStyle = INKY; g.fill(); g.strokeStyle = 'rgba(40,160,255,.7)'; g.lineWidth = 1.2; g.stroke(); line(951, 330, 951, 426, 'rgba(40,130,230,.35)', 1);
}
export const buildPanels = () => { P.push(sprite(PW[0], H, R, phonePanel), sprite(PW[1], H, R, watchPanel), sprite(PW[2], H, R, cardPanel), cardBack()); };
export function panels(f) {
  const z = key(f, T.p2Zoom), top = [key(f, T.p2Left), key(f, T.p2Mid), key(f, T.p2Right)], dark = key(f, T.p2Dark);
  if (dark < H) rect(0, dark, W, H - dark, '#000719');
  P.slice(0, 3).forEach((p, i) => { if (top[i] >= H) return; g.save(); g.beginPath(); g.rect(PX[i], top[i], PW[i], H); g.clip(); g.translate(PX[i] + PW[i] / 2, (i === 1 ? key(f, T.p2MidC) : top[i]) + H / 2); g.scale(z, z); if (i === 2) { const d = key(f, T.cardBackY), b = P[3]; g.drawImage(b, 0, 0, b.width, 1, -PW[2] / 2, -H / 2, PW[2], d + 1); img(b, -PW[2] / 2, -H / 2 + d, PW[2], H); } img(p, -PW[i] / 2, -H / 2, PW[i], H); g.restore(); });
}
