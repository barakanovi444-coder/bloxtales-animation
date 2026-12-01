// Screenshot a page: node tools/shot.js <html> <out.png> [w] [h]
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const [,, file, out, w = "2400", h = "1600"] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on("pageerror", e => console.error("PAGE ERROR", e.message));
  p.on("console", m => { if (m.type() === "error") console.error("console:", m.text()); });
  await p.goto("file://" + path.resolve(file).split("?")[0] + (file.includes("?") ? "?" + file.split("?")[1] : ""));
  await p.waitForTimeout(400);
  await p.screenshot({ path: out });
  await b.close();
})();
