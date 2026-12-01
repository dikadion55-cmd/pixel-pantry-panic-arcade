// Pixel Pantry Panic — tuning constants, ingredient catalogue and recipes.
// One clear job: every number the game balances on lives here, nothing else.

export const VIEW = { width: 960, height: 600 };
export const FLOOR_Y = 548;          // counter top where the chef stands
export const PAN_Y = 500;            // catch line (top of the pan)
export const PAN_HALF = 58;          // half-width of the catch zone
export const CHEF_SPEED = 560;       // px per second
export const MAX_LIVES = 3;
export const WAVE_CATCHES = 22;      // good catches to finish a wave
export const COMBO_WINDOW = 2.6;     // seconds a streak stays alive

// Ingredient catalogue. kind -> draw colour, points, and how "recipe-y" it is.
export const INGREDIENTS = {
  tomato:   { label: 'Tomato',   color: '#ff4d4d', dark: '#c22e2e', points: 10, shape: 'round'  },
  egg:      { label: 'Egg',      color: '#fff3d6', dark: '#e8c96a', points: 10, shape: 'egg'    },
  cheese:   { label: 'Cheese',   color: '#ffd23f', dark: '#e0a800', points: 15, shape: 'wedge'  },
  onion:    { label: 'Onion',    color: '#c77dff', dark: '#8e44ad', points: 10, shape: 'round'  },
  pepper:   { label: 'Pepper',   color: '#3ddc5f', dark: '#1f9d3a', points: 15, shape: 'pepper' },
  mushroom: { label: 'Mushroom', color: '#d9a066', dark: '#8a5a2b', points: 20, shape: 'shroom' },
};

export const GOOD_KINDS = Object.keys(INGREDIENTS);

// Rotten variants: same shapes, sickly palette, cost a life on catch.
export const ROTTEN_COLOR = '#7fae4c';
export const ROTTEN_DARK = '#4a6b2a';

// Recipes of the moment — catching every item of the current recipe pays a bonus.
export const RECIPES = [
  { name: 'Sunny Omelette', needs: ['egg', 'cheese', 'tomato'], bonus: 150 },
  { name: 'Garden Stir-Fry', needs: ['pepper', 'mushroom', 'onion'], bonus: 150 },
  { name: 'Cheesy Tomato Melt', needs: ['tomato', 'cheese', 'onion'], bonus: 180 },
  { name: 'Forest Omelette', needs: ['egg', 'mushroom', 'pepper'], bonus: 180 },
  { name: 'Pantry Special', needs: ['tomato', 'egg', 'mushroom', 'cheese'], bonus: 250 },
];

// Difficulty curve per wave: fall speed, spawn gap and rotten share.
export function waveConfig(wave) {
  return {
    fallMin: 130 + wave * 26,
    fallMax: 190 + wave * 34,
    spawnEvery: Math.max(0.42, 1.05 - wave * 0.09),
    rottenChance: Math.min(0.34, 0.10 + wave * 0.035),
    multiChance: Math.min(0.5, 0.08 + wave * 0.06), // chance two fall at once
  };
}

// Small deterministic RNG (mulberry32) so ?shot= renders are reproducible.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
