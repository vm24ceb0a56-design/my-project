// Run: node analog-ui/test.mjs  (needs Playwright with Chromium)
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url = new URL('index.html', import.meta.url).href;
const browser = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });

const tests = {
  async 'mute key goes live and back'(p) {
    const key = p.locator('#mute button');
    await key.click(); await p.waitForFunction(() => document.querySelector('#mute .read').textContent === 'Mic live');
    await key.click(); assert.equal(await p.locator('#mute .read').textContent(), 'Muted');
  },
  async 'mute key explains a denied mic'(p) {
    await p.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new Error('denied')); });
    await p.click('#mute button');
    await p.waitForFunction(() => document.querySelector('#mute .read').textContent === 'Allow mic to unmute');
    assert.equal(await p.getAttribute('#mute button', 'aria-pressed'), 'true');
  },
  async 'timer turns by key and drag, counts down and finishes'(p) {
    const read = () => p.getAttribute('#timer .seg', 'data-text');
    await p.focus('#timer .dial'); await p.keyboard.press('ArrowUp'); assert.equal(await read(), '16:00');
    const b = await p.locator('#timer .dial').boundingBox();
    await p.mouse.move(b.x + b.width / 2, b.y + 15); await p.mouse.down(); assert.equal(await read(), '30:00');
    await p.mouse.move(b.x + b.width - 15, b.y + b.height / 2); await p.mouse.up(); assert.equal(await read(), '50:00');
    await p.focus('#timer .dial'); await p.keyboard.press('Home'); await p.keyboard.press('ArrowUp');
    await p.click('#timer [data-act=start]'); await p.clock.runFor(10000); assert.equal(await read(), '00:50');
    await p.clock.runFor(51000); assert.equal(await read(), '00:00');
    assert.equal(await p.locator('#timer .sr').textContent(), 'Time is up');
  },
  async 'like toggles the count'(p) {
    await p.click('#like button'); assert.equal(await p.locator('#like .sr').textContent(), '129 likes');
    await p.click('#like button'); assert.equal(await p.locator('#like .sr').textContent(), '128 likes');
  },
  async 'theme changes and is remembered'(p) {
    await p.check('#theme input[value=dark]', { force: true });
    await p.reload(); assert.equal(await p.getAttribute('html', 'data-theme'), 'dark');
  },
  async 'charge fills to 100 and stops'(p) {
    await p.click('#charge button'); await p.clock.runFor(12000);
    assert.equal(await p.getAttribute('#charge .cells', 'aria-valuenow'), '100');
    assert.equal(await p.locator('#charge .cells .on').count(), 10);
  },
  async 'pin rejects wrong code, accepts right one by keyboard'(p) {
    const read = p.locator('#pin .read');
    for (let i = 0; i < 4; i++) await p.click('#pin [data-key="9"]');
    assert.match(await read.textContent(), /Wrong/);
    await p.keyboard.type('123'); await p.keyboard.press('Backspace'); await p.keyboard.type('34');
    assert.equal(await read.textContent(), 'Unlocked');
  },
  async 'tape plays, pauses and skips'(p) {
    await p.click('#tape [data-act=play]'); await p.waitForSelector('#tape [aria-label=Pause]');
    await p.click('#tape [data-act=fwd]');
    await p.waitForFunction(() => document.querySelector('#tape .seg').dataset.text >= '00:05');
    await p.click('#tape [data-act=play]'); await p.waitForSelector('#tape [aria-label=Play]');
  },
  async 'bell clears and rings'(p) {
    await p.click('#bell [data-act=clear]'); assert.equal(await p.locator('#bell .read').textContent(), 'All caught up');
    await p.click('#bell [data-act=add]'); assert.equal(await p.locator('#bell .badge').textContent(), '1');
  },
  async 'send delivers, and refuses an empty message'(p) {
    await p.click('#send button'); await p.clock.runFor(700);
    assert.equal(await p.locator('#send .read').textContent(), 'Delivered');
    await p.click('#send button'); assert.equal(await p.locator('#send .read').textContent(), 'Type a message first');
  },
  async 'fits a 360px phone without sideways scroll'(p) {
    await p.setViewportSize({ width: 360, height: 800 });
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('section')].filter(s => {
      const u = s.querySelector('.unit').getBoundingClientRect();
      return [...s.querySelectorAll('.unit > *:not(.sr)')].some(c => c.getBoundingClientRect().right > u.right - 6);
    }).map(s => s.id)), []);
  },
};

const results = await Promise.all(Object.entries(tests).map(async ([name, run]) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
  const page = await context.newPage(), errors = [];
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => errors.push(e.message));
  try {
    if (/timer|charge|send/.test(name)) await page.clock.install();
    await page.goto(url); await run(page); assert.deepEqual(errors, []);
    console.log('pass', name); return true;
  } catch (e) { console.log('FAIL', name, '\n ', e.message); return false; }
  finally { await context.close(); }
}));
await browser.close();
process.exit(results.every(Boolean) ? 0 : 1);
