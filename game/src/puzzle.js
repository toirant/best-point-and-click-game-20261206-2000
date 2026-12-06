// puzzle.js — what happens when Pip uses something on something: the small
// story-puzzle of Gull Rock, one step at a time, oil first, spark second.

import { takeItem, hasItem } from './state.js';
import { lampLine, shelfLine, chestLine, windowLine, selfLine, gullLine, useLine, takeOilLine, takeFlintLine } from './dialogue.js';
import { sfx } from './audio.js';

// A click on a hotspot with empty hands: look, take, talk, or open.
export function actOnHotspot(state, spotId) {
  if (state.selected) return useOnHotspot(state, state.selected, spotId);
  switch (spotId) {
    case 'lamp':
      state.dialogue = lampLine(state);
      sfx.click(state);
      break;
    case 'shelf':
      if (state.oilTaken) {
        state.dialogue = shelfLine(state);
        sfx.click(state);
      } else {
        takeItem(state, 'oilcan');
        state.dialogue = takeOilLine(state);
        sfx.pickup(state);
      }
      break;
    case 'chest':
      if (state.chestOpen) {
        if (!state.flintTaken) {
          takeItem(state, 'flint');
          state.dialogue = takeFlintLine(state);
          sfx.pickup(state);
        } else {
          state.dialogue = chestLine(state);
          sfx.click(state);
        }
      } else {
        state.dialogue = chestLine(state);
        sfx.click(state);
      }
      break;
    case 'window':
      state.dialogue = windowLine(state);
      sfx.click(state);
      break;
    case 'gull':
      state.dialogue = gullLine(state);
      sfx.gull(state);
      break;
    case 'pip':
      state.dialogue = selfLine(state);
      sfx.click(state);
      break;
    default:
      state.dialogue = null;
  }
}

// A click on a hotspot while holding an inventory item.
export function useOnHotspot(state, item, spotId) {
  const before = { oiled: state.lampOiled, lit: state.lampLit, open: state.chestOpen };
  state.dialogue = useLine(state, item, spotId);
  state.selected = null;
  if (state.lampLit && !before.lit) {
    sfx.spark(state);
    setTimeout(() => sfx.win(state), 450);
  } else if (state.lampOiled && !before.oiled) {
    sfx.pour(state);
  } else if (state.chestOpen && !before.open) {
    sfx.unlock(state);
  } else if (state.dialogue && state.dialogue.speaker === 'sable') {
    sfx.gull(state);
  } else if (state.dialogue && state.dialogue.text.startsWith('That does') || (state.dialogue && state.dialogue.text.startsWith('No.'))) {
    sfx.wrong(state);
  } else {
    sfx.click(state);
  }
}

// A click on an inventory slot: pick the item up, or put it back down.
// An item Pip does not carry cannot be picked up, whatever asked.
export function actOnInventory(state, itemId) {
  if (!hasItem(state, itemId)) return;
  if (state.selected === itemId) {
    state.selected = null;
    sfx.click(state);
    return;
  }
  state.selected = itemId;
  sfx.click(state);
}

// The ship creeps toward the rocks while Pip works; the lamp ends the threat.
export function tickDanger(state, dtMs) {
  if (state.lampLit || state.title) return;
  state.shipDanger = Math.min(92, state.shipDanger + dtMs / 2400);
}

export function hasWon(state) {
  return state.lampLit;
}
