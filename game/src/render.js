// VERDANT ACRES — all canvas drawing: beds, crops, HUD, calendar, cursor tool.
import { CANVAS_W, CANVAS_H, CROPS, CROP_ORDER, SEASONS, TOOLS, COIN_GOAL, SEED_PRICE, GRID_COLS, GRID_ROWS, plotRect, seasonIndexForDay, dayInSeason } from './config.js';
import { isThirsty } from './state.js';

export const CALENDAR_H = 74;
export const PANEL_X = 726;
export const PANEL_Y = 86;
export const PANEL_W = 282;
export const TOOLBAR_Y = 592;

export function nextDayRect() {
  return { x: 856, y: 14, w: 148, h: 46 };
}

export function toolButtonRect(index) {
  const gap = 8;
  const w = 132;
  const startX = 16;
  return { x: startX + index * (w + gap), y: TOOLBAR_Y + 46, w, h: 104 };
}

export function buyButtonRect(cropId) {
  const idx = CROP_ORDER.indexOf(cropId);
  return { x: PANEL_X + 196, y: PANEL_Y + 196 + idx * 34, w: 74, h: 26 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align, bold) {
  ctx.fillStyle = color;
  ctx.font = (bold ? 'bold ' : '') + size + 'px Verdana, Geneva, sans-serif';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawBackground(ctx, garden, view) {
  const season = SEASONS[seasonIndexForDay(garden.day)];
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = season.grassDark;
  for (let i = 0; i < 40; i++) {
    const gx = ((i * 137) % CANVAS_W);
    const gy = CALENDAR_H + ((i * 89) % (TOOLBAR_Y - CALENDAR_H));
    ctx.fillRect(gx, gy, 14, 4);
  }
  ctx.fillStyle = season.tint;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  if (garden.raining) drawRain(ctx, view);
  const seasonId = season.id;
  if (seasonId === 'autumn') drawFallingLeaves(ctx, view);
  if (seasonId === 'winter') drawSnow(ctx, view);
}

function drawRain(ctx, view) {
  ctx.strokeStyle = 'rgba(90,140,220,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 60; i++) {
    const x = ((i * 97 + view.time * 260) % CANVAS_W);
    const y = CALENDAR_H + ((i * 61 + view.time * 520) % (TOOLBAR_Y - CALENDAR_H));
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 16);
  }
  ctx.stroke();
}

function drawFallingLeaves(ctx, view) {
  const colors = ['#e07b2a', '#c94f1e', '#e8a33d', '#a83e12'];
  for (let i = 0; i < 42; i++) {
    const x = ((i * 83 + Math.sin(view.time * 0.7 + i) * 22 + view.time * 12) % CANVAS_W + CANVAS_W) % CANVAS_W;
    const y = CALENDAR_H + ((i * 47 + view.time * 42) % (TOOLBAR_Y - CALENDAR_H));
    ctx.fillStyle = colors[i % colors.length];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(view.time * 0.6 + i);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawSnow(ctx, view) {
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 50; i++) {
    const x = ((i * 71 + Math.sin(view.time + i) * 10) % CANVAS_W + CANVAS_W) % CANVAS_W;
    const y = CALENDAR_H + ((i * 53 + view.time * 30) % (TOOLBAR_Y - CALENDAR_H));
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawCalendar(ctx, garden) {
  const seasonIdx = seasonIndexForDay(garden.day);
  ctx.fillStyle = '#2c4a26';
  ctx.fillRect(0, 0, CANVAS_W, CALENDAR_H);
  text(ctx, 'VERDANT ACRES', 16, 24, 17, '#ffe9a3', 'left', true);
  text(ctx, 'Season calendar', 16, 52, 12, '#cfe8c4', 'left', false);
  const blockW = 114;
  const startX = 186;
  for (let i = 0; i < 4; i++) {
    const x = startX + i * (blockW + 8);
    const active = i === seasonIdx;
    ctx.fillStyle = active ? '#ffd23e' : '#3d6036';
    roundRect(ctx, x, 12, blockW, 50, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#7a5a00' : '#5a7d52';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, SEASONS[i].name, x + blockW / 2, 30, 16, active ? '#3a2c00' : '#e8f3e2', 'center', true);
    text(ctx, active ? ('Day ' + dayInSeason(garden.day) + ' of 28') : '28 days', x + blockW / 2, 50, 11, active ? '#5a4500' : '#b9d3ae', 'center', false);
  }
  const r = nextDayRect();
  ctx.fillStyle = '#f2a541';
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a5a12';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'Next Day >>', r.x + r.w / 2, r.y + 16, 15, '#3a2400', 'center', true);
  text(ctx, 'Day ' + garden.day + (garden.raining ? ' · Rain today' : ''), r.x + r.w / 2, r.y + 34, 11, '#5a3a00', 'center', false);
}

export function drawGarden(ctx, garden, view) {
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const plot = garden.plots[row * GRID_COLS + col];
      drawPlot(ctx, plot, plotRect(col, row), view);
    }
  }
}

function drawPlot(ctx, plot, rect, view) {
  const wet = plot.moisture > 0.35;
  ctx.fillStyle = '#5d4028';
  roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 10);
  ctx.fill();
  ctx.fillStyle = wet ? '#6b4a2f' : '#c9a06b';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
  ctx.fill();
  ctx.strokeStyle = wet ? '#4a3018' : '#9a7748';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const ly = rect.y + i * (rect.h / 4);
    ctx.beginPath();
    ctx.moveTo(rect.x + 8, ly);
    ctx.lineTo(rect.x + rect.w - 8, ly);
    ctx.stroke();
  }
  if (plot.crop) drawCrop(ctx, plot, rect, view);
  // moisture bar
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(rect.x + 8, rect.y + rect.h - 14, rect.w - 16, 7);
  ctx.fillStyle = '#4aa3e8';
  ctx.fillRect(rect.x + 8, rect.y + rect.h - 14, (rect.w - 16) * plot.moisture, 7);
  if (isThirsty(plot)) drawThirstIcon(ctx, rect.x + rect.w - 20, rect.y + 16);
  if (plot.crop && plot.stage >= 4) drawSparkles(ctx, rect, view);
}

