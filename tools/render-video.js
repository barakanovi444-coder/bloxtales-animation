// Render the animation to MP4 (1080x1920, 30 fps, with the synthesised audio).
//   node tools/render-video.js [out.mp4] [fps] [from] [to]
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const fs = require("fs"), path = require("path"), os = require("os");
(async () => {
  const out = path.resolve(process.argv[2] || "renders/flash-crash-scenes-1-3.mp4");
  const fps = +(process.argv[3] || 30);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 540, height: 960 } });
  p.on("pageerror", e => console.error("PAGE ERROR", e.message));
  await p.goto("file://" + path.resolve(__dirname, "../videos/flash-crash/index.html") + "?render");
  const dur = await p.evaluate(() => FC.DUR);
  const from = +(process.argv[4] || 0), to = +(process.argv[5] || dur);
  const wav = path.join(os.tmpdir(), "fc-audio-" + process.pid + ".wav");
  fs.writeFileSync(wav, Buffer.from(await p.evaluate(() => FC.audioWav()), "base64"));
  const ff = spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(fps), "-i", "-",
    "-ss", String(from), "-t", String(to - from), "-i", wav,
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
    "-af", "alimiter=limit=0.89:level=false", "-c:a", "aac", "-b:a", "192k", "-shortest", out], { stdio: ["pipe", "inherit", "inherit"] });
  const n = Math.round((to - from) * fps);
  for (let i = 0; i < n; i++) {
    const d = await p.evaluate(t => FC.frameJPEG(t, 0.95), from + i / fps);
    if (!ff.stdin.write(Buffer.from(d.split(",")[1], "base64"))) await new Promise(r => ff.stdin.once("drain", r));
    if (i % 75 === 0) process.stdout.write(`frame ${i}/${n}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on("close", r));
  fs.unlinkSync(wav);
  await b.close();
  console.log("wrote", out);
})();
