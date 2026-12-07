// characters.js — Mara and Bram, drawn as readable silhouettes.
// Mara reads by her red scarf and her walk; Bram by his hunch, his
// white beard and the lantern he carries. Both are code-drawn shapes,
// so the game carries no image files at all.

import { GROUND_Y } from './config.js';

// Mara, the keeper: dark blue coat, red scarf, hair tied back.
// Her walk is a two-step bob of the legs and a swing of the arms.
export function paintMara(ctx, state) {
  const m = state.mara;
  const x = m.x;
  const y = GROUND_Y;
  const step = m.walking ? Math.sin(m.bob) * 5 : 0;
  const lift = m.walking ? Math.abs(Math.cos(m.bob)) * 3 : 0;

  ctx.save();
  ctx.translate(x, y - lift);
  if (m.facing < 0) ctx.scale(-1, 1);

  // shadow on the cliff
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, lift, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs: dark trousers, mid-step
  ctx.strokeStyle = '#232838';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-6 + step, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(6 - step, 0);
  ctx.stroke();

  // coat: a long dark-blue shape, the silhouette's bulk
  ctx.fillStyle = '#2e3a5e';
  ctx.beginPath();
  ctx.moveTo(-14, -72);
  ctx.quadraticCurveTo(0, -80, 14, -72);
  ctx.lineTo(18, -30);
  ctx.lineTo(-18, -30);
  ctx.closePath();
  ctx.fill();

  // belt
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(-15, -44, 30, 5);

  // head: skin, hair tied back
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -84, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(0, -86, 11, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-10, -78, 5, 9, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // the red scarf — Mara's one bright mark, readable at a glance
  ctx.strokeStyle = '#b03028';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-8, -72);
  ctx.quadraticCurveTo(4, -70, 12, -74);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -72);
  ctx.quadraticCurveTo(16, -58, 12, -46);
  ctx.stroke();

  // arm, reaching slightly forward as she walks
  ctx.strokeStyle = '#2e3a5e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -66);
  ctx.lineTo(18 + step * 0.5, -48);
  ctx.stroke();

  ctx.restore();
}

// Bram, the retired keeper: hunched, white beard, a flat cap, and
// the lantern he carries — which glows once Mara lights it.
export function paintBram(ctx, state) {
  const x = 344;
  const y = GROUND_Y;
  ctx.save();
  ctx.translate(x, y);

  // shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs, planted: he does not walk, he waits
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(-7, 0);
  ctx.moveTo(0, -30);
  ctx.lineTo(7, 0);
  ctx.stroke();

  // hunched coat: grey-green, stooped forward
  ctx.fillStyle = '#4a5240';
  ctx.beginPath();
  ctx.moveTo(-16, -68);
  ctx.quadraticCurveTo(-2, -76, 16, -66);
  ctx.quadraticCurveTo(20, -44, 16, -28);
  ctx.lineTo(-16, -28);
  ctx.closePath();
  ctx.fill();

  // head, bowed: skin, then the white beard down his chest
  ctx.fillStyle = '#d8a878';
  ctx.beginPath();
  ctx.arc(4, -78, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(-4, -74);
  ctx.quadraticCurveTo(4, -70, 12, -74);
  ctx.lineTo(10, -52);
  ctx.quadraticCurveTo(4, -46, -2, -54);
  ctx.closePath();
  ctx.fill();

  // flat cap
  ctx.fillStyle = '#3a3428';
  ctx.beginPath();
  ctx.ellipse(3, -86, 12, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -88, 22, 4);

  // the lantern in his left hand: dark glass until Mara lights it
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -58);
  ctx.lineTo(-26, -40);
  ctx.stroke();
  const lit = state.lanternLit;
  ctx.fillStyle = lit ? '#ffd98a' : '#222838';
  ctx.fillRect(-34, -40, 14, 18);
  ctx.strokeStyle = '#1c1c22';
  ctx.lineWidth = 2;
  ctx.strokeRect(-34, -40, 14, 18);
  if (lit) {
    const g = ctx.createRadialGradient(-27, -31, 2, -27, -31, 42);
    g.addColorStop(0, 'rgba(255, 210, 120, 0.7)');
    g.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(-69, -73, 84, 84);
  }

  ctx.restore();
}

// The sea chest: iron-banded wood, shut until the brass key opens it.
// Open, its lid stands up and the oil can is gone once taken.
export function paintChest(ctx, state) {
  const open = state.chestOpened;
  ctx.save();
  ctx.translate(642, GROUND_Y);

  // shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // body
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-52, -44, 104, 44);
  // iron bands
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(-40, -44, 8, 44);
  ctx.fillRect(32, -44, 8, 44);
  // lock plate
  ctx.fillStyle = open ? '#8a6a3a' : '#c8a83a';
  ctx.fillRect(-8, -30, 16, 14);
  // lid: shut flat, or standing open
  ctx.fillStyle = '#6b4426';
  if (open) {
    ctx.save();
    ctx.translate(-52, -44);
    ctx.rotate(-1.1);
    ctx.fillRect(0, -14, 104, 14);
    ctx.restore();
    // the dark inside, and the oil can while it is still there
    ctx.fillStyle = '#140f08';
    ctx.fillRect(-48, -44, 96, 8);
    if (!state.lampOiled) {
      ctx.fillStyle = '#7a7d84';
      ctx.fillRect(-14, -42, 22, 18);
      ctx.fillStyle = '#c8a83a';
      ctx.fillRect(-10, -46, 6, 5);
    }
  } else {
    ctx.fillRect(-52, -58, 104, 14);
    ctx.fillStyle = '#2c2c34';
    ctx.fillRect(-40, -58, 8, 14);
    ctx.fillRect(32, -58, 8, 14);
  }
  ctx.restore();
}
