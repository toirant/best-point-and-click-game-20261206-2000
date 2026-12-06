// render.js — paints the whole of Gull Rock on one canvas: the lamp room, the
// storm outside the window, Pip, Sable, the inventory strip and the dialogue
// band. Every brush stroke is code; there are no image files.

import { VIEW_W, VIEW_H, PALETTE, INVENTORY_Y, INVENTORY_H, DIALOGUE_Y, DIALOGUE_H, SLOT_SIZE, SLOT_GAP, SLOT_X0, SLOT_Y, HOTSPOTS, ITEM_NAMES, BEAM_SWEEP_MS } from './config.js';
import { orderedInventory } from './state.js';
import { SPEAKERS, winText } from './dialogue.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function grain(ctx, seed, count) {
  // A seeded sprinkle of darker specks, so flat fills read as painted plaster.
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = '#000000';
  for (let i = 0; i < count; i++) {
    ctx.fillRect(rand() * VIEW_W, rand() * 560, 2, 2);
  }
  ctx.restore();
}

function drawWall(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, PALETTE.wallLight);
  g.addColorStop(0.6, PALETTE.wallMid);
  g.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 560);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 70; y < 560; y += 62) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  for (let row = 0; row < 9; row++) {
    const y = 40 + row * 62;
    const off = (row % 2) * 90;
    for (let x = off; x < VIEW_W; x += 180) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 62); ctx.stroke();
    }
  }
  // Warm glow from the lamp when it burns.
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(640, 300, 20, 640, 300, 520);
    glow.addColorStop(0, 'rgba(242,205,125,0.55)');
    glow.addColorStop(1, 'rgba(242,205,125,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW_W, 560);
  }
  grain(ctx, 12345, 900);
}

function drawWindow(ctx, state, now) {
  // Arched storm window, right of the lamp.
  const x = 900, y = 90, w = 230, h = 260;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 60);
  ctx.arc(x + w / 2, y + 60, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, PALETTE.storm);
  sky.addColorStop(0.55, PALETTE.sky);
  sky.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Rain streaks.
  ctx.strokeStyle = 'rgba(200,220,240,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const rx = x + ((i * 53 + 31) % w);
    const ry = y + ((i * 97 + (now / 14) % 300) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 22); ctx.stroke();
  }
  // The sea, with rolling waves.
  ctx.fillStyle = PALETTE.sea;
  ctx.beginPath();
  ctx.moveTo(x, y + 190);
  for (let px = 0; px <= w; px += 10) {
    ctx.lineTo(x + px, y + 190 + Math.sin(px / 34 + now / 700) * 7);
  }
  ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath();
  ctx.fill();
  // The Gull, drifting toward the rocks; closer as danger grows.
  const danger = state.shipDanger / 100;
  const sx = x + 30 + danger * 90;
  const sy = y + 205 + Math.sin(now / 500) * 3;
  ctx.fillStyle = '#101623';
  ctx.beginPath(); // hull
  ctx.moveTo(sx - 34, sy); ctx.lineTo(sx + 34, sy);
  ctx.lineTo(sx + 24, sy + 12); ctx.lineTo(sx - 24, sy + 12); ctx.closePath(); ctx.fill();
  ctx.fillRect(sx - 3, sy - 34, 4, 34); // mast
  ctx.fillStyle = '#e8dcc0'; // reefed sail
  ctx.beginPath(); ctx.moveTo(sx + 2, sy - 32); ctx.lineTo(sx + 26, sy - 6); ctx.lineTo(sx + 2, sy - 6); ctx.closePath(); ctx.fill();
  // The rocks, waiting.
  ctx.fillStyle = '#0a0f1a';
  ctx.beginPath(); ctx.moveTo(x + 150, y + h); ctx.lineTo(x + 180, y + 210); ctx.lineTo(x + 215, y + h); ctx.closePath(); ctx.fill();
  // Lightning, now and then.
  if ((now % 9000) < 180) {
    ctx.fillStyle = 'rgba(230,240,255,0.25)';
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
  // Stone arch frame and mullions.
  ctx.strokeStyle = PALETTE.floorLight;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 60);
  ctx.arc(x + w / 2, y + 60, w / 2, Math.PI, 0);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 190); ctx.lineTo(x + w, y + 190); ctx.stroke();
}

