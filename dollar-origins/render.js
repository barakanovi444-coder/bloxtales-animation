// Usage: node render.js frames <t1,t2,...> outdir   |  node render.js video <startFrame> <endFrame> out.mp4  | node render.js cues out.json
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const FPS = 30;
(async () => {
  const [mode, a, b, c] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] });
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
  page.on('console', m => { if (m.type() === 'error') console.error('PAGE:', m.text()); });
  page.on('pageerror', e => console.error('PAGEERR:', e.message));
  await page.goto('file://' + path.resolve(__dirname, process.env.PAGE || 'film.html'));
  await page.evaluate(() => window.ready);
  const grab = async t => { const d = await page.evaluate(t => { draw(t); return document.getElementById('c').toDataURL('image/jpeg', 0.94); }, t); return Buffer.from(d.split(',')[1], 'base64'); };
  await grab(0); await grab(0.5); // warm-up: first canvas draw can come back blank
  if (mode === 'cues') { const info = await page.evaluate(() => ({ cues: window.cues(), end: window.END, sb: window.SB, vo: window.VO || null, partinfo: window.PARTINFO || null, chunks: window.CHUNKS.map(c => ({ t0: c.t0, t1: c.t1, text: c.words.map(w => w.w).join(' ') })) })); fs.writeFileSync(a, JSON.stringify(info, null, 1)); }
  else if (mode === 'frames') { fs.mkdirSync(b, { recursive: true }); for (const t of a.split(',').map(Number)) fs.writeFileSync(path.join(b, `f_${t.toFixed(2)}.jpg`), await grab(t)); }
  else if (mode === 'video') {
    const s = +a, e = +b;
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-pix_fmt', 'yuv420p', '-r', String(FPS), c], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = s; f < e; f++) { const buf = await grab(f / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (f % 150 === 0) console.log(c, f); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
