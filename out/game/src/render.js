// Pixel Pantry Panic — render. Everything drawn on the canvas.
// One clear job: turn world state into a bright, readable picture.

import { VIEW, FLOOR_Y, PAN_Y, PAN_HALF, MAX_LIVES, INGREDIENTS, ROTTEN_COLOR, ROTTEN_DARK } from './config.js';

const C = {
  wallTop: '#3b2360', wallBottom: '#2a1840', tile: '#4a2d7d',
  counter: '#8a5a2b', counterTop: '#c98a4b', counterEdge: '#6b4423',
  floor: '#241233', cream: '#fff3d6', ink: '#1c1026',
  gold: '#ffcf3f', pink: '#ff6b9d', green: '#3ddc5f', red: '#ff4d4d',
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, C.wallTop); g.addColorStop(1, C.wallBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Kitchen tiles.
  ctx.fillStyle = C.tile;
  for (let y = 8; y < 300; y += 46) {
    for (let x = (y % 92 === 8 ? 0 : -23); x < VIEW.width; x += 46) {
      ctx.globalAlpha = 0.35;
      ctx.fillRect(x + 2, y + 2, 42, 42);
    }
  }
  ctx.globalAlpha = 1;
  // Hanging shelf with jars.
  ctx.fillStyle = C.counterEdge;
  ctx.fillRect(36, 96, 220, 10);
  drawJar(ctx, 60, 66, '#ff6b9d'); drawJar(ctx, 110, 66, '#ffd23f'); drawJar(ctx, 160, 66, '#3ddc5f'); drawJar(ctx, 210, 66, '#c77dff');
  ctx.fillStyle = C.counterEdge;
  ctx.fillRect(704, 96, 220, 10);
  drawJar(ctx, 728, 66, '#ffd23f'); drawJar(ctx, 778, 66, '#ff6b9d'); drawJar(ctx, 828, 66, '#3ddc5f'); drawJar(ctx, 878, 66, '#fff3d6');
  // Counter + floor.
  ctx.fillStyle = C.counterTop;
  ctx.fillRect(0, FLOOR_Y, VIEW.width, 16);
  ctx.fillStyle = C.counter;
  ctx.fillRect(0, FLOOR_Y + 16, VIEW.width, VIEW.height - FLOOR_Y - 16);
  ctx.fillStyle = C.counterEdge;
  for (let x = 0; x < VIEW.width; x += 96) ctx.fillRect(x, FLOOR_Y + 16, 4, VIEW.height - FLOOR_Y - 16);
}

function drawJar(ctx, x, y, color) {
  ctx.fillStyle = color;
  rr(ctx, x, y, 30, 30, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x + 5, y + 5, 6, 20);
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(x + 4, y - 6, 22, 8);
}

