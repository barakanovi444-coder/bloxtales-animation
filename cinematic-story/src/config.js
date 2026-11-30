// Global settings for the cinematic short.
export const CONFIG = {
  width: 1080,          // 9:16 vertical
  height: 1920,
  fps: 30,
  duration: 10,         // seconds — placeholder until the story is defined
  background: '#000',
  postFX: {
    vignette: 0.45,     // 0..1
    grain: 0.04,        // 0..1 film grain
    letterbox: 0,       // px of cinematic bars (top/bottom), 0 = off
  },
};
