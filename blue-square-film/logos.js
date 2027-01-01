// Fourteen invented client marks. Each is drawn in the box measured in the reference, so the square lands where its full stop belongs.
import { g, LIGHT, rr } from './kit.js';
import { set, line } from './type.js';
const F = {}; // lines are set on first use, when the fonts are ready
const T = (k, text, o, y) => { F[k] ||= set(text, { track: 0, ...o }); line(F[k], y); return F[k]; };
const skewed = (x, y, k, fn) => { g.save(); g.transform(1, 0, k, 1, -k * y, 0); fn(x); g.restore(); };
const poly = (...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const cut = (fn) => { g.save(); g.fillStyle = g.strokeStyle = LIGHT; fn(); g.restore(); };
const petal = (x, y, r, a, w) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, -r * .55, 0, -r); g.quadraticCurveTo(-w, -r * .55, 0, 0); g.fill(); g.restore(); };

function moKo() { // didone over a heavy geometric sans
  T('a', 'dn', { size: 122, weight: 400, fam: 'DMSerif', x0: 274, x1: 406 }, 590); T('b', 'KO', { size: 128, weight: 800, fam: 'Outfit', x0: 275, x1: 446 }, 692);
}
function cobaltBadger() {
  T('c', 'COBALT', { size: 57, weight: 800, fam: 'Archivo', x0: 161, x1: 513 }, 560);
  skewed(0, 653, -.16, () => T('d', 'BADGER', { size: 114, weight: 900, fam: 'Archivo', x0: 136, x1: 534 }, 653));
  cut(() => { for (let i = 0; i < 3; i++) poly([143 + i * 15, 570], [150 + i * 15, 570], [136 + i * 14, 618 - i * 7]); }); // three claw marks
}
function ripple() { // concentric waves in a disc, name around it
  const x = 361, y = 584.8, r = 71; g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.lineWidth = 9.2;
  for (let k = -9; k < 13; k++) { g.beginPath(); for (let i = -80; i <= 80; i += 3) { const v = k * 16 + 17 * Math.sin(i * .045 + k * .32) + 9 * Math.sin(i * .021 - k * .55); i > -80 ? g.lineTo(x + i, y + v) : g.moveTo(x + i, y + v); } g.stroke(); }
  g.restore();
  const arc = (s, a0, a1, flip) => [...s].forEach((ch, i) => {
    const a = (a0 + (a1 - a0) * i / (s.length - 1)) * Math.PI / 180, R = flip ? 106.5 : 96.5; g.save(); g.translate(x + R * Math.cos(a), y + R * Math.sin(a)); g.rotate(a + (flip ? -1 : 1) * Math.PI / 2);
    g.font = '700 16px Outfit'; g.textAlign = 'center'; g.fillText(ch, 0, 0); g.textAlign = 'left'; g.restore();
  });
  arc('THE RIPPLE', -157, -22); arc('COLLECTIVE', 157, 22, true); g.beginPath(); g.arc(x - 99, y, 4, 0, 7); g.fill();
}
function turnip() { g.lineJoin = 'round'; g.lineWidth = 5.5; F.e ||= set('TURNIP DAYS', { size: 57, weight: 900, fam: 'Outfit', x0: 115, x1: 585, track: 0 }); g.font = F.e.f; for (const l of F.e.L) g.strokeText(l.ch, l.x, 607); line(F.e, 607); }
function vilori(jump) { // jump > 0 once the square has moved from the first i to the second
  const t = T('f', 'Vırnolı', { size: 127, weight: 400, fam: 'Garamond', x0: 112, x1: 482 }, 632), dot = (l, x) => { g.beginPath(); g.arc(x, 547.6, 7.2, 0, 7); g.fill(); };
  if (jump > 1.1) dot(t.L[1], 203.4); else if (jump < 0) dot(t.L[6], 464.7);
  const x = 575, y = 578; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 31, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); g.lineWidth = 1.8; // a windmill wheel on its stand
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 31 * Math.cos(a), y + 31 * Math.sin(a)); g.stroke(); }
  g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, y); g.lineTo(535, 632); g.moveTo(x, y); g.lineTo(590, 632); g.moveTo(526, 632); g.lineTo(604, 632); g.moveTo(552, 610); g.lineTo(584, 610); g.stroke();
}
function plumht() { // heavy grotesque with one slanted letter
  const o = { size: 121, weight: 900, fam: 'Archivo' }; T('g', 'Bloom', { ...o, x0: 113, x1: 446 }, 624); T('h', 't', { ...o, x0: 514, x1: undefined }, 624); skewed(0, 624, -.2, () => T('i', 'h', { ...o, x0: 442 }, 624));
}
function orleve() { T('j', 'ORLÈVE', { size: 104, weight: 200, fam: 'Outfit', x0: 127, x1: 573 }, 612); T('k', 'JEWELRY', { size: 27, weight: 400, fam: 'Outfit', x0: 211, x1: 486 }, 652); }
function strydon() {
  skewed(0, 611, -.24, () => { T('l', 'STRYDON', { size: 72, weight: 500, fam: 'Tektur', x0: 184, x1: 573 }, 611); g.save(); g.lineWidth = 3; g.lineJoin = 'round'; for (const l of F.l.L) g.strokeText(l.ch, l.x, 611); g.restore();
    rr(110, 553, 68, 16, [9, 2, 2, 9]); g.fill(); rr(110, 577, 55, 16, [9, 2, 2, 9]); g.fill(); rr(110, 601, 38, 16, [9, 2, 2, 9]); g.fill(); });
  g.lineWidth = 2.2; g.beginPath(); g.arc(597, 559, 8.4, 0, 7); g.stroke(); T('m', 'R', { size: 11.5, weight: 700, fam: 'Outfit', x0: 593.6 }, 563);
}
function tk() { const o = { size: 205, weight: 400, fam: 'YoungSerif' }; T('n', 'T', { ...o, size: 214, x0: 226 }, 633);
  g.save(); g.translate(335, 0); g.scale(.8, 1); g.translate(-330, 0);
  cut(() => { g.lineWidth = 9; g.lineJoin = 'round'; F.p ||= set('K', { size: 196, weight: 400, fam: 'YoungSerif', x0: 330 }); g.font = F.p.f; g.strokeText('K', F.p.L[0].x, 694); }); T('p', 'K', {}, 694); g.restore(); }
