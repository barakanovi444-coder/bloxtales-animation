// Contact sheet of frames at given times: node tools/contact.mjs out.png 0.5 1.8 2.6 ...
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [out, ...times] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.otf': 'font/otf', '.ttf': 'font/ttf' };
const server = createServer(async (req, res) => {
  try { const p = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!p.startsWith(root)) throw 0;
    res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(await readFile(p)); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const browser = await chromium.launch(), page = await browser.newPage();
page.on('pageerror', e => console.error('PAGE ERROR', e.message)); page.on('console', m => m.type() === 'error' && console.error(m.text()));
await page.goto(`http://localhost:${server.address().port}/index.html?export`);
await page.waitForFunction(() => window.__cinematic?.ready, null, { timeout: 30000 });
const url = await page.evaluate(ts => {
  const cols = Math.min(ts.length, 5), rows = Math.ceil(ts.length / cols), w = 360, h = 640;
  const sheet = document.createElement('canvas'); sheet.width = cols * (w + 10) + 10; sheet.height = rows * (h + 50) + 10;
  const c = sheet.getContext('2d'); c.fillStyle = '#111'; c.fillRect(0, 0, sheet.width, sheet.height);
  ts.forEach((t, i) => { __cinematic.renderAt(+t); const x = 10 + (i % cols) * (w + 10), y = 10 + Math.floor(i / cols) * (h + 50);
    c.drawImage(document.getElementById('stage'), x, y + 40, w, h); c.fillStyle = '#eee'; c.font = '700 26px Inter'; c.fillText(`${(+t).toFixed(2)}s`, x, y + 30); });
  return sheet.toDataURL('image/png');
}, times);
await writeFile(resolve(out), Buffer.from(url.split(',')[1], 'base64'));
await browser.close(); server.close(); console.log('wrote', out);
