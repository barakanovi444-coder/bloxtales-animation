// Render a page's <canvas> to PNG. Usage: node tools/still.mjs design/page.html out.png [selector]
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [page_, out, sel = 'canvas'] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer(async (req, res) => {
  try { const p = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)); if (!p.startsWith(root)) throw 0;
    res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' }); res.end(await readFile(p)); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('pageerror', e => console.error('PAGE ERROR', e.message));
await page.goto(`http://localhost:${server.address().port}/${page_}`);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 15000 });
const url = await page.$eval(sel, c => c.toDataURL('image/png'));
await writeFile(resolve(out), Buffer.from(url.split(',')[1], 'base64'));
await browser.close(); server.close(); console.log('wrote', out);