function drawThirstIcon(ctx, x, y) {
  ctx.fillStyle = '#2f7fd0';
  ctx.beginPath();
  ctx.moveTo(x, y - 9);
  ctx.bezierCurveTo(x + 7, y + 1, x + 6, y + 8, x, y + 9);
  ctx.bezierCurveTo(x - 6, y + 8, x - 7, y + 1, x, y - 9);
  ctx.fill();
  ctx.fillStyle = '#bfe0ff';
  ctx.beginPath();
  ctx.arc(x - 2, y + 2, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawSparkles(ctx, rect, view) {
  ctx.fillStyle = '#fff6b0';
  for (let i = 0; i < 4; i++) {
    const sx = rect.x + 18 + ((i * 23 + Math.floor(view.time * 2)) % (rect.w - 36));
    const sy = rect.y + 14 + ((i * 17 + Math.floor(view.time * 3)) % 40);
    ctx.beginPath();
    ctx.moveTo(sx, sy - 5);
    ctx.lineTo(sx + 2, sy);
    ctx.lineTo(sx, sy + 5);
    ctx.lineTo(sx - 2, sy);
    ctx.closePath();
    ctx.fill();
  }
}

function drawLeaf(ctx, x, y, w, h, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, plot, rect, view) {
  const crop = CROPS[plot.crop];
  const cx = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 22;
  const thirsty = isThirsty(plot);
  const droop = thirsty ? 6 : 0;
  if (plot.stage === 0) {
    ctx.fillStyle = '#e8d9a8';
    ctx.strokeStyle = '#5a3d22';
    ctx.lineWidth = 1.5;
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 4, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(253,246,216,0.9)';
    roundRect(ctx, cx - 18, baseY + 2, 36, 15, 5);
    ctx.fill();
    text(ctx, 'seed', cx, baseY + 10, 10, '#4a3018', 'center', true);
    return;
  }
  if (plot.stage === 1) {
    drawLeaf(ctx, cx - 8, baseY - 10 + droop, 9, 4.5, -0.6, crop.leaf);
    drawLeaf(ctx, cx + 8, baseY - 10 + droop, 9, 4.5, 0.6, crop.leaf);
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 10);
    ctx.stroke();
    return;
  }
  if (plot.stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 30 + droop);
    ctx.stroke();
    drawLeaf(ctx, cx - 13, baseY - 22 + droop, 11, 5, -0.5, crop.leaf);
    drawLeaf(ctx, cx + 13, baseY - 22 + droop, 11, 5, 0.5, crop.leaf);
    drawLeaf(ctx, cx, baseY - 34 + droop, 10, 5, 0, crop.leaf);
    return;
  }
  // stages 3 (mature, pale fruit) and 4 (ripe, bright fruit)
  const ripe = plot.stage >= 4;
  const fruitColor = ripe ? crop.fruit : crop.fruitPale;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - 34 + droop);
  ctx.stroke();
  drawLeaf(ctx, cx - 18, baseY - 26 + droop, 13, 6, -0.6, crop.leaf);
  drawLeaf(ctx, cx + 18, baseY - 26 + droop, 13, 6, 0.6, crop.leaf);
  drawLeaf(ctx, cx - 10, baseY - 40 + droop, 12, 6, -0.2, crop.leaf);
  drawLeaf(ctx, cx + 10, baseY - 40 + droop, 12, 6, 0.2, crop.leaf);
  if (plot.crop === 'tomato') {
    for (const [dx, dy, r] of [[-14, -30, 8], [12, -36, 9], [0, -22, 7]]) {
      ctx.fillStyle = fruitColor;
      ctx.beginPath();
      ctx.arc(cx + dx, baseY + dy + droop, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(cx + dx - 2, baseY + dy - 2 + droop, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (plot.crop === 'carrot') {
    for (const dx of [-14, 0, 14]) {
      ctx.fillStyle = fruitColor;
      ctx.beginPath();
      ctx.moveTo(cx + dx - 6, baseY - 4);
      ctx.lineTo(cx + dx + 6, baseY - 4);
      ctx.lineTo(cx + dx, baseY + 10);
      ctx.closePath();
      ctx.fill();
      drawLeaf(ctx, cx + dx, baseY - 16 + droop, 8, 4, dx * 0.02, crop.leaf);
    }
  } else if (plot.crop === 'pumpkin') {
    ctx.fillStyle = fruitColor;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 12 + droop, ripe ? 26 : 20, ripe ? 19 : 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,50,0,0.45)';
    ctx.lineWidth = 2;
    for (const k of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.ellipse(cx + k * 14, baseY - 12 + droop, 6, ripe ? 17 : 13, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#4a6b2a';
    ctx.fillRect(cx - 3, baseY - (ripe ? 36 : 30) + droop, 6, 7);
  } else if (plot.crop === 'sunflower') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 52 + droop);
    ctx.stroke();
    ctx.fillStyle = fruitColor;
    for (let p = 0; p < 10; p++) {
      const a = (p / 10) * Math.PI * 2;
      drawLeaf(ctx, cx + Math.cos(a) * 12, baseY - 58 + droop + Math.sin(a) * 12, 8, 4, a, fruitColor);
    }
    ctx.fillStyle = ripe ? '#6b4423' : '#a98a5f';
    ctx.beginPath();
    ctx.arc(cx, baseY - 58 + droop, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  if (ripe) {
    ctx.fillStyle = '#fff3c4';
    roundRect(ctx, cx - 26, rect.y + 4, 52, 17, 6);
    ctx.fill();
    ctx.strokeStyle = '#a86a00';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, 'RIPE', cx, rect.y + 13, 11, '#7a3d00', 'center', true);
  }
}

export function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  ctx.scale(scale, scale);
  // body
  ctx.fillStyle = '#3f8fd2';
  roundRect(ctx, -16, -12, 32, 26, 5);
  ctx.fill();
  ctx.strokeStyle = '#1f5a8a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // spout
  ctx.fillStyle = '#2f76b5';
  ctx.beginPath();
  ctx.moveTo(16, -6);
  ctx.lineTo(34, -16);
  ctx.lineTo(38, -10);
  ctx.lineTo(16, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1f5a8a';
  ctx.beginPath();
  ctx.ellipse(36, -13, 5, 3.4, 0.6, 0, Math.PI * 2);
  ctx.fill();
  // handle
  ctx.strokeStyle = '#1f5a8a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-6, -16, 10, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.lineTo(-24, 2);
  ctx.lineTo(-16, 8);
  ctx.stroke();
  ctx.restore();
}

export function drawBasket(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b87a3a';
  ctx.beginPath();
  ctx.moveTo(-18, -4);
  ctx.lineTo(18, -4);
  ctx.lineTo(13, 14);
  ctx.lineTo(-13, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a4d1e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -6, 13, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#e33b2e';
  ctx.beginPath();
  ctx.arc(-6, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f07d1a';
  ctx.beginPath();
  ctx.arc(6, -6, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawShovel(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(0.5);
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(-2.5, -18, 5, 22);
  ctx.fillStyle = '#9aa5ad';
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.lineTo(8, 4);
  ctx.lineTo(5, 18);
  ctx.lineTo(-5, 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawSeedPacket(ctx, x, y, cropId, scale) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#fdf6d8';
  roundRect(ctx, -13, -17, 26, 34, 3);
  ctx.fill();
  ctx.strokeStyle = '#8a7a3a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = crop.fruit;
  ctx.beginPath();
  ctx.arc(0, -2, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(2, -10, 5, 2.6, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a4a1e';
  ctx.font = 'bold 7px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(crop.name.toUpperCase(), 0, 12);
  ctx.restore();
}

export function drawToolIcon(ctx, toolId, x, y, scale) {
  if (toolId.startsWith('seed-')) drawSeedPacket(ctx, x, y, toolId.slice(5), scale);
  else if (toolId === 'water') drawWateringCan(ctx, x, y, scale, 0);
  else if (toolId === 'harvest') drawBasket(ctx, x, y, scale);
  else if (toolId === 'shovel') drawShovel(ctx, x, y, scale);
}

export function toolLabel(toolId) {
  const found = TOOLS.find((t) => t.id === toolId);
  return found ? found.label : toolId;
}

export function drawInventory(ctx, garden) {
  ctx.fillStyle = 'rgba(255,252,238,0.96)';
  roundRect(ctx, PANEL_X, PANEL_Y, PANEL_W, 488, 12);
  ctx.fill();
  ctx.strokeStyle = '#7a6a3a';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'IN HAND: ' + toolLabel(garden.tool), PANEL_X + 14, PANEL_Y + 24, 15, '#3a2c00', 'left', true);
  drawToolIcon(ctx, garden.tool, PANEL_X + 56, PANEL_Y + 72, 1.5);
  text(ctx, 'Coins: ' + garden.coins + 'c', PANEL_X + 130, PANEL_Y + 58, 16, '#7a5a00', 'left', true);
  text(ctx, 'Goal: ' + COIN_GOAL + ' coins', PANEL_X + 130, PANEL_Y + 82, 13, '#4a3a1e', 'left', false);
  // goal bar
  ctx.fillStyle = '#ddd2ae';
  ctx.fillRect(PANEL_X + 14, PANEL_Y + 104, PANEL_W - 28, 12);
  ctx.fillStyle = '#e8a33d';
  ctx.fillRect(PANEL_X + 14, PANEL_Y + 104, (PANEL_W - 28) * Math.min(1, garden.coins / COIN_GOAL), 12);
  text(ctx, 'Harvested total: ' + garden.totalHarvested, PANEL_X + 14, PANEL_Y + 134, 13, '#4a3a1e', 'left', false);
  text(ctx, 'SEEDS  ·  HARVESTS', PANEL_X + 14, PANEL_Y + 162, 13, '#3a2c00', 'left', true);
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const cropId = CROP_ORDER[i];
    const crop = CROPS[cropId];
    const ry = PANEL_Y + 196 + i * 34;
    drawSeedPacket(ctx, PANEL_X + 26, ry + 13, cropId, 0.55);
    text(ctx, crop.name, PANEL_X + 48, ry + 13, 13, '#33270e', 'left', true);
    text(ctx, 'seeds ' + garden.seeds[cropId], PANEL_X + 122, ry + 6, 12, '#4a3a1e', 'left', false);
    text(ctx, 'picked ' + garden.harvested[cropId] + ' · ' + crop.value + 'c', PANEL_X + 122, ry + 22, 11, '#6a5a34', 'left', false);
    const b = buyButtonRect(cropId);
    ctx.fillStyle = garden.coins >= SEED_PRICE ? '#7ec850' : '#c9c9c9';
    roundRect(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.strokeStyle = '#4a7a30';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, 'Buy ' + SEED_PRICE + 'c', b.x + b.w / 2, b.y + b.h / 2, 12, '#1e3a12', 'center', true);
  }
  text(ctx, 'Keys: 1-4 seeds · W water · H harvest', PANEL_X + 14, PANEL_Y + 352, 11, '#5a4a28', 'left', false);
  text(ctx, 'X shovel · N next day', PANEL_X + 14, PANEL_Y + 370, 11, '#5a4a28', 'left', false);
  text(ctx, 'Crops grow on watered days.', PANEL_X + 14, PANEL_Y + 390, 11, '#5a4a28', 'left', false);
  text(ctx, 'Winter grows slower. Rain waters all.', PANEL_X + 14, PANEL_Y + 408, 11, '#5a4a28', 'left', false);
  if (garden.goalReached) {
    ctx.fillStyle = '#ffd23e';
    roundRect(ctx, PANEL_X + 14, PANEL_Y + 420, PANEL_W - 28, 44, 8);
    ctx.fill();
    text(ctx, 'GOAL REACHED — 500 COINS!', PANEL_X + PANEL_W / 2, PANEL_Y + 442, 14, '#4a3200', 'center', true);
  }
}

export function drawToolbar(ctx, garden, view) {
  ctx.fillStyle = '#2c4a26';
  ctx.fillRect(0, TOOLBAR_Y, CANVAS_W, CANVAS_H - TOOLBAR_Y);
  text(ctx, garden.message, 16, TOOLBAR_Y + 20, 14, '#ffe9a3', 'left', false);
  for (let i = 0; i < TOOLS.length; i++) {
    const tool = TOOLS[i];
    const r = toolButtonRect(i);
    const selected = garden.tool === tool.id;
    ctx.fillStyle = selected ? '#ffd23e' : '#f5eeda';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#7a5a00' : '#8a7a52';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.stroke();
    drawToolIcon(ctx, tool.id, r.x + r.w / 2, r.y + 38, 1.15);
    text(ctx, tool.label, r.x + r.w / 2, r.y + 72, 12, '#33270e', 'center', true);
    let sub = 'key ' + tool.key;
    if (tool.crop) sub += ' · ' + garden.seeds[tool.crop] + ' seeds';
    text(ctx, sub, r.x + r.w / 2, r.y + 90, 11, '#6a5a34', 'center', false);
  }
}

export function drawCursorTool(ctx, garden, view) {
  if (!view.mouseIn || !view.started) return;
  const x = view.mouseX;
  const y = view.mouseY;
  // soft shadow ring so the held tool reads at a glance
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(40,60,30,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (garden.tool === 'water') {
    const tilt = view.watering ? -0.55 : 0;
    drawWateringCan(ctx, x, y, 1.35, tilt);
    if (view.watering) {
      ctx.fillStyle = '#6ab8f0';
      for (const d of view.droplets) {
        ctx.beginPath();
        ctx.arc(d.x, d.y, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    drawToolIcon(ctx, garden.tool, x, y, 1.3);
  }
}

export function drawTitleOverlay(ctx) {
  ctx.fillStyle = 'rgba(24,40,20,0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fdf6d8';
  roundRect(ctx, 232, 196, 560, 330, 16);
  ctx.fill();
  ctx.strokeStyle = '#7a6a3a';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, 'VERDANT ACRES', 512, 256, 38, '#2c5a24', 'center', true);
  text(ctx, 'Plant seeds, water the beds, harvest ripe crops for coins.', 512, 312, 15, '#4a3a1e', 'center', false);
  text(ctx, 'Seasons turn every 28 days. Rain waters every bed.', 512, 340, 15, '#4a3a1e', 'center', false);
  text(ctx, 'Reach 500 coins to win. Keys 1-4, W, H, X, N.', 512, 368, 15, '#4a3a1e', 'center', false);
  ctx.fillStyle = '#5fb53a';
  roundRect(ctx, 372, 412, 280, 58, 10);
  ctx.fill();
  text(ctx, 'Click to start', 512, 441, 20, '#ffffff', 'center', true);
}

export function drawFrame(ctx, garden, view) {
  drawBackground(ctx, garden, view);
  drawCalendar(ctx, garden);
  drawGarden(ctx, garden, view);
  drawInventory(ctx, garden);
  drawToolbar(ctx, garden, view);
  drawCursorTool(ctx, garden, view);
  if (!view.started) drawTitleOverlay(ctx);
}
