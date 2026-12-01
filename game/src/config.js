// VERDANT ACRES — crop, season and layout configuration.
export const CANVAS_W = 1024;
export const CANVAS_H = 768;

export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const PLOT_X = 28;
export const PLOT_Y = 118;
export const PLOT_W = 104;
export const PLOT_H = 104;
export const PLOT_GAP = 10;

export const SEASON_DAYS = 28;
export const DAY_SECONDS = 20;
export const COIN_GOAL = 500;
export const SEED_PRICE = 5;

export const CROPS = {
  tomato: {
    id: 'tomato', name: 'Tomato', fruit: '#e33b2e', fruitPale: '#f2b8a0',
    leaf: '#2e8b3a', value: 12, growDays: 2,
  },
  carrot: {
    id: 'carrot', name: 'Carrot', fruit: '#f07d1a', fruitPale: '#f6c48a',
    leaf: '#3fa84f', value: 8, growDays: 2,
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', fruit: '#e86a10', fruitPale: '#f3b57a',
    leaf: '#2f7d32', value: 22, growDays: 3,
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', fruit: '#ffd23e', fruitPale: '#ffe9a3',
    leaf: '#357a38', value: 16, growDays: 2,
  },
};
export const CROP_ORDER = ['tomato', 'carrot', 'pumpkin', 'sunflower'];

export const SEASONS = [
  { id: 'spring', name: 'Spring', grass: '#7ec850', grassDark: '#6ab84a', tint: 'rgba(255,255,220,0.06)' },
  { id: 'summer', name: 'Summer', grass: '#5fb53a', grassDark: '#4ea52f', tint: 'rgba(255,240,180,0.08)' },
  { id: 'autumn', name: 'Autumn', grass: '#c98a3d', grassDark: '#b87a30', tint: 'rgba(230,120,40,0.14)' },
  { id: 'winter', name: 'Winter', grass: '#d9e6dd', grassDark: '#c4d6c9', tint: 'rgba(200,220,255,0.12)' },
];

export const TOOLS = [
  { id: 'seed-tomato', label: 'Tomato seeds', key: '1', crop: 'tomato' },
  { id: 'seed-carrot', label: 'Carrot seeds', key: '2', crop: 'carrot' },
  { id: 'seed-pumpkin', label: 'Pumpkin seeds', key: '3', crop: 'pumpkin' },
  { id: 'seed-sunflower', label: 'Sunflower seeds', key: '4', crop: 'sunflower' },
  { id: 'water', label: 'Watering Can', key: 'W' },
  { id: 'harvest', label: 'Harvest Basket', key: 'H' },
  { id: 'shovel', label: 'Shovel', key: 'X' },
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function plotRect(col, row) {
  return {
    x: PLOT_X + col * (PLOT_W + PLOT_GAP),
    y: PLOT_Y + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function seasonIndexForDay(day) {
  return Math.floor((day - 1) / SEASON_DAYS) % 4;
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}