function drawLamp(ctx, state, now) {
  const x = 640, y = 300;
  // Pedestal.
  ctx.fillStyle = PALETTE.floorDark;
  ctx.fillRect(x - 70, 470, 140, 26);
  ctx.fillStyle = PALETTE.floorMid;
  ctx.fillRect(x - 52, 400, 104, 72);
  // Brass column.
  const brass = ctx.createLinearGradient(x - 16, 0, x + 16, 0);
  brass.addColorStop(0, PALETTE.brassDark);
  brass.addColorStop(0.5, PALETTE.brassLight);
  brass.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = brass;
  ctx.fillRect(x - 14, 330, 28, 74);
  // The glass lamp housing.
  ctx.fillStyle = state.lampLit ? '#ffe9a8' : PALETTE.glass;
  ctx.globalAlpha = state.lampLit ? 0.98 : 0.55;
  ellipse(ctx, x, y, 62, 78);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ellipse(ctx, x, y, 62, 78);
  ctx.stroke();
  // The wick and flame.
  if (state.lampLit) {
    const flick = Math.sin(now / 90) * 3;
    const flame = ctx.createRadialGradient(x, y - 18 + flick, 2, x, y - 18 + flick, 42);
    flame.addColorStop(0, '#fff6c8');
    flame.addColorStop(0.5, '#f2b13c');
    flame.addColorStop(1, 'rgba(242,177,60,0)');
    ctx.fillStyle = flame;
    ellipse(ctx, x, y - 18 + flick, 30, 46);
    ctx.fill();
  } else if (state.lampOiled) {
    ctx.fillStyle = '#3a2c1e';
    ctx.fillRect(x - 3, y + 8, 6, 34); // dark, oiled wick
  }
  // Brass cap and finial.
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.moveTo(x - 66, y - 66); ctx.lineTo(x + 66, y - 66); ctx.lineTo(x + 44, y - 92); ctx.lineTo(x - 44, y - 92); ctx.closePath(); ctx.fill();
  ellipse(ctx, x, y - 96, 10, 12); ctx.fill();
  // The beam, sweeping the storm once the lamp burns.
  if (state.lampLit) {
    const sweep = ((now % BEAM_SWEEP_MS) / BEAM_SWEEP_MS) * Math.PI * 2 - Math.PI / 2;
    const bx = x + Math.cos(sweep) * 500;
    const by = y + Math.sin(sweep) * 260;
    const beam = ctx.createLinearGradient(x, y, bx, by);
    beam.addColorStop(0, 'rgba(255,233,168,0.85)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x, y - 18); ctx.lineTo(bx, by - 46); ctx.lineTo(bx, by + 46); ctx.lineTo(x, y + 18);
    ctx.closePath(); ctx.fill();
  }
}

function drawShelf(ctx, state) {
  // Wooden shelf, left wall, holding the oil can and Marla's bits.
  ctx.fillStyle = PALETTE.floorMid;
  ctx.fillRect(96, 300, 190, 14);
  ctx.fillStyle = PALETTE.floorDark;
  ctx.fillRect(110, 314, 10, 26);
  ctx.fillRect(262, 314, 10, 26);
  // A jar of nails, a coiled rope, a chipped mug.
  ctx.fillStyle = '#7a6a4a';
  ctx.fillRect(120, 268, 26, 32);
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(245, 282, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#8a4a3a';
  ctx.fillRect(205, 276, 22, 24);
  if (!state.oilTaken) drawOilCan(ctx, 168, 252, 1);
}

export function drawOilCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#5a6a72';
  roundRect(ctx, -16, -14, 32, 40, 6); ctx.fill();
  ctx.fillStyle = '#7d8f98';
  roundRect(ctx, -16, -14, 32, 12, 6); ctx.fill();
  ctx.strokeStyle = '#3a464c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(30, -22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-16, -2); ctx.quadraticCurveTo(-30, -8, -26, -22); ctx.stroke();
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(-4, -20, 10, 6);
  ctx.restore();
}

function drawChest(ctx, state) {
  const x = 1000, y = 492;
  ctx.fillStyle = PALETTE.floorDark;
  roundRect(ctx, x, y, 130, 62, 8); ctx.fill();
  ctx.fillStyle = PALETTE.floorMid;
  roundRect(ctx, x, y, 130, 30, 8); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 12, y); ctx.lineTo(x + 12, y + 62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 118, y); ctx.lineTo(x + 118, y + 62); ctx.stroke();
  if (state.chestOpen) {
    // Lid flipped back, resting against the wall behind the chest.
    ctx.fillStyle = PALETTE.floorLight;
    ctx.save();
    ctx.translate(x + 65, y + 2);
    ctx.rotate(-0.28);
    ctx.fillRect(-66, -30, 132, 20);
    ctx.restore();
    if (!state.flintTaken) drawFlint(ctx, x + 62, y + 40, 1);
  } else {
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x + 55, y + 22, 20, 18); // the lock
    ellipse(ctx, x + 65, y + 31, 4, 5);
    ctx.fillStyle = PALETTE.ink; ctx.fill();
  }
}

