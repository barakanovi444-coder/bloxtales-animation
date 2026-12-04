// Renders scene1.html to an MP4 (1280x720, 30 fps) with its music + sound design.
// The browser narrator (speech synthesis) can't be captured, so narration appears
// as burned-in subtitles; add a voice-over track in your editor.
//
//   node export.js [out.mp4] [fps]
//
// Needs: Playwright (Chromium) and ffmpeg.
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

const OUT = path.resolve(process.argv[2] || path.join(__dirname, "renders", "scene1.mp4"));
const FPS = parseInt(process.argv[3] || "30", 10);
const PAGE = "file://" + path.join(__dirname, "scene1.html") + "?clean=1&t=0";

(async () => {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(PAGE);
  await page.waitForTimeout(500);
  const LOOP = await page.evaluate(() => window.LOOP);

  // 1) soundtrack, rendered offline (identical to the live score)
  const wavB64 = await page.evaluate(async (len) => {
    const sr = 48000;
    const ac = new OfflineAudioContext(2, Math.ceil(sr * len), sr);
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 3;
    const master = ac.createGain(); master.gain.value = 0.9;
    master.connect(comp); comp.connect(ac.destination);
    window.scoreRun(ac, master, 0);
    const buf = await ac.startRendering();
    const n = buf.length, ch = 2;
    const dv = new DataView(new ArrayBuffer(44 + n * ch * 2));
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, "RIFF"); dv.setUint32(4, 36 + n * ch * 2, true); ws(8, "WAVE"); ws(12, "fmt ");
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true);
    dv.setUint16(34, 16, true); ws(36, "data"); dv.setUint32(40, n * ch * 2, true);
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    let o = 44;
    for (let i = 0; i < n; i++) {
      dv.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true); o += 2;
      dv.setInt16(o, Math.max(-1, Math.min(1, R[i])) * 32767, true); o += 2;
    }
    const bytes = new Uint8Array(dv.buffer);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }, LOOP);
  const wav = path.join(os.tmpdir(), "scene1-audio-" + process.pid + ".wav");
  fs.writeFileSync(wav, Buffer.from(wavB64, "base64"));
  console.log("audio rendered");

  // 2) frames piped straight into ffmpeg
  const ff = spawn("ffmpeg", [
    "-y", "-loglevel", "error",
    "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
    "-i", wav,
    "-c:v", "libx264", "-preset", "medium", "-crf", "26", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", OUT
  ], { stdio: ["pipe", "inherit", "inherit"] });

  const total = Math.round(LOOP * FPS);
  for (let i = 0; i < total; i++) {
    const b64 = await page.evaluate((t) => {
      window.renderAt(t);
      return document.getElementById("film").toDataURL("image/png").split(",")[1];
    }, i / FPS);
    if (!ff.stdin.write(Buffer.from(b64, "base64"))) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % FPS === 0) process.stdout.write("\rframe " + i + "/" + total);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  fs.unlinkSync(wav);
  await browser.close();
  console.log("\nwrote " + OUT);
})();
