// node render/stills.js out_dir 1 7 12 ...  -> contact sheet frames
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [out, ...times] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 360, height: 640 } });
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../lina/index.html') + '?render=1');
  for (const t of times) {
    await p.evaluate(t => window.renderFrame(t), parseFloat(t));
    const data = await p.evaluate(() => document.getElementById('game').toDataURL('image/jpeg', 0.8));
    require('fs').writeFileSync(`${out}/f_${String(t).padStart(5,'0')}.jpg`, Buffer.from(data.split(',')[1], 'base64'));
  }
  if (errs.length) console.log('ERRORS', errs);
  await b.close();
})();
