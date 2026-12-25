// node render.mjs <project-dir> <out-dir> [fps=60] [workers=1]   every frame as JPEG, split between browser workers
// node render.mjs <project-dir> <out-dir> frames 22,72,1165        stills at reference frame numbers
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, resolve } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
// The page draws on <canvas id="c">, sets window.DUR (seconds), window.render(t) and window.READY = true.
const [dir, out, a = '60', b] = process.argv.slice(2);
if (!out) { console.error('usage: node render.mjs <project-dir> <out-dir> [fps] [workers] | <project-dir> <out-dir> frames 22,72'); process.exit(1); }
const here = resolve(dir);
mkdirSync(out, { recursive: true });
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webp': 'image/webp' };
const server = createServer(async (q, r) => { const p = q.url.split('?')[0]; try { r.setHeader('content-type', TYPE[extname(p)] || 'text/html'); r.end(await readFile(join(here, p === '/' ? 'index.html' : p))); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const stills = a === "frames", fps = +a, workers = stills ? 1 : +(b || 1), browser = await chromium.launch();
let jobs = stills ? b.split(',').map((f) => [f / 30, `r_${String(f).padStart(4, '0')}.jpg`]) : null, next = 0;
await Promise.all(Array.from({ length: workers }, async () => {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }); page.on('pageerror', (e) => { console.error('page error:', e.message, e.stack); process.exitCode = 1; });
  page.on('console', (m) => m.type() === 'error' && console.error('console:', m.text())); await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction(() => window.READY, null, { timeout: 40000 });
  jobs ||= Array.from({ length: Math.round(await page.evaluate(() => window.DUR) * fps) }, (_, i) => [i / fps, `f_${String(i).padStart(5, '0')}.jpg`]);
  while (next < jobs.length) { const [t, name] = jobs[next++], path = join(out, name); if (!stills && existsSync(path)) continue;
    const d = await page.evaluate((t) => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', .96); }, t); writeFileSync(path, Buffer.from(d.slice(23), 'base64')); }
}));
await browser.close(); server.close();
