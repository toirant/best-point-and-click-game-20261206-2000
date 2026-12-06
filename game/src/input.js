// input.js — mouse and keyboard: where the pointer is in view space, which
// hotspot or inventory slot sits under it, and which keys the game answers.

import { VIEW_W, VIEW_H, HOTSPOTS, SLOT_X0, SLOT_Y, SLOT_SIZE, SLOT_GAP, INVENTORY_Y } from './config.js';
import { orderedInventory } from './state.js';

// The canvas is letterboxed to the window; map a client point into view space.
export function toView(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (VIEW_W / rect.width),
    y: (clientY - rect.top) * (VIEW_H / rect.height),
  };
}

export function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    const dx = x - spot.x;
    const dy = y - spot.y;
    if (dx * dx + dy * dy <= spot.r * spot.r) return spot;
  }
  return null;
}

export function inventorySlotAt(state, x, y) {
  if (y < SLOT_Y || y > SLOT_Y + SLOT_SIZE) return null;
  const items = orderedInventory(state);
  for (let i = 0; i < items.length; i++) {
    const sx = SLOT_X0 + i * (SLOT_SIZE + SLOT_GAP);
    if (x >= sx && x <= sx + SLOT_SIZE) return items[i];
  }
  return null;
}

export function muteButtonAt(x, y) {
  return x >= 1080 && x <= 1168 && y >= SLOT_Y + 8 && y <= SLOT_Y + 42;
}

export function againButtonAt(state, x, y) {
  if (!state.won) return false;
  return x >= 1080 && x <= 1168 && y >= SLOT_Y + 52 && y <= SLOT_Y + 86;
}

export function titleButtonAt(x, y) {
  return x >= VIEW_W / 2 - 130 && x <= VIEW_W / 2 + 130 && y >= 530 && y <= 586;
}

export function inInventoryStrip(y) {
  return y >= INVENTORY_Y;
}

// The hotspot nearest the pointer, for hover highlighting.
export function hoverSpot(state, x, y) {
  if (state.title || state.won) return null;
  return hotspotAt(x, y);
}

// Keys the game answers, handled in main.js: Tab cycles hotspots, Enter uses
// the focused one, 1-4 picks an inventory item, M mutes, R restarts, Esc clears.
export const KEYS = {
  TAB: 'Tab',
  ENTER: 'Enter',
  SPACE: ' ',
  ESCAPE: 'Escape',
  MUTE: 'm',
  RESTART: 'r',
};
