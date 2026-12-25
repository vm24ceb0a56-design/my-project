// node render.mjs <folder to serve> <page inside it> <out folder> [fps=60] [workers=1]     every frame as JPEG (it carries on where it stopped)
// node render.mjs <folder to serve> <page inside it> <out folder> at 1.2,3.5              stills at these seconds
// The page draws on <canvas id="c"> and sets window.DUR, window.render(t) and window.READY = true.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join, extname, resolve, sep } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright');
const [dir, start, out, a = '60', b = '1'] = process.argv.slice(2);
if (!out) { console.error('usage: node render.mjs <folder> <page> <out> [fps] [workers] | <folder> <page> <out> at 1.2,3.5'); process.exit(1); }
const root = resolve(dir), TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
mkdirSync(out, { recursive: true });
const server = createServer(async (q, r) => {
  const file = resolve(join(root, decodeURIComponent(q.url.split('?')[0])));
  if (!file.startsWith(root + sep)) { r.statusCode = 403; r.end(); return; }
  try { const body = await readFile(file); r.setHeader('content-type', TYPE[extname(file)] || 'application/octet-stream'); r.end(body); } catch { r.statusCode = 404; r.end(); }
}).listen(0, '127.0.0.1');
await new Promise((done) => server.once('listening', done));
const stills = a === 'at', browser = await chromium.launch(); let next = 0, jobs = stills ? b.split(',').map((s) => [+s, `t_${(+s).toFixed(3).padStart(7, '0')}.jpg`]) : null;
await Promise.all(Array.from({ length: stills ? 1 : +b }, async () => {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } }); page.on('pageerror', (e) => { console.error('page error:', e.stack || e.message); process.exitCode = 1; });
  page.on('console', (m) => m.type() === 'error' && console.error('console:', m.text()));
  await page.goto(`http://127.0.0.1:${server.address().port}/${start}`); await page.waitForFunction(() => window.READY, null, { timeout: 90000 });
  jobs ||= Array.from({ length: Math.round(await page.evaluate(() => window.DUR) * +a) }, (_, i) => [i / +a, `f_${String(i).padStart(5, '0')}.jpg`]);
  while (next < jobs.length) {
    const [t, name] = jobs[next++], path = join(out, name); if (!stills && existsSync(path)) continue;
    const url = await page.evaluate((s) => { window.render(s); return document.getElementById('c').toDataURL('image/jpeg', .96); }, t); writeFileSync(path, Buffer.from(url.slice(23), 'base64'));
  }
}));
await browser.close(); server.close();
