import { CONFIG } from '../config.js';

// Owns the canvas: fixed internal 1080x1920, CSS-scaled to fit (letterboxed).
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    canvas.width = CONFIG.width;
    canvas.height = CONFIG.height;
    this.ctx = canvas.getContext('2d');
    this.fit();
    addEventListener('resize', () => this.fit());
  }
  fit() {
    const s = Math.min(innerWidth / CONFIG.width, innerHeight / CONFIG.height);
    this.canvas.style.width = CONFIG.width * s + 'px';
    this.canvas.style.height = CONFIG.height * s + 'px';
  }
  clear() {
    const { ctx } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = CONFIG.background;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  }
  postFX(time) {
    const { ctx } = this, { width: w, height: h, postFX } = CONFIG;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (postFX.vignette > 0) {
      const g = ctx.createRadialGradient(w / 2, h / 2, h * .25, w / 2, h / 2, h * .75);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, `rgba(0,0,0,${postFX.vignette})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    if (postFX.grain > 0) {
      // Deterministic grain seeded by frame time (stable across exports).
      let seed = Math.floor(time * CONFIG.fps) * 9301 + 49297;
      const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      ctx.globalAlpha = postFX.grain;
      for (let i = 0; i < 1500; i++) {
        ctx.fillStyle = rnd() > .5 ? '#fff' : '#000';
        ctx.fillRect(rnd() * w, rnd() * h, 2, 2);
      }
      ctx.globalAlpha = 1;
    }
    if (postFX.letterbox > 0) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, postFX.letterbox);
      ctx.fillRect(0, h - postFX.letterbox, w, postFX.letterbox);
    }
  }
}
