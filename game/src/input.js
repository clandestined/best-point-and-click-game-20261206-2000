// input.js — the mouse and the keyboard, and the cursor that talks.
// Hovering a hotspot shows a verb label and a pointer cursor; hovering
// an item names it; clicking walks Mara there and uses the answer at
// once. Clicking the dialogue bar finishes the typewriter instead of
// walking anywhere. Keyboard: 1-3 picks an inventory item, Esc drops it.

import { hotspotAt, verbFor, walkTargetFor } from './hotspots.js';
import { slotAt } from './inventory.js';
import { say, LINES, bramLine } from './dialogue.js';
import { useItemOn } from './inventory.js';
import { clickSound, stepSound, chimeSound, winSound } from './audio.js';
import { DIALOGUE } from './config.js';

export function attachInput(canvas, state) {
  const rect = () => canvas.getBoundingClientRect();
  const toGame = (e) => {
    const r = rect();
    return {
      x: ((e.clientX - r.left) / r.width) * 1280,
      y: ((e.clientY - r.top) / r.height) * 720,
    };
  };

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    updateHover(state);
  });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    clickAt(state, p.x, p.y);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '3') {
      const i = Number(e.key) - 1;
      if (state.inventory[i]) {
        state.selectedItem = state.selectedItem === state.inventory[i].id ? null : state.inventory[i].id;
        clickSound();
      }
    }
    if (e.key === 'Escape') state.selectedItem = null;
  });
}

// What the mouse is over, refreshed on every move: a hotspot with its
// verb, an inventory item, or nothing.
export function updateHover(state) {
  const { x, y } = state.mouse;
  const hot = hotspotAt(x, y);
  if (hot) {
    state.hover = { type: 'hotspot', id: hot, label: `${verbFor(state, hot)}` };
    return;
  }
  const slot = slotAt(state, x, y);
  if (slot >= 0) {
    const item = state.inventory[slot];
    state.hover = { type: 'item', id: item.id, label: item.name };
    return;
  }
  state.hover = null;
}

// The cursor the game shows: pointer over anything usable, and the
// verb label is drawn by render.js beside it.
export function cursorFor(state) {
  if (state.hover) return 'pointer';
  return 'default';
}

// One click, resolved in order: dialogue bar first, then inventory,
// then a hotspot, then open ground (walk there).
export function clickAt(state, x, y, now = performance.now()) {
  // Finishing the typewriter: a click on the dialogue bar completes
  // the line at once instead of starting a walk. Pacing never waits.
  if (state.dialogue.line && x >= DIALOGUE.x && x <= DIALOGUE.x + DIALOGUE.w &&
      y >= DIALOGUE.y && y <= DIALOGUE.y + DIALOGUE.h) {
    state.dialogue.shown = state.dialogue.line.length;
    return;
  }

  // The ending card: a click ON the card plays again; a click
  // elsewhere dismisses the card, so the player can keep walking the
  // lit cliff and hear what Bram says now that the lamp is back.
  if (state.ending) {
    const onCard = x >= 320 && x <= 960 && y >= 180 && y <= 330;
    if (onCard) {
      resetGame(state, now);
    } else {
      state.ending = false;
    }
    return;
  }

  // Inventory: pick an item up, or put it back down.
  const slot = slotAt(state, x, y);
  if (slot >= 0) {
    const item = state.inventory[slot];
    state.selectedItem = state.selectedItem === item.id ? null : item.id;
    clickSound();
    return;
  }

  // A hotspot: walk there, then do the thing. One click does both.
  const hot = hotspotAt(x, y);
  if (hot) {
    walkAndUse(state, hot, now);
    return;
  }

  // Open ground: just walk. Mara turns toward where she is going.
  state.walkTarget = { x: Math.max(40, Math.min(1240, x)), then: null };
  state.mara.facing = x < state.mara.x ? -1 : 1;
  state.mara.walking = true;
  clickSound();
}

// Walk to a hotspot, then run its action on arrival. The action is
// queued, not run at once, so Mara is seen walking and using together.
export function walkAndUse(state, hot, now) {
  const target = walkTargetFor(hot);
  const item = state.selectedItem;
  state.mara.facing = target < state.mara.x ? -1 : 1;
  state.walkTarget = {
    x: target,
    then: () => doHotspot(state, hot, item, now),
  };
  state.mara.walking = true;
  clickSound();
}

// What happens on arrival at a hotspot, with or without an item.
function doHotspot(state, hot, item, now) {
  state.pendingUse = null;
  if (item) {
    const before = snapshotFlags(state);
    useItemOn(state, item, hot, now);
    state.selectedItem = null;
    if (flagsGrew(before, state)) chimeSound();
    if (state.lampLit) winSound();
    return;
  }
  if (hot === 'bram') {
    state.talkedToBram = true;
    const line = bramLine(state);
    say(state, line.speaker, line.text, now);
    stepSound();
    return;
  }
  if (hot === 'chest') {
    if (state.chestOpened) say(state, 'Mara', LINES.chestEmpty.text, now);
    else say(state, 'Mara', LINES.chestLocked.text, now);
    stepSound();
    return;
  }
  if (hot === 'lamp') {
    state.examinedLamp = true;
    if (state.lampLit) say(state, 'Mara', LINES.shipSafe.text, now);
    else if (state.lampOiled) say(state, 'Mara', LINES.lampOiled.text, now);
    else say(state, 'Mara', LINES.lampDark.text, now);
    stepSound();
    return;
  }
  if (hot === 'ship') {
    state.examinedShip = true;
    say(state, 'Mara', LINES.shipNear.text, now);
    stepSound();
  }
}

function snapshotFlags(state) {
  return [state.lanternLit, state.chestOpened, state.lampOiled, state.lampLit].join(',');
}

function flagsGrew(before, state) {
  return snapshotFlags(state) !== before;
}

// Play again: a fresh state, the same opening line, Mara back home.
function resetGame(state, now) {
  // Rebuild in place so every module keeps its reference to state.
  const s = state;
  s.mara.x = 520;
  s.mara.facing = 1;
  s.mara.walking = false;
  s.talkedToBram = false;
  s.lanternLit = false;
  s.chestOpened = false;
  s.lampOiled = false;
  s.lampLit = false;
  s.shipSafe = false;
  s.examinedLamp = false;
  s.examinedShip = false;
  s.walkTarget = null;
  s.pendingUse = null;
  s.inventory = [
    { id: 'key', name: 'Brass Key', note: 'Heavy. Warm from your pocket.' },
    { id: 'fireflies', name: 'Jar of Fireflies', note: 'They glow when you shake them.' },
  ];
  s.selectedItem = null;
  s.ending = false;
  s.endingAt = 0;
  say(s, 'Mara', LINES.intro.text, now);
}
