// Renders lina/index.html to an MP4 (720x1280, 30 fps) with narration + music/SFX.
// usage: node render/render.js out.mp4 [fps]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
(async () => {
  const out = path.resolve(process.argv[2] || 'lina-part1.mp4');
  const fps = parseInt(process.argv[3] || '30', 10);
  const root = path.resolve(__dirname, '..');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'bloxrender-'));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 360, height: 640 } });
  p.on('pageerror', e => console.error('page error:', e.message));
  await p.goto('file://' + path.join(root, 'lina/index.html') + '?render=1');
  const len = await p.evaluate(() => window.STORY_LEN);

  // 1) music + sound effects (offline Web Audio), raw PCM s16le stereo 44.1k
  const b64 = await p.evaluate(() => window.renderSoundtrack());
  fs.writeFileSync(path.join(tmp, 'sfx.raw'), Buffer.from(b64, 'base64'));

  // 2) frames piped into ffmpeg
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps),
    '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p',
    path.join(tmp, 'video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(len * fps);
  for (let i = 0; i < n; i++) {
    const data = await p.evaluate(t => { window.renderFrame(t); return document.getElementById('game').toDataURL('image/jpeg', 0.93); }, i / fps);
    if (!ff.stdin.write(Buffer.from(data.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 300 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await b.close();

  // 3) mux: narration (louder) + soundtrack
  await new Promise((res, rej) => {
    const m = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(tmp, 'video.mp4'),
      '-i', path.join(root, 'lina/narration.mp3'),
      '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', path.join(tmp, 'sfx.raw'),
      '-filter_complex', '[1:a]aformat=channel_layouts=stereo,volume=1.0[v];[2:a]volume=0.8[s];[v][s]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[a]',
      '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(len), '-movflags', '+faststart', out],
      { stdio: 'inherit' });
    m.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg mux failed')));
  });
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('wrote', out);
})();
