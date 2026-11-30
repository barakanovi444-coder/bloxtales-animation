// Character designs for "The Last Signal" (flat cartoon explainer style).
import { INK, OUTLINE } from './rig.js';

function shape(ctx, fill, path, lw = OUTLINE) {
  ctx.beginPath(); path(ctx); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
}
const torsoPath = (T, wTop = 82, wBot = 72) => c => {
  c.moveTo(-wTop, -T + 30); c.quadraticCurveTo(-wTop, -T, -wTop + 30, -T);
  c.lineTo(wTop - 30, -T); c.quadraticCurveTo(wTop, -T, wTop, -T + 30);
  c.lineTo(wBot, -8); c.quadraticCurveTo(wBot, 6, wBot - 16, 6);
  c.lineTo(-wBot + 16, 6); c.quadraticCurveTo(-wBot, 6, -wBot, -8); c.closePath();
};

// ---------------- ELI ----------------
export const ELI = {
  name: 'Eli',
  skin: '#C98E68', skinShade: '#B27A56', browColor: '#1B1B22', browScarLeft: true,
  pants: '#2E3140', shoes: '#F2EEE6', sleeve: '#6E7A4C',
  torso(ctx, T) {
    shape(ctx, '#6E7A4C', torsoPath(T));                                  // olive bomber
    shape(ctx, '#3A3D47', c => { c.moveTo(-26, -T); c.lineTo(26, -T); c.lineTo(20, 4); c.lineTo(-20, 4); c.closePath(); }, 5); // hoodie
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-26, -T + 4); ctx.lineTo(-20, 4); ctx.moveTo(26, -T + 4); ctx.lineTo(20, 4); ctx.stroke();
    shape(ctx, '#4F5836', c => { c.moveTo(-74, -2); c.lineTo(74, -2); c.lineTo(72, 8); c.lineTo(-72, 8); c.closePath(); }, 5); // waistband
    // dead earbuds around neck
    ctx.strokeStyle = '#F4F4F4'; ctx.lineWidth = 4; ctx.beginPath();
    ctx.moveTo(-24, -T - 6); ctx.quadraticCurveTo(-34, -T + 60, -10, -T + 90); ctx.moveTo(24, -T - 6); ctx.quadraticCurveTo(30, -T + 50, 12, -T + 80); ctx.stroke();
    shape(ctx, '#F4F4F4', c => c.arc(-10, -T + 92, 7, 0, 7), 3); shape(ctx, '#F4F4F4', c => c.arc(12, -T + 82, 7, 0, 7), 3);
  },
  hairFront(ctx) {
    shape(ctx, '#1F1E26', c => {
      c.moveTo(-104, 0); c.quadraticCurveTo(-118, -90, -60, -120);
      c.quadraticCurveTo(-40, -150, -6, -132); c.quadraticCurveTo(20, -156, 52, -128);
      c.quadraticCurveTo(100, -128, 108, -70); c.quadraticCurveTo(118, -40, 102, -6);
      c.quadraticCurveTo(96, -50, 70, -66); c.quadraticCurveTo(50, -50, 24, -70);
      c.quadraticCurveTo(0, -46, -22, -72); c.quadraticCurveTo(-44, -54, -70, -72);
      c.quadraticCurveTo(-92, -56, -104, 0); c.closePath();
    });
    ctx.strokeStyle = '#3A3946'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-40, -118); ctx.quadraticCurveTo(-20, -100, -30, -84); ctx.moveTo(30, -122); ctx.quadraticCurveTo(46, -104, 40, -88); ctx.stroke();
  },
};

