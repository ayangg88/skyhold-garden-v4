# Skyhold: Verdant Year 🌻

![make.fun badge](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![reward badge](https://make.fun/badge/best-gardening-game-20261201-2200/ayangg88/skyhold-garden-v4/reward.svg)

A complete gardening game for the make.fun **best-gardening-game-20261201-2200** bounty.
Grow a sky-garden through a 112-day year, win the Garden Show, and reach **400 coins**
to be crowned Verdant Garden of the Year.

Referral code: `ye9vf8mj`

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and visit
http://127.0.0.1:8080). No network, no build step — every file is local.

1. **Hoe** (key 1) till a bed, then pick a **seed** (key 4, or click the seed list) and plant it.
2. **Water** with the can (key 2) — rain and sprinklers help. Refill at the well (key R).
3. Watch crops grow through **6 stages**. Bees pollinate (+1 star), ladybugs eat aphids,
   crows steal ripe crops unless a scarecrow guards the garden.
4. **Harvest** with the hand (key 1) — 3-star crops sell for more and yield an extra crop.
5. Fill **market orders**, cook **6 recipes** in the preserving kitchen, arrange **3 bouquets**
   at the flower table, and sell to **visitors** at your stall.
6. Plant two different crops side by side to **cross-breed hybrid seeds**
   (Fire Tomato, Rosaberry, Twilight Bloom, Moonberry, Goldroot).
7. Every 28th day is the **Sky Festival**: the Garden Show judges your best ripe crop.
8. Press **Space** (or 🌙 End Day) to advance a day. Reach 400 coins to win.

## What is in the garden

- **20 beds** — 14 open-air + 6 greenhouse (with a heater upgrade so anything grows in winter)
- **12 crops + 5 breedable hybrids**, each with its own season, grow time, water need and price
- **Quality stars (★–★★★)**: pollination + fertiliser raise the price and the yield
- **Weather + 3-day forecast**: sun, cloud, rain (waters beds), storms
- **Bees, ladybugs, aphids, crows, scarecrow, beehive + honey**
- **Mulch** (beds keep water), **compost → fertiliser**, **sprinkler**, **copper & silver cans**
- **6 preserving-kitchen recipes, 3 bouquets, market orders, NPC visitors**
- **Garden Show judged event** every 28th day + Sky Festival
- **112-day year** (4 seasons × 28 days) with a season calendar on screen
- Original vector art, palette and WebAudio plucks — nothing copied from any commercial game

## Files

| File | Job |
| --- | --- |
| `game/index.html` + `game/styles.css` | Page, HUD, panels, calendar |
| `game/src/main.js` | Game loop, day advance, HUD wiring |
| `game/src/config.js` | Crops, hybrids, recipes, bouquets, upgrades, seasons |
| `game/src/state.js` | Game state, beds, inventories, quality |
| `game/src/crops.js` | Planting, watering, growth, harvest, selling |
| `game/src/weather.js` | Daily weather roll + 3-day forecast |
| `game/src/pests.js` | Bees, ladybugs, aphids, crows, scarecrow, hive |
| `game/src/breeding.js` | Cross-breeding neighbouring crops |
| `game/src/kitchen.js` | Preserving-kitchen recipes + bouquets |
| `game/src/market.js` | Market orders, visitors, Garden Show, festival |
| `game/src/economy.js` | Seed shop, upgrades, compost, win check |
| `game/src/render.js` | Canvas renderer: beds, crops, critters, festival |
| `game/src/input.js` | Mouse + keyboard tools |
| `game/src/shots.js` | `?shot=` staging for the four screenshots |
| `game/src/audio.js` | Original WebAudio sound effects |
| `main.ts` | Hand-in program: copies game + screenshots, writes dossier.json |
| `serve.ts` | Local static server for play-testing |
| `vendor/makefun-game.ts` | Kit library, unchanged |

## Screenshots

1. `1-cover.jpg` — the full garden in mid-summer
2. `2-play.jpg` — watering can in hand, seeds + harvest + calendar on screen
3. `3-harvest.jpg` — ripe 3-star beds and a full basket
4. `4-festival.jpg` — Sky Festival / Garden Show day

## License

MIT — see `LICENSE`.
