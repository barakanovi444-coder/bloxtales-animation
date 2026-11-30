import { CONFIG } from './config.js';
import { Renderer } from './engine/renderer.js';
import { Timeline } from './engine/timeline.js';
import { Camera } from './engine/camera.js';
import { AudioDirector } from './audio/audio.js';
import { placeholder } from './scenes/placeholder.js';

const renderer = new Renderer(document.getElementById('stage'));
const camera = new Camera(CONFIG.width, CONFIG.height);
const audio = new AudioDirector();
const timeline = new Timeline().add(placeholder);

let time = 0, playing = false, last = 0;

function renderFrame(t) {
  const hit = timeline.at(t);
  renderer.clear();
  if (hit) {
    const { ctx } = renderer;
    ctx.save();
    hit.scene.draw(ctx, hit.local, { width: CONFIG.width, height: CONFIG.height, camera, time: t });
    ctx.restore();
  }
  renderer.postFX(t);
}

// --- Export hook: tools/render.mjs drives frames deterministically ---
window.__cinematic = {
  fps: CONFIG.fps,
  get duration() { return timeline.duration; },
  renderAt(t) { renderFrame(t); },
};
if (new URLSearchParams(location.search).has('export')) {
  document.body.classList.add('export');
  renderFrame(0);
} else {
  // --- Interactive player ---
  const playBtn = document.getElementById('play');
  const scrub = document.getElementById('scrub');
  const label = document.getElementById('time');
  const setPlaying = p => {
    playing = p; playBtn.textContent = p ? 'Pause' : 'Play';
    p ? audio.start(time) : audio.stop();
  };
  playBtn.onclick = () => setPlaying(!playing);
  scrub.oninput = () => { time = scrub.value / 1000 * timeline.duration; if (playing) audio.start(time); };
  addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); setPlaying(!playing); }
    if (e.code === 'ArrowRight') time = Math.min(timeline.duration, time + 1);
    if (e.code === 'ArrowLeft') time = Math.max(0, time - 1);
    if (e.code === 'KeyR') { time = 0; if (playing) audio.start(0); }
  });
  function loop(now) {
    const dt = last ? (now - last) / 1000 : 0; last = now;
    if (playing) {
      time += dt;
      if (time >= timeline.duration) { time = timeline.duration; setPlaying(false); }
    }
    renderFrame(time);
    scrub.value = time / timeline.duration * 1000;
    label.textContent = time.toFixed(2) + 's';
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
