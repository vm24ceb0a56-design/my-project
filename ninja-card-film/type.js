// Scene 7 (286-331): type specimen. Letters rise in order, weights follow, the alphabet types itself, "Aa" eases down in size.
import { g, W, H, key, seg, alpha, img, mesh, txt, F, width, lin, oCub, at, rect, mix, cl, canvas } from './kit.js';
import { T } from './timing.js';
let paper; const NAME = 'Albert Sans', FS = 121; let NX, NS;
export const buildType = () => { paper = mesh(['f1f3f2 f1f2f2 f1f1ef f3f2f0', 'eff1f0 eff1f0 efefed efefed', 'ecf0ef eef0ef efefed efefed', 'eef1f3 edf0ef eef0ed efefed']); NS = FS * 648 / width(NAME, F(500, FS), -2); NX = [...NAME].map((_, i) => 73 + width(NAME.slice(0, i), F(500, NS), -2 * NS / FS)); };
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', B = 'abcdefghijklmnopqrstuvwxyz 0123456789 ?!@&#';
export function specimen(f) {
  img(paper);
  const mono = '600 8.4px "JetBrains Mono"'; alpha(seg(f, 296, 300) * .5, () => txt('PRIMARY TYPEFACE', 68, 71.5, mono, '#285369', 1.6));
  [...NAME].forEach((c, i) => { const k = seg(f, T.nameAt[0] + i * T.nameAt[1], T.nameAt[0] + i * T.nameAt[1] + 6.5), e = oCub(k); if (k > 0) alpha(Math.min(1, k * 1.5), () => txt(c, NX[i], 208 + 44 * (1 - e), F(500, NS), mix('#7d93b6', '#14181f', cl((k - .3) / .7)), 0)); });
  ['Light', 'Regular', 'Medium', 'Bold'].forEach((s, i) => { const k = seg(f, T.weightAt[i], T.weightAt[i] + 3.2); alpha(k, () => txt(s, [68, 157, 273, 393][i], 297 + 9 * (1 - oCub(k)), F([300, 400, 500, 700][i], 20.5), ['#586e81', '#4e647b', '#40556d', '#222c46'][i], .3)); });
  // big Aa, anchored at its top right; it cools from cyan to blue while the sheet rises
  const d = key(f, T.aaBlue), s = key(f, T.aaS), a = width('Aa', F(500, 370), -5); g.save(); g.translate(1191, 141); g.scale(s, s);
  txt('Aa', -a + 8, 258, F(500, 370), lin(-430, 260, 0, 0, [0, mix('#00e7e4', '#01a7ef', d)], [.55, mix('#02e1e1', '#007bf0', d)], [1, mix('#03bee3', '#015cf3', d)]), -5); g.restore();
  // typed alphabet: one line until the lowercase word no longer fits, then it wraps
  const n = T.typeOn[1] * (f - T.typeOn[0]), fs = F(400, 19.4), ls = 1.15; if (n <= 0) return;
  const run = (str, x, y, from) => { const m = n - from; if (m <= 0) return x; const q = Math.min(str.length, Math.floor(m)); txt(str.slice(0, q), x, y, fs, '#7287a1', ls); const w = width(str.slice(0, q), fs, ls); if (q < str.length) alpha(m - q, () => txt(str[q], x + w, y, fs, '#9dafc1', ls)); return x + w; };
  const wrap = f >= T.wrapAt, y1 = wrap ? 594 : 627, x = run(A, 67, y1, 0); if (n > 27) run(B, wrap ? 67 : x + 9, 627, 27);
}
// Light of the rising sheet on the paper, from its edges inwards: a multiply layer (white = untouched paper) on a coarse grid at each of the frames T.paperLit
const LIT = [['ffffff ffffff'], ['dffaf9 f4fefc fefffe fffffe fffffe fffffe fffffe fffffe f4fffc', 'e9fcfb fcfefe ffffff ffffff ffffff ffffff ffffff fffffe fbfffe', 'f4fdfc fdfffe ffffff ffffff ffffff ffffff ffffff ffffff feffff'],
  ['b2e9f6 c4f7f8 d6fbf9 e8fcfb f4fffd f8fffe f6fffd ebfdfd d7f9fa', 'c2f3f8 daf9ff f1fffe ffffff ffffff fffffc fffffd fffefc f4fdfe', 'd0f9f9 e8fdfd fdffff fdfeff fdfffd fffdfd fffefc fefefc f6fefe', 'dafaf9 f6fffd ffffff ffffff ffffff ffffff ffffff fffffd f8fefc', 'e3fbf9 f8fdfd ffffff ffffff ffffff ffffff ffffff ffffff f9fefc'],
  ['8bb7e6 8fc1ee 96ccf0 9ed3ee a6ddef ace3f0 a9e1ef a2d9ee 99d0f0', '94c0f2 9bcdf2 b3e3f6 c0f4fe d3f8fb d1f9fc cef9fa c2f7f8 afe7f1', '98ccf2 a6dff3 bcf6f7 cdfaf9 dafafb defafd d9fafa d0f9f9 bff2f6', '9ed7f2 aeeaf4 cbfaf9 ddf9fa e7fcfb ebfbfb ebfafa e2f9f7 d2f6f8', 'a0d9f3 b2f0f3 cbfaf9 e2fafa e9fbfb f0fafb eefafb e4f9f8 d5f8fa'],
  ['75a4d0 7baad5 7fb0da 85b5df 89bce4 8abde5 88bce3 85b6df 7dafd9', '78a8d7 85b2e7 8dbde7 92c8eb 9bceeb 98d2eb 94d0eb 92cbec 87bfe8', '7bb0e9 85baeb 8cc4ee 90cfeb 99d6eb 99dbeb 98d7eb 8ed2ef 8ac3ea'],
  ['6799c8 6c9fd1 70a5d0 74acd6 79b0df 78b3e2 79b2dd 75acd8 6ca4d3', '6ba1d1 70a5d7 74aad4 77b0da 7db4e3 7cb8e6 7db7e1 79b0dd 70a9d8']];
let lit; const mixer = canvas(480, 270).getContext('2d');
export const buildLight = () => { lit = LIT.map((rows) => mesh(rows)); };
export function specimenBack(f) { // shrinking behind the cyan sheet, tinted by its light
  const s = key(f, T.p4Scale), K = T.paperLit; if (s >= .9999) return specimen(f);
  const i = Math.max(0, Math.min(K.length - 2, Math.floor(f - K[0]))), k = cl(f - K[i]);
  mixer.globalAlpha = 1; mixer.drawImage(lit[i], 0, 0); mixer.globalAlpha = k; mixer.drawImage(lit[i + 1], 0, 0);
  rect(0, 0, W, H, '#00000d'); at(640, 372, s, () => { g.beginPath(); g.rect(-640, -372, W, H); g.clip(); g.translate(-640, -372); specimen(f); if (f > K[0]) { g.globalCompositeOperation = 'multiply'; img(mixer.canvas); g.globalCompositeOperation = 'source-over'; } });
}
