// VERDANT ACRES — boot, game loop, day tick and screenshot scenes.
import { DAY_SECONDS, GRID_COLS, mulberry32, plotRect } from './config.js';
import { createGarden } from './state.js';
import { drawFrame } from './render.js';
import { attachInput } from './input.js';
import { advanceDay } from './state.js';

function setPlot(garden, col, row, crop, stage, moisture) {
  const plot = garden.plots[row * GRID_COLS + col];
  plot.crop = crop;
  plot.stage = stage;
  plot.moisture = moisture;
  plot.wateredDays = 0;
}

function buildGardenScene(garden, view) {
  garden.day = 40;
  garden.coins = 186;
  garden.seeds = { tomato: 4, carrot: 5, pumpkin: 2, sunflower: 3 };
  garden.harvested = { tomato: 6, carrot: 4, pumpkin: 2, sunflower: 3 };
  garden.totalHarvested = 15;
  garden.tool = 'water';
  garden.raining = false;
  garden.message = 'Summer Day 12 — every growth stage in the beds. Water thirsty crops!';
  const plan = [
    ['tomato', 4, 0.9], ['carrot', 3, 0.8], ['pumpkin', 2, 0.7], ['sunflower', 4, 0.9], ['tomato', 1, 0.6], ['carrot', 0, 0.5],
    ['pumpkin', 4, 0.9], ['sunflower', 3, 0.4], ['tomato', 2, 0.2], ['carrot', 4, 0.9], ['pumpkin', 1, 0.6], ['sunflower', 2, 0.8],
    ['tomato', 3, 0.8], ['carrot', 2, 0.7], ['pumpkin', 3, 0.9], ['sunflower', 1, 0.5], ['tomato', 0, 0.4], ['carrot', 1, 0.15],
    ['pumpkin', 0, 0.5], ['sunflower', 0, 0.6], ['tomato', 4, 0.9], ['carrot', 3, 0.8], ['pumpkin', 4, 0.9], ['sunflower', 3, 0.7],
  ];
  plan.forEach((entry, i) => {
    setPlot(garden, i % GRID_COLS, Math.floor(i / GRID_COLS), entry[0], entry[1], entry[2]);
  });
  const target = plotRect(2, 1);
  view.mouseX = target.x + target.w / 2;
  view.mouseY = target.y + target.h / 2;
  view.mouseIn = true;
  view.started = true;
}

function buildWaterScene(garden, view, rng) {
  garden.day = 34;
  garden.coins = 96;
  garden.seeds = { tomato: 3, carrot: 4, pumpkin: 1, sunflower: 2 };
  garden.harvested = { tomato: 3, carrot: 2, pumpkin: 0, sunflower: 1 };
  garden.totalHarvested = 6;
  garden.tool = 'water';
  garden.raining = false;
  garden.message = 'Watering the beds — dark soil is moist, pale soil is dry.';
  const plan = [
    ['tomato', 2, 1], ['carrot', 2, 1], ['pumpkin', 3, 0.9], ['sunflower', 2, 0.2], ['tomato', 1, 0.9], ['carrot', 3, 0.8],
    ['pumpkin', 2, 0.9], ['sunflower', 3, 0.85], ['tomato', 3, 0.9], ['carrot', 1, 0.7], [null, 0, 0.9], ['sunflower', 1, 0.6],
    ['tomato', 0, 0.8], ['carrot', 0, 0.4], ['pumpkin', 1, 0.9], ['sunflower', 0, 0.3], ['tomato', 2, 0.85], [null, 0, 0.2],
    [null, 0, 0.1], ['carrot', 2, 0.9], ['pumpkin', 0, 0.7], ['sunflower', 2, 0.9], ['tomato', 1, 0.5], ['carrot', 1, 0.8],
  ];
  plan.forEach((entry, i) => {
    setPlot(garden, i % GRID_COLS, Math.floor(i / GRID_COLS), entry[0], entry[1], entry[2]);
  });
  const target = plotRect(1, 0);
  view.mouseX = target.x + target.w / 2;
  view.mouseY = target.y + target.h / 2 - 6;
  view.mouseIn = true;
  view.started = true;
  view.watering = true;
  view.droplets = [];
  for (let i = 0; i < 26; i++) {
    view.droplets.push({
      x: view.mouseX + 34 + (rng() - 0.5) * 52,
      y: view.mouseY + 10 + rng() * 38,
    });
  }
}

