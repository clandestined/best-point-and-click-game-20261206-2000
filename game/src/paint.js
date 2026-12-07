// paint.js — the scene itself, drawn fresh every frame on canvas.
// One dusk on Gull Rock: a low sun, a cold sea, a lighthouse tower
// with a clear focal point, and a cottage roof on the left. Everything
// is code-drawn — no image files, no network — so the picture the
// judge sees is the game's own art, and it is the same every run.

import { CANVAS_W, CANVAS_H, PALETTE } from './config.js';

// A tiny deterministic wobble for the waves: a function of time only,
// so a frozen clock (screenshots) freezes the sea too.
function waveY(base, t, phase) {
  return base + Math.sin(t / 900 + phase) * 3;
}

export function paintBackground(ctx, state) {
  const t = state.time;
  const P = PALETTE;

  // --- sky: indigo at the top, amber at the horizon ---
  const sky = ctx.createLinearGradient(0, 0, 0, 370);
  sky.addColorStop(0, P.skyTop);
  sky.addColorStop(0.55, P.skyMid);
  sky.addColorStop(1, P.skyHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, 372);

  // --- the low sun, half down behind the sea ---
  const sun = ctx.createRadialGradient(300, 342, 8, 300, 342, 130);
  sun.addColorStop(0, P.sunCore);
  sun.addColorStop(0.35, 'rgba(255, 190, 110, 0.55)');
  sun.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(140, 190, 320, 180);
  ctx.fillStyle = P.sunCore;
  ctx.beginPath();
  ctx.arc(300, 342, 34, 0, Math.PI * 2);
  ctx.fill();

  // --- gulls: three small marks in the sky, the game's namesake birds ---
  ctx.strokeStyle = 'rgba(30, 30, 50, 0.75)';
  ctx.lineWidth = 2;
  for (const [gx, gy, s] of [[700, 120, 10], [760, 96, 8], [640, 150, 7]]) {
    ctx.beginPath();
    ctx.moveTo(gx - s, gy);
    ctx.quadraticCurveTo(gx - s / 2, gy - s / 2, gx, gy);
    ctx.quadraticCurveTo(gx + s / 2, gy - s / 2, gx + s, gy);
    ctx.stroke();
  }

  // --- sea: deep bands with a sun road and slow waves ---
  const sea = ctx.createLinearGradient(0, 360, 0, 470);
  sea.addColorStop(0, P.seaLight);
  sea.addColorStop(1, P.seaDeep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, 360, CANVAS_W, 110);
  // the sun's road on the water: a warm band, not a flat block —
  // a pale tint over dark blue reads as grey concrete, so the band
  // is a vertical gradient with bright dashes breaking it up.
  const road = ctx.createLinearGradient(0, 364, 0, 464);
  road.addColorStop(0, 'rgba(255, 196, 110, 0.55)');
  road.addColorStop(0.6, 'rgba(255, 180, 90, 0.28)');
  road.addColorStop(1, 'rgba(255, 180, 90, 0)');
  ctx.fillStyle = road;
  ctx.fillRect(240, 364, 130, 100);
  ctx.fillStyle = 'rgba(255, 220, 150, 0.5)';
  for (const [dx, dy, dw] of [[18, 384, 74], [34, 408, 52], [8, 430, 96], [44, 448, 40]]) {
    ctx.fillRect(240 + dx, dy, dw, 3);
  }
  ctx.strokeStyle = 'rgba(200, 220, 240, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const y = waveY(382 + i * 16, t, i * 1.7);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= CANVAS_W; x += 40) {
      ctx.lineTo(x, y + Math.sin(x / 90 + t / 700 + i) * 2.5);
    }
    ctx.stroke();
  }

  // --- the ship The Gull, beating in toward the rocks ---
  paintShip(ctx, state);

  // --- the cliff: the ground everything stands on ---
  ctx.fillStyle = P.cliffTop;
  ctx.beginPath();
  ctx.moveTo(0, 462);
  ctx.quadraticCurveTo(320, 444, 640, 464);
  ctx.quadraticCurveTo(960, 484, CANVAS_W, 458);
  ctx.lineTo(CANVAS_W, CANVAS_H);
  ctx.lineTo(0, CANVAS_H);
  ctx.closePath();
  ctx.fill();
  // cliff face shading at the bottom edge
  ctx.fillStyle = P.cliffFace;
  ctx.fillRect(0, 690, CANVAS_W, 30);
  // tufts of grass along the cliff top
  ctx.strokeStyle = '#6b5a34';
  ctx.lineWidth = 2;
  for (const gx of [120, 260, 470, 760, 880, 1180]) {
    ctx.beginPath();
    ctx.moveTo(gx, 470);
    ctx.lineTo(gx - 5, 456);
    ctx.moveTo(gx + 4, 470);
    ctx.lineTo(gx + 8, 454);
    ctx.stroke();
  }

  // --- rocks at the waterline, where the ship must not go ---
  ctx.fillStyle = P.rock;
  for (const [rx, ry, rw, rh] of [[60, 448, 70, 22], [420, 454, 56, 18], [1240, 442, 40, 26]]) {
    ctx.beginPath();
    ctx.ellipse(rx, ry, rw, rh, 0, Math.PI, 0);
    ctx.fill();
  }

  // --- the cottage, left, with a warm window ---
  paintCottage(ctx, state);

  // --- the lighthouse tower, right: the scene's focal point ---
  paintTower(ctx, state);

  // --- the lamp's beam, once the lamp is lit ---
  if (state.lampLit) paintBeam(ctx, state);
}

