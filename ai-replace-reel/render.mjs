// node ai-replace-reel/render.mjs [fps] [frames-dir] [t1,t2,...]  -> PNG frames (all, or only the listed times)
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
  try { res.setHeader('content-type', req.url.endsWith('.js') ? 'text/javascript' : 'text/html'); res.end(await readFile(join(here, req.url === '/' ? 'index.html' : req.url))); }
  catch { res.statusCode = 404; res.end(); }
}).listen(0);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto(`http://localhost:${server.address().port}/`);
await page.waitForFunction(() => window.READY);
const dur = await page.evaluate(() => window.DUR);
const times = only ? only.split(',').map(Number) : Array.from({ length: Math.round(dur * fps) }, (_, i) => i / fps);
const canvas = page.locator('#c');
for (const [i, t] of times.entries()) {
  await page.evaluate((t) => window.render(t), t);
  await canvas.screenshot({ path: join(out, only ? `t_${t.toFixed(2)}.png` : `f_${String(i).padStart(4, '0')}.png`) });
}
await browser.close(); server.close();
