// The cards a shop board is made of. Every card draws into its own box (w, h) with the corner at 0,0; c is the shop, i its number.
import { g, lin, rr, clip } from './kit.js';
import { PRODUCT, vignette, mix } from './products.js';
import { LOW } from './goods.js';
import { SET, sprig } from './sets.js';
const SERIF = ['Gloock', 'Italiana', 'YoungSerif', 'Damion', 'Poiret'];
export const face = (c) => (SERIF.includes(c.logo[0]) ? ['Gloock', 400] : ['Outfit', 700]);
export const say = (t, x, y, s, col, f = 'Inter', w = 500, al = 'left') => { g.font = `${w} ${s}px ${f}`; g.fillStyle = col; g.textAlign = al; g.fillText(t, x, y); g.textAlign = 'left'; };
const wrap = (t, w, s, f, wt) => { g.font = `${wt} ${s}px ${f}`; return t.split(' ').reduce((L, q) => { const u = L.length ? `${L[L.length - 1]} ${q}` : q; if (L.length && g.measureText(u).width <= w) L[L.length - 1] = u; else L.push(q); return L; }, []); };
export const para = (t, x, y, w, s, col, f = 'Inter', wt = 450, lead = 1.35) => { const L = wrap(t, w, s, f, wt); L.forEach((l, k) => say(l, x, y + k * s * lead, s, col, f, wt)); return y + L.length * s * lead; };
export const button = (t, x, y, s, bg, fg, outline) => { g.font = `600 ${s}px Inter`; const w = g.measureText(t).width + s * 2.2; rr(x, y, w, s * 2.3, s * .5, outline ? null : bg); if (outline) { g.strokeStyle = bg; g.lineWidth = s * .12; g.stroke(); } say(t, x + s * 1.1, y + s * 1.5, s, fg, 'Inter', 600); return w; };
const star = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? r * .42 : r; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.fill(); };
const stars = (x, y, r, c) => { for (let k = 0; k < 5; k++) star(x + k * r * 2.3 + r, y, r, c); };
const light = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) > 150; };
export const put = (p, x, y, h, c) => PRODUCT[p.kind](x, y, h * (LOW[p.kind] || 1), p.a, p.b, c.name.length > 9 || c.name.includes(' ') ? (c.name.replace(/ (?=.( |$))/g, '').split(' ')[0]).slice(0, 8) : c.name.replace('.', ''));
export const scene = (c, k, w, h, i) => SET[c.moods[k % 4]](w, h, c.set[k % 2], c.set[1 - k % 2], i * 7 + k * 3);
const nav = (c, w, h, dark) => { const col = dark ? '#ffffff' : c.text, [f, wt] = face(c); g.fillStyle = dark ? mix(c.text, -.15) : c.paper; g.fillRect(0, 0, w, h); ['Shop', 'Story', 'Journal'].forEach((t, k) => say(t, w * (.035 + k * .065), h * .62, h * .3, col)); say(c.name, w * .5, h * .67, h * .42, col, f, wt, 'center'); say('Search', w * .865, h * .62, h * .3, col, 'Inter', 500, 'right'); say('Bag (2)', w * .965, h * .62, h * .3, col, 'Inter', 600, 'right'); };
const group = (c, x, y, h) => { put(c.goods[1], x - h * .42, y - h * .09, h * .66, c); put(c.goods[2], x + h * .44, y - h * .07, h * .68, c); put(c.goods[0], x, y, h, c); };

