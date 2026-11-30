// Master timeline: scenes are placed back-to-back and receive local time.
// A scene is { name, duration, draw(ctx, t, info), audio?(audio, t) }.
export class Timeline {
  constructor() { this.scenes = []; }
  add(scene) {
    const start = this.duration;
    this.scenes.push({ ...scene, start });
    return this;
  }
  get duration() {
    return this.scenes.reduce((s, sc) => s + sc.duration, 0);
  }
  at(time) {
    for (const sc of this.scenes) {
      if (time < sc.start + sc.duration) return { scene: sc, local: time - sc.start };
    }
    const last = this.scenes[this.scenes.length - 1];
    return last ? { scene: last, local: last.duration } : null;
  }
}