function buildHarvestScene(garden, view) {
  garden.day = 48;
  garden.coins = 342;
  garden.seeds = { tomato: 2, carrot: 3, pumpkin: 1, sunflower: 2 };
  garden.harvested = { tomato: 14, carrot: 11, pumpkin: 6, sunflower: 8 };
  garden.totalHarvested = 39;
  garden.tool = 'harvest';
  garden.raining = false;
  garden.message = 'Ripe crops sparkle — pick them with the Harvest Basket (H).';
  const plan = [
    ['tomato', 4, 0.9], ['carrot', 4, 0.9], ['pumpkin', 4, 0.9], ['sunflower', 4, 0.9], ['tomato', 4, 0.9], ['carrot', 3, 0.8],
    ['pumpkin', 3, 0.8], ['sunflower', 4, 0.9], ['tomato', 3, 0.8], ['carrot', 4, 0.9], ['pumpkin', 4, 0.9], ['sunflower', 3, 0.8],
    ['tomato', 2, 0.7], ['carrot', 2, 0.7], ['pumpkin', 2, 0.7], ['sunflower', 2, 0.7], ['tomato', 4, 0.9], ['carrot', 4, 0.9],
    ['pumpkin', 4, 0.9], ['sunflower', 4, 0.9], ['tomato', 1, 0.6], ['carrot', 1, 0.6], ['pumpkin', 1, 0.6], ['sunflower', 1, 0.6],
  ];
  plan.forEach((entry, i) => {
    setPlot(garden, i % GRID_COLS, Math.floor(i / GRID_COLS), entry[0], entry[1], entry[2]);
  });
  const target = plotRect(3, 0);
  view.mouseX = target.x + target.w / 2;
  view.mouseY = target.y + target.h / 2;
  view.mouseIn = true;
  view.started = true;
}

function buildAutumnScene(garden, view) {
  garden.day = 66;
  garden.coins = 428;
  garden.seeds = { tomato: 1, carrot: 2, pumpkin: 4, sunflower: 1 };
  garden.harvested = { tomato: 18, carrot: 15, pumpkin: 9, sunflower: 10 };
  garden.totalHarvested = 52;
  garden.tool = 'water';
  garden.raining = false;
  garden.message = 'Autumn — pumpkins thrive while leaves fall. Almost at 500 coins!';
  const plan = [
    ['pumpkin', 4, 0.9], ['pumpkin', 3, 0.8], ['tomato', 3, 0.7], ['carrot', 4, 0.9], ['pumpkin', 4, 0.9], ['sunflower', 3, 0.8],
    ['carrot', 3, 0.8], ['pumpkin', 4, 0.9], ['pumpkin', 2, 0.7], ['tomato', 4, 0.9], ['carrot', 2, 0.6], ['pumpkin', 3, 0.9],
    ['sunflower', 2, 0.7], ['carrot', 4, 0.9], ['pumpkin', 4, 0.9], ['tomato', 2, 0.6], ['pumpkin', 1, 0.6], ['carrot', 3, 0.8],
    ['pumpkin', 0, 0.5], ['tomato', 1, 0.5], ['carrot', 1, 0.6], ['pumpkin', 2, 0.8], ['sunflower', 1, 0.5], ['pumpkin', 4, 0.9],
  ];
  plan.forEach((entry, i) => {
    setPlot(garden, i % GRID_COLS, Math.floor(i / GRID_COLS), entry[0], entry[1], entry[2]);
  });
  const target = plotRect(4, 1);
  view.mouseX = target.x + target.w / 2;
  view.mouseY = target.y + target.h / 2;
  view.mouseIn = true;
  view.started = true;
}

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || '1') || 1;
  const rng = mulberry32(seed * 7919 + 13);
  const garden = createGarden(rng);
  const view = {
    mouseX: 380, mouseY: 300, mouseIn: false, started: false,
    time: 3.2, watering: false, waterUntil: 0, droplets: [],
  };
  let dayTimer = 0;
  const resetTimer = () => { dayTimer = 0; };
  attachInput(canvas, garden, view, resetTimer);

  if (shot === 'garden') buildGardenScene(garden, view);
  else if (shot === 'water') buildWaterScene(garden, view, rng);
  else if (shot === 'harvest') buildHarvestScene(garden, view);
  else if (shot === 'autumn') buildAutumnScene(garden, view);

  const shotMode = Boolean(shot);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!shotMode) {
      view.time += dt;
      if (view.watering && view.time > view.waterUntil) view.watering = false;
      if (view.started) {
        dayTimer += dt;
        if (dayTimer >= DAY_SECONDS) {
          dayTimer = 0;
          advanceDay(garden);
        }
      }
    }
    drawFrame(ctx, garden, view);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
