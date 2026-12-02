// Skyhold: Verdant Year — crops: planting, watering, growth, harvest, quality.
import { ALL_CROPS, clamp, seasonOf } from './config.js';
import { canGrowHere, computeQuality, harvestCount, addLog, cropOf } from './state.js';

export function plantSeed(state, bed, cropId) {
  if (bed.crop) return 'Already planted here.';
  if ((state.seeds[cropId] || 0) <= 0) return 'No seeds of that kind left — buy more at the shop.';
  if (!canGrowHere(state, bed, cropId)) {
    const crop = ALL_CROPS[cropId];
    return `${crop.name} does not grow in ${seasonOf(state.day)} — try the heated greenhouse.`;
  }
  if (!bed.tilled) return 'Till the soil with the hoe first.';
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.stage = 0;
  bed.growth = 0;
  bed.daysPlanted = 0;
  bed.pollinated = false;
  bed.quality = 1;
  bed.aphids = 0;
  state.stats.planted += 1;
  return null;
}

export function waterBed(state, bed, amount = 1) {
  if (state.canWater <= 0) return 'The can is empty — refill at the well (press R).';
  if (!bed.crop) return 'Nothing planted here to water.';
  if (bed.water >= 2) return 'This bed is soaked already.';
  state.canWater -= 1;
  bed.water = clamp(bed.water + amount, 0, 2);
  state.stats.watered += 1;
  return null;
}

export function tillBed(state, bed) {
  if (bed.crop) return 'A crop already grows here.';
  if (bed.tilled) return 'Already tilled.';
  bed.tilled = true;
  return null;
}

export function fertiliseBed(state, bed) {
  if (!bed.crop) return 'Plant something first.';
  if (bed.fertilised) return 'Already fertilised.';
  if (state.fertiliser <= 0) return 'No fertiliser — make some in the composter.';
  state.fertiliser -= 1;
  bed.fertilised = true;
  return null;
}

export function mulchBed(state, bed) {
  if (!bed.crop) return 'Plant something first.';
  if (bed.mulched) return 'Already mulched.';
  if (state.mulchBags <= 0) return 'No mulch left — buy a Mulch Pile in the shop.';
  state.mulchBags -= 1;
  bed.mulched = true;
  return null;
}

// One day of growth for a single bed. Returns a short event note or null.
export function growBed(state, bed, rng) {
  if (!bed.crop) return null;
  const crop = cropOf(bed);
  bed.daysPlanted += 1;
  const winter = seasonOf(state.day) === 'Winter';
  if (winter && !bed.greenhouse) {
    // Open beds freeze in winter: no growth, crop may wither.
    if (rng() < 0.12) {
      const name = crop.name;
      bed.crop = null; bed.stage = -1; bed.growth = 0; bed.tilled = true;
      return `${name} froze overnight in the open beds.`;
    }
    return null;
  }
  if (bed.water <= 0 && !bed.mulched) return null; // thirsty crops stall
  let rate = 1 / crop.days;
  if (bed.water >= 2) rate *= 1.25;
  if (bed.fertilised) rate *= 1.3;
  if (bed.pollinated) rate *= 1.15;
  if (bed.aphids >= 2) rate *= 0.5;
  bed.growth = clamp(bed.growth + rate, 0, 1);
  bed.stage = Math.min(5, Math.floor(bed.growth * 6));
  if (bed.stage === 5) bed.quality = computeQuality(state, bed);
  // Water dries up overnight unless mulched.
  if (!bed.mulched) bed.water = Math.max(0, bed.water - 1);
  else if (rng() < 0.5) bed.water = Math.max(0, bed.water - 1);
  return null;
}

export function harvestBed(state, bed) {
  if (!bed.crop || bed.stage < 5) return 'Not ripe yet — wait for the golden glow.';
  const crop = cropOf(bed);
  const n = harvestCount(bed);
  state.harvest[bed.crop] = (state.harvest[bed.crop] || 0) + n;
  state.stats.harvested += n;
  // Leftover stalks become compost if the composter is built.
  if (state.upgrades.composter) state.compost += 1;
  addLog(state, `Harvested ${n}× ${crop.name} (${'★'.repeat(bed.quality)}).`);
  bed.crop = null; bed.stage = -1; bed.growth = 0; bed.water = 0;
  bed.fertilised = false; bed.mulched = false; bed.pollinated = false; bed.aphids = 0;
  bed.quality = 1; bed.daysPlanted = 0;
  bed.tilled = true;
  return null;
}

export function sellHarvest(state, cropId, n = 1) {
  const have = state.harvest[cropId] || 0;
  if (have < n) return 'Not enough in the basket.';
  const crop = ALL_CROPS[cropId];
  const coins = crop.price * n;
  state.harvest[cropId] -= n;
  state.coins += coins;
  state.stats.earned += coins;
  return null;
}

export function refillCan(state) {
  state.canWater = state.canMax;
  addLog(state, 'Refilled the watering can at the well.');
}
