// Skyhold: Verdant Year — the preserving kitchen and the flower-arranging table.
// Recipes turn raw harvest into dishes worth far more than the crops alone;
// bouquets turn flowers into gifts visitors queue up to buy.
import { RECIPES, BOUQUETS, ALL_CROPS } from './config.js';
import { addLog } from './state.js';

export function canCook(state, recipe) {
  return Object.entries(recipe.needs).every(([id, n]) => {
    const have = id === 'honey' ? state.honey : (state.harvest[id] || 0);
    return have >= n;
  });
}
export function cookDish(state, recipeId) {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return 'No such recipe.';
  if (!canCook(state, recipe)) return 'Not enough ingredients in the basket.';
  for (const [id, n] of Object.entries(recipe.needs)) {
    if (id === 'honey') state.honey -= n;
    else state.harvest[id] -= n;
  }
  state.dishes[recipe.id] = (state.dishes[recipe.id] || 0) + 1;
  state.stats.dishes += 1;
  addLog(state, `Cooked ${recipe.name} in the preserving kitchen.`);
  return null;
}
export function sellDish(state, recipeId) {
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe || (state.dishes[recipe.id] || 0) <= 0) return 'None to sell.';
  state.dishes[recipe.id] -= 1;
  state.coins += recipe.coins;
  state.stats.earned += recipe.coins;
  return null;
}

export function canArrange(state, bouquet) {
  return Object.entries(bouquet.needs).every(([id, n]) => (state.harvest[id] || 0) >= n);
}
export function arrangeBouquet(state, bouquetId) {
  const bouquet = BOUQUETS.find((b) => b.id === bouquetId);
  if (!bouquet) return 'No such bouquet.';
  if (!canArrange(state, bouquet)) return 'Not enough flowers in the basket.';
  for (const [id, n] of Object.entries(bouquet.needs)) state.harvest[id] -= n;
  state.bouquets[bouquet.id] = (state.bouquets[bouquet.id] || 0) + 1;
  state.stats.bouquets += 1;
  addLog(state, `Arranged a ${bouquet.name} at the flower table.`);
  return null;
}
export function sellBouquet(state, bouquetId) {
  const bouquet = BOUQUETS.find((b) => b.id === bouquetId);
  if (!bouquet || (state.bouquets[bouquet.id] || 0) <= 0) return 'None to sell.';
  state.bouquets[bouquet.id] -= 1;
  state.coins += bouquet.coins;
  state.stats.earned += bouquet.coins;
  return null;
}
export function recipeNeedsText(recipe) {
  return Object.entries(recipe.needs)
    .map(([id, n]) => `${n}× ${id === 'honey' ? 'Honey' : ALL_CROPS[id].name}`)
    .join(' + ');
}
