#!/usr/bin/env node
// Render a deterministic HTML timeline (window.render(t), window.DURATION) to MP4.
// Page may set window.SIZE = [w, h] (default 1920x1080).
// usage: node render.cjs <page.html> <out.mp4> [fps=30] [from=0] [to=DURATION]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');

async function main() {
  const [html, out, fpsArg, fromArg, toArg] = process.argv.slice(2);
  if (!html || !out) {
    console.error('usage: node render.cjs <page.html> <out.mp4> [fps] [from] [to]');
    process.exit(1);
  }
  const fps = Number(fpsArg) || 30;
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.goto(`file://${path.resolve(html)}?render=1`);
    const [w, h] = await page.evaluate(() => window.SIZE || [1920, 1080]);
    await page.setViewportSize({ width: w, height: h });
    await page.evaluate(() => document.fonts.ready);
    const duration = await page.evaluate(() => window.DURATION);
    const from = Number(fromArg) || 0;
    const to = toArg ? Number(toArg) : duration;

    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps),
      '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))));

    const frames = Math.round((to - from) * fps);
    for (let i = 0; i < frames; i++) {
      await page.evaluate(t => window.render(t), from + i / fps);
      const png = await page.screenshot({ type: 'png' });
      if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await done;
    console.error(`wrote ${out} (${frames} frames @ ${fps}fps)`);
  } finally {
    await browser.close();
  }
}

main().catch(err => { console.error(err.message); process.exit(1); });
