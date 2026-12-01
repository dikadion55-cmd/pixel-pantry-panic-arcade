// Pixel Pantry Panic — world. Game state, spawning, movement, catches, scoring.
// One clear job: the rules of the kitchen. Rendering lives in render.js.

import {
  VIEW, FLOOR_Y, PAN_Y, PAN_HALF, CHEF_SPEED, MAX_LIVES, WAVE_CATCHES,
  COMBO_WINDOW, INGREDIENTS, GOOD_KINDS, RECIPES, waveConfig, makeRng,
} from './config.js';

export function createWorld(seed = 1) {
  const rng = makeRng(seed);
  const world = {
    screen: 'title',      // title | playing | gameover
    score: 0,
    lives: MAX_LIVES,
    wave: 1,
    combo: 0,
    bestCombo: 0,
    catches: 0,           // good catches this wave
    totalCatches: 0,
    rottenCaught: 0,
    chefX: VIEW.width / 2,
    items: [],            // falling ingredients
    particles: [],        // catch bursts
    floats: [],           // floating "+30" texts
    recipe: null,         // { name, needs, bonus }
    recipeGot: {},        // kind -> caught count for current recipe
    spawnTimer: 0.8,
    comboTimer: 0,
    shake: 0,
    time: 0,
    message: '',          // banner text (wave up, recipe done...)
    messageTimer: 0,
    rng,
  };
  newRecipe(world);
  return world;
}

export function newRecipe(world) {
  const pick = RECIPES[Math.floor(world.rng() * RECIPES.length)];
  world.recipe = pick;
  world.recipeGot = {};
  for (const k of pick.needs) world.recipeGot[k] = 0;
}

export function startGame(world) {
  world.screen = 'playing';
  world.score = 0;
  world.lives = MAX_LIVES;
  world.wave = 1;
  world.combo = 0;
  world.bestCombo = 0;
  world.catches = 0;
  world.totalCatches = 0;
  world.rottenCaught = 0;
  world.items = [];
  world.particles = [];
  world.floats = [];
  world.chefX = VIEW.width / 2;
  world.spawnTimer = 0.6;
  world.comboTimer = 0;
  world.shake = 0;
  world.message = 'WAVE 1 — DINNER RUSH!';
  world.messageTimer = 2.2;
  newRecipe(world);
}

function spawnItem(world, forceKind = null, forceRotten = null) {
  const cfg = waveConfig(world.wave);
  const rotten = forceRotten !== null ? forceRotten : world.rng() < cfg.rottenChance;
  const kind = forceKind ?? GOOD_KINDS[Math.floor(world.rng() * GOOD_KINDS.length)];
  const speed = cfg.fallMin + world.rng() * (cfg.fallMax - cfg.fallMin);
  world.items.push({
    x: 40 + world.rng() * (VIEW.width - 80),
    y: -30,
    vy: speed,
    kind,
    rotten,
    rot: (world.rng() - 0.5) * 1.2,
    spin: (world.rng() - 0.5) * 1.6,
    size: 20 + world.rng() * 6,
  });
}

function burst(world, x, y, color, n = 12) {
  for (let i = 0; i < n; i++) {
    const a = world.rng() * Math.PI * 2;
    const sp = 60 + world.rng() * 160;
    world.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0.5 + world.rng() * 0.3, max: 0.8, color });
  }
}

function addFloat(world, x, y, text, color) {
  world.floats.push({ x, y, text, color, life: 1.1 });
}

