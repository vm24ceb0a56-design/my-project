// Runs inside the page. Returns { number: [examples] } for the 20 signs.
window.findSigns = (hiddenAtLoad) => {
  const all = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('script,style,noscript,template') && !e.closest('svg *'));
  const css = new Map(all.map((e) => [e, getComputedStyle(e)])), box = (e) => e.getBoundingClientRect(), out = {};
  const seen = (e) => { const b = box(e); return b.width > 0 && b.height > 0 && css.get(e)?.visibility !== 'hidden'; };
  const text = (e) => (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim(), own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(' ').replace(/\s+/g, ' ').trim();
  const name = (e) => `<${e.tagName.toLowerCase()}${e.id ? '#' + e.id : e.classList?.length ? '.' + [...e.classList].slice(0, 2).join('.') : ''}> ${text(e).slice(0, 60)}`.trim();
  const add = (n, list) => { if (list.length) out[n] = list.map((v) => (typeof v === 'string' ? v : name(v))); };
  // any CSS colour (rgb, oklch, color-mix) as sRGB: paint it and read the pixel back
  const brush = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true }), known = new Map();
  const rgba = (s) => { if (!s || !CSS.supports('color', s)) return null; if (!known.has(s)) { brush.clearRect(0, 0, 1, 1); brush.fillStyle = s; brush.fillRect(0, 0, 1, 1); const [r, g, b, a] = brush.getImageData(0, 0, 1, 1).data; known.set(s, { r, g, b, a: a / 255 }); } return known.get(s); };
  const heads = all.filter((e) => /^H[1-6]$/.test(e.tagName) && seen(e)), big = heads.filter((e) => /^H[1-3]$/.test(e.tagName)), leaf = all.filter((e) => own(e) && seen(e));
  const area = (e) => { const b = box(e); return b.width * b.height; }, page = innerWidth * innerHeight, px = (v) => parseFloat(v) || 0;
  const family = (e) => css.get(e).fontFamily.toLowerCase(), first = (e) => family(e).split(',')[0].replace(/["']/g, '').trim();
  const SERIF = /playfair|fraunces|instrument serif|cormorant|garamond|georgia|times|lora|merriweather|dm serif|bodoni|didot|baskerville|newsreader|spectral|crimson|libre caslon|caslon|gloock|young serif|tiempos|canela|recoleta|source serif|noto serif|pt serif|abril|prata/;
  const isSerif = (e) => SERIF.test(first(e)) || /(^|[^-])\bserif\b/.test(family(e).replace(/sans-serif|ui-sans-serif/g, '')), isMono = (e) => /mono|courier|consolas|menlo|typewriter|code/.test(family(e));

  // 1 arrows: at least two buttons, and at least half of them
  const buttons = all.filter((e) => seen(e) && (e.tagName === 'BUTTON' || e.getAttribute('role') === 'button' || (e.tagName === 'A' && ((rgba(css.get(e).backgroundColor)?.a > .05 || px(css.get(e).borderTopWidth) > 0) && px(css.get(e).paddingLeft) > 5 && box(e).height < 90)))).filter((e) => text(e));
  const arrow = buttons.filter((e) => /[→↗➜➔⟶›»]\s*$/.test(text(e)) || [...e.querySelectorAll('svg,i,span')].some((s) => /(arrow|chevron|move)[-_]?(up[-_]?)?(right|forward)/i.test(`${s.getAttribute('class')} ${s.getAttribute('data-icon')} ${s.getAttribute('data-lucide')} ${s.querySelector('use')?.getAttribute('href')} ${text(s)}`)) || /[→↗➜➔⟶›»]/.test(getComputedStyle(e, '::after').content));
  if (arrow.length > 1 && arrow.length >= buttons.length / 2) add(1, arrow);
  // 2 cream: light and warm, over at least a third of the first screen or a full section
  const cream = [document.documentElement, document.body, ...all].filter((e) => { const c = rgba(getComputedStyle(e).backgroundColor); return c && c.a > .8 && c.r >= 238 && c.g >= 228 && c.b >= 200 && c.b <= 246 && c.r - c.b >= 7 && c.r >= c.g && c.g >= c.b && (e === document.body || e === document.documentElement || area(e) > page / 3); });
  add(2, cream.map((e) => `<${e.tagName.toLowerCase()}> ${getComputedStyle(e).backgroundColor}`));
  // 3 one part of a headline in italics, another face, or another colour
  add(3, big.filter((h) => [...h.querySelectorAll('*')].some((s) => { if (s.closest('a,code,kbd,abbr')) return false; const t = text(s), c = css.get(s), p = css.get(h); return c && t && t.length < text(h).length * .7 && (c.fontStyle !== p.fontStyle || c.fontFamily !== p.fontFamily || c.color !== p.color || /text/.test(c.webkitBackgroundClip || '')); })));
  // 4 sparkles
  add(4, all.filter((e) => seen(e) && (/[✨✦✧⋆❇⟡]/.test(own(e)) || (e.tagName === 'svg' && /sparkle|magic|wand/i.test(e.outerHTML.slice(0, 400))) || /[✨✦✧⋆❇⟡]/.test(getComputedStyle(e, '::before').content + getComputedStyle(e, '::after').content))));
  // 5 glow: a large blurred shape, or a radial gradient that fades out or falls from bright to dark (no photo, no soft vignette)
  const fades = (g) => { if (!/radial-gradient/.test(g) || /repeating|url\(/.test(g)) return false; const k = (g.match(/(?:rgba?|oklch|oklab|lab|lch|hsla?|color)\([^()]*\)/g) || []).map(rgba).filter(Boolean), a = k[0], z = k.at(-1); return k.length > 1 && a.a > .04 && (z.a < .05 || Math.max(a.r, a.g, a.b) - Math.max(z.r, z.g, z.b) > 60); };
  const glow = (c, a) => a > 30000 && (/blur\((\d+)/.test(c.filter) && +/blur\((\d+)/.exec(c.filter)[1] >= 30 || fades(c.backgroundImage) && /auto|100%|cover/.test(c.backgroundSize));
  add(5, [document.body, ...all].filter((e) => { const b = area(e); return glow(getComputedStyle(e), b) || ['::before', '::after'].some((p) => { const c = getComputedStyle(e, p); return c.content !== 'none' && glow(c, px(c.width) * px(c.height)); }); }));
  // 6 small label right above a heading, on two or more headings
  const label = big.map((h) => { let p = h.previousElementSibling; if (!p && h.parentElement?.tagName === 'HEADER') p = h.parentElement.previousElementSibling; return p; }).filter((p) => { if (!p || !css.has(p) || !seen(p)) return false; const t = text(p), c = css.get(p.children.length === 1 ? p.children[0] : p) || css.get(p); return t && t.length < 42 && px(c.fontSize) <= 15 && (c.textTransform === 'uppercase' || t === t.toUpperCase() && /[A-Z]{3}/.test(t) || px(c.letterSpacing) > .5 || /mono/.test(c.fontFamily)); });
  if (label.length > 1 || (label.length && big.length === 1)) add(6, label);
  // 7 announcement pill
  add(7, all.filter((e) => seen(e) && text(e).length < 60 && /\b(now in|in (public |private )?beta|introducing|just launched|now live|new:|what'?s new|coming soon|early access|v\d+(\.\d+)* is (here|out))/i.test(text(e)) && px(css.get(e).borderTopLeftRadius) >= box(e).height / 2 - 1 && box(e).height < 60));
  // 8 a row of three alike boxes, each with an icon and a title
  const icon = (e) => [...e.querySelectorAll('svg,img,i,span,div')].some((i) => { const b = box(i); return b.width >= 12 && b.width <= 72 && b.height >= 12 && b.height <= 72 && (/^(svg|img|i)$/i.test(i.tagName) || /^\p{Extended_Pictographic}/u.test(text(i))); });
  add(8, all.filter((e) => { const k = [...e.children].filter((c) => css.has(c) && seen(c)); if (k.length < 3 || k.length > 6 || k.length % 3) return false; const b = k.map(box); return Math.abs(b[0].top - b[2].top) < 4 && b.every((v) => Math.abs(v.width - b[0].width) < 4 && v.width > 120) && k.every((c) => icon(c) && text(c).length > 8 && c.querySelector('h1,h2,h3,h4,h5,h6,strong,b')); }));
  // 9 coloured line on the left of a box
  const hue = (s) => { const c = rgba(s); return c && c.a > .3 ? Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b) : 0; };
  add(9, all.filter((e) => { const c = css.get(e), w = px(c.borderLeftWidth); if (!seen(e) || e.tagName === 'BLOCKQUOTE') return false; const bar = getComputedStyle(e, '::before'); return (w >= 2 && w <= 8 && px(c.borderRightWidth) < w && hue(c.borderLeftColor) > 40 && box(e).height > 30) || (bar.content !== 'none' && bar.position === 'absolute' && px(bar.width) >= 2 && px(bar.width) <= 6 && px(bar.left) <= 1 && px(bar.height) > 24 && px(bar.height) >= box(e).height * .5 && hue(bar.backgroundColor) > 40); }));
  // 10 small round green dot that blinks, or that stands beside a status word
  const dot = (c, w, h) => { const k = rgba(c.backgroundColor); return k && k.a > .5 && w >= 4 && w <= 16 && Math.abs(w - h) < 1 && (px(c.borderTopLeftRadius) >= w / 2 - .5 || /%/.test(c.borderTopLeftRadius)) && k.g > 120 && k.g > k.r * 1.25 && k.g > k.b * 1.1; };
  add(10, all.filter((e) => (seen(e) && dot(css.get(e), box(e).width, box(e).height)) || ['::before', '::after'].some((p) => { const c = getComputedStyle(e, p); return c.content !== 'none' && dot(c, px(c.width), px(c.height)); })).filter((e) => { const p = e.parentElement; return [e, ...e.children, ...(p ? [...p.children].filter((s) => box(s).width <= 24) : [])].some((s) => getComputedStyle(s).animationName !== 'none' || getComputedStyle(s, '::before').animationName !== 'none' || getComputedStyle(s, '::after').animationName !== 'none') || /\b(online|live|operational|available|active|open now|systems?)\b/i.test((text(e) || text(p || e)).slice(0, 80)); }).map((e) => (text(e) ? e : e.parentElement)));
  // 11 numbered markers 01 02
  const num = leaf.filter((e) => /^0\d[.)/]?$/.test(text(e))); if (num.length > 1) add(11, num.map((e) => `${text(e)} ${text(e.parentElement).slice(0, 40)}`));
  // 12 dots between words
  add(12, all.filter((e) => seen(e) && ((own(e).match(/\S\s*[·•∙]\s*\S/g) || []).length > 0 || (/^[·•∙]$/.test(text(e)) && e.previousElementSibling && e.nextElementSibling))).map((e) => (/^[·•∙]$/.test(text(e)) ? name(e.parentElement) : name(e))).filter((v, i, a) => a.indexOf(v) === i));
  // 13 hidden until scrolled to
  if (hiddenAtLoad.length > 2) add(13, hiddenAtLoad);
  // 14 boxes in boxes
  const boxy = (e) => { const c = css.get(e), p = e.parentElement && css.get(e.parentElement), bg = rgba(c.backgroundColor), pb = p && rgba(p.backgroundColor); return px(c.borderTopLeftRadius) >= 4 && area(e) > 4000 && box(e).height > 48 && !/^(BUTTON|A|INPUT|TEXTAREA|SELECT|IMG|VIDEO|CANVAS)$/.test(e.tagName) && (px(c.borderTopWidth) > 0 || c.boxShadow !== 'none' || (bg?.a > .05 && c.backgroundColor !== p?.backgroundColor && !!pb)); };
  const cards = new Set(all.filter((e) => seen(e) && boxy(e))), depth = (e) => { let n = 0; for (let p = e; p; p = p.parentElement) if (cards.has(p)) n++; return n; };
  add(14, [...cards].filter((e) => depth(e) >= 3).map((e) => `${depth(e)} deep: ${name(e)}`));
  // 15 serif headlines, 16 monospace outside code
  add(15, big.filter(isSerif).map((e) => `${first(e)}: ${name(e)}`));
  add(16, leaf.filter((e) => isMono(e) && !e.closest('code,pre,kbd,samp') && own(e).length > 2).map((e) => `${first(e)}: ${name(e)}`));
  // 17 tight letters
  add(17, leaf.filter((e) => px(css.get(e).letterSpacing) / px(css.get(e).fontSize) < -.0305 && own(e).length > 2).map((e) => `${(px(css.get(e).letterSpacing) / px(css.get(e).fontSize)).toFixed(3)}em: ${name(e)}`));
  // 18 claims in numbers
  add(18, leaf.filter((e) => text(e).length < 40 && !/\bage[sd]?\b|\b(cotton|wool|linen|silk|polyester|leather|cocoa|arabica|recycled|juice)\b/i.test(text(e)) && /(\d[\d.,]*\s*(k|m|bn)?\s*\+|\b(9\d(\.\d+)?|100)\s*%|\b\d[\d.,]*\s?(K|M|B|bn|million|billion)\b(?!\w)|\b\d+(\.\d+)?x\b|\b[345](\.\d)?\s*\/\s*5\b)/i.test(text(e)) && !/^\s*\d+([.,]\d+)?\s?(m|b)\s*$/.test(text(e))).map((e) => `${text(e)} (${text(e.parentElement).slice(0, 40)})`));
  // 19 two-word sentences
  add(19, leaf.concat(heads).filter((e, i, a) => a.indexOf(e) === i && px(css.get(e).fontSize) >= 18).filter((e) => { const s = text(e).split(/(?<=[.!?])\s+/).filter(Boolean); return s.length > 1 && s.every((v) => /[.!?]$/.test(v) && v.split(' ').length <= 3); }));
  // 20 the seamless family
  add(20, leaf.filter((e) => /\b(seamless(ly)?|effortless(ly)?|supercharge\w*|unlock (your|new|more|the (full|power|potential|value|future|secret))\b|unleash\w*|elevate (your|the|every)\b|empower\w*|cutting[- ]edge|next[- ]gen(eration)?|game[- ]chang\w+|revolutioni[sz]\w*|streamline\w*|reimagin\w+|all[- ]in[- ]one)\b/i.test(own(e))));
  return out;
};
