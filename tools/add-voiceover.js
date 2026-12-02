// Mix generated voice clips into the rendered video at their exact times, ducking the music.
//   node tools/add-voiceover.js <video.mp4> <clips-dir> <out.mp4>
// clips-dir holds 01.mp3 … NN.mp3 (or .wav/.m4a), one per line in narration/lines.json.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const [,, video, clipsDir, out] = process.argv;
if (!video || !clipsDir || !out) { console.log("usage: node tools/add-voiceover.js <video.mp4> <clips-dir> <out.mp4>"); process.exit(1); }
const L = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../videos/flash-crash/narration/lines.json"), "utf8"));
const files = fs.readdirSync(clipsDir);
const offsets = files.includes("offsets.json") ? JSON.parse(fs.readFileSync(path.join(clipsDir, "offsets.json"), "utf8")) : {};   // optional per-clip start times
const inputs = [], parts = [];
let warn = 0;
for (const l of L) {
  const base = String(l.id).padStart(2, "0");
  const f = files.find(x => !x.endsWith(".json") && x.startsWith(base + ".") || x.startsWith(base + "_") || x.startsWith(base + "-"));
  if (!f) { console.warn(`missing clip for line ${base}: "${l.say}"`); warn++; continue; }
  const fp = path.join(clipsDir, f);
  const dur = parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", fp]).toString());
  const next = L[L.indexOf(l) + 1];
  const at = offsets[base] !== undefined ? offsets[base] : l.start;
  const room = (next ? (offsets[String(next.id).padStart(2, "0")] ?? next.start) : 86) - at;   // until the next line starts
  if (dur > room + 0.05) { console.warn(`line ${base} is ${dur.toFixed(2)} s but only ${room.toFixed(2)} s fit before the next line; it will overlap`); warn++; }
  inputs.push("-i", fp);
  parts.push({ idx: inputs.length / 2, ms: Math.round(at * 1000) });
}
if (!parts.length) { console.error("no clips found"); process.exit(1); }
const fc = parts.map((p, i) => `[${p.idx}:a]aresample=44100,aformat=channel_layouts=stereo,adelay=${p.ms}|${p.ms},volume=1.6[v${i}]`).join(";") +
  `;${parts.map((_, i) => `[v${i}]`).join("")}amix=inputs=${parts.length}:normalize=0,apad,asplit=2[vo1][vo2]` +
  `;[0:a][vo1]sidechaincompress=threshold=0.03:ratio=8:attack=15:release=350[duck]` +
  `;[duck][vo2]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[aout]`;
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", video, ...inputs, "-filter_complex", fc,
  "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", out], { stdio: "inherit" });
console.log(`wrote ${out} (${parts.length} voice clips${warn ? ", " + warn + " warning(s) above" : ""})`);
