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

// Shot transitions: shot.transitionIn = { type: 'dissolve' | 'under', dur }
//  dissolve: previous shot keeps playing underneath while this one fades in
//  under:    previous shot keeps playing underneath; this shot draws over it (e.g. panels sliding in)
const layer = document.createElement('canvas'); layer.width = CONFIG.width; layer.height = CONFIG.height;
const lctx = layer.getContext('2d');
function renderFrame(t) {
  const hit = timeline.at(t);
  renderer.clear();
  if (hit) {
    const { ctx } = renderer, sc = hit.scene, tr = sc.transitionIn, i = timeline.scenes.indexOf(sc);
    const inTr = tr && i > 0 && hit.local < tr.dur;
    if (inTr) { const prev = timeline.scenes[i - 1]; ctx.save(); prev.draw(ctx, prev.duration + hit.local); ctx.restore(); }
    if (inTr && tr.type === 'dissolve') {
      lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, layer.width, layer.height);
      lctx.save(); sc.draw(lctx, hit.local); lctx.restore();
      const a = hit.local / tr.dur; ctx.save(); ctx.globalAlpha = a * a * (3 - 2 * a); ctx.drawImage(layer, 0, 0); ctx.restore();
    } else if (inTr && tr.type === 'wipeUp') {   // sunrise wipe: new shot rises from the bottom behind a warm light edge
      lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, layer.width, layer.height);
      lctx.save(); sc.draw(lctx, hit.local); lctx.restore();
      const p = hit.local / tr.dur, e = p * p * (3 - 2 * p), y = layer.height * (1 - e);
      ctx.save(); ctx.beginPath(); ctx.rect(0, y, layer.width, layer.height - y); ctx.clip(); ctx.drawImage(layer, 0, 0); ctx.restore();
      const g = ctx.createLinearGradient(0, y - 220, 0, y + 60); g.addColorStop(0, 'rgba(255,217,160,0)'); g.addColorStop(.75, 'rgba(255,226,170,.85)'); g.addColorStop(1, 'rgba(255,240,200,0)');
      ctx.fillStyle = g; ctx.fillRect(0, y - 220, layer.width, 280);
    } else { ctx.save(); sc.draw(ctx, hit.local); ctx.restore(); }
  }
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
