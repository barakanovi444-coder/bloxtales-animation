// Audio director: plays cues scheduled on the timeline.
// Assets go in assets/audio/{music,sfx,ambience}. Cue: { at, src, gain?, loop? }
export class AudioDirector {
  constructor() { this.ctx = null; this.buffers = new Map(); this.playing = []; this.cues = []; }
  async init() {
    this.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') await this.ctx.resume();
  }
  async load(src) {
    if (this.buffers.has(src)) return this.buffers.get(src);
    const data = await (await fetch(src)).arrayBuffer();
    const buf = await this.ctx.decodeAudioData(data);
    this.buffers.set(src, buf); return buf;
  }
  setCues(cues) { this.cues = cues; }
  // Start all cues relative to timeline position `from` (seconds).
  async start(from = 0) {
    await this.init(); this.stop();
    const now = this.ctx.currentTime;
    for (const c of this.cues) {
      const buf = await this.load(c.src);
      const offset = Math.max(0, from - c.at);
      if (!c.loop && offset >= buf.duration) continue;
      const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = !!c.loop;
      const g = this.ctx.createGain(); g.gain.value = c.gain ?? 1;
      s.connect(g).connect(this.ctx.destination);
      s.start(now + Math.max(0, c.at - from), offset % buf.duration);
      this.playing.push(s);
    }
  }
  stop() { this.playing.forEach(s => { try { s.stop(); } catch {} }); this.playing = []; }
}