export function updateWorld(world, input, dt) {
  world.time += dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 3);
  if (world.messageTimer > 0) world.messageTimer -= dt;

  // Particles and floats always animate.
  for (const p of world.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 320 * dt; p.life -= dt; }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const f of world.floats) { f.y -= 42 * dt; f.life -= dt; }
  world.floats = world.floats.filter((f) => f.life > 0);

  if (world.screen === 'title') {
    if (input.pressed || input.anyKey) { startGame(world); input.pressed = false; input.anyKey = false; }
    // Idle demo: a few ingredients drift down behind the title.
    if (world.items.length < 5 && world.rng() < dt * 1.5) spawnItem(world);
    for (const it of world.items) { it.y += it.vy * 0.5 * dt; it.rot += it.spin * dt; }
    world.items = world.items.filter((it) => it.y < VIEW.height + 40);
    return;
  }

  if (world.screen === 'gameover') {
    if (input.pressed || input.anyKey) { startGame(world); input.pressed = false; input.anyKey = false; }
    return;
  }

  // ---- playing ----
  // Chef movement: mouse wins when present, otherwise keyboard.
  if (input.mouseX !== null) {
    const dx = input.mouseX - world.chefX;
    world.chefX += Math.max(-CHEF_SPEED * dt, Math.min(CHEF_SPEED * dt, dx));
  }
  if (input.left) world.chefX -= CHEF_SPEED * dt;
  if (input.right) world.chefX += CHEF_SPEED * dt;
  world.chefX = Math.max(PAN_HALF + 6, Math.min(VIEW.width - PAN_HALF - 6, world.chefX));

  // Combo decay.
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }

  // Spawning.
  const cfg = waveConfig(world.wave);
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnItem(world);
    if (world.rng() < cfg.multiChance) spawnItem(world);
    world.spawnTimer = cfg.spawnEvery * (0.75 + world.rng() * 0.5);
  }

  // Falling + catches.
  for (const it of world.items) {
    it.y += it.vy * dt;
    it.rot += it.spin * dt;
  }
  const kept = [];
  for (const it of world.items) {
    const inPan = it.y >= PAN_Y - 6 && it.y <= PAN_Y + 26 && Math.abs(it.x - world.chefX) <= PAN_HALF;
    if (inPan) {
      catchItem(world, it);
      continue;
    }
    if (it.y > FLOOR_Y + 30) {
      // A good ingredient hit the floor: the streak breaks, no life lost.
      if (!it.rotten && world.combo > 0) { world.combo = 0; world.comboTimer = 0; }
      continue;
    }
    kept.push(it);
  }
  world.items = kept;

  // Wave clear?
  if (world.catches >= WAVE_CATCHES) {
    world.wave += 1;
    world.catches = 0;
    world.score += 100 * world.wave;
    world.message = `WAVE ${world.wave} — FASTER! +${100 * world.wave}`;
    world.messageTimer = 2.4;
    newRecipe(world);
  }
}

function catchItem(world, it) {
  const def = INGREDIENTS[it.kind];
  if (it.rotten) {
    world.lives -= 1;
    world.rottenCaught += 1;
    world.combo = 0;
    world.comboTimer = 0;
    world.shake = 1;
    burst(world, it.x, PAN_Y, '#7fae4c', 16);
    addFloat(world, it.x, PAN_Y - 30, 'ROTTEN! -1 LIFE', '#a8e063');
    if (world.lives <= 0) {
      world.screen = 'gameover';
      world.message = '';
    }
    return;
  }

  world.combo += 1;
  world.comboTimer = COMBO_WINDOW;
  if (world.combo > world.bestCombo) world.bestCombo = world.combo;
  const mult = 1 + Math.min(4, Math.floor(world.combo / 4)); // x1..x5
  let pts = def.points * mult;
  let label = `+${pts}`;

  // Recipe match pays extra and tracks progress.
  if (world.recipe.needs.includes(it.kind)) {
    world.recipeGot[it.kind] = (world.recipeGot[it.kind] || 0) + 1;
    pts += 25;
    label = `+${pts} RECIPE!`;
    const done = world.recipe.needs.every((k) => (world.recipeGot[k] || 0) > 0);
    if (done) {
      world.score += world.recipe.bonus;
      addFloat(world, world.chefX, PAN_Y - 70, `${world.recipe.name} COMPLETE! +${world.recipe.bonus}`, '#ffcf3f');
      burst(world, world.chefX, PAN_Y - 20, '#ffcf3f', 22);
      newRecipe(world);
    }
  }

  world.score += pts;
  world.catches += 1;
  world.totalCatches += 1;
  burst(world, it.x, PAN_Y, def.color, 10);
  addFloat(world, it.x, PAN_Y - 30, label, mult > 1 ? '#ffcf3f' : '#ffffff');
}
