// Live audio preview: plays the synthesized score in sync with the player.
import { schedule } from './score.js';

export class AudioDirector {
  constructor(events) { this.events = events; this.ctx = null; this.bus = null; }
  async start(from = 0) {
    this.ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    this.stop();
    this.bus = schedule(this.ctx, this.events, from, this.ctx.currentTime + .05);
  }
  stop() { if (this.bus) { this.bus.master.gain.value = 0; this.bus.master.disconnect(); this.bus = null; } }
}
