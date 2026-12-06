// dialogue.js — every line anyone says on Gull Rock. Sable the gull remembers
// what Pip has already done, so his lines change as the story moves.

export const SPEAKERS = {
  pip: { name: 'Pip', color: '#e8b93a' },
  sable: { name: 'Sable', color: '#f2f0e8' },
  narrator: { name: '', color: '#8fa3c0' },
};

function line(speaker, text) {
  return { speaker, text };
}

// Pip talking to himself about the lamp, depending on how far the job has got.
export function lampLine(state) {
  if (state.lampLit) return line('pip', 'There she burns! Steady, bright, and true. The Gull will see us now.');
  if (state.lampOiled) return line('pip', 'The lamp is oiled and ready. It only wants a spark now — where did I put the flint?');
  return line('pip', 'The great lamp is cold and dark. No oil in her, no spark. A ship is out there in this storm...');
}

// Pip about the shelf and the oil can.
export function shelfLine(state) {
  if (state.oilTaken) return line('pip', 'The shelf is bare now, apart from dust and a very old spider.');
  return line('pip', 'Old Marla keeps the lamp oil up here. One good can, still half full.');
}

// Pip about the sea chest.
export function chestLine(state) {
  if (state.chestOpen) return line('pip', 'The chest hangs open. The flint striker is the only thing in it worth keeping.');
  return line('pip', 'Marla’s sea chest. Locked, of course. She locks everything except the biscuit tin.');
}

// Pip about the storm window and the ship.
export function windowLine(state) {
  if (state.lampLit) return line('narrator', 'Through the glass, the Gull turns slowly away from the rocks, her lanterns dipping in thanks.');
  if (state.shipDanger > 60) return line('pip', 'The Gull is close now — too close. Her sails are reefed and she is drifting toward the rocks!');
  return line('pip', 'There — a ship, fighting the storm. The Gull, out of Greyhaven. She needs our light, and soon.');
}

// Pip talking to himself.
export function selfLine(state) {
  state.selfTalks += 1;
  if (state.selfTalks === 1) return line('pip', 'Right. Pip, keeper’s apprentice, one storm, one dark lamp, one ship. No pressure at all.');
  if (state.selfTalks === 2) return line('pip', 'Marla always said: oil first, spark second, panic never. Oil first, spark second...');
  return line('pip', 'Keep going. The lamp, Pip. Oil, then spark. The ship is counting on it.');
}

// Sable the gull. He remembers every visit, and his patience is finite.
export function gullLine(state) {
  state.gullTalks += 1;
  if (state.lampLit) return line('sable', 'KRAA! Bright! Bright! The big shiny sky-candle is back. You did it, two-legs. Sable saw it first, obviously.');
  if (state.gullTalks === 1) return line('sable', 'Kraa. You again. The light is OUT, two-legs. The floating wood-thing is going to hit the pointy rocks.');
  if (state.lampOiled) return line('sable', 'Kraa kraa! It smells like oil now. Oil means fire soon. Sable likes fire. From a safe distance. A very safe distance.');
  if (state.gullTalks === 2) return line('sable', 'Still dark. Sable has counted three waves and a very rude crab. Hurry up, two-legs.');
  return line('sable', 'Kraa. Sable is still here. Sable is always here. The lamp, two-legs. The LAMP.');
}

// Sable when Pip shows him the pocket watch.
export function watchLine(state) {
  if (state.watchShown) return line('sable', 'Kraa! No. Sable has SEEN the shiny round thing. Sable does not need to see it again. Put it away, two-legs.');
  state.watchShown = true;
  return line('sable', 'KRAA! Shiny! Round and shiny and ticking! Give it to Sable. Sable will keep it safe. In the nest. Forever.');
}

// Lines for using an item on a hotspot, the heart of the puzzle.
export function useLine(state, item, target) {
  if (target === 'lamp' && item === 'oilcan') {
    if (state.lampOiled) return line('pip', 'She is already oiled. Any more and I will be mopping the floor till morning.');
    state.lampOiled = true;
    dropOil(state);
    return line('narrator', 'Pip tips the can. The lamp drinks the oil with a soft glug, and the wick darkens, ready.');
  }
  if (target === 'lamp' && item === 'flint') {
    if (!state.lampOiled) return line('pip', 'A spark on a dry wick is just a lonely spark. She needs oil first.');
    state.lampLit = true;
    state.won = true;
    state.winAt = Date.now();
    return line('narrator', 'The flint kisses the wick — and the great lamp wakes. Light pours out over the black water.');
  }
  if (target === 'chest' && item === 'key') {
    if (state.chestOpen) return line('pip', 'Already open. Marla will pretend she meant to leave it that way.');
    state.chestOpen = true;
    return line('narrator', 'The brass key turns with a clunk. Inside the chest: one flint striker, wrapped in oilcloth.');
  }
  if (target === 'gull' && item === 'watch') return watchLine(state);
  if (target === 'gull' && item === 'oilcan') return line('sable', 'Kraa? Sable does not drink lamp oil. Sable has standards. Low ones, but standards.');
  if (target === 'gull' && item === 'flint') return line('sable', 'Kraa! Put the sparky rock DOWN, two-legs. Sable’s feathers are NOT kindling.');
  if (target === 'window' && item === 'watch') return line('pip', 'Half past the storm, by my watch. The Gull has maybe twenty minutes before the rocks.');
  if (target === 'shelf' && item === 'key') return line('pip', 'Nothing on the shelf wants unlocking. The oil can just wants carrying.');
  if (target === 'pip' && item === 'watch') return line('pip', 'My watch. Marla gave it to me the day I became her apprentice. It still keeps perfect time.');
  return line('pip', pickWrong(item, target));
}

function dropOil(state) {
  state.inventory = state.inventory.filter((x) => x !== 'oilcan');
  if (state.selected === 'oilcan') state.selected = null;
  state.oilTaken = true;
}

const WRONG_LINES = [
  'That does nothing useful, but Pip appreciates the enthusiasm.',
  'No. The lamp, Pip. Think about the lamp.',
  'Pip tries it, considers it, and quietly puts the idea away.',
];

function pickWrong(item, target) {
  const seed = (item.length * 7 + target.length * 13) % WRONG_LINES.length;
  return WRONG_LINES[seed];
}

// What the game says when Pip takes the oil can or the flint.
export function takeOilLine(state) {
  state.oilTaken = true;
  return line('narrator', 'Pip takes the oil can from the shelf. It sloshes, half full — enough for one good burn.');
}

export function takeFlintLine(state) {
  state.flintTaken = true;
  return line('narrator', 'Pip pockets the flint striker. One good strike is all the lamp will need.');
}

// The win panel's words.
export function winText(state) {
  const seconds = Math.max(1, Math.round((state.winAt - state.startedAt) / 1000));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  const time = minutes > 0 ? `${minutes}m ${rest}s` : `${seconds}s`;
  return {
    title: 'THE GULL IS SAFE!',
    body: `The beam sweeps the storm and the Gull turns away from the rocks.\nPip did it in ${time}, with ${state.clicks} clicks.\nMarla will pretend she was never worried.`,
  };
}