export const CARD = {
  // full picture with the claim over it
  hero(c, i, w, h) {
    const top = h * .085; nav(c, w, top, i % 2 === 0); clip(0, top, w, h - top, () => { g.translate(0, top); const q = h - top, [f, wt] = face(c), pale = c.moods[0] === 'plain'; scene(c, 0, w, q, i); if (c.moods[0] === 'dust') put(c.goods[0], w * .6, q * 1.08, q * 1.08, c); else group(c, w * .7, q * .93, q * .74); vignette(w, q, .4);
      if (!pale) { g.fillStyle = lin(0, 0, w * .62, 0, [0, 'rgba(12,8,6,.62)'], [1, 'rgba(12,8,6,0)']); g.fillRect(0, 0, w * .62, q); } const col = pale ? c.text : '#ffffff', s = Math.min(q * .125, w * .062), y = q * .34; c.claim.forEach((t, k) => say(t, w * .05, y + k * s * 1.12, s, col, f, wt)); const e = para(c.sub, w * .052, y + c.claim.length * s * 1.12 - s * .2, w * .34, s * .32, col); button(c.cta, w * .052, e, s * .3, light(c.ink) ? c.ink : c.badge[2], light(c.ink) ? '#1c1814' : '#ffffff'); });
  },
  // words left, picture right
  split(c, i, w, h) {
    const top = h * .085, [f, wt] = face(c); nav(c, w, top, false); const x = w * .06, s = h * .1; stars(x, h * .235, h * .016, '#e0a02c'); say(`${(4.7 + (i % 3) / 10).toFixed(1)} from ${(1 + i % 4)},${204 + i * 37} orders`, x + h * .22, h * .25, h * .032, c.text); let y = h * .37; c.claim.forEach((t) => { say(t, x, y, s, c.text, f, wt); y += s * 1.1; }); y = para(c.sub, x, y - s * .25, w * .37, h * .036, mix(c.text, .2)) + h * .012;
    c.checks.forEach((t) => { tick(x, y, h * .02, c.badge[2]); say(t, x + h * .05, y + h * .012, h * .034, c.text); y += h * .055; }); button(c.cta, x, y, h * .036, c.text, c.paper);
    const px = w * .5, pw = w * .46, ph = h * .8; clip(px, h * .14, pw, ph, () => { g.translate(px, h * .14); scene(c, 0, pw, ph, i); put(c.goods[1], pw * .24, ph * .84, ph * .5, c); put(c.goods[0], pw * .58, ph * .94, ph * .84, c); vignette(pw, ph, .35); }, h * .03);
    g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 20; rr(w * .72, h * .09, w * .23, h * .15, h * .02, c.paper); g.restore(); stars(w * .735, h * .125, h * .012, '#e0a02c'); para(c.quote[0], w * .735, h * .165, w * .2, h * .026, c.text);
  },
  // one product, very close, cut by the frame
  close(c, i, w, h, k = 1) { scene(c, k, w, h, i); const p = c.goods[k % 4], low = LOW[p.kind] || 1; put(p, w * .5, h * (low < .8 ? .96 : 1.2), h * (low < .8 ? Math.min(1.3, .8 / low) : 1.22), c); vignette(w, h, .45); },
  // two big product cards with price
  duo(c, i, w, h, k = 0) {
    const [f, wt] = face(c), s = h * .075; say(c.title, w * .05, h * .13, Math.min(s, w * .9 / c.title.length * 1.9), c.text, f, wt);
    for (let n = 0; n < 2; n++) { const p = c.goods[(k + n) % 4], x = w * (.05 + n * .46), pw = w * .435, ph = h * .55; clip(x, h * .2, pw, ph, () => { g.translate(x, h * .2); g.fillStyle = lin(0, 0, pw, ph, [0, mix(p.a, .82)], [1, mix(p.a, .58)]); g.fillRect(0, 0, pw, ph); put(p, pw * .5, ph * .9, ph * .8, c); }, h * .03); say(p.label, x, h * .83, h * .05, c.text, f, wt); say(p.price, x, h * .9, h * .044, mix(c.text, .25)); button('Add', x + pw - h * .15, h * .79, h * .036, c.badge[2], '#ffffff'); }
  },
  // four small ones
  row(c, i, w, h) {
    const [f, wt] = face(c); say(c.title, w * .5, h * .125, Math.min(h * .078, w * .8 / c.title.length * 1.9), c.text, f, wt, 'center'); say(c.small, w * .5, h * .185, h * .035, mix(c.text, .3), 'Inter', 450, 'center');
    c.goods.forEach((p, n) => { const x = w * (.035 + n * .238), pw = w * .215; clip(x, h * .24, pw, h * .44, () => { g.translate(x, h * .24); g.fillStyle = lin(0, 0, pw, h * .44, [0, mix(p.a, .86)], [1, mix(p.a, .66)]); g.fillRect(0, 0, pw, h * .44); put(p, pw * .48, h * .41, h * .36, c); }, 12); say(p.label, x, h * .745, h * .041, c.text, 'Inter', 600); say(p.price, x, h * .795, h * .038, mix(c.text, .25)); button('Add to bag', x, h * .835, h * .029, c.text, n % 2 ? c.text : c.paper, n % 2); });
  },
  // a short story beside a picture
  story(c, i, w, h, k = 2) {
    const [f, wt] = face(c), pw = w * .4; clip(0, 0, pw, h, () => { scene(c, k, pw, h, i); put(c.goods[k % 4], pw * .5, h * .9, h * .68, c); vignette(pw, h, .35); }); let y = para(c.story[0], w * .46, h * .24, w * .48, h * .095, c.text, f, wt, 1.1); y = para(c.story[1], w * .46, y + h * .01, w * .46, h * .047, mix(c.text, .2)); button('Read on', w * .46, y + h * .01, h * .042, c.text, c.paper);
  },
  // coloured panel with one large number
  badge(c, i, w, h) { const col = c.badge[2]; g.fillStyle = lin(0, 0, w, h, [0, mix(col, .1)], [1, mix(col, -.16)]); g.fillRect(0, 0, w, h); const fg = light(col) ? '#2a1c08' : '#ffffff', s = Math.min(h * .46, w * .42); say(c.badge[0], w * .1, h * .52, s, fg, 'Outfit', 700); para(c.badge[1], w * .105, h * .68, w * .62, Math.min(h * .1, w * .08), fg, 'Inter', 600, 1.15); },
  quote(c, i, w, h) { const [f, wt] = face(c), s = Math.min(h * .1, w * .068); stars(w * .08, h * .17, s * .32, '#e0a02c'); const y = para(c.quote[0], w * .08, h * .36, w * .84, s, c.text, f, wt, 1.15); say(c.quote[1], w * .08, y + s * .1, s * .52, mix(c.text, .3)); },
  list(c, i, w, h, k = 0) { const [f, wt] = face(c); let y = para(k ? c.small : c.story[0], w * .08, h * .2, w * .84, Math.min(h * .1, w * .075), c.text, f, wt, 1.1) + h * .04; c.goods.forEach((p) => { say(p.label, w * .08, y, h * .05, c.text, 'Inter', 600); say(p.price, w * .92, y, h * .05, mix(c.text, .25), 'Inter', 500, 'right'); g.fillStyle = mix(c.text, .7); g.fillRect(w * .08, y + h * .028, w * .84, 1.5); y += h * .1; }); button('Full price list', w * .08, y - h * .02, h * .042, c.badge[2], '#ffffff'); },
  picture(c, i, w, h, k = 3) { scene(c, k, w, h, i); put(c.goods[(k + 1) % 4], w * .5, h * .92, h * .72, c); if (['leaves', 'wood', 'stone'].includes(c.moods[k % 4])) sprig(w * .93, h * 1.02, h * .5, -.5, '#4c6b35'); vignette(w, h, .4); },
  view(c, i, w, h, k = 0) { scene(c, k, w, h, i + 5); vignette(w, h, .3); const [f, wt] = face(c); say(c.small, w * .06, h * .9, Math.min(h * .075, w * .042), '#ffffff', f, wt); },
  // round picture and a tag line
  round(c, i, w, h) { const r = h * .36, [f, wt] = face(c); g.save(); g.beginPath(); g.arc(w * .3, h * .5, r, 0, 7); g.clip(); g.fillStyle = lin(0, 0, 0, h, [0, mix(c.badge[2], -.2)], [1, mix(c.badge[2], -.6)]); g.fillRect(0, 0, w * .7, h); put(c.goods[1], w * .3, h * .82, h * .6, c); g.restore(); let y = para(c.story[0], w * .58, h * .3, w * .38, h * .085, c.text, f, wt, 1.1); para(c.story[1], w * .58, y + h * .02, w * .36, h * .045, mix(c.text, .2)); },
  strip(c, i, w, h) { const q = c.strip || c.checks, [f, wt] = face(c); q.forEach((t, k) => { const x = w * (.06 + k * .92 / q.length); say(t, x, h * .62, h * .34, c.text, f, wt); g.fillStyle = c.badge[2]; g.fillRect(x - h * .28, h * .45, h * .12, h * .12); }); },
  join(c, i, w, h) { let y = para((c.join || c.story)[0], w * .08, h * .26, w * .84, Math.min(h * .14, w * .1), c.text, 'Outfit', 800, 1.08); y = para((c.join || c.story)[1], w * .08, y + h * .02, w * .8, Math.min(h * .08, w * .055), mix(c.text, .2)); button(c.join ? c.join[2] : 'Join', w * .08, y, Math.min(h * .075, w * .05), c.ink, '#26262a'); },
};
function tick(x, y, r, c) { g.fillStyle = c; g.beginPath(); g.arc(x + r, y, r, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = r * .32; g.beginPath(); g.moveTo(x + r * .55, y); g.lineTo(x + r * .9, y + r * .38); g.lineTo(x + r * 1.5, y - r * .4); g.stroke(); }
