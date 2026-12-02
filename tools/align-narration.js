// Put ONE continuous narration recording on the video, each line at its exact time.
//   node tools/align-narration.js <narration-audio> <video.mp4> <out.mp4> [--noise=-35]
//
// How it works: the recording is the 29 lines of narration/full-script.txt read in order.
// It finds the pauses in the audio, then picks the 28 pauses that best split it into the
// 29 lines (using each line's length as a guide and preferring the longer pauses), cuts
// at those pauses only, places each line at its start time from lines.json, speeds up a
// line slightly (max 12%) if it would run into the next one, and mixes it in with the
// music ducked underneath (tools/add-voiceover.js).
const fs = require("fs"), path = require("path"), os = require("os"), { execFileSync, spawnSync } = require("child_process");
const args = process.argv.slice(2).filter(a => !a.startsWith("--"));
const opt = Object.fromEntries(process.argv.slice(2).filter(a => a.startsWith("--")).map(a => a.slice(2).split("=")));
const [input, video, out] = args;
if (!input || !video || !out) { console.log("usage: node tools/align-narration.js <narration-audio> <video.mp4> <out.mp4> [--noise=-35]"); process.exit(1); }
const L = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../videos/flash-crash/narration/lines.json"), "utf8"));
const N = L.length;
const work = fs.mkdtempSync(path.join(os.tmpdir(), "narr-"));
const full = path.join(work, "full.wav");
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", input, "-ac", "1", "-ar", "44100", full]);
const total = parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", full]).toString());

function silences(noise, minDur) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", full, "-af", `silencedetect=noise=${noise}dB:d=${minDur}`, "-f", "null", "-"], { encoding: "utf8" });
  const s = [], txt = r.stderr;
  let st = null;
  for (const line of txt.split("\n")) {
    let m = line.match(/silence_start: ([\d.]+)/); if (m) st = parseFloat(m[1]);
    m = line.match(/silence_end: ([\d.]+)/); if (m && st !== null) { s.push({ s: st, e: parseFloat(m[1]) }); st = null; }
  }
  if (st !== null) s.push({ s: st, e: total });
  return s.map(x => ({ ...x, d: x.e - x.s }));
}
let noise = parseFloat(opt.noise || -35), sil = silences(noise, 0.1);
// speech span
const lead = sil.find(x => x.s < 0.05), tail = sil.find(x => x.e > total - 0.05);
const sp0 = lead ? lead.e : 0, sp1 = tail ? tail.s : total;
let cand = sil.filter(x => x.s > sp0 + 0.15 && x.e < sp1 - 0.15);
if (cand.length < N - 1) {
  for (const [n2, d2] of [[-32, 0.08], [-28, 0.06], [-25, 0.05]]) {
    const s2 = silences(n2, d2).filter(x => x.s > sp0 + 0.15 && x.e < sp1 - 0.15);
    if (s2.length >= N - 1) { cand = s2; noise = n2; break; }
  }
}
if (cand.length < N - 1) { console.error(`Found only ${cand.length} pauses; need ${N - 1}. Is this the full script, read with pauses between lines?`); process.exit(2); }

// expected relative length of each line
const weight = l => l.say.replace(/[^A-Za-z0-9]/g, "").length + 6 * (l.say.match(/[.,?:…]/g) || []).length;
const W = L.map(weight), Wsum = W.reduce((a, b) => a + b, 0);
const topPause = cand.map(x => x.d).sort((a, b) => b - a).slice(0, N - 1).reduce((a, b) => a + b, 0);
const speech = (sp1 - sp0) - topPause;
const E = W.map(w => w / Wsum * speech);
const sceneBreak = i => L[i + 1] && L[i + 1].scene !== L[i].scene;   // after line i

