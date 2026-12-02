// Skyhold: Verdant Year — economy: seed shop, upgrades, compost and the win check.
import { ALL_CROPS, CROP_IDS, UPGRADES } from './config.js';
import { addLog } from './state.js';

export function buySeeds(state, cropId, n = 1) {
  const crop = ALL_CROPS[cropId];
  if (!crop || crop.seed <= 0) return 'Those seeds are not sold — breed them instead.';
  const cost = crop.seed * n;
  if (state.coins < cost) return 'Not enough coins.';
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + n;
  return null;
}

export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up) return 'No such upgrade.';
  if (state.upgrades[upgradeId]) return 'Already owned.';
  if (state.coins < up.cost) return `Need ${up.cost} coins for the ${up.name}.`;
  state.coins -= up.cost;
  state.upgrades[upgradeId] = true;
  if (upgradeId === 'can2') { state.canMax = 12; state.canWater = 12; }
  if (upgradeId === 'can3') { state.canMax = 20; state.canWater = 20; }
  if (upgradeId === 'hive') state.hives = 1;
  if (upgradeId === 'scarecrow') state.scarecrows = 99;
  if (upgradeId === 'mulch') state.mulchBags += 3;
  if (upgradeId === 'composter') state.compost += 2;
  addLog(state, `Bought ${up.name} for the garden.`);
  return null;
}

// Compost turns into fertiliser: 2 compost = 1 fertiliser.
export function makeFertiliser(state) {
  if (state.compost < 2) return 'Need 2 compost — harvest more crops first.';
  state.compost -= 2;
  state.fertiliser += 1;
  return null;
}

export function checkWin(state) {
  if (!state.won && state.coins >= state.goal) {
    state.won = true;
    state.over = true;
    addLog(state, `🏆 ${state.goal} coins! The Sky Festival crowns your garden Verdant Garden of the Year!`);
  }
  return state.won;
}

export function shopSeedList(state) {
  return CROP_IDS.map((id) => ({ id, crop: ALL_CROPS[id], owned: state.seeds[id] || 0 }));
}
