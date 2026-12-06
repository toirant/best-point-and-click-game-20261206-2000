// state.js — everything the game remembers: what Pip carries, what he has
// done, and what Sable the gull thinks of him. One fresh object per run.

import { ITEM_ORDER } from './config.js';

export function freshState() {
  return {
    // Inventory: the ids Pip carries, in display order.
    inventory: ['key', 'watch'],
    // The inventory item currently picked up, or null.
    selected: null,
    // Puzzle flags, in the order the story needs them.
    lampOiled: false,
    lampLit: false,
    chestOpen: false,
    flintTaken: false,
    oilTaken: false,
    watchShown: false,
    // How many times Pip has spoken to Sable; the gull remembers.
    gullTalks: 0,
    // How many times Pip has talked to himself (the mirror of the scene).
    selfTalks: 0,
    // The ship's distance, 0 (far) to 100 (on the rocks). Ticks up slowly.
    shipDanger: 18,
    // Win bookkeeping.
    won: false,
    winAt: 0,
    clicks: 0,
    startedAt: Date.now(),
    // The dialogue line on screen, or null when the band is empty.
    dialogue: null,
    // Which hotspot is hovered / tab-focused, for the highlight ring.
    hovered: null,
    focused: 0,
    // Sound on/off.
    muted: false,
    // Title screen shown until the first click.
    title: true,
  };
}

// The inventory in the fixed display order, so slots never jump around.
export function orderedInventory(state) {
  return ITEM_ORDER.filter((id) => state.inventory.includes(id));
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function takeItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function dropItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}
