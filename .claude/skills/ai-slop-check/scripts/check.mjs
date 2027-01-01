// node check.mjs <page.html | url> [--reasons file.json] [--shots folder] [--json]
// Opens the page and looks for the 20 signs. Exit 0: none, or all explained. 1: something unexplained. 2: could not check.
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep, basename } from 'node:path';
const NAMES = ['Arrow on every button', 'Cream background', 'One word in italics or another colour', 'Little sparkles', 'Glowing blob', 'Tiny label on top of headings', '"Now in beta" pill', 'Three icons, three cards', 'Coloured line on the left', 'Green dot', '01, 02, 03', 'Dots between words', 'Everything fades in', 'Card inside a card inside a card', 'Fancy serif font', 'Typewriter letters', 'Squeezed letters', 'Numbers to prove', 'Two-word sentences', '"Seamless" words'];
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; };
const reasonsFile = opt('--reasons'), shots = opt('--shots'), json = args.includes('--json'), target = args.find((a) => !a.startsWith('--')), stop = (m) => { console.error(m); process.exit(2); };
if (!target) stop('usage: node check.mjs <page.html | url> [--reasons file.json] [--shots folder] [--json]');
const isUrl = /^https?:/.test(target), file = isUrl ? null : resolve(target); if (file && !(existsSync(file) && statSync(file).isFile())) stop(`no such page: ${file}`);
let reasons = {}; const rf = reasonsFile || (file && join(dirname(file), 'slop-reasons.json'));
if (rf && existsSync(rf)) { try { reasons = JSON.parse(readFileSync(rf, 'utf8')); } catch (e) { stop(`${rf} is not valid JSON: ${e.message}`); } if (!reasons || typeof reasons !== 'object' || Array.isArray(reasons)) stop(`${rf} must hold an object: { "2": "reason" }`); } else if (reasonsFile) stop(`no such file: ${reasonsFile}`);
let chromium; try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { stop('Playwright not found. Run with NODE_PATH=$(npm root -g), or install playwright.'); }
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
let server, url = target;
if (file) { const root = dirname(file); server = createServer(async (q, r) => { try { const p = resolve(root, '.' + decodeURIComponent(q.url.split('?')[0])); if (p !== root && !p.startsWith(root + sep)) throw 0; const body = await readFile(p); r.setHeader('content-type', TYPE[extname(p)] || 'application/octet-stream'); r.end(body); } catch { r.statusCode = 404; r.end(); } }); await new Promise((ok) => server.listen(0, '127.0.0.1', ok)); url = `http://127.0.0.1:${server.address().port}/${encodeURIComponent(basename(file))}`; }
const browser = await chromium.launch(); let found = {};
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }); const reply = await page.goto(url, { waitUntil: 'load', timeout: 45000 }); if (reply && !reply.ok()) throw new Error(`the server answered ${reply.status()}`); await page.waitForTimeout(1200);
  // invisible below the first screen now, visible once scrolled to: fades in. A closed menu stays invisible and does not count
  await page.evaluate(() => { window.slopHidden = [...document.body.querySelectorAll('*')].filter((e) => +getComputedStyle(e).opacity < .1 && e.getBoundingClientRect().top > innerHeight * .8 && (e.textContent || '').trim().length > 3 && !(e.parentElement && +getComputedStyle(e.parentElement).opacity < .1)).map((e) => ({ e, shown: false })); });
  await page.evaluate(async () => { for (let y = 0; y < Math.min(document.documentElement.scrollHeight, 30000); y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); window.slopHidden.forEach((h) => { h.shown ||= +getComputedStyle(h.e).opacity >= .1; }); } scrollTo(0, 0); }); await page.waitForTimeout(600);
  const hidden = await page.evaluate(() => window.slopHidden.filter((h) => h.shown || +getComputedStyle(h.e).opacity >= .1).map(({ e }) => `<${e.tagName.toLowerCase()}${e.classList[0] ? '.' + e.classList[0] : ''}> ${e.textContent.replace(/\s+/g, ' ').trim().slice(0, 50)}`));
  await page.addScriptTag({ path: join(import.meta.dirname, 'signs.js') }).catch(async () => page.evaluate(readFileSync(join(import.meta.dirname, 'signs.js'), 'utf8')));
  found = await page.evaluate((h) => window.findSigns(h), hidden);
  if (shots) { mkdirSync(shots, { recursive: true }); await page.screenshot({ path: join(shots, 'desktop.png'), fullPage: true }); await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(400); await page.screenshot({ path: join(shots, 'phone.png'), fullPage: true }); }
} catch (e) { await browser.close(); server?.close(); stop(`could not check ${url}: ${e.message.split('\n')[0]}`); }
await browser.close(); server?.close();
const rows = NAMES.map((name, i) => { const hits = found[i + 1] || [], why = typeof reasons[i + 1] === 'string' ? reasons[i + 1].trim() : ''; return { sign: i + 1, name, state: !hits.length ? 'OK' : why.length >= 30 ? 'KEPT' : 'FOUND', hits, why }; }), open = rows.filter((r) => r.state === 'FOUND');
if (json) console.log(JSON.stringify(rows, null, 1)); else {
  for (const r of rows) { console.log(`${r.state.padEnd(5)} ${String(r.sign).padStart(2)} ${r.name}${r.hits.length ? ` (${r.hits.length})` : ''}`); if (r.state === 'FOUND') r.hits.slice(0, 4).forEach((h) => console.log(`         ${h}`)); if (r.state === 'KEPT') console.log(`         because: ${r.why}`); if (r.state === 'FOUND' && r.why) console.log('         the reason given is too short to be one'); }
  console.log(open.length ? `\n${open.length} of 20 signs found. Fix each one, or keep it with a reason about this product.` : '\nNone of the 20 is unexplained. Now look at the page yourself.');
}
process.exitCode = open.length ? 1 : 0;