// DP: choose N-1 pauses (in order) minimising length mismatch, rewarding long pauses
const C = cand.length, INF = 1e18;
const segCost = (i, a, b) => { const d = b - a, r = (d - E[i]) / E[i]; return r * r * 4 + (d < 0.25 ? 50 : 0); };
const pauseCost = (i, c) => -1.2 * Math.log(Math.max(0.05, cand[c].d)) - (sceneBreak(i) ? 0.8 * Math.log(Math.max(0.05, cand[c].d)) : 0);
const f = Array.from({ length: N }, () => new Float64Array(C).fill(INF)), from = Array.from({ length: N }, () => new Int32Array(C).fill(-1));
for (let c = 0; c < C; c++) f[0][c] = segCost(0, sp0, cand[c].s) + pauseCost(0, c);
for (let i = 1; i < N - 1; i++) for (let c = i; c < C; c++) {
  let best = INF, bi = -1;
  for (let p = i - 1; p < c; p++) { if (f[i - 1][p] >= INF) continue; const v = f[i - 1][p] + segCost(i, cand[p].e, cand[c].s); if (v < best) { best = v; bi = p; } }
  if (bi >= 0) { f[i][c] = best + pauseCost(i, c); from[i][c] = bi; }
}
let bestEnd = INF, last = -1;
for (let c = N - 2; c < C; c++) { const v = f[N - 2][c] + segCost(N - 1, cand[c].e, sp1); if (v < bestEnd) { bestEnd = v; last = c; } }
const cuts = new Array(N - 1); cuts[N - 2] = last;
for (let i = N - 2; i > 0; i--) cuts[i - 1] = from[i][cuts[i]];

// cut, fit, report
const clips = path.join(work, "clips"); fs.mkdirSync(clips);
const DUR = 86;
const rows = [], offsets = {};
let prevEnd = -1;
for (let i = 0; i < N; i++) {
  const a = i === 0 ? sp0 : cand[cuts[i - 1]].e, b = i === N - 1 ? sp1 : cand[cuts[i]].s;
  const a2 = Math.max(0, a - 0.03), b2 = Math.min(total, b + 0.1);
  const len = b2 - a2;
  const nextStart = i < N - 1 ? L[i + 1].start : DUR - 0.35;
  let at = L[i].start, status = [];
  if (prevEnd + 0.12 > at) { at = prevEnd + 0.12; status.push("late " + (at - L[i].start).toFixed(2) + "s"); }   // previous line spilled over
  // running long? first start a little earlier, into the quiet after the previous line (max 0.4 s)
  if (len > nextStart - 0.06 - at && at <= L[i].start) {
    const sh = Math.max(0, Math.min(len - (nextStart - 0.06 - at), at - (prevEnd + 0.15), 0.4));
    if (sh > 0.01) { at -= sh; status.push("early " + sh.toFixed(2) + "s"); }
  }
  // then speed up slightly (max 12%), then let it run up to 0.35 s into the next line's slot
  const room = nextStart - 0.06 - at;
  let tempo = len > room ? Math.min(1.12, len / room) : 1;
  if (tempo > 1.001) status.push("x" + tempo.toFixed(2));
  const spill = at + len / tempo - (nextStart - 0.06);
  if (spill > 0.35) status.push("TOO LONG");
  else if (spill > 0.005 && i < N - 1) status.push("next +" + spill.toFixed(2) + "s");
  const avail = room;
  status = status.join(", ") || "ok";
  const ratio = (b - a) / E[i];
  if (ratio < 0.5 || ratio > 2) status += " · check split";
  const fo = Math.max(0, len / tempo - 0.05);
  const name = String(i + 1).padStart(2, "0");
  execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", a2.toFixed(3), "-to", b2.toFixed(3), "-i", full,
    "-af", `${tempo > 1.001 ? "atempo=" + tempo.toFixed(4) + "," : ""}afade=t=in:d=0.015,afade=t=out:st=${fo.toFixed(3)}:d=0.05`,
    path.join(clips, name + ".wav")]);
  offsets[name] = +at.toFixed(3);
  prevEnd = at + len / tempo;
  rows.push({ n: i + 1, at, len: len / tempo, avail, tempo, status, say: L[i].say });
}
fs.writeFileSync(path.join(clips, "offsets.json"), JSON.stringify(offsets));
console.log(`\nNarration: ${total.toFixed(1)} s file, ${cand.length} pauses found (noise ${noise} dB)\n`);
console.log("  #  starts   length  adjustments              line");
for (const r of rows) console.log(`${String(r.n).padStart(3)}  ${r.at.toFixed(2).padStart(6)}s  ${r.len.toFixed(2).padStart(5)}s  ${r.status.padEnd(24)} ${r.say}`);
const bad = rows.filter(r => /TOO LONG|check/.test(r.status));
fs.writeFileSync(out.replace(/\.mp4$/i, "") + "-alignment.json", JSON.stringify({ input, noise, rows, cuts: cuts.map(c => cand[c]) }, null, 1));
execFileSync("node", [path.join(__dirname, "add-voiceover.js"), video, clips, out], { stdio: "inherit" });
console.log(bad.length ? `\n${bad.length} line(s) need a look: ${bad.map(r => r.n).join(", ")}` : "\nAll 29 lines placed, none cut off.");