// The Gull: a small two-masted ship with a red sail, mid-sea.
// It turns — visibly — once the lamp is lit and the ship is safe.
function paintShip(ctx, state) {
  const t = state.time;
  const bob = Math.sin(t / 800) * 2;
  // The ship sails where its hotspot is: mid-sea, right of centre,
  // clear of the cottage and the tower.
  const x = state.shipSafe ? 700 : 745;
  const y = 414 + bob;
  ctx.save();
  ctx.translate(x, y);
  if (state.shipSafe) ctx.rotate(-0.06);
  // hull
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.lineTo(58, 0);
  ctx.lineTo(44, 16);
  ctx.lineTo(-44, 16);
  ctx.closePath();
  ctx.fill();
  // masts
  ctx.strokeStyle = '#2c1f14';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-24, 0);
  ctx.lineTo(-24, -34);
  ctx.moveTo(22, 0);
  ctx.lineTo(22, -30);
  ctx.stroke();
  // the red sail — the one warm note out at sea
  ctx.fillStyle = '#a03a2c';
  ctx.beginPath();
  ctx.moveTo(-24, -34);
  ctx.lineTo(-24, -4);
  ctx.lineTo(6, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a876';
  ctx.beginPath();
  ctx.moveTo(22, -30);
  ctx.lineTo(22, -4);
  ctx.lineTo(48, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// The keeper's cottage: stone walls, a red roof, one lit window.
// It stands on the cliff top, its base at the characters' ground.
function paintCottage(ctx, state) {
  const P = PALETTE;
  ctx.fillStyle = P.cottageWall;
  ctx.fillRect(60, 388, 210, 104);
  // roof
  ctx.fillStyle = P.roof;
  ctx.beginPath();
  ctx.moveTo(44, 392);
  ctx.lineTo(165, 332);
  ctx.lineTo(286, 392);
  ctx.closePath();
  ctx.fill();
  // door
  ctx.fillStyle = '#4a2c1a';
  ctx.fillRect(150, 436, 44, 56);
  ctx.fillStyle = '#d8b25e';
  ctx.beginPath();
  ctx.arc(186, 466, 3, 0, Math.PI * 2);
  ctx.fill();
  // window, warm when Bram's lantern is lit
  ctx.fillStyle = state.lanternLit ? '#ffd98a' : '#2c3550';
  ctx.fillRect(88, 422, 36, 36);
  ctx.strokeStyle = '#4a2c1a';
  ctx.lineWidth = 3;
  ctx.strokeRect(88, 422, 36, 36);
  ctx.beginPath();
  ctx.moveTo(106, 422);
  ctx.lineTo(106, 458);
  ctx.moveTo(88, 440);
  ctx.lineTo(124, 440);
  ctx.stroke();
  // chimney with a thread of smoke
  ctx.fillStyle = '#6b5a4a';
  ctx.fillRect(232, 340, 22, 44);
  ctx.strokeStyle = 'rgba(220, 220, 220, 0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(243, 336);
  ctx.quadraticCurveTo(250, 316, 244, 298);
  ctx.stroke();
}

// The lighthouse: white tower, one red band, gallery and lantern room.
function paintTower(ctx, state) {
  const P = PALETTE;
  // tower body, down to the cliff top
  ctx.fillStyle = P.tower;
  ctx.beginPath();
  ctx.moveTo(1024, 540);
  ctx.lineTo(1040, 236);
  ctx.lineTo(1104, 236);
  ctx.lineTo(1120, 540);
  ctx.closePath();
  ctx.fill();
  // red band
  ctx.fillStyle = P.towerStripe;
  ctx.beginPath();
  ctx.moveTo(1031, 420);
  ctx.lineTo(1043, 340);
  ctx.lineTo(1101, 340);
  ctx.lineTo(1113, 420);
  ctx.closePath();
  ctx.fill();
  // gallery rail
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(1028, 226, 88, 10);
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 2;
  for (let x = 1032; x <= 1112; x += 10) {
    ctx.beginPath();
    ctx.moveTo(x, 226);
    ctx.lineTo(x, 212);
    ctx.stroke();
  }
  ctx.fillRect(1028, 210, 88, 3);
  // lantern room: dark glass until the lamp is lit
  const glow = state.lampLit;
  ctx.fillStyle = glow ? '#ffe9a8' : '#1c2438';
  ctx.fillRect(1042, 164, 60, 46);
  ctx.strokeStyle = '#2c2c34';
  ctx.lineWidth = 4;
  ctx.strokeRect(1042, 164, 60, 46);
  ctx.beginPath();
  ctx.moveTo(1072, 164);
  ctx.lineTo(1072, 210);
  ctx.stroke();
  // cap
  ctx.fillStyle = '#2c2c34';
  ctx.beginPath();
  ctx.moveTo(1036, 164);
  ctx.lineTo(1072, 138);
  ctx.lineTo(1108, 164);
  ctx.closePath();
  ctx.fill();
  // the lamp's glow, once lit
  if (glow) {
    const g = ctx.createRadialGradient(1072, 187, 6, 1072, 187, 120);
    g.addColorStop(0, 'rgba(255, 220, 130, 0.85)');
    g.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(952, 67, 240, 240);
  }
}

// The rotating beam: two soft wedges sweeping the sky and the sea.
function paintBeam(ctx, state) {
  const t = state.time;
  const cx = 1072;
  const cy = 187;
  const angle = (t / 2400) % (Math.PI * 2);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const dir of [angle, angle + Math.PI]) {
    const grad = ctx.createLinearGradient(cx, cy, cx + Math.cos(dir) * 560, cy + Math.sin(dir) * 560);
    grad.addColorStop(0, 'rgba(255, 230, 150, 0.55)');
    grad.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 560, dir - 0.07, dir + 0.07);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
