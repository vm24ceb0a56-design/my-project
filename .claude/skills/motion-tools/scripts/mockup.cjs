// Put a picture on a 3D device in Mockup Studio (free, no account, runs in the browser). Saves a PNG or an MP4.
// NODE_PATH=$(npm root -g) node mockup.cjs <Display|Phone|Laptop|"Retro computer"> <scene name, e.g. Graphite> picture.jpg out.png|out.mp4 [720p|1080p|4K] [16:9|1:1|4:5|9:16]   (720p/1080p/4K is for MP4 only)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const URL = 'https://designminis.com/mockup-studio', LOAD_MS = 12000, EXPORT_LIMIT_MS = 25 * 60 * 1000;
const DEVICES = ['Display', 'Phone', 'Laptop', 'Retro computer'];

// Software 3D draws slowly, so wait for the element and click it directly instead of waiting for a steady page.
const press = async (locator, what) => {
  await locator.waitFor({ state: 'attached', timeout: 30000 }).catch(() => { throw new Error('not on the page: ' + what); });
  await locator.evaluate((el) => el.click());
};

async function main([device, scene, picture, out, quality = '1080p', shape = '16:9']) {
  if (!DEVICES.includes(device) || !scene || !/\.(png|mp4)$/.test(out ?? '')) throw new Error('usage: mockup.cjs <' + DEVICES.join('|') + '> <scene name> picture out.png|out.mp4 [720p|1080p|4K] [shape]');
  if (!fs.existsSync(picture)) throw new Error('not found: ' + picture);
  if (path.resolve(picture) === path.resolve(out)) throw new Error('the output would overwrite the picture');
  const video = out.endsWith('.mp4');
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 40000 });
    await page.waitForTimeout(LOAD_MS);
    await press(page.locator('button', { hasText: device }).first(), device);
    await page.waitForTimeout(1500);
    await press(page.locator('button', { hasText: new RegExp('^' + scene + '$') }).first(), 'scene ' + scene);
    await page.waitForTimeout(4000);
    await press(page.locator('button', { hasText: new RegExp('^' + shape + '$') }).first(), 'shape ' + shape);
    await page.locator('input[type=file]').first().setInputFiles(path.resolve(picture));
    await page.waitForTimeout(5000);
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
    if (video) {
      await press(page.getByText('Video', { exact: true }).last(), 'Video');
      await press(page.getByText(quality, { exact: true }).last(), quality);
    }
    await page.waitForTimeout(1000);
    const saved = page.waitForEvent('download', { timeout: EXPORT_LIMIT_MS });
    await press(page.locator('button', { hasText: video ? 'Export MP4' : 'Export PNG' }).last(), 'the export button');
    await (await saved).saveAs(path.resolve(out)); // no screenshots while it renders: they time out
    console.log('saved', out, Math.round(fs.statSync(out).size / 1024), 'KB');
  } finally { await browser.close(); }
}
main(process.argv.slice(2)).catch((e) => { console.error(e.message.split('\n')[0]); process.exit(1); });
