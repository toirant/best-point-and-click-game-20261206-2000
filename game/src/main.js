// main.js — wires Gull Rock together: the animation loop, the mouse and the
// keyboard, the title screen, and the screenshot poses the maker uses for
// the entry's images (?shot=start, ?shot=play, ?shot=end).

import { VIEW_W, VIEW_H, HOTSPOTS } from './config.js';
import { freshState, orderedInventory } from './state.js';
import { render } from './render.js';
import { toView, hotspotAt, inventorySlotAt, muteButtonAt, againButtonAt, titleButtonAt, KEYS } from './input.js';
import { actOnHotspot, actOnInventory, tickDanger } from './puzzle.js';
import { unlockAudio, setMuted } from './audio.js';
import { lampLine, gullLine } from './dialogue.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = freshState();
const mouse = { x: 0, y: 0 };

// Keep the canvas fitted to the window without stretching the scene.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.style.width = Math.floor(VIEW_W * scale) + 'px';
  canvas.style.height = Math.floor(VIEW_H * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// A screenshot pose: jump the game into a real state, through its own rules.
function applyShotPose() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return;
  if (shot === 'start') return; // the title screen, untouched
  state.title = false;
  if (shot === 'play') {
    // Mid-game: oil taken, chest opened, flint in hand, Sable mid-sentence.
    state.inventory = ['key', 'watch', 'oilcan', 'flint'];
    state.oilTaken = true;
    state.chestOpen = true;
    state.flintTaken = true;
    state.selected = 'flint';
    state.shipDanger = 48;
    state.dialogue = gullLine(state);
    state.hovered = 'lamp';
  } else if (shot === 'end') {
    // The win: lamp burning, beam sweeping, the Gull turning away.
    state.inventory = ['key', 'watch', 'flint'];
    state.oilTaken = true;
    state.chestOpen = true;
    state.flintTaken = true;
    state.lampOiled = true;
    state.lampLit = true;
    state.won = true;
    state.winAt = state.startedAt + 187000;
    state.clicks = 23;
    state.shipDanger = 30;
    state.dialogue = lampLine(state);
  }
}

function restart() {
  state = freshState();
  state.title = false;
  applyShotPose();
}

canvas.addEventListener('pointermove', (event) => {
  const p = toView(canvas, event.clientX, event.clientY);
  mouse.x = p.x;
  mouse.y = p.y;
  const spot = hotspotAt(p.x, p.y);
  state.hovered = spot ? spot.id : null;
  canvas.style.cursor = spot || (p.y > 668 && inventorySlotAt(state, p.x, p.y)) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  unlockAudio(state);
  const p = toView(canvas, event.clientX, event.clientY);
  state.clicks += 1;
  if (state.title) {
    if (titleButtonAt(p.x, p.y)) state.title = false;
    return;
  }
  if (state.won) {
    if (againButtonAt(state, p.x, p.y)) restart();
    return;
  }
  if (muteButtonAt(p.x, p.y)) {
    setMuted(state, !state.muted);
    return;
  }
  const slot = inventorySlotAt(state, p.x, p.y);
  if (slot) {
    actOnInventory(state, slot);
    return;
  }
  const spot = hotspotAt(p.x, p.y);
  if (spot) {
    actOnHotspot(state, spot.id);
    return;
  }
  // A click on empty floor: put the held item down and clear the line.
  state.selected = null;
  state.dialogue = null;
});

window.addEventListener('keydown', (event) => {
  if (event.key === KEYS.TAB) {
    event.preventDefault();
    state.focused = (state.focused + 1) % HOTSPOTS.length;
    state.hovered = HOTSPOTS[state.focused].id;
    return;
  }
  if (state.title) {
    if (event.key === KEYS.ENTER || event.key === KEYS.SPACE) state.title = false;
    return;
  }
  if (event.key === KEYS.ENTER || event.key === KEYS.SPACE) {
    const spot = HOTSPOTS[state.focused];
    if (spot) actOnHotspot(state, spot.id);
    return;
  }
  if (event.key === KEYS.ESCAPE) {
    state.selected = null;
    state.dialogue = null;
    return;
  }
  if (event.key.toLowerCase() === KEYS.MUTE) {
    setMuted(state, !state.muted);
    return;
  }
  if (event.key.toLowerCase() === KEYS.RESTART && state.won) {
    restart();
    return;
  }
  const num = parseInt(event.key, 10);
  if (num >= 1 && num <= 4) {
    const items = orderedInventory(state);
    const item = items[num - 1];
    if (item) actOnInventory(state, item);
  }
});

// The loop: danger ticks up, the scene repaints.
let last = performance.now();
function frame(now) {
  const dt = Math.min(100, now - last);
  last = now;
  tickDanger(state, dt);
  render(ctx, state, now, mouse);
  requestAnimationFrame(frame);
}

applyShotPose();
requestAnimationFrame(frame);
