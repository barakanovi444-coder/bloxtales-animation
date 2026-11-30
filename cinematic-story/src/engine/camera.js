// Cinematic 2D camera: position, zoom, rotation, handheld shake.
export class Camera {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.x = w / 2; this.y = h / 2;
    this.zoom = 1; this.rotation = 0;
    this.shake = 0;  // amplitude in px
  }
  set({ x, y, zoom, rotation, shake } = {}) {
    if (x !== undefined) this.x = x;
    if (y !== undefined) this.y = y;
    if (zoom !== undefined) this.zoom = zoom;
    if (rotation !== undefined) this.rotation = rotation;
    if (shake !== undefined) this.shake = shake;
  }
  // Apply world transform. `time` drives deterministic shake.
  apply(ctx, time) {
    const sx = this.shake * (Math.sin(time * 13.1) + Math.sin(time * 7.3) * .5);
    const sy = this.shake * (Math.cos(time * 11.7) + Math.sin(time * 5.9) * .5);
    ctx.translate(this.w / 2, this.h / 2);
    ctx.rotate(this.rotation);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.x + sx, -this.y + sy);
  }
  // Parallax: layers with depth < 1 move slower than the camera.
  applyParallax(ctx, time, depth) {
    ctx.translate(this.w / 2, this.h / 2);
    ctx.rotate(this.rotation);
    const z = 1 + (this.zoom - 1) * depth;
    ctx.scale(z, z);
    ctx.translate(-(this.w / 2 + (this.x - this.w / 2) * depth), -(this.h / 2 + (this.y - this.h / 2) * depth));
  }
}
