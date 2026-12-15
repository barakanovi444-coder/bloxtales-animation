// Renders index.html into an MP4 (720x1280, 9:16) with the generated soundtrack.
// Usage: node tools/render-video.js [fps] [out.mp4] [page.html] [scale]
//   scale 1.5 -> 1080x1920 (only for pages that support ?scale=)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const FPS = parseInt(process.argv[2] || '30', 10);
const OUT = path.resolve(process.argv[3] || 'bloxtales.mp4');
const ROOT = path.resolve(__dirname, '..');
const PAGE = process.argv[4] || 'index.html';
const SCALE = process.argv[5] || '1';
const SR = 48000;

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bloxtales-'));
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Stop the live loop and route audio into an offline (non-realtime) context.
  await page.addInitScript(({ SR }) => {
    window.requestAnimationFrame = () => 0;
    window.AudioContext = function () {
      return new OfflineAudioContext(2, Math.ceil(SR * window.LOOP_FOR_AUDIO), SR);
    };
    window.webkitAudioContext = undefined;
  }, { SR });

  await page.goto('file://' + path.join(ROOT, PAGE) + '?clean=1&scale=' + SCALE);
  const DURATION = await page.evaluate(() => { window.LOOP_FOR_AUDIO = LOOP; return LOOP; });

  // ---- Audio: replay the story clock in 10 ms steps, then render offline ----
  console.log('Rendering audio...');
  const wavB64 = await page.evaluate(async ({ DURATION }) => {
    initAudio();
    const ac = A.ctx;
    let simNow = 0;
    Object.defineProperty(ac, 'currentTime', { get: () => simNow });
    A.running = true; A.lastT = null;
    if (typeof resetFall === 'function') resetFall();
    for (let i = 0; i * 0.01 < DURATION; i++) {
      const t = i * 0.01;
      if (typeof FALL_START !== 'undefined') {
        const s = t - FALL_START;
        if (s >= 0) updateFall(s); else resetFall();
      }
      simNow = t;
      audioUpdate(t);
    }
    const buf = await ac.startRendering();
    // encode 16-bit PCM WAV
    const n = buf.length, ch = buf.numberOfChannels;
    const dv = new DataView(new ArrayBuffer(44 + n * ch * 2));
    const ws = (o, s) => { for (let k = 0; k < s.length; k++) dv.setUint8(o + k, s.charCodeAt(k)); };
    ws(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); ws(8, 'WAVE');
    ws(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true);
    dv.setUint16(22, ch, true); dv.setUint32(24, buf.sampleRate, true);
    dv.setUint32(28, buf.sampleRate * ch * 2, true); dv.setUint16(32, ch * 2, true);
    dv.setUint16(34, 16, true); ws(36, 'data'); dv.setUint32(40, n * ch * 2, true);
    const data = []; for (let c = 0; c < ch; c++) data.push(buf.getChannelData(c));
    let o = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) {
      const v = Math.max(-1, Math.min(1, data[c][i]));
      dv.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2;
    }
    const bytes = new Uint8Array(dv.buffer);
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }, { DURATION });
  const wavPath = path.join(tmp, 'audio.wav');
  fs.writeFileSync(wavPath, Buffer.from(wavB64, 'base64'));

  // ---- Video: draw each frame at an exact story time and pipe it to ffmpeg ----
  const frames = Math.round(DURATION * FPS);
  const ff = spawn('ffmpeg', [
    '-y', '-loglevel', 'error',
    '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-i', wavPath,
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT
  ], { stdio: ['pipe', 'inherit', 'inherit'] });

  await page.evaluate(() => { if (typeof resetFall === 'function') resetFall(); });
  for (let f = 0; f < frames; f++) {
    const url = await page.evaluate((t) => {
      ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
      ctx.clearRect(0, 0, W, H);
      draw(t);
      return canvas.toDataURL('image/png');
    }, f / FPS);
    const png = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
    if (f % FPS === 0) process.stdout.write(`\rFrames ${f}/${frames}`);
  }
  ff.stdin.end();
  await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`\nDone: ${OUT}`);
})().catch(e => { console.error(e); process.exit(1); });
