// Build the narration deliverables from videos/flash-crash/narration/lines.json
//   node tools/narration-export.js
// -> script.md (voice script with timings + direction), captions.srt, voice-lines.csv, voice-lines.txt
const fs = require("fs"), path = require("path");
const dir = path.resolve(__dirname, "../videos/flash-crash/narration");
const L = JSON.parse(fs.readFileSync(path.join(dir, "lines.json"), "utf8"));
const SCENES = {
  1: "The Hook", 2: "The Ordinary Life", 3: "The Market Moves", 4: "The Secret Program",
  5: "How Spoofing Works", 6: "The Investigation", 7: "The Consequences"
};
const tc = s => { const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0") + ":" + String(sec).padStart(2, "0") + "," + String(ms % 1000).padStart(3, "0"); };
const mmss = s => Math.floor(s / 60) + ":" + (s % 60).toFixed(2).padStart(5, "0");
const id2 = n => String(n).padStart(2, "0");

// SRT (on-screen captions)
fs.writeFileSync(path.join(dir, "captions.srt"), L.map((l, i) => `${i + 1}\n${tc(l.start)} --> ${tc(l.end)}\n${l.caption}\n`).join("\n"));
// CSV for batch voice generation
const q = s => '"' + s.replace(/"/g, '""') + '"';
fs.writeFileSync(path.join(dir, "voice-lines.csv"),
  "file,scene,start,end,max_seconds,text,direction\n" +
  L.map(l => [id2(l.id) + ".mp3", l.scene, l.start.toFixed(2), l.end.toFixed(2), (l.end - l.start).toFixed(2), q(l.say), q(l.note)].join(",")).join("\n") + "\n");
// plain text, one line per clip
fs.writeFileSync(path.join(dir, "voice-lines.txt"), L.map(l => l.say).join("\n") + "\n");

// script.md
let md = `# Narration script: "How I Made $879,000 From My Bedroom"

Total runtime **1:26** · ${L.length} lines · first-person dramatization of the Navinder Singh Sarao story.
Captions in the video are already timed to these lines (\`captions.srt\` has the same timings).

## Voice direction
- **Who:** man in his late 20s to 30s, West London accent (natural British, not posh). First person, telling his own story looking back.
- **Tone:** cinematic documentary narration, close-mic, low and calm. Confident in scenes 1–4, crisp and clear for the explainer (scene 5), tense in scene 6, tired and reflective in scene 7.
- **Pace:** about 2.5–3 words per second. Every line must fit inside its **max length**; shorter is fine.
- **Never** sound like he's bragging about the crime. Lines 16 and 29 are the serious ones.
- **Pronunciation:** *Hounslow* = **HOWNZ-loh** · *E-mini* isn't spoken · *2010* = "twenty-ten" · *2015* = "twenty-fifteen".

## How to generate and add the voice
1. Generate **one audio file per line** using the *Say* text (copy from \`voice-lines.txt\` or \`voice-lines.csv\`). Name them \`01.mp3\` … \`${id2(L.length)}.mp3\` (wav/m4a also work).
   ElevenLabs tip: use the same voice and settings for every line; stability ~45%, style ~20%.
2. Put the files in one folder and run:
   \`\`\`bash
   node tools/add-voiceover.js renders/flash-crash-full.mp4 <folder-with-clips> renders/flash-crash-final.mp4
   \`\`\`
   Each clip is placed at its exact start time, the music ducks under the voice, and any clip that runs over its slot is reported.

`;
for (const sc of [...new Set(L.map(l => l.scene))]) {
  const ls = L.filter(l => l.scene === sc);
  md += `## Scene ${sc}: ${SCENES[sc]}\n\n| # | Starts | Max length | Say (voice text) | Direction |\n|---|---|---|---|---|\n`;
  for (const l of ls) {
    const cap = l.caption !== l.say && l.caption.replace(/…/g, "").trim() !== l.say.replace(/…/g, "").trim() ? `<br>*Caption:* ${l.caption}` : "";
    md += `| ${id2(l.id)} | ${mmss(l.start)} | ${(l.end - l.start).toFixed(1)} s | **${l.say}**${cap} | ${l.note} |\n`;
  }
  md += "\n";
}
md += `## Full read-through\n\n` + L.map(l => `${l.say}`).join("\n") + "\n";
fs.writeFileSync(path.join(dir, "script.md"), md);
console.log("wrote script.md, captions.srt, voice-lines.csv, voice-lines.txt to", dir);
