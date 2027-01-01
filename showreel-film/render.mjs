// ONLY=title node render.mjs <out-dir> ref 100,225   stills at reference frame numbers (r_0100.jpg) of one scene file
// ONLY=title also works with `all`: just the frames of that scene file.
// node render.mjs <out-dir> all [workers] [seconds] every 60 fps frame as JPEG; stops after `seconds`, run again to go on
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), here = dirname(fileURLToPath(import.meta.url));
const [out, mode, a, b] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const only = process.env.ONLY ? `?only=${process.env.ONLY}` : '';
const TYPE = { '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2' };
const server = createServer(async (q, r) => { const p = q.url.split('?')[0]; try { r.setHeader('content-type', TYPE[extname(p)] || 'text/html'); r.end(await readFile(join(here, p === '/' ? 'index.html' : p))); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const browser = await chromium.launch(), ref = mode === 'ref', stop = Date.now() + (ref ? 1e9 : +(b || 1e6) * 1000), workers = ref ? 1 : +(a || 1);
let jobs = ref ? a.split(',').map((f) => [+f, `r_${String(f).padStart(4, '0')}.jpg`]) : null, next = 0, done = 0, filtered = false; const t0 = Date.now();
await Promise.all(Array.from({ length: workers }, async () => {
  const page = await browser.newPage(); page.on('pageerror', (e) => { console.error('page error:', e.message, e.stack); process.exit(1); }); page.on('console', (m) => m.type() === 'error' && console.error(m.text()));
  await page.goto(`http://localhost:${server.address().port}/${only}`); await page.waitForFunction(() => window.READY, null, { timeout: 60000 });
  if (ref) await page.evaluate(() => { window.REFMODE = true; });
  jobs ||= Array.from({ length: Math.round(await page.evaluate(() => window.DUR) * 60) }, (_, i) => [i / 60, `f_${String(i).padStart(5, '0')}.jpg`]);
  if (!ref && process.env.ONLY) filtered ||= (async () => { const on = await page.evaluate((n) => Array.from({ length: n }, (_, i) => window.covers(i / 60)), jobs.length); jobs = jobs.filter((_, i) => on[i]); })(); await filtered;
  while (next < jobs.length && Date.now() < stop) { const [t, name] = jobs[next++], path = join(out, name); if (!ref && existsSync(path)) continue; const d = await page.evaluate(async (t) => { await (window.REFMODE ? window.renderRef(t) : window.render(t)); return document.getElementById('c').toDataURL('image/jpeg', .97); }, t); writeFileSync(path, Buffer.from(d.slice(23), 'base64')); done++; }
}));
console.log(done, 'frames in', Math.round((Date.now() - t0) / 1000), 's'); await browser.close(); server.close();
