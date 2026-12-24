// Make a looping card film in LoopShots (free, no account, runs in the browser) and save the MP4.
// NODE_PATH=$(npm root -g) node loopshots.cjs "Coverflow" out.mp4 picture1.jpg picture2.jpg ...   (up to 12 files)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = 'https://designminis.com/loopshots', LOAD_MS = 12000, EXPORT_LIMIT_MS = 20 * 60 * 1000;

async function main([look, out, ...media]) {
  if (!look || !/\.mp4$/i.test(out ?? '') || !media.length || media.length > 12) throw new Error('usage: loopshots.cjs "<look>" out.mp4 file1 [... up to 12 files]');
  if (media.some((f) => path.resolve(f) === path.resolve(out))) throw new Error('the output would overwrite a picture');
  const missing = media.filter((f) => !fs.existsSync(f));
  if (missing.length) throw new Error('not found: ' + missing.join(', '));
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 40000 });
    await page.waitForTimeout(LOAD_MS);
    const [chooser] = await Promise.all([page.waitForEvent('filechooser', { timeout: 15000 }), page.getByText('Add media').first().click()]);
    await chooser.setFiles(media.map((f) => path.resolve(f)));
    await page.waitForTimeout(4000);
    await page.getByRole('button', { name: look, exact: true }).first().click();
    await page.waitForTimeout(1500);
    const saved = page.waitForEvent('download', { timeout: EXPORT_LIMIT_MS });
    await page.getByRole('button', { name: /Export\s+video/ }).click();
    await (await saved).saveAs(path.resolve(out));
    console.log('saved', out, Math.round(fs.statSync(out).size / 1024), 'KB');
  } finally { await browser.close(); }
}
main(process.argv.slice(2)).catch((e) => { console.error(e.message.split('\n')[0]); process.exit(1); });
