// node interference-reel/render.mjs [fps] [frames-dir] [t1,t2,... | part/parts]  -> PNG frames (all, a share of them, or only the listed times)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); // global install, which ESM imports cannot see
import { mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [fps = '60', out = join(here, 'frames'), only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
// ES modules will not load over file://, so serve the folder
const server = createServer(async (req, res) => {
  try { res.setHeader('content-type', req.url.endsWith('.js') ? 'text/javascript' : (req.url.endsWith('.css') ? 'text/css' : 'text/html')); res.end(await readFile(join(here, req.url === '/' ? 'index.html' : req.url))); }
  catch { res.statusCode = 404; res.end(); }
}).listen(0);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', (e) => console.error('page error:', e.message));
page.on('console', (m) => m.type() === 'error' && console.error('console:', m.text()));
await page.goto(`http://localhost:${server.address().port}/`);
await page.waitForFunction(() => window.READY);
const dur = await page.evaluate(() => window.DUR);
const all = Array.from({ length: Math.round(dur * fps) }, (_, i) => i / fps);
const part = only?.includes('/') ? only.split('/').map(Number) : null; // e.g. 2/4: every 4th frame from the 2nd
const times = part ? all.map((t, i) => [t, i]).filter(([, i]) => i % part[1] === part[0]) : only ? only.split(',').map(Number).map((t) => [t, -1]) : all.map((t, i) => [t, i]);
const canvas = page.locator('#c');
for (const [t, i] of times) {
  await page.evaluate((t) => window.render(t), t);
  await canvas.screenshot({ path: join(out, i < 0 ? `t_${t.toFixed(2)}.png` : `f_${String(i).padStart(4, '0')}.png`) });
}
await browser.close(); server.close();