function drawIngredient(ctx, it) {
  const def = INGREDIENTS[it.kind];
  const color = it.rotten ? ROTTEN_COLOR : def.color;
  const dark = it.rotten ? ROTTEN_DARK : def.dark;
  const s = it.size;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.rotate(it.rot);
  ctx.fillStyle = color;
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  if (def.shape === 'round') {
    ctx.beginPath(); ctx.arc(0, 0, s / 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.18, s * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2f9e44';
    ctx.fillRect(-2, -s / 2 - 4, 4, 8);
  } else if (def.shape === 'egg') {
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.55, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(0, 2, s * 0.2, 0, Math.PI * 2); ctx.fill();
  } else if (def.shape === 'wedge') {
    ctx.beginPath(); ctx.moveTo(-s / 2, s / 3); ctx.lineTo(s / 2, s / 3); ctx.lineTo(s / 2, -s / 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.28, -s * 0.12, s * 0.07, 0, Math.PI * 2); ctx.fill();
  } else if (def.shape === 'pepper') {
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.32, s * 0.55, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.32, s * 0.55, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2f9e44';
    ctx.fillRect(-2, -s / 2 - 6, 5, 10);
  } else { // shroom
    ctx.beginPath(); ctx.arc(0, -s * 0.1, s * 0.5, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.cream;
    ctx.fillRect(-s * 0.14, -s * 0.1, s * 0.28, s * 0.45);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-s * 0.2, -s * 0.32, s * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.18, -s * 0.38, s * 0.07, 0, Math.PI * 2); ctx.fill();
  }
  if (it.rotten) {
    // Sickly spots + stink lines.
    ctx.fillStyle = '#3d5a1e';
    ctx.beginPath(); ctx.arc(-s * 0.2, s * 0.1, s * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.22, -s * 0.12, s * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#a8e063'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.7); ctx.quadraticCurveTo(-s * 0.15, -s * 0.85, -s * 0.3, -s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.7); ctx.quadraticCurveTo(s * 0.15, -s * 0.85, s * 0.3, -s); ctx.stroke();
  }
  ctx.restore();
}

function drawChef(ctx, x) {
  const y = FLOOR_Y;
  ctx.save();
  ctx.translate(x, y);
  // Body (apron) + head + tall chef hat.
  ctx.fillStyle = '#f8f9fa';
  rr(ctx, -26, -58, 52, 58, 10); ctx.fill();
  ctx.fillStyle = '#e63946';
  ctx.fillRect(-26, -58, 52, 10); // apron strap band
  ctx.fillStyle = '#ffd9b3';
  ctx.beginPath(); ctx.arc(0, -72, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1c1026';
  ctx.beginPath(); ctx.arc(-7, -74, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(7, -74, 2.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1c1026'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -66, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Chef hat.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-14, -92, 13, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -98, 15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -92, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-24, -96, 48, 12);
  // Arms holding the pan out front.
  ctx.strokeStyle = '#f8f9fa'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-20, -44); ctx.lineTo(-34, -18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, -44); ctx.lineTo(34, -18); ctx.stroke();
  // The pan (catch zone) — big, shiny, unmistakable.
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath(); ctx.ellipse(0, -14, PAN_HALF, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c0c0c0';
  ctx.beginPath(); ctx.ellipse(0, -16, PAN_HALF - 4, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffcf3f';
  ctx.beginPath(); ctx.ellipse(0, -16, PAN_HALF - 12, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawHud(ctx, world) {
  // Top bar.
  ctx.fillStyle = 'rgba(20, 8, 36, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, 64);
  ctx.fillStyle = C.gold;
  ctx.fillRect(0, 64, VIEW.width, 3);

  ctx.textBaseline = 'middle';
  // WAVE — top left.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`WAVE ${world.wave}`, 20, 26);
  ctx.font = '14px "Courier New", monospace';
  ctx.fillStyle = '#cbb8ff';
  ctx.fillText(`${world.catches} / 22 to next wave`, 20, 48);

  // SCORE — top centre, biggest.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cbb8ff';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.fillText('SCORE', VIEW.width / 2, 16);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Courier New", monospace';
  ctx.fillText(String(world.score), VIEW.width / 2, 40);

  // LIVES — top right, as little pans.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#cbb8ff';
  ctx.font = 'bold 13px "Courier New", monospace';
  ctx.fillText('LIVES', VIEW.width - 20, 16);
  for (let i = 0; i < MAX_LIVES; i++) {
    const px = VIEW.width - 30 - i * 34;
    ctx.fillStyle = i < world.lives ? C.gold : 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.ellipse(px, 42, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < world.lives ? '#3a3a3a' : 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.ellipse(px, 40, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Recipe banner — under the top bar, centred, clear of the shelves.
  if (world.screen === 'playing' && world.recipe) {
    const needs = world.recipe.needs.map((k) => {
      const got = world.recipeGot[k] || 0;
      return got > 0 ? `✓ ${INGREDIENTS[k].label}` : INGREDIENTS[k].label;
    }).join('  +  ');
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px "Courier New", monospace';
    const w = ctx.measureText(`RECIPE: ${world.recipe.name} — ${needs}  (+${world.recipe.bonus})`).width + 28;
    ctx.fillStyle = 'rgba(255, 207, 63, 0.16)';
    rr(ctx, VIEW.width / 2 - w / 2, 116, w, 30, 15); ctx.fill();
    ctx.fillStyle = C.gold;
    ctx.fillText(`RECIPE: ${world.recipe.name} — ${needs}  (+${world.recipe.bonus})`, VIEW.width / 2, 132);
  }

  // Combo meter.
  if (world.combo >= 2) {
    const mult = 1 + Math.min(4, Math.floor(world.combo / 4));
    ctx.textAlign = 'left';
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(`COMBO x${mult}  (${world.combo} streak)`, 20, 168);
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20, 8, 36, 0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.gold;
  ctx.font = 'bold 64px "Courier New", monospace';
  ctx.fillText('PIXEL PANTRY', VIEW.width / 2, 190);
  ctx.fillStyle = C.pink;
  ctx.font = 'bold 64px "Courier New", monospace';
  ctx.fillText('PANIC!', VIEW.width / 2, 258);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px "Courier New", monospace';
  ctx.fillText('The dinner rush is on. Catch the good stuff,', VIEW.width / 2, 316);
  ctx.fillText('dodge the rotten stuff. Three burnt dishes and', VIEW.width / 2, 344);
  ctx.fillText('the kitchen closes!', VIEW.width / 2, 372);
  // How-to chips.
  ctx.font = 'bold 16px "Courier New", monospace';
  ctx.fillStyle = '#3ddc5f';
  ctx.fillText('CATCH  •  recipe ingredients = bonus points', VIEW.width / 2, 420);
  ctx.fillStyle = '#a8e063';
  ctx.fillText('DODGE  •  rotten food costs a life', VIEW.width / 2, 448);
  ctx.fillStyle = '#cbb8ff';
  ctx.fillText('ARROWS / WASD or MOUSE to move the pan', VIEW.width / 2, 476);
  // Blinking start prompt.
  if (Math.floor(world.time * 2) % 2 === 0) {
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.fillText('— CLICK OR PRESS ANY KEY TO COOK —', VIEW.width / 2, 534);
  }
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(20, 8, 36, 0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = C.red;
  ctx.font = 'bold 56px "Courier New", monospace';
  ctx.fillText('GAME OVER', VIEW.width / 2, 170);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px "Courier New", monospace';
  ctx.fillText('The kitchen closed after 3 burnt dishes.', VIEW.width / 2, 220);
  ctx.fillStyle = '#cbb8ff';
  ctx.font = 'bold 16px "Courier New", monospace';
  ctx.fillText('FINAL SCORE', VIEW.width / 2, 272);
  ctx.fillStyle = C.gold;
  ctx.font = 'bold 64px "Courier New", monospace';
  ctx.fillText(String(world.score), VIEW.width / 2, 330);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px "Courier New", monospace';
  ctx.fillText(`Wave reached: ${world.wave}    •    Ingredients caught: ${world.totalCatches}`, VIEW.width / 2, 392);
  ctx.fillText(`Best combo streak: ${world.bestCombo}    •    Rotten caught: ${world.rottenCaught}`, VIEW.width / 2, 424);
  if (Math.floor(world.time * 2) % 2 === 0) {
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillText('— CLICK OR PRESS ANY KEY TO COOK AGAIN —', VIEW.width / 2, 500);
  }
}

export function render(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake * 10, (Math.random() - 0.5) * world.shake * 10);
  }
  drawBackground(ctx);
  for (const it of world.items) drawIngredient(ctx, it);
  // On title / game-over screens the chef steps aside so the centred
  // prompts stay readable; in play he stands exactly where the player is.
  const chefX = world.screen === 'playing' ? world.chefX : 150;
  drawChef(ctx, chefX);
  // Particles.
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
  // Floating score texts.
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px "Courier New", monospace';
  for (const f of world.floats) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  // Banner message (wave up etc).
  if (world.messageTimer > 0 && world.message) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(20, 8, 36, 0.8)';
    const w = ctx.measureText(world.message).width + 36;
    rr(ctx, VIEW.width / 2 - w / 2, 210, w, 44, 12); ctx.fill();
    ctx.fillStyle = C.gold;
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillText(world.message, VIEW.width / 2, 233);
  }
  drawHud(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'gameover') drawGameOver(ctx, world);
  ctx.restore();
}
