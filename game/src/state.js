// state.js — everything the game remembers, in one plain object.
// Bram's memory lives here: the flags he reads before he speaks, so
// what he says next depends on what Mara already did.

export function freshState() {
  return {
    // Mara, the keeper. x is her feet; facing is 1 (right) or -1 (left).
    mara: { x: 520, facing: 1, walking: false, bob: 0 },

    // The puzzle flags, in the order the story solves them.
    talkedToBram: false,   // Mara has spoken to Bram at least once
    lanternLit: false,     // Bram's own lantern, lit with the fireflies
    chestOpened: false,    // the sea chest, opened with the brass key
    lampOiled: false,      // the great lamp, oiled from the chest
    lampLit: false,        // the great lamp, lit — the win
    shipSafe: false,       // The Gull has turned away from the rocks
    examinedLamp: false,   // Mara has looked at the dark lamp
    examinedShip: false,   // Mara has looked at the approaching ship

    // What Mara is walking toward, and what she will do on arrival.
    // A queued action is how "walk and use at once" works: one click
    // starts the walk, and the use fires the moment she arrives.
    walkTarget: null,      // { x, then: () => void } or null
    pendingUse: null,      // { itemId, hotspotId } waiting on arrival

    // Inventory: the strip at the bottom. Mara starts with two objects.
    inventory: [
      { id: 'key', name: 'Brass Key', note: 'Heavy. Warm from your pocket.' },
      { id: 'fireflies', name: 'Jar of Fireflies', note: 'They glow when you shake them.' },
    ],
    selectedItem: null,    // id of the item picked up, or null

    // The dialogue bar: who speaks, the full line, how much is typed.
    dialogue: {
      speaker: '',
      line: '',
      shown: 0,            // characters revealed by the typewriter
      until: 0,            // timestamp (ms) when the line fades
      sticky: false,       // true while the ending card is up
    },

    // The ending card, shown once the lamp is lit.
    ending: false,
    endingAt: 0,

    // Hover state, filled by input.js every mousemove.
    hover: null,           // { type: 'hotspot'|'item', id, label }
    mouse: { x: -1, y: -1 },

    // Clock for waves, the beam and the fireflies. Frozen in shots.
    time: 0,
  };
}

// The inventory helpers. Adding the oil can is the chest's reward;
// the list never shrinks, so the strip only ever grows.
export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function addItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}
