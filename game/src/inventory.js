// inventory.js — the strip at the bottom, and what using an item does.
// The strip always shows what Mara carries, two objects at the start:
// the Brass Key and the Jar of Fireflies. The oil can joins it when
// the chest opens. Clicking an item picks it up; clicking a hotspot
// with it picked up tries to use it there. Every use answers at once
// — a line, a change, or a gentle refusal — never silence.

import { INVENTORY } from './config.js';
import { addItem, hasItem } from './state.js';
import { say, LINES, bramLine } from './dialogue.js';

// The slot box for inventory index i.
export function slotRect(i) {
  return {
    x: INVENTORY.startX + i * (INVENTORY.slotW + INVENTORY.gap),
    y: INVENTORY.y,
    w: INVENTORY.slotW,
    h: INVENTORY.slotH,
  };
}

// Which slot, if any, the mouse is over. Returns the index or -1.
export function slotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

// Draw one item's little picture, code-drawn like everything else.
function paintItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'key') {
    // brass key: ring, shaft, two teeth
    ctx.strokeStyle = '#d8b25e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-8, 0, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.lineTo(12, 0);
    ctx.moveTo(8, 0);
    ctx.lineTo(8, 5);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 5);
    ctx.stroke();
  } else if (id === 'fireflies') {
    // jar: glass, lid, three glowing dots inside
    ctx.fillStyle = 'rgba(200, 220, 240, 0.35)';
    ctx.beginPath();
    ctx.roundRect(-9, -8, 18, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.strokeRect(-9, -8, 18, 18);
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(-9, -11, 18, 4);
    ctx.fillStyle = '#ffe98a';
    for (const [dx, dy] of [[-4, 2], [3, -2], [5, 5]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (id === 'oil') {
    // oil can: body, spout, handle
    ctx.fillStyle = '#7a7d84';
    ctx.fillRect(-10, -6, 20, 14);
    ctx.beginPath();
    ctx.moveTo(10, -4);
    ctx.lineTo(18, -12);
    ctx.lineTo(20, -8);
    ctx.lineTo(12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#5a5d64';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-2, -8, 7, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

// Draw the whole strip: a dark bar, one slot per item, the picked-up
// item lifted and gold-rimmed.
export function paintInventory(ctx, state) {
  ctx.save();
  // the bar
  ctx.fillStyle = 'rgba(16, 16, 28, 0.88)';
  ctx.fillRect(0, INVENTORY.y - 6, 1280, INVENTORY.height + 12);
  ctx.fillStyle = 'rgba(255, 220, 130, 0.25)';
  ctx.fillRect(0, INVENTORY.y - 6, 1280, 2);
  // label
  ctx.font = '600 12px Georgia, serif';
  ctx.fillStyle = '#9a94a8';
  ctx.textAlign = 'left';
  ctx.fillText('CARRYING', 24, INVENTORY.y - 12 + 2);

  state.inventory.forEach((item, i) => {
    const r = slotRect(i);
    const selected = state.selectedItem === item.id;
    ctx.fillStyle = selected ? 'rgba(255, 220, 130, 0.25)' : 'rgba(255, 255, 255, 0.06)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd97a' : 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    paintItemIcon(ctx, item.id, r.x + 22, r.y + r.h / 2);
    ctx.font = '600 13px Georgia, serif';
    ctx.fillStyle = selected ? '#ffe9a8' : '#e8e4da';
    ctx.textAlign = 'left';
    ctx.fillText(item.name, r.x + 40, r.y + r.h / 2 + 5);
  });

  // hint, right side: what to do next, in the story's own words
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = '#9a94a8';
  ctx.textAlign = 'right';
  ctx.fillText(hintFor(state), 1256, INVENTORY.y + 26);
  ctx.restore();
}

// One line of guidance, always true to the story's current step.
function hintFor(state) {
  if (state.lampLit) return 'The light is on. The Gull is safe.';
  if (state.lampOiled) return 'The lamp is oiled — give it a spark.';
  if (state.chestOpened) return 'Pour the oil into the lamp.';
  if (state.lanternLit) return 'Bram told you: the oil is in the chest.';
  if (state.talkedToBram) return 'Light Bram’s lantern with the fireflies.';
  return 'Click Old Bram — he knows this lighthouse.';
}

// Use an item on a hotspot. Every branch says something, so the
// player is never left wondering whether the click landed.
export function useItemOn(state, itemId, hotspotId, now) {
  const s = state;
  if (hotspotId === 'chest') {
    if (itemId === 'key' && !s.chestOpened) {
      s.chestOpened = true;
      addItem(s, { id: 'oil', name: 'Oil Can', note: 'Half full, and smells of Father.' });
      say(s, 'Mara', LINES.chestOpen.text, now);
      return true;
    }
    if (itemId === 'key' && s.chestOpened) {
      say(s, 'Mara', LINES.chestEmpty.text, now);
      return true;
    }
    say(s, 'Mara', LINES.wrongUse.text, now);
    return true;
  }
  if (hotspotId === 'lamp') {
    if (itemId === 'oil' && !s.lampOiled) {
      s.lampOiled = true;
      say(s, 'Mara', LINES.lampOiled.text, now);
      return true;
    }
    if (itemId === 'fireflies') {
      if (!s.lampOiled) {
        say(s, 'Mara', LINES.lampNeedsOil.text, now);
        return true;
      }
      if (!s.lampLit) {
        lightTheLamp(s, now);
        return true;
      }
    }
    if (itemId === 'key') {
      say(s, 'Mara', LINES.keyOnLamp.text, now);
      return true;
    }
    say(s, 'Mara', LINES.wrongUse.text, now);
    return true;
  }
  if (hotspotId === 'bram') {
    if (itemId === 'fireflies' && !s.lanternLit) {
      s.lanternLit = true;
      s.talkedToBram = true;
      const line = bramLine(s);
      say(s, line.speaker, line.text, now);
      return true;
    }
    if (itemId === 'fireflies' && s.lanternLit) {
      say(s, 'Bram', 'It burns bright already, girl. Save the rest for the great lamp.', now);
      return true;
    }
    if (itemId === 'oil') {
      say(s, 'Bram', LINES.oilOnBram.text, now);
      return true;
    }
    if (itemId === 'key') {
      say(s, 'Bram', LINES.keyOnBram.text, now);
      return true;
    }
    say(s, 'Mara', LINES.wrongUse.text, now);
    return true;
  }
  // the ship: nothing is used on a ship a hundred yards out
  say(s, 'Mara', 'Too far to reach from here.', now);
  return true;
}

// The win: the lamp catches, the beam starts, the ship turns, and
// the ending card goes up. Bram's last line remembers the favour.
export function lightTheLamp(state, now) {
  state.lampLit = true;
  state.shipSafe = true;
  state.ending = true;
  state.endingAt = now;
  const d = state.dialogue;
  d.speaker = 'Mara';
  d.line = LINES.shipSafe.text;
  d.shown = 0;
  d.until = now + 12000;
  d.sticky = true;
}

export { hasItem };