export function drawFlint(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#6a6a72';
  ctx.beginPath(); ctx.moveTo(-16, 8); ctx.lineTo(-6, -12); ctx.lineTo(10, -10); ctx.lineTo(16, 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c9973f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(24, 6); ctx.stroke();
  ctx.restore();
}

export function drawKey(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = PALETTE.brassLight; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(-8, 0, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(24, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(24, 9); ctx.stroke();
  ctx.restore();
}

export function drawWatch(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = PALETTE.brassLight; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(7, 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(0, -22); ctx.stroke();
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y, scale) {
  if (id === 'key') drawKey(ctx, x, y, scale);
  else if (id === 'watch') drawWatch(ctx, x, y, scale);
  else if (id === 'oilcan') drawOilCan(ctx, x, y, scale);
  else if (id === 'flint') drawFlint(ctx, x, y, scale);
}

function drawGull(ctx, state, now) {
  const x = 905, y = 430;
  const bob = Math.sin(now / 420) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  // Body and wing.
  ctx.fillStyle = PALETTE.gullWhite;
  ellipse(ctx, 0, 0, 30, 20); ctx.fill();
  ctx.fillStyle = PALETTE.gullGrey;
  ellipse(ctx, -4, -4, 22, 12); ctx.fill();
  // Head, beak, one good eye and one patched eye.
  ctx.fillStyle = PALETTE.gullWhite;
  ellipse(ctx, 22, -18, 14, 12); ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath(); ctx.moveTo(34, -20); ctx.lineTo(48, -15); ctx.lineTo(34, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(26, -20, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(14, -22); ctx.lineTo(22, -18); ctx.stroke(); // the patch strap
  // Legs and the sill.
  ctx.strokeStyle = '#e8a13c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-8, 18); ctx.lineTo(-8, 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, 18); ctx.lineTo(8, 30); ctx.stroke();
  ctx.restore();
  // Speech puff when Sable has just spoken.
  if (state.dialogue && state.dialogue.speaker === 'sable') {
    ctx.fillStyle = PALETTE.paper;
    ellipse(ctx, x + 90, y - 70, 34, 22); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + 62, y - 54); ctx.lineTo(x + 52, y - 40); ctx.lineTo(x + 72, y - 50); ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KRAA!', x + 90, y - 65);
  }
}

function drawPip(ctx, state, now) {
  const x = 300, y = 480;
  const sway = Math.sin(now / 900) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  // Legs and boots.
  ctx.fillStyle = '#2e2a26';
  ctx.fillRect(-16, 52, 13, 34);
  ctx.fillRect(4, 52, 13, 34);
  ctx.fillRect(-20, 82, 18, 8);
  ctx.fillRect(2, 82, 18, 8);
  // Yellow raincoat, the silhouette that reads across the room.
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(-30, 52); ctx.lineTo(-24, -34); ctx.lineTo(-12, -44);
  ctx.lineTo(12, -44); ctx.lineTo(24, -34); ctx.lineTo(30, 52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.coatDark;
  ctx.fillRect(-30, 30, 60, 6);
  // Arms.
  ctx.fillStyle = PALETTE.coat;
  ctx.save(); ctx.translate(-22, -28); ctx.rotate(0.35); ctx.fillRect(-7, 0, 14, 44); ctx.restore();
  ctx.save(); ctx.translate(22, -28); ctx.rotate(-0.35); ctx.fillRect(-7, 0, 14, 44); ctx.restore();
  // Head, hair and sou'wester hat.
  ctx.fillStyle = PALETTE.skin;
  ellipse(ctx, 0, -58, 17, 19); ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath(); ctx.arc(0, -64, 16, Math.PI, 0); ctx.fill();
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath(); ctx.arc(0, -70, 22, Math.PI, 0); ctx.fill();
  ctx.fillRect(-24, -72, 48, 6);
  // Eyes, looking up at the lamp.
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath(); ctx.arc(-6, -60, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -60, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFloor(ctx) {
  const g = ctx.createLinearGradient(0, 560, 0, VIEW_H);
  g.addColorStop(0, PALETTE.floorLight);
  g.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 560, VIEW_W, 240);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.moveTo(i * 180 - 60, 560); ctx.lineTo(i * 180 - 160, VIEW_H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 660); ctx.lineTo(VIEW_W, 660); ctx.stroke();
}

function drawHotspotHighlights(ctx, state) {
  for (const spot of HOTSPOTS) {
    const active = state.hovered === spot.id || HOTSPOTS[state.focused].id === spot.id;
    if (!active) continue;
    ctx.save();
    ctx.strokeStyle = 'rgba(242,205,125,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.arc(spot.x, spot.y, spot.r + 6, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(242,205,125,0.18)';
    ctx.beginPath(); ctx.arc(spot.x, spot.y, spot.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2cd7d';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(spot.label, spot.x, spot.y + spot.r + 26);
    ctx.restore();
  }
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = '#141821';
  ctx.fillRect(0, DIALOGUE_Y, VIEW_W, DIALOGUE_H);
  ctx.fillStyle = 'rgba(242,205,125,0.25)';
  ctx.fillRect(0, DIALOGUE_Y, VIEW_W, 2);
  const d = state.dialogue;
  if (!d) {
    ctx.fillStyle = '#8fa3c0';
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Click something in the room — the lamp, the shelf, the chest, the window, or the gull.', VIEW_W / 2, DIALOGUE_Y + 54);
    return;
  }
  const speaker = SPEAKERS[d.speaker] || SPEAKERS.narrator;
  ctx.textAlign = 'left';
  if (speaker.name) {
    ctx.fillStyle = speaker.color;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(speaker.name + ':', 48, DIALOGUE_Y + 32);
  }
  ctx.fillStyle = '#efe6cf';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, d.text, speaker.name ? 130 : 48, DIALOGUE_Y + 34, VIEW_W - (speaker.name ? 180 : 96), 26);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawInventory(ctx, state) {
  ctx.fillStyle = '#1a1f2e';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, INVENTORY_H);
  ctx.fillStyle = 'rgba(242,205,125,0.25)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_W, 2);
  ctx.fillStyle = '#8fa3c0';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKET', 24, SLOT_Y + 30);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Click an item,', 24, SLOT_Y + 54);
  ctx.fillText('then its target.', 24, SLOT_Y + 70);
  const items = orderedInventory(state);
  items.forEach((id, i) => {
    const x = SLOT_X0 + i * (SLOT_SIZE + SLOT_GAP);
    const y = SLOT_Y;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#3a3f5c' : '#242a3d';
    roundRect(ctx, x, y, SLOT_SIZE, SLOT_SIZE, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#f2cd7d' : '#4d5578';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, x, y, SLOT_SIZE, SLOT_SIZE, 10); ctx.stroke();
    drawItemIcon(ctx, id, x + SLOT_SIZE / 2, y + SLOT_SIZE / 2 - 6, 1.15);
    ctx.fillStyle = selected ? '#f2cd7d' : '#c9cfdd';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_NAMES[id], x + SLOT_SIZE / 2, y + SLOT_SIZE - 8);
    ctx.fillStyle = '#8fa3c0';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(String(i + 1), x + 10, y + 16);
  });
  // The mute and restart buttons, right of the strip.
  ctx.fillStyle = '#242a3d';
  roundRect(ctx, 1080, SLOT_Y + 8, 88, 34, 8); ctx.fill();
  ctx.strokeStyle = '#4d5578'; ctx.lineWidth = 2;
  roundRect(ctx, 1080, SLOT_Y + 8, 88, 34, 8); ctx.stroke();
  ctx.fillStyle = '#c9cfdd';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'Sound: off' : 'Sound: on', 1124, SLOT_Y + 30);
  if (state.won) {
    ctx.fillStyle = '#2e4a2e';
    roundRect(ctx, 1080, SLOT_Y + 52, 88, 34, 8); ctx.fill();
    ctx.strokeStyle = '#7db87d'; ctx.lineWidth = 2;
    roundRect(ctx, 1080, SLOT_Y + 52, 88, 34, 8); ctx.stroke();
    ctx.fillStyle = '#d8f0d8';
    ctx.fillText('Play again', 1124, SLOT_Y + 74);
  }
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(10,14,24,0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#f2cd7d';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LAST LIGHT', VIEW_W / 2, 280);
  ctx.fillText('OF GULL ROCK', VIEW_W / 2, 344);
  ctx.fillStyle = '#efe6cf';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A point-and-click tale in one stormy room', VIEW_W / 2, 400);
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The lamp is out. The Gull is coming in. Oil, then spark —', VIEW_W / 2, 452);
  ctx.fillText('before the ship finds the rocks.', VIEW_W / 2, 480);
  ctx.fillStyle = '#e8b93a';
  roundRect(ctx, VIEW_W / 2 - 130, 530, 260, 56, 10); ctx.fill();
  ctx.fillStyle = '#141821';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Begin the night', VIEW_W / 2, 566);
  ctx.fillStyle = '#8fa3c0';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse to explore · Tab cycles hotspots · 1–4 selects an item · M mutes', VIEW_W / 2, 632);
}

function drawWin(ctx, state) {
  const w = winText(state);
  ctx.fillStyle = 'rgba(10,14,24,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#f2cd7d';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(w.title, VIEW_W / 2, 300);
  ctx.fillStyle = '#efe6cf';
  ctx.font = '20px Georgia, serif';
  const lines = w.body.split('\n');
  lines.forEach((ln, i) => ctx.fillText(ln, VIEW_W / 2, 360 + i * 32));
  ctx.fillStyle = '#8fa3c0';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillText('Press R or click “Play again” to light the lamp once more.', VIEW_W / 2, 500);
}

// The verb label that follows the mouse and says what a click will do.
function drawCursorLabel(ctx, state, mouse) {
  if (!mouse || !mouse.x) return;
  if (state.title || state.won) return;
  const spot = state.hovered ? HOTSPOTS.find((s) => s.id === state.hovered) : null;
  let verb = null;
  if (spot) verb = state.selected ? `Use ${ITEM_NAMES[state.selected]} on` : spot.verb;
  else if (mouse.y > INVENTORY_Y) verb = 'Inventory';
  if (!verb) return;
  ctx.save();
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(verb).width + 20;
  const x = Math.min(mouse.x + 18, VIEW_W - w - 8);
  const y = Math.max(mouse.y - 34, 8);
  ctx.fillStyle = 'rgba(20,24,33,0.92)';
  roundRect(ctx, x, y, w, 26, 6); ctx.fill();
  ctx.strokeStyle = '#f2cd7d'; ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, 26, 6); ctx.stroke();
  ctx.fillStyle = '#f2cd7d';
  ctx.textAlign = 'left';
  ctx.fillText(verb, x + 10, y + 18);
  ctx.restore();
}

export function render(ctx, state, now, mouse) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawWall(ctx, state);
  drawWindow(ctx, state, now);
  drawFloor(ctx);
  drawShelf(ctx, state);
  drawLamp(ctx, state, now);
  drawChest(ctx, state);
  drawGull(ctx, state, now);
  drawPip(ctx, state, now);
  drawHotspotHighlights(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawCursorLabel(ctx, state, mouse);
  if (state.won) drawWin(ctx, state);
  if (state.title) drawTitle(ctx);
}
