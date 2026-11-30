// Frame-accurate export: renders every frame in headless Chromium, pipes to ffmpeg.
// Usage: node tools/render.mjs [--out output/name.mp4] [--audio mix.wav | --no-audio] [--from s] [--to s]
//        node tools/render.mjs --remux existing.mp4 --out new.mp4   (re-render only the soundtrack, copy the video stream)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : d; };
const out = resolve(root, arg('--out', 'output/cinematic-story.mp4'));
const audioArg = arg('--audio'), noAudio = process.argv.includes('--no-audio');

const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.otf': 'font/otf', '.ttf': 'font/ttf' };
const server = createServer(async (req, res) => {
  try {
    const p = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(root)) throw 0;
    res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' });
    res.end(await readFile(p.endsWith('/') ? p + 'index.html' : p));
  } catch { res.writeHead(404); res.end(); }
}).listen(0);
const port = server.address().port;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto(`http://localhost:${port}/index.html?export`);
await page.waitForFunction(() => window.__cinematic?.ready, null, { timeout: 30000 });
const { fps, duration } = await page.evaluate(() => ({ fps: __cinematic.fps, duration: __cinematic.duration }));
const from = +arg('--from', 0), to = +arg('--to', duration);
const total = Math.round((to - from) * fps);

// Soundtrack: synthesized in the page (OfflineAudioContext) unless --audio file or --no-audio is given.
let audioPath = audioArg && resolve(audioArg);
if (!audioPath && !noAudio) {
  audioPath = resolve(root, 'output/_soundtrack.wav');
  await writeFile(audioPath, Buffer.from(await page.evaluate(() => __cinematic.renderAudio()), 'base64'));
  console.log('soundtrack rendered');
}
const remux = arg('--remux');
if (remux) {
  await new Promise((res, rej) => spawn('ffmpeg', ['-y', '-v', 'error', '-i', resolve(remux), '-i', audioPath, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' }).on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
  await browser.close(); server.close(); console.log(`Wrote ${out} (soundtrack remuxed)`); process.exit(0);
}
const ffArgs = ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-'];
if (audioPath) ffArgs.push('-i', audioPath, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k', '-shortest');
ffArgs.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out);
const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });

for (let f = 0; f < total; f++) {
  const dataUrl = await page.evaluate(t => { __cinematic.renderAt(t); return document.getElementById('stage').toDataURL('image/png'); }, from + f / fps);
  ff.stdin.write(Buffer.from(dataUrl.split(',')[1], 'base64'));
  if (f % fps === 0) process.stdout.write(`\rframe ${f}/${total}`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close(); server.close();
console.log(`\nWrote ${out}`);
