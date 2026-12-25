// node demo/render.mjs <out-dir> [fps=60]          every frame as JPEG (skips frames already there)
// node demo/render.mjs <out-dir> at 1.2,4.6        stills at these seconds
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), [out, mode = '60', list] = process.argv.slice(2);
if (!out) { console.error('usage: node demo/render.mjs <out-dir> [fps] | <out-dir> at 1.2,4.6'); process.exit(1); }
mkdirSync(out, { recursive: true });
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.jpg': 'image/jpeg' };
const server = createServer(async (q, r) => { const p = q.url.split('?')[0]; try { const d = await readFile(join(root, p)); r.setHeader('content-type', TYPE[extname(p)] || 'text/plain'); r.end(d); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('pageerror', (e) => { console.error('page error:', e.stack); process.exitCode = 1; });
await page.goto(`http://localhost:${server.address().port}/demo/film.html`); await page.waitForFunction(() => window.READY, null, { timeout: 40000 });
const jobs = mode === 'at' ? list.split(',').map((t) => [+t, `t_${(+t).toFixed(3).padStart(6, '0')}.jpg`]) : Array.from({ length: Math.round(await page.evaluate(() => window.DUR) * +mode) }, (_, i) => [i / +mode, `f_${String(i).padStart(5, '0')}.jpg`]);
for (const [t, name] of jobs) {
  if (mode !== 'at' && existsSync(join(out, name))) continue;
  const d = await page.evaluate((s) => { window.render(s); return document.getElementById('c').toDataURL('image/jpeg', .96); }, t); writeFileSync(join(out, name), Buffer.from(d.slice(23), 'base64'));
}
await browser.close(); server.close();
