// Pixel Pantry Panic — main. Boot, game loop, screens, screenshot hook.
// One clear job: wire input + world + render + sound together.

import { VIEW } from './config.js';
import { createInput } from './input.js';
import { createWorld, startGame, updateWorld } from './world.js';
import { render } from './render.js';
import { createSound } from './sound.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7');
const sound = createSound();
const input = createInput(canvas);
const world = createWorld(seed);

// ---- deterministic screenshot states: ?shot=start|play|wave|end ----
// These set an exact, reproducible scene so screenshots are real renders
// of this game's own code. Normal play ignores them entirely.
function applyShot(shot) {
  if (shot === 'start') {
    world.screen = 'title';
    world.time = 1.2;
    return;
  }
  if (shot === 'play') {
    startGame(world);
    world.score = 320;
    world.combo = 6;
    world.comboTimer = 2.0;
    world.catches = 9;
    world.chefX = 470;
    // A busy mid-game moment: good items falling, one rotten, one about to land.
    world.items = [
      { x: 300, y: 150, vy: 200, kind: 'tomato', rotten: false, rot: 0.2, spin: 0.4, size: 24 },
      { x: 470, y: 380, vy: 220, kind: 'cheese', rotten: false, rot: -0.3, spin: -0.5, size: 26 },
      { x: 620, y: 110, vy: 190, kind: 'egg', rotten: false, rot: 0.1, spin: 0.3, size: 22 },
      { x: 760, y: 240, vy: 210, kind: 'pepper', rotten: true, rot: 0.5, spin: 0.6, size: 24 },
      { x: 150, y: 300, vy: 180, kind: 'mushroom', rotten: false, rot: -0.2, spin: -0.4, size: 24 },
      { x: 560, y: 60, vy: 200, kind: 'onion', rotten: false, rot: 0.4, spin: 0.5, size: 22 },
    ];
    world.floats = [{ x: 470, y: 420, text: '+30 RECIPE!', color: '#ffcf3f', life: 1.0 }];
    world.message = '';
    world.messageTimer = 0;
    return;
  }
  if (shot === 'wave') {
    startGame(world);
    world.wave = 4;
    world.score = 1480;
    world.combo = 12;
    world.comboTimer = 2.2;
    world.catches = 17;
    world.chefX = 380;
    world.items = [
      { x: 200, y: 120, vy: 320, kind: 'tomato', rotten: false, rot: 0.3, spin: 0.8, size: 24 },
      { x: 330, y: 260, vy: 340, kind: 'egg', rotten: false, rot: -0.4, spin: -0.7, size: 24 },
      { x: 380, y: 400, vy: 350, kind: 'cheese', rotten: false, rot: 0.2, spin: 0.6, size: 26 },
      { x: 500, y: 80, vy: 330, kind: 'pepper', rotten: true, rot: 0.5, spin: 0.9, size: 24 },
      { x: 610, y: 200, vy: 360, kind: 'mushroom', rotten: false, rot: -0.2, spin: -0.8, size: 24 },
      { x: 700, y: 330, vy: 340, kind: 'onion', rotten: true, rot: 0.6, spin: 0.7, size: 22 },
      { x: 830, y: 150, vy: 350, kind: 'tomato', rotten: false, rot: -0.5, spin: -0.6, size: 24 },
      { x: 120, y: 360, vy: 330, kind: 'cheese', rotten: false, rot: 0.1, spin: 0.5, size: 22 },
      { x: 450, y: 180, vy: 345, kind: 'pepper', rotten: false, rot: 0.4, spin: -0.5, size: 22 },
    ];
    world.message = 'WAVE 4 — FASTER!';
    world.messageTimer = 5;
    return;
  }
  if (shot === 'end') {
    startGame(world);
    world.score = 1730;
    world.wave = 3;
    world.totalCatches = 41;
    world.bestCombo = 14;
    world.rottenCaught = 3;
    world.lives = 0;
    world.screen = 'gameover';
    world.message = '';
    world.messageTimer = 0;
    world.time = 1.0;
  }
}

const shot = params.get('shot');
if (shot) applyShot(shot);

// ---- loop ----
let last = performance.now();
let prevLives = world.lives;
let prevScreen = world.screen;
let prevWave = world.wave;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const wasPlaying = world.screen === 'playing';
  updateWorld(world, input, dt);
  // Sound cues on state changes (only in real play, not in shot mode).
  if (!shot && wasPlaying) {
    if (world.lives < prevLives) sound.rotten();
    else if (world.wave > prevWave) sound.wave();
    else if (world.screen === 'gameover') sound.gameover();
  }
  if (!shot && (input.pressed || input.anyKey)) sound.unlock();
  input.pressed = false;
  input.anyKey = false;
  prevLives = world.lives;
  prevScreen = world.screen;
  prevWave = world.wave;
  render(ctx, world);
  requestAnimationFrame(frame);
}

// In shot mode render one frozen frame immediately (no loop drift).
if (shot) {
  render(ctx, world);
  document.title = `Pixel Pantry Panic — shot ${shot}`;
} else {
  requestAnimationFrame(frame);
}
