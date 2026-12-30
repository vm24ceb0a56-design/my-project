// node render.mjs <out> stills 0.1,2.633        PNG stills at these times (s_2.633.png)
// node render.mjs <out> all [workers] [seconds]  every 60 fps frame as PNG; stops after `seconds`, run again to go on
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), here = dirname(fileURLToPath(import.meta.url));
const [out, mode, a, b] = process.argv.slice(2), FPS = 60, FRAMES = 258; mkdirSync(out, { recursive: true });
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf' };
const server = createServer(async (q, r) => { const p = q.url.split('?')[0].replace(/^\/$/, '/index.html'); try { const body = await readFile(join(here, p)); r.setHeader('content-type', TYPE[extname(p)] || 'application/octet-stream'); r.end(body); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), stills = mode === 'stills', stop = Date.now() + (stills ? 1e9 : +(b || 1e6) * 1000), t0 = Date.now();
const jobs = (stills ? a.split(',').map((t) => [+t, `s_${t}.png`]) : Array.from({ length: FRAMES }, (_, i) => [i / FPS, `f_${String(i).padStart(4, '0')}.png`])).filter(([, n]) => stills || !existsSync(join(out, n)));
let next = 0;
await Promise.all(Array.from({ length: stills ? 1 : +(a || 2) }, async () => {
  const page = await browser.newPage(); page.on('pageerror', (e) => { console.error('page error:', e.message, e.stack); process.exit(1); }); page.on('console', (m) => m.type() === 'error' && console.error(m.text()));
  await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction(() => window.READY, null, { timeout: 60000 });
  while (next < jobs.length && Date.now() < stop) { const [t, name] = jobs[next++], d = await page.evaluate((t) => { window.render(t); return document.getElementById('c').toDataURL('image/png'); }, t); writeFileSync(join(out, name), Buffer.from(d.slice(22), 'base64')); }
}));
console.log(next, 'frames in', ((Date.now() - t0) / 1000).toFixed(1), 's,', jobs.length - next, 'left'); await browser.close(); server.close();
