// node contrast.mjs '#5b5bf0' '#ffffff'  -> text contrast on the base colour and on the lighter top (86% colour + 14% white, oklab)
const [btn, ink = '#ffffff'] = process.argv.slice(2);
const HEX = /^#[0-9a-f]{6}$/i;
if (!HEX.test(btn ?? '') || !HEX.test(ink)) { console.error("usage: node contrast.mjs '#rrggbb' '#rrggbb'"); process.exit(2); }
const linear = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
const toLab = ([r, g, b]) => {
  const [l, m, s] = [[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]].map(([x, y, z]) => Math.cbrt(x * r + y * g + z * b));
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s];
};
const toLinear = ([L, a, b]) => {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map((c) => Math.min(1, Math.max(0, c)));
};
const lum = ([r, g, b]) => .2126 * r + .7152 * g + .0722 * b;
const ratio = (p, q) => { const [hi, lo] = [lum(p), lum(q)].sort((x, y) => y - x); return (hi + .05) / (lo + .05); };
const base = linear(btn), white = toLab([1, 1, 1]), top = toLinear(toLab(base).map((c, i) => c * .86 + white[i] * .14)), text = linear(ink);
const worst = Math.min(ratio(base, text), ratio(top, text));
console.log(`base ${ratio(base, text).toFixed(2)}  top ${ratio(top, text).toFixed(2)}  ${worst >= 4.5 ? 'OK for any text' : worst >= 3 ? 'only for large text (24px, or 19px bold)' : 'TOO WEAK'}`);
process.exit(worst >= 3 ? 0 : 1);
