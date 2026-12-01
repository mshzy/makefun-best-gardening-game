// VERDANT ACRES — garden state, inventory and calendar logic.
import { CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS, SEED_PRICE, seasonIndexForDay } from './config.js';

export function makePlot() {
  return { crop: null, stage: 0, moisture: 0, wateredDays: 0 };
}

export function createGarden(rng) {
  const plots = [];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) plots.push(makePlot());
  }
  return {
    plots,
    day: 1,
    coins: 40,
    seeds: { tomato: 6, carrot: 6, pumpkin: 3, sunflower: 4 },
    harvested: { tomato: 0, carrot: 0, pumpkin: 0, sunflower: 0 },
    totalHarvested: 0,
    tool: 'water',
    raining: false,
    goalReached: false,
    message: 'Pick seeds (1-4), click a bed to plant, then water with W.',
    rng,
  };
}

export function plotAt(garden, col, row) {
  if (col < 0 || row < 0 || col >= GRID_COLS || row >= GRID_ROWS) return null;
  return garden.plots[row * GRID_COLS + col];
}

export function plantSeed(garden, plot, cropId) {
  if (!plot || plot.crop) return false;
  if ((garden.seeds[cropId] || 0) <= 0) {
    garden.message = 'No ' + CROPS[cropId].name + ' seeds left. Buy more in the shop panel.';
    return false;
  }
  garden.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 0;
  plot.wateredDays = 0;
  garden.message = 'Planted ' + CROPS[cropId].name + '. Water it so it can grow.';
  return true;
}

export function waterPlot(garden, plot) {
  if (!plot) return false;
  plot.moisture = 1;
  garden.message = plot.crop ? 'Watered. Keep it moist to grow.' : 'Soil watered.';
  return true;
}

export function harvestPlot(garden, plot) {
  if (!plot || !plot.crop || plot.stage < 4) return false;
  const crop = CROPS[plot.crop];
  garden.harvested[plot.crop] += 1;
  garden.totalHarvested += 1;
  garden.coins += crop.value;
  garden.message = 'Harvested ' + crop.name + ' (+' + crop.value + ' coins).';
  plot.crop = null;
  plot.stage = 0;
  plot.wateredDays = 0;
  return true;
}

export function clearPlot(garden, plot) {
  if (!plot) return false;
  plot.crop = null;
  plot.stage = 0;
  plot.moisture = 0;
  plot.wateredDays = 0;
  garden.message = 'Bed cleared.';
  return true;
}

export function buySeed(garden, cropId) {
  if (garden.coins < SEED_PRICE) {
    garden.message = 'Not enough coins for a seed (' + SEED_PRICE + 'c).';
    return false;
  }
  garden.coins -= SEED_PRICE;
  garden.seeds[cropId] += 1;
  garden.message = 'Bought 1 ' + CROPS[cropId].name + ' seed.';
  return true;
}

export function advanceDay(garden) {
  garden.day += 1;
  const season = seasonIndexForDay(garden.day);
  garden.raining = garden.rng() < 0.22;
  if (garden.raining) {
    for (const plot of garden.plots) plot.moisture = 1;
    garden.message = 'Rain today — every bed is watered.';
  }
  for (const plot of garden.plots) {
    if (!garden.raining) plot.moisture = Math.max(0, plot.moisture - 0.45);
    if (!plot.crop) continue;
    const crop = CROPS[plot.crop];
    if (plot.moisture > 0.35) {
      plot.wateredDays += 1;
      const need = season === 3 ? crop.growDays + 1 : crop.growDays;
      if (plot.stage < 4 && plot.wateredDays >= need) {
        plot.stage += 1;
        plot.wateredDays = 0;
      }
    } else {
      plot.wateredDays = 0;
    }
  }
  if (!garden.goalReached && garden.coins >= 500) {
    garden.goalReached = true;
    garden.message = 'Goal reached: 500 coins. The acres are thriving!';
  }
}

export function isThirsty(plot) {
  return Boolean(plot && plot.crop && plot.moisture <= 0.35 && plot.stage < 4);
}

export function applyTool(garden, plot) {
  const tool = garden.tool;
  if (tool.startsWith('seed-')) return plantSeed(garden, plot, tool.slice(5));
  if (tool === 'water') return waterPlot(garden, plot);
  if (tool === 'harvest') return harvestPlot(garden, plot);
  if (tool === 'shovel') return clearPlot(garden, plot);
  return false;
}

export { CROP_ORDER };