function amulet() { T('q', 'AMULET', { size: 64, weight: 700, fam: 'Crimson', x0: 111, x1: 577 }, 607.5); }
function nurtured() {
  T('r', 'nurtured', { size: 97, weight: 600, fam: 'Outfit', x0: 144, x1: 552 }, 600); T('s', 'Living', { size: 74, weight: 400, fam: 'Damion', x0: 268, x1: 426 }, 652);
  for (const [a, r, w] of [[0, 38, 13], [-.75, 31, 11], [.75, 31, 11]]) petal(231, 546, r, a, w); // sprig over the u
}
function novaLinden() { T('t', 'NOVA LINDEN', { size: 55, weight: 900, fam: 'ArchivoX', x0: 108, x1: 590 }, 607); }
function tamsen() { T('u', 'TAMSEN', { size: 92, weight: 400, fam: 'Bevan', x0: 112, x1: 583 }, 624); }
function ellyn() { T('v', 'ELLYN', { size: 124, weight: 700, fam: 'Garamond', x0: 109, x1: 561 }, 627); }

export const MARKS = [[moKo, 'Dn. Ko'], [cobaltBadger, 'Cobalt Badger'], [ripple, 'The Ripple Collective'], [turnip, 'Turnip Days'], [vilori, 'Virnoli'], [plumht, 'Bloomht'], [orleve, 'Orlève Jewelry'],
  [strydon, 'Strydon'], [tk, 'T. Kade'], [amulet, 'Amulet'], [nurtured, 'Nurtured Living'], [novaLinden, 'Nova Linden'], [tamsen, 'Tamsen'], [ellyn, 'Ellyn']].map(([draw, label]) => ({ draw, label }));
