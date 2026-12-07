// config.js — the one place for every number the game lays out.
// The Last Lighthouse Keeper: a point and click game on Gull Rock.
// Canvas is 1280x720. The scene is sky (0-400), sea (400-520) and the
// cliff top (520-720). The dialogue bar and the inventory strip sit at
// the bottom, over the cliff, like a classic adventure game.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// Where the characters' feet stand, and how fast Mara walks there.
export const GROUND_Y = 648;
export const WALK_SPEED = 300; // px per second

// The palette: one dusk, warm lamp-light against cold indigo sea.
// No cold neon anywhere — the warm amber is the game's own voice.
export const PALETTE = {
  skyTop: '#1b2340',
  skyMid: '#3a3a6e',
  skyHorizon: '#e08a4c',
  sunCore: '#ffd9a0',
  seaDeep: '#16283e',
  seaLight: '#2e4a6b',
  cliffTop: '#4a3a2e',
  cliffFace: '#33261d',
  rock: '#5d4a38',
  tower: '#e8dcc8',
  towerStripe: '#a03a2c',
  roof: '#7a2e22',
  cottageWall: '#c9a876',
};

// Hotspot geometry, in canvas pixels. Each hotspot is a circle or a box
// the mouse can find, plus the x Mara walks to before she uses it.
export const HOTSPOTS = {
  lamp: { kind: 'circle', x: 1072, y: 178, r: 62, walkTo: 960, label: 'The Lamp' },
  bram: { kind: 'box', x: 296, y: 470, w: 96, h: 178, walkTo: 428, label: 'Old Bram' },
  chest: { kind: 'box', x: 588, y: 586, w: 108, h: 62, walkTo: 640, label: 'The Sea Chest' },
  ship: { kind: 'box', x: 120, y: 428, w: 170, h: 44, walkTo: 300, label: 'The Gull' },
};

// Verbs the cursor offers. "Look" is always safe; "Use" needs an item.
export const VERBS = {
  look: 'Look at',
  talk: 'Talk to',
  open: 'Open',
  use: 'Use',
};

// Inventory layout: the strip at the bottom of the screen.
export const INVENTORY = {
  y: 664,
  height: 48,
  slotW: 96,
  slotH: 40,
  startX: 24,
  gap: 10,
};

// Dialogue bar layout, above the inventory strip.
export const DIALOGUE = {
  x: 24,
  y: 560,
  w: CANVAS_W - 48,
  h: 92,
};

// How fast the typewriter prints, and how long a line lingers.
export const TYPE_MS_PER_CHAR = 18;
export const LINE_LINGER_MS = 4200;
