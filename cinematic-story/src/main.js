import { CONFIG } from './config.js';
import { Renderer } from './engine/renderer.js';
import { Timeline } from './engine/timeline.js';
import { SHOTS } from './scenes/index.js';
import { buildEvents, renderWav } from './audio/score.js';
import { AudioDirector } from './audio/audio.js';

const renderer = new Renderer(document.getElementById('stage'));
const timeline = new Timeline(); SHOTS.forEach(s => timeline.add(s));
const events = buildEvents(SHOTS);
const audio = new AudioDirector(events);

function renderFrame(t) {
  const hit = timeline.at(t);
  renderer.clear();
  if (hit) { const { ctx } = renderer; ctx.save(); hit.scene.draw(ctx, hit.local); ctx.restore(); }
  renderer.postFX(t);
  return hit;
}

const fontsReady = Promise.all([
  '900 40px Inter', '800 40px Inter', '700 40px Inter', '800 40px "JetBrains Mono"',
].map(f => document.fonts.load(f))).catch(() => {});

// --- Export hook used by tools/render.mjs ---
window.__cinematic = {
  fps: CONFIG.fps,
  get duration() { return timeline.duration; },
  renderAt(t) { renderFrame(t); },
  async renderAudio() {
    const wav = await renderWav(events, timeline.duration);
    let s = ''; for (let i = 0; i < wav.length; i += 0x8000) s += String.fromCharCode(...wav.subarray(i, i + 0x8000));
    return btoa(s);
  },
  ready: false,
};
fontsReady.then(() => { window.__cinematic.ready = true; renderFrame(0); });

if (new URLSearchParams(location.search).has('export')) {
  document.body.classList.add('export');
} else {
  const playBtn = document.getElementById('play'), scrub = document.getElementById('scrub'), label = document.getElementById('time');
  let time = 0, playing = false, last = 0;
  const seek = t => { time = Math.max(0, Math.min(timeline.duration, t)); if (playing) audio.start(time); };
  const setPlaying = p => { if (p && time >= timeline.duration) time = 0; playing = p; playBtn.textContent = p ? 'Pause' : 'Play'; p ? audio.start(time) : audio.stop(); };
  playBtn.onclick = () => setPlaying(!playing);
  document.getElementById('stage').onclick = () => setPlaying(!playing);
  scrub.oninput = () => seek(scrub.value / 1000 * timeline.duration);
  addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!playing); }
    if (e.code === 'ArrowRight') seek(time + 1);
    if (e.code === 'ArrowLeft') seek(time - 1);
    if (e.code === 'KeyR') seek(0);
    const n = parseInt(e.key, 10); if (n >= 1 && n <= timeline.scenes.length) seek(timeline.scenes[n - 1].start);
  });
  function loop(now) {
    const dt = last ? (now - last) / 1000 : 0; last = now;
    if (playing) { time += dt; if (time >= timeline.duration) { time = timeline.duration; setPlaying(false); } }
    const hit = renderFrame(time);
    scrub.value = time / timeline.duration * 1000;
    label.textContent = `${time.toFixed(2)}s · ${hit?.scene.name ?? ''}`;
    requestAnimationFrame(loop);
  }
  fontsReady.then(() => requestAnimationFrame(loop));
}
