// hotspots.js — what the mouse can touch, and what it is told.
// Three hotspots look usable by design: each one carries a small
// pulsing marker and a name tag, so a still screenshot shows at a
// glance that the scene is clickable. Hovering one swaps the cursor
// for a verb label that says what answers back.

import { HOTSPOTS, VERBS } from './config.js';

// The verb a hotspot offers, from the game's state.
export function verbFor(state, id) {
  if (id === 'bram') return VERBS.talk;
  if (id === 'chest') return state.chestOpened ? VERBS.look : VERBS.open;
  if (id === 'lamp') return VERBS.look;
  return VERBS.look; // the ship: look only
}

// Hit test: is the mouse over a hotspot? Returns its id or null.
export function hotspotAt(x, y) {
  for (const [id, h] of Object.entries(HOTSPOTS)) {
    if (h.kind === 'circle') {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return id;
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return id;
    }
  }
  return null;
}

// The walk-to point for a hotspot, from config.
export function walkTargetFor(id) {
  return HOTSPOTS[id].walkTo;
}

// Draw the markers: a pulsing ring and a small name tag under each
// hotspot, so the scene reads as usable even in a still image.
export function paintHotspotMarkers(ctx, state) {
  const t = state.time;
  const pulse = 0.55 + Math.sin(t / 350) * 0.25;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '600 13px Georgia, serif';
  for (const [id, h] of Object.entries(HOTSPOTS)) {
    const cx = h.kind === 'circle' ? h.x : h.x + h.w / 2;
    const cy = h.kind === 'circle' ? h.y : h.y + h.h / 2;
    const r = h.kind === 'circle' ? h.r : Math.max(h.w, h.h) / 2 + 6;
    // pulsing ring
    ctx.strokeStyle = `rgba(255, 220, 130, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // name tag ABOVE the hotspot: the dialogue bar covers the ground
    // below it, so a tag underneath would be hidden in the cover shot.
    const label = h.label;
    const tw = ctx.measureText(label).width;
    const ty = cy - r - 8;
    ctx.fillStyle = 'rgba(20, 20, 34, 0.78)';
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2 - 8, ty - 11, tw + 16, 20, 5);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, cx, ty + 3);
  }
  ctx.restore();
}

// The hover label: a verb tag that follows the cursor, saying what
// the hotspot answers with. Drawn last, above everything.
export function paintHoverLabel(ctx, state) {
  const hover = state.hover;
  if (!hover || hover.type !== 'hotspot') return;
  const h = HOTSPOTS[hover.id];
  const label = `${verbFor(state, hover.id)} ${h.label}`;
  const x = state.mouse.x + 16;
  const y = state.mouse.y - 10;
  ctx.save();
  ctx.font = '600 14px Georgia, serif';
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(20, 20, 34, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y - 15, tw + 18, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 9, y + 2);
  ctx.restore();
}
