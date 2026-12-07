// main.js — the game loop: walk, use, paint, repeat.
// One frame: advance the clock, walk Mara toward her target (and run
// the queued use the moment she arrives), tick the typewriter, then
// paint the scene, the characters, the markers, the dialogue bar and
// the inventory strip, in that order.

import { CANVAS_W, CANVAS_H, WALK_SPEED, DIALOGUE } from './config.js';
import { freshState } from './state.js';
import { paintBackground } from './paint.js';
import { paintMara, paintBram, paintChest } from './characters.js';
import { paintHotspotMarkers, paintHoverLabel } from './hotspots.js';
import { paintInventory } from './inventory.js';
import { attachInput, cursorFor } from './input.js';
import { tickDialogue, say, LINES, ENDING } from './dialogue.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = freshState();

// A handle for play-testing (and for the maker, not the player):
// window.__game exposes the live state so a test page can click
// through the whole puzzle chain and read the flags back.
window.__game = { state };

// A shot preset (?shot=cover|chest|dialogue|ending) freezes the clock
// and sets the story flags, so screenshots are deterministic renders.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  applyShot(state, shot, 12000);
} else {
  // The plain opening: the intro line, typed out live.
  say(state, 'Mara', LINES.intro.text, performance.now());
}

// Wire up mouse and keyboard.
attachInput(canvas, state);

let last = performance.now();
let announced = '';

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  // The clock runs, except in a frozen shot.
  if (!shot) state.time = now;

  // Walk Mara toward her target; arrive, and use the answer at once.
  if (state.walkTarget) {
    const target = state.walkTarget;
    const dx = target.x - state.mara.x;
    const step = WALK_SPEED * dt;
    state.mara.bob += dt * 9;
    if (Math.abs(dx) <= step) {
      state.mara.x = target.x;
      state.mara.walking = false;
      state.walkTarget = null;
      if (target.then) target.then();
    } else {
      state.mara.x += Math.sign(dx) * step;
      state.mara.facing = Math.sign(dx);
    }
  } else {
    state.mara.walking = false;
  }

  // The typewriter advances; the line fades when its time is up.
  tickDialogue(state, now);

  // --- paint ---
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  paintBackground(ctx, state);
  paintChest(ctx, state);
  paintBram(ctx, state);
  paintMara(ctx, state);
  paintHotspotMarkers(ctx, state);
  paintDialogueBar(ctx, state);
  paintInventory(ctx, state);
  paintHoverLabel(ctx, state);
  if (state.ending) paintEndingCard(ctx, state);

  // The cursor: pointer over anything usable.
  canvas.style.cursor = cursorFor(state);

  // Screen-reader status: the current dialogue line, announced once.
  if (state.dialogue.line && state.dialogue.line !== announced) {
    announced = state.dialogue.line;
    status.textContent = `${state.dialogue.speaker}: ${state.dialogue.line}`;
  }

  requestAnimationFrame(frame);
}

// The dialogue bar: speaker name in gold, the line typed out below.
function paintDialogueBar(ctx, state) {
  const d = state.dialogue;
  if (!d.line) return;
  ctx.save();
  ctx.fillStyle = 'rgba(16, 16, 28, 0.88)';
  ctx.beginPath();
  ctx.roundRect(DIALOGUE.x, DIALOGUE.y, DIALOGUE.w, DIALOGUE.h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 220, 130, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // speaker
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = '#ffd97a';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker, DIALOGUE.x + 18, DIALOGUE.y + 24);
  // the line, word-wrapped, only as far as the typewriter has shown
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#f0ead8';
  const shown = d.line.slice(0, d.shown);
  wrapText(ctx, shown, DIALOGUE.x + 18, DIALOGUE.y + 50, DIALOGUE.w - 36, 24);
  ctx.restore();
}

// Word-wrap a string into lines that fit maxW.
function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

// The ending card: the win, in gold, over the lit scene.
function paintEndingCard(ctx, state) {
  ctx.save();
  // dim the scene a little so the card reads
  ctx.fillStyle = 'rgba(10, 10, 22, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, 520);
  // card
  const w = 640;
  const h = 150;
  const x = (CANVAS_W - w) / 2;
  const y = 180;
  ctx.fillStyle = 'rgba(16, 16, 28, 0.94)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillStyle = '#ffd97a';
  ctx.fillText(ENDING.title, CANVAS_W / 2, y + 52);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#f0ead8';
  wrapTextCentered(ctx, ENDING.text, CANVAS_W / 2, y + 84, w - 60, 24);
  ctx.font = '600 13px Georgia, serif';
  ctx.fillStyle = '#9a94a8';
  ctx.fillText('Click the card to play again — or click away to walk the lit cliff', CANVAS_W / 2, y + h - 16);
  ctx.restore();
}

function wrapTextCentered(ctx, text, cx, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, cx, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, cx, cy);
}

requestAnimationFrame(frame);