// ---------------- MARA ----------------
export const MARA = {
  name: 'Mara',
  skin: '#F1D2BE', skinShade: '#E2B9A1', browColor: '#6B2E24', freckles: '#C47C5E',
  pants: '#30323C', shoes: '#22242C', sleeve: '#E3A83A',
  torso(ctx, T) {
    shape(ctx, '#E3A83A', torsoPath(T, 80, 74));                          // mustard rain jacket
    shape(ctx, '#C98E28', c => { c.moveTo(-60, -T - 2); c.quadraticCurveTo(0, -T + 34, 60, -T - 2); c.quadraticCurveTo(0, -T + 10, -60, -T - 2); }, 5); // hood rolled at collar
    ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -T + 18); ctx.lineTo(0, 4); ctx.stroke(); // zip
    shape(ctx, '#8A8D91', c => c.rect(-6, -T + 18, 12, 18), 3);
    for (const sx of [-1, 1]) shape(ctx, '#C98E28', c => { c.rect(sx * 44 - 18, -60, 36, 8); }, 4); // pocket flaps
  },
  hairBack(ctx) {
    shape(ctx, '#7A3B2E', c => { c.moveTo(-118, 70); c.quadraticCurveTo(-130, -140, 0, -132); c.quadraticCurveTo(130, -140, 118, 70); c.quadraticCurveTo(90, 86, 70, 60); c.lineTo(-70, 60); c.quadraticCurveTo(-90, 86, -118, 70); c.closePath(); });
  },
  hairFront(ctx) {
    shape(ctx, '#7A3B2E', c => { // asymmetric fringe swept to screen-right
      c.moveTo(-106, 40); c.quadraticCurveTo(-118, -110, -10, -120); c.quadraticCurveTo(96, -126, 110, -40);
      c.quadraticCurveTo(70, -52, 40, -84); c.quadraticCurveTo(-10, -40, -70, -50); c.quadraticCurveTo(-90, -20, -106, 40); c.closePath();
    });
    ctx.strokeStyle = '#A0523F'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-60, -100); ctx.quadraticCurveTo(-20, -96, 10, -70); ctx.stroke();
  },
  glasses(ctx) {
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 40, 2, 42, 0, 7); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-2, -4); ctx.quadraticCurveTo(0, -10, 2, -4); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(56, -30); ctx.lineTo(66, -22); ctx.lineTo(60, -18); ctx.fill(); // chipped lens glint
  },
  earring(ctx) { ctx.strokeStyle = '#C9CED6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-100, 42, 9, 0, 7); ctx.stroke(); },
};

// ---------------- THE DISCONNECTED (extras) ----------------
// Desaturated variants: same rig, muted palette. Re-colour warm at dawn.
export function extra({ skin = '#B9A9A0', shirt = '#7C8597', hair = '#3E4150', hairStyle = 'short', glasses = false } = {}) {
  const shade = skin;
  return {
    name: 'extra', skin, skinShade: shade, browColor: hair, pants: '#4A4E5C', shoes: '#2E3038', sleeve: shirt,
    torso(ctx, T) { shape(ctx, shirt, torsoPath(T)); shape(ctx, '#FFFFFF33', c => { c.moveTo(-20, -T); c.lineTo(0, -T + 26); c.lineTo(20, -T); }, 4); },
    hairFront(ctx) {
      if (hairStyle === 'bald') return;
      if (hairStyle === 'long') shape(ctx, hair, c => { c.moveTo(-108, 80); c.quadraticCurveTo(-130, -140, 0, -128); c.quadraticCurveTo(130, -140, 108, 80); c.lineTo(86, 80); c.quadraticCurveTo(96, -40, 0, -70); c.quadraticCurveTo(-96, -40, -86, 80); c.closePath(); });
      else shape(ctx, hair, c => { c.moveTo(-104, -10); c.quadraticCurveTo(-110, -128, 0, -124); c.quadraticCurveTo(110, -128, 104, -10); c.quadraticCurveTo(80, -70, 0, -72); c.quadraticCurveTo(-80, -70, -104, -10); c.closePath(); });
    },
    glasses: glasses ? (ctx => { ctx.strokeStyle = INK; ctx.lineWidth = 5; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.rect(sx * 40 - 34, -26, 68, 52); ctx.stroke(); } }) : undefined,
  };
}
