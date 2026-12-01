// Render stills: node tools/frames.js <out-dir> t1 t2 ...   (uses ?render mode)
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
(async () => {
  const [,, out, ...times] = process.argv;
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 540, height: 960 } });
  p.on("pageerror", e => console.error("PAGE ERROR", e.message));
  p.on("console", m => { if (m.type() === "error" || m.type() === "warning") console.error("console:", m.text()); });
  await p.goto("file://" + path.resolve("videos/flash-crash/index.html") + "?render");
  for (const t of times) {
    const d = await p.evaluate(t => FC.frameJPEG(+t, 0.85), t);
    fs.writeFileSync(path.join(out, "f" + String(t).padStart(5, "0") + ".jpg"), Buffer.from(d.split(",")[1], "base64"));
  }
  await b.close();
})();
