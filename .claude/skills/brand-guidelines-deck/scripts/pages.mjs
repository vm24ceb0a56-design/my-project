// The fourteen pages. Each returns { slug, title, note, body }; body sits in the panel area, 1138 x 1007.
import { contrast, esc, rgbText, pattern, photoInPattern } from './kit.mjs';
import { sign, phone, canopy, billboard, sweater, cap, tote } from './mockups.mjs';
export const PW = 1138, PH = 1007, GAP = 23;
const HALF = (PH - GAP) / 2, QUART = (PW - GAP) / 2;
const panel = (bg, w, h, html = '', cls = '') => `<div class="panel ${cls}" style="background:${bg};width:${w}px;height:${h}px">${html}</div>`;
const lines = (a) => a.map(esc).join('<br>');
const photo = (src, w, h, i) => (src ? `<div class="panel" style="width:${w}px;height:${h}px;background:url(${src}) center/cover"></div>` : `<div class="panel ph" style="width:${w}px;height:${h}px"><b>Photo ${i}</b>to be supplied</div>`);

export function pages(brand, L) {
  const { light, accent, dark, black } = brand.colors, C = [light, accent, dark, black], ink = L.ink, P = brand.photos, c = brand.copy, mist = light.hex, f = brand.typeface;
  const clear = (svg, w, h) => { const q = h / 4, bar = `width:${q}px;height:${q}px`; return `<div class="clear" style="padding:${q}px"><i style="${bar};left:0;top:0">1/4</i><i style="${bar};right:0;bottom:0">1/4</i><div style="width:${w}px;height:${h}px">${svg}</div></div>`; };
  const post = (html, bg) => `<div class="post"><div class="who"><span style="background:${black.hex}">${L.mark(accent.hex, 15)}</span>${esc(brand.name)}</div><div class="art" style="background:${bg}">${html}</div><div class="like"><svg width="24" height="22" viewBox="0 0 24 22"><path d="M12 21C4 15 1 11 1 6.500A5.500 5.500 0 0 1 12 4.500 5.500 5.500 0 0 1 23 6.500C23 11 20 15 12 21Z" fill="${accent.hex}" stroke="${black.hex}" stroke-width="1.500"/></svg></div></div>`;
  const banner = (w, h, x, lineW) => { const lh = 20, pw = w - x - Math.max(lh * L.ratio, lineW) - 24 - 28; return `<div style="position:relative;width:${w}px;height:${h}px;background:${dark.hex};overflow:hidden"><div style="position:absolute;left:${x}px;top:12%">${photoInPattern(brand, P[1] ?? '', pw, h * .76)}</div><div style="position:absolute;right:24px;top:20px">${L.logo(ink(dark.hex), lh)}</div><p class="tag" style="color:${light.hex}">${lines(c.headline)}</p></div>`; };
  const person = brand.person ?? { name: ["First", "Last"], role: "Role", email: "name@" + brand.url, phone: "Phone" };
  return [
    { slug: 'primary-logo', title: ['Primary', 'Logo'], note: 'The primary logo joins the symbol and the name. Use it first, wherever there is room for both.',
      body: panel(mist, PW, HALF, L.logo(ink(mist), 92), 'mid') + panel(dark.hex, PW, HALF, L.logo(ink(dark.hex), 92), 'mid') },
    { slug: 'logomark', title: ['Logomark'], note: 'The symbol stands alone where the name is already known or space is tight: app icons, profile pictures, stamps.',
      body: C.map((k) => panel(k.hex, QUART, HALF, L.mark(k === black ? light.hex : ink(k.hex), Math.min(210, 330 / L.markRatio)), 'mid')).join('') },
    { slug: 'clearspace', title: ['Logo', 'Clearspace'], note: 'Keep one quarter of the logo’s height free on every side. No text, edges or other graphics may enter this area.',
      body: panel(mist, PW, PH, clear(L.logo(ink('#ffffff'), 108), 108 * L.ratio, 108) + clear(L.mark(ink('#ffffff'), 150), 150 * L.markRatio, 150), 'mid stack') },
    { slug: 'typeface', title: ['Primary', 'Typeface'], note: `${f.name} carries every message, from headlines to small print, so the brand always sounds like itself.`,
      body: panel(mist, PW, PH, `<div class="face"><h2>${f.name.split(' ').map(esc).join('<br>')}</h2><p class="weights">${f.weights.map((w) => `<span style="font-weight:${w.weight}">${esc(w.name)}</span>`).join('')}</p><p class="glyphs">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789?!()[]@&amp;</p></div>`) },
    { slug: 'type-hierarchy', title: ['Typeface', 'Hierarchy'], note: 'Size does the work, not decoration. Larger text is set tighter; small text gets normal spacing.',
      body: panel(mist, PW, PH, `<table class="scale">${f.scale.map((s) => `<tr><td style="font-size:${s.px}px;letter-spacing:${s.tracking}em;font-weight:${s.weight ?? 500}">${esc(s.name)}</td><td>${s.px} px | ${+(s.tracking * 100).toFixed(1)}%</td></tr>`).join('')}</table>`) },
    { slug: 'color-palette', title: ['Color', 'Palette'], note: 'Four colors, always these values. The accent earns attention because it is used sparingly.',
      body: `<div class="panel swatches" style="width:${PW}px;height:${PH}px">${C.map((k) => `<div style="background:${k.hex};color:${contrast(k.hex, '#ffffff') > contrast(k.hex, '#0a0a0a') ? '#ffffff' : '#0a0a0a'}"><b>${esc(k.name)}</b>RGB ${rgbText(k.hex)}<br>${k.hex.toUpperCase()}</div>`).join('')}</div>` },
    { slug: 'brand-imagery', title: ['Brand', 'Imagery'], note: esc(c.imagery), body: `<div class="mosaic">${[[0, 0, 372, 494], [395, 0, 361, 235], [395, 258, 361, 236], [779, 0, 359, 494], [0, 517, 756, 490], [779, 517, 359, 490]].map(([x, y, w, h], i) => `<div style="left:${x}px;top:${y}px">${photo(P[i], w, h, i + 1)}</div>`).join('')}</div>` },
    { slug: 'graphic-patterns', title: ['Graphic', 'Patterns'], note: 'One piece of the symbol, repeated and stretched. Use it as a surface, a frame for photos, or a cropped detail.',
      body: panel(black.hex, PW, PH, pattern(brand, PW - 90, PH - 120, accent.hex), 'mid') },
    { slug: 'social-posts', title: ['Social Media', 'Creatives'], note: 'Every post uses the same parts: one photo or one color, one short line, one logo.',
      body: panel(mist, PW, PH, post(`<div class="full" style="background:url(${P[0] ?? ''}) center/cover ${dark.hex}"></div><div class="full" style="background:linear-gradient(${dark.hex}cc,transparent 55%)"></div><div style="position:absolute;left:0;bottom:-2px;opacity:.94">${pattern(brand, 304, 110, accent.hex)}</div><p class="t1" style="color:${light.hex}">${lines(c.posts[0])}</p>`, dark.hex)
        + post(`<div style="position:absolute;left:18px;top:22px">${photoInPattern(brand, P[4] ?? '', 268, 200)}</div><p class="t2" style="color:${light.hex}">${lines(c.posts[1])}</p><div style="position:absolute;left:18px;bottom:20px">${L.logo(ink(dark.hex), 16)}</div>`, dark.hex)
        + post(`<p class="big" style="color:${ink(accent.hex)}">${esc(c.big)}</p><p class="t2" style="color:${ink(accent.hex)}">${lines(c.posts[2])}</p>`, accent.hex), 'mid posts') },
    { slug: 'page-banners', title: ['Social Media', 'Page Banners'], note: 'Profile and banner are read together. Keep the logo and the line on the right, clear of the profile picture.',
      body: panel(mist, PW, PH, `<div class="profile" style="left:100px;top:160px;width:780px;height:462px">${banner(780, 132, 160, 180)}<span class="pic" style="background:${accent.hex};left:26px;top:72px">${L.mark(ink(accent.hex), 40)}</span><h3 style="margin-top:62px">${esc(brand.name)}</h3><p>${esc(c.tagline)}</p><p class="pills"><b style="background:${black.hex};color:#fff">Follow</b><b>Message</b><b>More</b></p><p class="tabs"><b>Home</b>About<span>Posts</span><span>Jobs</span><span>People</span></p></div>
        <div class="profile" style="left:672px;top:384px;width:404px;height:470px">${banner(404, 228, 26, 180)}<span class="pic round" style="background:${accent.hex};left:30px;top:182px">${L.mark(ink(accent.hex), 34)}</span><p class="pills" style="position:absolute;right:26px;top:236px;margin:0"><b style="background:${black.hex};color:#fff">Follow</b></p><h3 style="margin-top:78px">${esc(brand.name)}</h3><p class="dim">${esc(c.handle)}</p><p>${esc(c.tagline)}</p></div>`, 'rel') },
    { slug: 'mockups', title: ['Brand', 'Mockups'], note: 'The logo on real things: a street sign, a phone, a building. Check here that it survives angle, light and distance.',
      body: panel(mist, 634, HALF, sign(brand, L, 634, HALF), 'rel raster') + panel(dark.hex, PW - 634 - GAP, HALF, phone(brand, L, PW - 634 - GAP, HALF), 'rel raster') + panel(dark.hex, PW, HALF, canopy(brand, L, PW, HALF), 'rel raster') },
    { slug: 'business-card', title: ['Business', 'Card'], note: 'Front: only the logo. Back: name, role and how to reach you, all on one left edge.',
      body: panel(mist, PW, PH, `<div class="card" style="left:172px;top:150px;background:${black.hex}">${L.logo(ink(black.hex), 58)}</div><div class="card back" style="left:446px;top:502px">${`<span>${L.logo(ink('#ffffff'), 24)}</span>`}<h3>${lines(person.name)}</h3><p>${esc(person.role)}<br>${esc(person.email)}</p><p>${esc(person.phone)}<br>${esc(brand.url)}</p></div>`, 'rel') },
    { slug: 'billboard', title: ['Brand', 'Billboard'], note: 'At a distance only three things survive: a short line, one picture and the logo.', body: panel(mist, PW, PH, billboard(brand, L, PW, PH), 'rel raster') },
    { slug: 'merch', title: ['Brand', 'Merch'], note: 'Small logo on clothing, large pattern on bags. People wear what looks good, not what looks like an advert.',
      body: panel(dark.hex, PW, HALF, sweater(brand, L, PW, HALF), 'rel raster') + panel(dark.hex, QUART, HALF, cap(brand, L, QUART, HALF), 'rel raster') + panel(dark.hex, QUART, HALF, tote(brand, L, QUART, HALF), 'rel raster') },
  ];
}
