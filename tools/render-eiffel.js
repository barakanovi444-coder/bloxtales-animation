// Renders eiffel.html into a 1080x1920, 30 fps MP4 with its soundtrack.
// Usage: node tools/render-eiffel.js [output.mp4] [--no-captions]
// Needs: Playwright (Chromium) and ffmpeg.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

(async () => {
  const args = process.argv.slice(2);
  const noCaptions = args.includes('--no-captions');
  const out = path.resolve(args.find(a => !a.startsWith('--')) || 'exports/eiffel-short.mp4');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const FPS = 30;

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.error('page error:', e));
  const url = 'file://' + path.resolve(__dirname, '..', 'eiffel.html') + '?render=1' + (noCaptions ? '&captions=0' : '');
  await page.goto(url);
  await page.waitForFunction(() => window.__film);
  const duration = await page.evaluate(() => window.__film.duration);

  console.log('Rendering soundtrack...');
  const wavPath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'eiffel-')), 'soundtrack.wav');
  fs.writeFileSync(wavPath, Buffer.from(await page.evaluate(() => window.__film.audioWavBase64()), 'base64'));

  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-i', wavPath,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-maxrate', '10M', '-bufsize', '20M', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-t', String(duration),
    '-movflags', '+faststart', out
  ], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));

  const frames = Math.round(duration * FPS);
  for (let f = 0; f < frames; f++) {
    const b64 = await page.evaluate(t => window.__film.frameJpeg(t, 0.93), f / FPS);
    if (!ff.stdin.write(Buffer.from(b64, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log(`frame ${f}/${frames}`);
  }
  ff.stdin.end();
  await done;
  await browser.close();
  console.log('Saved', out);
})().catch(e => { console.error(e); process.exit(1); });
