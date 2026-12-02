// Skyhold: Verdant Year — game state: beds, inventories, tools, day and coins.
// Pure data + tiny helpers; no DOM here so the logic can be smoke-tested in Node.
import { CROP_IDS, ALL_CROPS, clamp, seasonOf } from './config.js';

export const TOOLS = ['hand', 'can', 'hoe', 'seeds', 'fertiliser', 'mulch', 'scarecrow'];
export const TOOL_LABEL = {
  hand: '🤚 Hand', can: '🚰 Watering Can', hoe: '⛏ Hoe', seeds: '🌱 Seeds',
  fertiliser: '🌿 Fertiliser', mulch: '🍂 Mulch', scarecrow: '🧑‍🌾 Scarecrow',
};

// 20 beds: 14 open-air in two rows of 7, 6 greenhouse in one row.
// Each bed: { id, greenhouse, crop, stage (0-5, -1 empty), growth (0..1),
//   water (0..2), mulched, fertilised, tilled, quality (1-3 stars when ripe),
//   aphids (0..3), pollinated, daysPlanted }
export function makeBed(id, greenhouse) {
  return {
    id, greenhouse, crop: null, stage: -1, growth: 0, water: 0,
    mulched: false, fertilised: false, tilled: false,
    quality: 1, aphids: 0, pollinated: false, daysPlanted: 0,
  };
}

export function newGame(seed = 20261203) {
  const beds = [];
  for (let i = 0; i < 14; i++) beds.push(makeBed(i, false));
  for (let i = 14; i < 20; i++) beds.push(makeBed(i, true));
  const state = {
    seed,
    day: 1,
    coins: 24,
    goal: 400,
    tool: 'can',
    selectedSeed: 'tomato',
    canWater: 8,
    canMax: 8,
    compost: 2,
    fertiliser: 1,
    mulchBags: 1,
    scarecrows: 0,
    honey: 0,
    seeds: {},
    harvest: {},
    bouquets: {},
    dishes: {},
    beds,
    weather: 'Sunny',
    forecast: ['Sunny', 'Cloudy', 'Rain'],
    upgrades: {},
    hives: 0,
    bees: 3,
    ladybugs: 2,
    crows: 0,
    orders: [],
    visitors: [],
    log: [],
    festivalScore: 0,
    showRibbon: null,
    stats: { planted: 0, harvested: 0, earned: 0, watered: 0, hybrids: 0, bouquets: 0, dishes: 0 },
    won: false,
    over: false,
  };
  for (const id of CROP_IDS) state.seeds[id] = id === 'tomato' ? 4 : id === 'carrot' ? 4 : id === 'lettuce' ? 3 : 2;
  state.seeds.rose = 2; state.seeds.lavender = 2;
  return state;
}

export function season(state) { return seasonOf(state.day); }
export function canGrowHere(state, bed, cropId) {
  const crop = ALL_CROPS[cropId];
  if (!crop) return false;
  if (bed.greenhouse && state.upgrades.heater) return true; // heated glasshouse grows anything
  if (bed.greenhouse) return crop.seasons.includes(season(state)) || crop.seasons.includes('Winter');
  return crop.seasons.includes(season(state));
}
export function cropOf(bed) { return bed.crop ? ALL_CROPS[bed.crop] : null; }

// Quality stars: a ripe crop earns stars from care.
export function computeQuality(state, bed) {
  let q = 1;
  if (bed.pollinated) q += 1;
  if (bed.fertilised) q += 1;
  if (bed.water >= 2) q = Math.min(3, q + 0); // deep watering keeps, not adds
  return clamp(q, 1, 3);
}
export function sellPrice(state, bed) {
  const crop = cropOf(bed);
  if (!crop) return 0;
  return crop.price * bed.quality;
}
export function harvestCount(bed) {
  const crop = cropOf(bed);
  if (!crop) return 0;
  return crop.yield + (bed.quality >= 3 ? 1 : 0);
}
export function addLog(state, text) {
  state.log.unshift(`Day ${state.day}: ${text}`);
  if (state.log.length > 8) state.log.length = 8;
}
export function countRipe(state) { return state.beds.filter((b) => b.stage === 5).length; }
export function countPlanted(state) { return state.beds.filter((b) => b.crop).length; }
