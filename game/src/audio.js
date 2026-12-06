// audio.js — every sound is synthesized with the Web Audio API, so the game
// ships no sound files and makes no network request. A tiny synth, nothing more.

let ctx = null;
let master = null;

function ensureContext(state) {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = state && state.muted ? 0 : 0.22;
  master.connect(ctx.destination);
  return ctx;
}

export function unlockAudio(state) {
  const c = ensureContext(state);
  if (c && c.state === 'suspended') c.resume();
}

export function setMuted(state, muted) {
  state.muted = muted;
  if (master) master.gain.value = muted ? 0 : 0.22;
}

function tone(state, freq, dur, type, when, slideTo) {
  const c = ensureContext(state);
  if (!c || !master) return;
  const t0 = c.currentTime + (when || 0);
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.9, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(state, dur, when, lowpass) {
  const c = ensureContext(state);
  if (!c || !master) return;
  const t0 = c.currentTime + (when || 0);
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buffer = c.createBuffer(1, len, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass || 1200;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.5, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t0);
}

// One named sound per game moment.
export const sfx = {
  click(state) { tone(state, 660, 0.07, 'triangle', 0); },
  pickup(state) { tone(state, 520, 0.1, 'sine', 0); tone(state, 780, 0.14, 'sine', 0.08); },
  pour(state) { noise(state, 0.5, 0, 500); tone(state, 220, 0.4, 'sine', 0, 140); },
  unlock(state) { tone(state, 330, 0.09, 'square', 0); tone(state, 494, 0.12, 'square', 0.1); },
  spark(state) { noise(state, 0.16, 0, 4200); tone(state, 1400, 0.08, 'sawtooth', 0, 700); },
  gull(state) { tone(state, 980, 0.12, 'sawtooth', 0, 620); tone(state, 880, 0.12, 'sawtooth', 0.14, 590); },
  wrong(state) { tone(state, 180, 0.16, 'sine', 0, 140); },
  win(state) {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach((f, i) => tone(state, f, 0.32, 'triangle', i * 0.13));
  },
};
