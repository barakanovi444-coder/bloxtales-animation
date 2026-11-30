// Temporary slate shown until real scenes are built. Delete once scenes exist.
export const placeholder = {
  name: 'slate',
  duration: 10,
  draw(ctx, t, { width: w, height: h }) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#0b1020'); g.addColorStop(1, '#1a1426');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = Math.min(1, t / 1.5);
    ctx.fillStyle = '#e8e2d4'; ctx.textAlign = 'center';
    ctx.font = '600 64px Georgia, serif';
    ctx.fillText('CINEMATIC STORY', w / 2, h / 2 - 20);
    ctx.font = '32px system-ui, sans-serif'; ctx.fillStyle = '#9a93a8';
    ctx.fillText('project scaffold · awaiting story', w / 2, h / 2 + 40);
    ctx.globalAlpha = 1;
  },
};
