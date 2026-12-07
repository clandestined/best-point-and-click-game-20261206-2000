// shots.js — the four moments the screenshots are taken from.
// ?shot=cover|chest|dialogue|ending freezes the clock and sets the
// story flags, so every screenshot is a deterministic render of the
// game's own code: the same URL always paints the same frame.
// The cover is the opening with the lamp examined: scene, Mara, the
// three hotspots with their tags, a dialogue line, and two inventory
// objects — everything the first criterion counts, in one frame.

import { say, LINES, bramLine } from './dialogue.js';

// Apply a shot preset to a fresh state. `now` is the frozen clock.
export function applyShot(state, name, now) {
  // Freeze time: waves, beam and pulses hold still for the camera.
  state.time = 12000;
  state.mouse.x = -1;
  state.mouse.y = -1;
  state.hover = null;

  if (name === 'cover') {
    // Opening: Mara mid-cliff, the lamp examined, its line on screen.
    state.mara.x = 520;
    state.examinedLamp = true;
    say(state, 'Mara', LINES.lampDark.text, now);
    state.dialogue.shown = LINES.lampDark.text.length;
    state.dialogue.sticky = true;
    // Hover Bram, so the cursor's verb label shows in the frame.
    state.mouse.x = 344;
    state.mouse.y = 560;
    state.hover = { type: 'hotspot', id: 'bram', label: 'Talk to' };
    return;
  }

  if (name === 'chest') {
    // Mid-puzzle: Bram's lantern lit, the chest open, the oil can in
    // the strip — three objects now, the story visibly advanced.
    state.mara.x = 640;
    state.mara.facing = -1;
    state.talkedToBram = true;
    state.lanternLit = true;
    state.chestOpened = true;
    state.inventory.push({ id: 'oil', name: 'Oil Can', note: 'Half full.' });
    state.selectedItem = 'oil';
    say(state, 'Mara', LINES.chestOpen.text, now);
    state.dialogue.shown = LINES.chestOpen.text.length;
    state.dialogue.sticky = true;
    state.mouse.x = 1072;
    state.mouse.y = 178;
    state.hover = { type: 'hotspot', id: 'lamp', label: 'Look at' };
    return;
  }

  if (name === 'dialogue') {
    // Bram remembers: Mara lit his lantern, and he tells her where
    // the oil hides — the NPC-memory moment, in his own words.
    state.mara.x = 428;
    state.mara.facing = -1;
    state.talkedToBram = true;
    state.lanternLit = true;
    const line = bramLine(state);
    say(state, line.speaker, line.text, now);
    state.dialogue.shown = line.text.length;
    state.dialogue.sticky = true;
    state.mouse.x = 344;
    state.mouse.y = 560;
    state.hover = { type: 'hotspot', id: 'bram', label: 'Talk to' };
    return;
  }

  if (name === 'ending') {
    // The win: the lamp lit, the beam sweeping, the ship turning away.
    state.mara.x = 900;
    state.mara.facing = 1;
    state.talkedToBram = true;
    state.lanternLit = true;
    state.chestOpened = true;
    state.lampOiled = true;
    state.lampLit = true;
    state.shipSafe = true;
    state.ending = true;
    state.endingAt = now;
    state.inventory.push({ id: 'oil', name: 'Oil Can', note: 'Half full.' });
    say(state, 'Mara', LINES.shipSafe.text, now);
    state.dialogue.shown = LINES.shipSafe.text.length;
    state.dialogue.sticky = true;
    return;
  }

  // No ?shot: the plain opening, with the intro line up.
  say(state, 'Mara', LINES.intro.text, now);
  state.dialogue.shown = 0;
}
