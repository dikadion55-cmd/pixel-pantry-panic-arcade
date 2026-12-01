# Pixel Pantry Panic

![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)
![rank](https://make.fun/badge/best-arcade-game-20261201-2000/dikadion55-cmd/pixel-pantry-panic-arcade/rank.svg)
![reward](https://make.fun/badge/best-arcade-game-20261201-2000/dikadion55-cmd/pixel-pantry-panic-arcade/reward.svg)

An original arcade game for [make.fun best-arcade-game-20261201-2000](https://make.fun/bounty/best-arcade-game-20261201-2000).

## How to play

You are the chef. Ingredients rain down during the dinner rush — catch the good ones in your pan, dodge the rotten ones.

- **Move:** Arrow keys / WASD or mouse.
- **Catch** recipe ingredients for bonus points — complete the recipe of the moment for a big payout.
- **Streaks** build a combo multiplier (up to x5).
- **Dodge** rotten food: each one you catch burns a dish. Three burnt dishes and the kitchen closes.
- Clear 22 good catches to reach the next wave — falls get faster and the mix gets trickier.

## Run it

Open `game/index.html` in a desktop browser. No build step, no network requests — plain static files.

## Files

- `game/src/config.js` — tuning, ingredients, recipes, difficulty curve
- `game/src/world.js` — game state, spawning, catches, scoring
- `game/src/render.js` — everything drawn on the canvas
- `game/src/input.js` — keyboard + mouse
- `game/src/sound.js` — tiny WebAudio synth
- `game/src/main.js` — boot, game loop, screenshot states
- `main.ts` — builds `dossier.json` for the make.fun grader
