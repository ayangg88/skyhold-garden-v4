// Skyhold: Verdant Year — screenshot staging (?shot=cover|play|harvest|festival).
// Each preset sets the garden to a lively, readable state so the screenshots
// show the game at its best: beds at several stages, a can in hand, full
// inventories and the season calendar on screen.
import { ALL_CROPS } from './config.js';
import { newGame } from './state.js';
import { judgeGardenShow } from './market.js';

function setBed(state, id, crop, stage, opts = {}) {
  const bed = state.beds[id];
  bed.crop = crop;
  bed.stage = stage;
  bed.growth = stage / 6 + 0.08;
  bed.tilled = true;
  bed.water = opts.water ?? (stage >= 5 ? 1 : 2);
  bed.fertilised = !!opts.fed;
  bed.pollinated = !!opts.pol;
  bed.quality = opts.stars ?? (stage === 5 ? 3 : 2);
  bed.daysPlanted = Math.max(1, Math.round(ALL_CROPS[crop].days * (stage / 6)));
  bed.mulched = !!opts.mulch;
  bed.aphids = opts.aphids ?? 0;
  return bed;
}

export function stageShot(state, shot) {
  // Base: a summer garden on day 14 with a healthy economy.
  state.day = 14;
  state.coins = 186;
  state.weather = 'Sunny';
  state.forecast = ['Sunny', 'Rain', 'Cloudy'];
  state.canWater = 8;
  state.tool = 'can';
  state.selectedSeed = 'strawberry';
  state.upgrades = { can2: true, hive: true, scarecrow: true, composter: true, sprinkler: true };
  state.hives = 1;
  state.bees = 6;
  state.ladybugs = 3;
  state.scarecrows = 99;
  state.compost = 4;
  state.fertiliser = 3;
  state.mulchBags = 2;
  state.honey = 2;
  state.seeds = { tomato: 5, carrot: 6, pumpkin: 2, lettuce: 4, strawberry: 5, corn: 3, potato: 4, sunflower: 4, rose: 3, lavender: 4, blueberry: 3, chili: 3, firetomato: 1, rosaberry: 1 };
  state.harvest = { tomato: 6, carrot: 8, strawberry: 5, lettuce: 4, sunflower: 3, rose: 2, lavender: 3, blueberry: 2 };
  state.dishes = { jam: 2, soup: 1, salad: 1 };
  state.bouquets = { sunrise: 1, dusk: 1 };
  state.orders = [
    { id: 's1', kind: 'crop', crop: 'tomato', n: 3, pay: 24, label: '3× Sky Tomato' },
    { id: 's2', kind: 'dish', crop: 'jam', n: 1, pay: 40, label: '1× Dawn Berry Jam' },
    { id: 's3', kind: 'bouquet', crop: 'sunrise', n: 1, pay: 42, label: '1× Sunrise Bouquet' },
  ];
  state.visitors = [
    { name: 'Mira', quip: '“Your roses smell like rain.”', x: 0.22, wants: 'bouquet' },
    { name: 'Pip', quip: '“I came for jam!”', x: 0.55, wants: 'dish' },
    { name: 'Lia', quip: '“That pumpkin could win the Show!”', x: 0.8, wants: 'bouquet' },
  ];
  state.log = [
    'Day 14: A bee pollinated a crop — it will grow a star brighter.',
    'Day 14: Cross-breeding! Sky Tomato × Comet Chili made a Fire Tomato seed.',
    'Day 13: Market order filled: 3× Ember Carrot — earned 18 coins.',
    'Day 13: Harvested 4× Ember Carrot (★★★).',
    'Day 12: The beehive gave a jar of honey. 🍯',
  ];
  state.stats = { planted: 42, harvested: 31, earned: 162, watered: 58, hybrids: 2, bouquets: 2, dishes: 4 };

  // Open beds: a spread of stages and crops.
  const open = [
    ['tomato', 5, { stars: 3, pol: true, fed: true }],
    ['carrot', 4, { pol: true }],
    ['strawberry', 5, { stars: 3, pol: true }],
    ['lettuce', 2, {}],
    ['corn', 3, { fed: true }],
    ['sunflower', 5, { stars: 2 }],
    ['rose', 4, { pol: true }],
    ['pumpkin', 3, { mulch: true }],
    ['chili', 5, { stars: 3 }],
    ['lavender', 4, {}],
    ['blueberry', 2, {}],
    ['potato', 1, {}],
    ['tomato', 3, {}],
    ['carrot', 5, { stars: 2 }],
  ];
  open.forEach(([crop, stage, opts], i) => setBed(state, i, crop, stage, opts));
  // Greenhouse: winter-proof beds, one hybrid.
  setBed(state, 14, 'rosaberry', 5, { stars: 3, pol: true, fed: true });
  setBed(state, 15, 'blueberry', 4, { pol: true });
  setBed(state, 16, 'tomato', 3, {});
  setBed(state, 17, 'strawberry', 5, { stars: 3 });
  setBed(state, 18, 'lavender', 2, {});
  setBed(state, 19, 'firetomato', 4, { fed: true });

  if (shot === 'harvest') {
    // Every open bed ripe and glowing; basket overflowing.
    for (let i = 0; i < 14; i++) {
      const bed = state.beds[i];
      bed.stage = 5; bed.growth = 0.98; bed.quality = 3; bed.pollinated = true;
    }
    state.harvest = { tomato: 12, carrot: 14, strawberry: 9, pumpkin: 4, corn: 6, sunflower: 6, rose: 5, lavender: 6, blueberry: 5, chili: 6 };
    state.coins = 312;
    state.tool = 'hand';
  }
  if (shot === 'festival') {
    state.day = 28;
    state.weather = 'Sunny';
    state.coins = 248;
    judgeGardenShow(state);
    state.showRibbon = { place: 'First', prize: 50, crop: 'Rosaberry', stars: 3, note: 'First place at the Garden Show with a ★★★ Rosaberry — 50 coins!' };
  }
  if (shot === 'cover') {
    state.day = 20;
    state.coins = 214;
  }
  return state;
}

export function shotFromUrl() {
  const m = /[?&]shot=([a-z]+)/.exec(window.location.search || '');
  return m ? m[1] : null;
}

export function makeStagedGame(shot) {
  const state = newGame(20261203);
  return stageShot(state, shot || 'cover');
}
