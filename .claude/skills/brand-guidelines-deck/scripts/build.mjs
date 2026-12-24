#!/usr/bin/env node
// Build a brand guidelines deck: node build.mjs <brand.json> <output folder> [--only 1,4]
// Writes guidelines.pdf (14 pages, 1920 x 1080), pages/*.png and overview.png. Needs Playwright with Chromium.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { contrast, inkOn, makeLogo } from './kit.mjs';
import { pages } from './pages.mjs';

const require = createRequire(import.meta.url);
const [file, out, ...rest] = process.argv.slice(2);
if (!file || !out) { console.error('Usage: node build.mjs <brand.json> <output folder> [--only 1,4]'); process.exit(2); }
const only = rest[0] === '--only' ? rest[1].split(',').map(Number) : null;
const brand = JSON.parse(readFileSync(file, 'utf8')), at = (p) => resolve(dirname(file), p);
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf' };
const data = (p) => `data:${MIME[extname(p).toLowerCase()]};base64,${readFileSync(at(p)).toString('base64')}`;

const need = ['name', 'url', 'colors', 'mark', 'wordmark', 'typeface', 'fonts', 'pattern', 'copy'].filter((k) => !brand[k]);
if (need.length) { console.error(`brand.json is missing: ${need.join(', ')}`); process.exit(2); }
brand.photos = (brand.photos ?? []).map(data);
const raw = readFileSync(at(brand.mark), 'utf8'), vb = raw.match(/viewBox="([^"]+)"/);
if (!vb) { console.error('The mark needs a viewBox that fits the drawing tightly.'); process.exit(2); }
const mark = { box: vb[1].trim().split(/[\s,]+/).map(Number), inner: raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>[\s\S]*$/, '').replace(/fill="(?!none)[^"]*"/g, 'fill="currentColor"') };
const css = brand.fonts.map((f) => `@font-face{font-family:'${f.family}';src:url(${data(f.file)});font-weight:${f.weight ?? '100 900'};font-stretch:${f.stretch ?? '100%'}}`).join('\n')
  + readFileSync(new URL('./deck.css', import.meta.url), 'utf8').replaceAll('BRANDFONT', brand.typeface.font);

const { chromium } = require('playwright');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.setContent(`<style>${css}</style><p></p>`);
  const w = brand.wordmark;
  const word = await page.evaluate(async ({ w, body }) => {
    const probe = document.createElement('span'); probe.textContent = w.text; probe.style.cssText = `font:${w.weight ?? 700} 1000px '${w.font}';font-stretch:${w.stretch ?? 100}%;letter-spacing:${w.tracking ?? 0}em;white-space:nowrap;position:absolute`;
    document.body.append(probe); const loaded = await Promise.all([w.font, body].map((f) => document.fonts.load(`500 20px '${f}'`))); await document.fonts.ready;
    return { width: probe.getBoundingClientRect().width / 1000 - (w.tracking ?? 0), left: 0, missing: loaded.some((l) => !l.length) };
  }, { w, body: brand.typeface.font });
  if (word.missing) throw new Error('A font named in wordmark or typeface is not listed under fonts.');
  const L = { ...makeLogo(brand, mark, word), ink: (bg) => inkOn(brand, bg) };
  let list = pages(brand, L); if (only) list = list.filter((_, i) => only.includes(i + 1));
  await page.setContent(`<!doctype html><meta charset="utf-8"><title>${brand.name} brand guidelines</title><style>${css}:root{--page:${brand.pageColor ?? '#ffffff'};--ink:${brand.colors.black.hex}}</style>`
    + list.map((p) => `<section class="page" id="${p.slug}"><h1>${p.title.join('<br>')}</h1><p class="note">${p.note}</p><div class="area">${p.body}</div></section>`).join(''), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // problems a client would notice: clipped text, text over the panel edge, text too small to read
  const issues = await page.evaluate(() => [...document.querySelectorAll('.page')].flatMap((s) => {
    const r = s.getBoundingClientRect(), bad = [];
    for (const e of s.querySelectorAll('h1,h2,h3,p,td,b,.glyphs')) { const q = e.getBoundingClientRect(), box = e.closest('.post,.profile,.card,.panel')?.getBoundingClientRect() ?? r; if (q.right > box.right + 1 || q.bottom > box.bottom + 1 || e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display === 'block') bad.push(`${s.id}: "${e.textContent.trim().slice(0, 40)}" does not fit`); }
    return bad;
  }));
  // drawn scenes become pictures at double size, so the PDF looks the same in every viewer
  const shots = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  await shots.setContent(await page.content(), { waitUntil: 'load' }); await shots.evaluate(() => document.fonts.ready);
  const n = await shots.locator('.raster').count(), pics = [];
  for (let i = 0; i < n; i++) pics.push(`data:image/jpeg;base64,${(await shots.locator('.raster').nth(i).screenshot({ type: 'jpeg', quality: 93 })).toString('base64')}`);
  await page.evaluate((p) => document.querySelectorAll('.raster').forEach((e, i) => { e.innerHTML = `<img src="${p[i]}" style="width:100%;height:100%;display:block">`; }), pics);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  mkdirSync(resolve(out, 'pages'), { recursive: true });
  const thumbs = [];
  for (const [i, p] of list.entries()) { const b = await page.locator(`#${p.slug}`).screenshot({ path: resolve(out, 'pages', `${String(only ? only[i] : i + 1).padStart(2, '0')}-${p.slug}.png`) }); thumbs.push(b.toString('base64')); }
  await page.pdf({ path: resolve(out, 'guidelines.pdf'), width: '1920px', height: '1080px', printBackground: true });
  await page.setContent(`<style>body{margin:0;padding:24px;background:#8a8a8e;display:grid;grid-template-columns:repeat(3,1fr);gap:24px;width:1872px}img{width:100%;display:block}</style>${thumbs.map((t) => `<img src="data:image/png;base64,${t}">`).join('')}`);
  await page.screenshot({ path: resolve(out, 'overview.png'), fullPage: true });
  const { light, accent, dark, black } = brand.colors;
  const notes = [[light, 'light'], [accent, 'accent'], [dark, 'dark'], [black, 'black']].map(([c, k]) => `logo on ${k} ${c.hex}: ${L.ink(c.hex)}, contrast ${contrast(L.ink(c.hex), c.hex).toFixed(1)}`);
  writeFileSync(resolve(out, 'checks.txt'), [...notes, `photos supplied: ${brand.photos.length} of 6`, ...(issues.length ? issues : ['all text fits'])].join('\n') + '\n');
  console.log(readFileSync(resolve(out, 'checks.txt'), 'utf8') + `${list.length} pages in ${out}`);
  if (issues.length) process.exitCode = 1;
} finally { await browser.close(); }
