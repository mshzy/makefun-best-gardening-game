// VERDANT ACRES — mouse and keyboard input, tool selection.
import { CROP_ORDER, GRID_COLS, GRID_ROWS, TOOLS, plotRect } from './config.js';
import { advanceDay, applyTool, buySeed } from './state.js';
import { nextDayRect, toolButtonRect, buyButtonRect } from './render.js';
import { unlockAudio, playPlant, playWater, playHarvest, playClick, playDay } from './audio.js';

function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function plotAtPoint(x, y) {
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      const rect = plotRect(col, row);
      if (inside(x, y, rect)) return { col, row };
    }
  }
  return null;
}

export function attachInput(canvas, garden, view, onDay) {
  function toGame(ev) {
    const box = canvas.getBoundingClientRect();
    const x = ((ev.clientX - box.left) / box.width) * canvas.width;
    const y = ((ev.clientY - box.top) / box.height) * canvas.height;
    return { x, y };
  }

  canvas.addEventListener('mousemove', (ev) => {
    const p = toGame(ev);
    view.mouseX = p.x;
    view.mouseY = p.y;
    view.mouseIn = true;
  });
  canvas.addEventListener('mouseleave', () => {
    view.mouseIn = false;
  });

  canvas.addEventListener('mousedown', (ev) => {
    unlockAudio();
    const p = toGame(ev);
    view.mouseX = p.x;
    view.mouseY = p.y;
    view.mouseIn = true;
    if (!view.started) {
      view.started = true;
      playClick();
      return;
    }
    if (inside(p.x, p.y, nextDayRect())) {
      advanceDay(garden);
      playDay();
      if (onDay) onDay();
      return;
    }
    for (let i = 0; i < TOOLS.length; i++) {
      if (inside(p.x, p.y, toolButtonRect(i))) {
        garden.tool = TOOLS[i].id;
        playClick();
        return;
      }
    }
    for (const cropId of CROP_ORDER) {
      if (inside(p.x, p.y, buyButtonRect(cropId))) {
        if (buySeed(garden, cropId)) playClick();
        return;
      }
    }
    const hit = plotAtPoint(p.x, p.y);
    if (hit) {
      const plot = garden.plots[hit.row * GRID_COLS + hit.col];
      const before = garden.totalHarvested;
      const changed = applyTool(garden, plot);
      if (changed) {
        if (garden.tool.startsWith('seed-')) playPlant();
        else if (garden.tool === 'water') {
          playWater();
          view.watering = true;
          view.waterUntil = view.time + 0.7;
          spawnDroplets(view, p.x, p.y);
        } else if (garden.tool === 'harvest' && garden.totalHarvested > before) playHarvest();
        else playClick();
      }
    }
  });

  window.addEventListener('keydown', (ev) => {
    unlockAudio();
    if (!view.started) {
      view.started = true;
      return;
    }
    const key = ev.key.toLowerCase();
    const tool = TOOLS.find((t) => t.key.toLowerCase() === key);
    if (tool) {
      garden.tool = tool.id;
      playClick();
      return;
    }
    if (key === 'n' || key === ' ') {
      ev.preventDefault();
      advanceDay(garden);
      playDay();
      if (onDay) onDay();
    }
  });
}

export function spawnDroplets(view, x, y) {
  view.droplets = [];
  for (let i = 0; i < 22; i++) {
    view.droplets.push({
      x: x + 30 + (Math.random() - 0.5) * 46,
      y: y + 6 + Math.random() * 34,
    });
  }
}
