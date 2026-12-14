// Export the horror clip to MP4 (720x1280, 30 fps, with sound).
// Usage:  node horror/render.js [out.mp4]
// Needs: Playwright (Chromium) and ffmpeg.
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const FPS = 30;
const out = path.resolve(process.argv[2] || path.join(__dirname, "horror.mp4"));
const page_url = "file://" + path.join(__dirname, "index.html") + "?render";

(async () => {
  const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
  page.on("pageerror", (e) => { console.error("page error:", e); process.exit(1); });
  await page.goto(page_url);

  const loop = await page.evaluate(() => window.LOOP_SECONDS);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "horror-"));
  const wav = path.join(tmp, "audio.wav");

  console.log("rendering audio...");
  const b64 = await page.evaluate(() => window.renderAudio(44100));
  fs.writeFileSync(wav, Buffer.from(b64, "base64"));

  console.log("rendering frames...");
  const ff = spawn("ffmpeg", [
    "-y", "-loglevel", "error",
    "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-i", wav,
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
    out
  ], { stdio: ["pipe", "inherit", "inherit"] });

  const frames = Math.round(loop * FPS);
  for (let i = 0; i < frames; i++) {
    const url = await page.evaluate((t) => window.renderFrame(t), i / FPS);
    const buf = Buffer.from(url.split(",")[1], "base64");
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 60 === 0) process.stdout.write(`  ${i}/${frames}\r`);
  }
  ff.stdin.end();
  await new Promise((r, j) => ff.on("close", (c) => (c === 0 ? r() : j(new Error("ffmpeg " + c)))));
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("\ndone:", out);
})();
