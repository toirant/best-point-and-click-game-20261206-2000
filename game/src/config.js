// config.js — the fixed numbers of Gull Rock: canvas size, palette, hotspot
// rectangles and the names the game uses. Nothing here changes at run time.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// The inventory strip and dialogue band live at the bottom of the view.
export const INVENTORY_Y = 668;
export const INVENTORY_H = 132;
export const DIALOGUE_Y = 560;
export const DIALOGUE_H = 100;

// A warm dusk palette: storm blue outside, lamplight amber inside.
export const PALETTE = {
  wallDark: '#2a2f45',
  wallMid: '#3a4060',
  wallLight: '#4d5578',
  floorDark: '#241c16',
  floorMid: '#3a2c1e',
  floorLight: '#54402a',
  brass: '#c9973f',
  brassDark: '#8a6420',
  brassLight: '#f2cd7d',
  glass: '#bfe3ea',
  sea: '#1d3a52',
  seaDark: '#12283c',
  sky: '#5a6f8f',
  storm: '#33415e',
  coat: '#e8b93a',
  coatDark: '#b8891f',
  skin: '#e8b98d',
  hair: '#4a2f1d',
  gullWhite: '#f2f0e8',
  gullGrey: '#9aa0a8',
  ink: '#141821',
  paper: '#efe6cf',
  paperDark: '#d8c9a3',
  red: '#b8452f',
};

// Hotspots are circles in view space: x, y, radius, the verb the cursor shows,
// and a short label drawn under the hotspot when it is hovered or tabbed to.
export const HOTSPOTS = [
  { id: 'lamp',   x: 640, y: 300, r: 96, verb: 'Look',  label: 'the great lamp' },
  { id: 'shelf',  x: 180, y: 250, r: 78, verb: 'Take',  label: 'the oil can' },
  { id: 'chest',  x: 1065, y: 522, r: 82, verb: 'Open', label: 'the old sea chest' },
  { id: 'window', x: 1010, y: 210, r: 110, verb: 'Look', label: 'the storm window' },
  { id: 'gull',   x: 905, y: 430, r: 52, verb: 'Talk',  label: 'Sable the gull' },
  { id: 'pip',    x: 300, y: 480, r: 70, verb: 'Talk',  label: 'Pip, the apprentice' },
];

// Where the four inventory slots sit in the strip.
export const SLOT_SIZE = 84;
export const SLOT_GAP = 18;
export const SLOT_X0 = 96;
export const SLOT_Y = 700;

// Item ids the inventory can hold, in the order they first appear.
export const ITEM_ORDER = ['key', 'watch', 'oilcan', 'flint'];

export const ITEM_NAMES = {
  key: 'Brass Key',
  watch: 'Pocket Watch',
  oilcan: 'Oil Can',
  flint: 'Flint Striker',
};

// How long the lamp beam takes to sweep once, in milliseconds.
export const BEAM_SWEEP_MS = 5200;
