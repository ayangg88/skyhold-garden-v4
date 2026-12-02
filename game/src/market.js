// Skyhold: Verdant Year — market orders, NPC visitors, the Garden Show and the Sky Festival.
// Every 28th day the village holds its festival; the Garden Show judges your best crop.
import { ALL_CROPS, CROP_IDS, RECIPES, BOUQUETS, mulberry32, clamp } from './config.js';
import { addLog } from './state.js';

const VISITOR_NAMES = ['Mira', 'Old Fen', 'Pip', 'Sister Wren', 'Bram', 'Lia', 'Tomas', 'Nia'];
const VISITOR_QUIPS = [
  '“Your roses smell like rain.”',
  '“I came for jam and stayed for the view.”',
  '“My grandmother grew these too.”',
  '“That pumpkin could win the Show!”',
  '“Do you sell honey by the jar?”',
  '“The bees here are very polite.”',
];

export function makeOrder(rng, day) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const kind = rng();
  if (kind < 0.45) {
    const crop = pick(CROP_IDS);
    const n = 2 + Math.floor(rng() * 3);
    return { id: `o${day}-${Math.floor(rng() * 1e6)}`, kind: 'crop', crop, n, pay: ALL_CROPS[crop].price * n + 6, label: `${n}× ${ALL_CROPS[crop].name}` };
  }
  if (kind < 0.7) {
    const dish = pick(RECIPES);
    return { id: `o${day}-${Math.floor(rng() * 1e6)}`, kind: 'dish', crop: dish.id, n: 1, pay: dish.coins + 8, label: `1× ${dish.name}` };
  }
  const bouquet = pick(BOUQUETS);
  return { id: `o${day}-${Math.floor(rng() * 1e6)}`, kind: 'bouquet', crop: bouquet.id, n: 1, pay: bouquet.coins + 8, label: `1× ${bouquet.name}` };
}

export function refreshOrders(state, rng) {
  state.orders = [makeOrder(rng, state.day), makeOrder(rng, state.day), makeOrder(rng, state.day)];
}

export function fulfilOrder(state, order) {
  const have = order.kind === 'crop' ? (state.harvest[order.crop] || 0)
    : order.kind === 'dish' ? (state.dishes[order.crop] || 0)
    : (state.bouquets[order.crop] || 0);
  if (have < order.n) return 'You do not have enough for that order yet.';
  if (order.kind === 'crop') state.harvest[order.crop] -= order.n;
  else if (order.kind === 'dish') state.dishes[order.crop] -= order.n;
  else state.bouquets[order.crop] -= order.n;
  state.coins += order.pay;
  state.stats.earned += order.pay;
  state.orders = state.orders.filter((o) => o.id !== order.id);
  addLog(state, `Market order filled: ${order.label} — earned ${order.pay} coins.`);
  return null;
}

// Visitors wander in, browse, and sometimes buy a dish or bouquet on the spot.
export function tickVisitors(state, rng) {
  state.visitors = [];
  const n = 1 + Math.floor(rng() * 3);
  for (let i = 0; i < n; i++) {
    state.visitors.push({
      name: VISITOR_NAMES[Math.floor(rng() * VISITOR_NAMES.length)],
      quip: VISITOR_QUIPS[Math.floor(rng() * VISITOR_QUIPS.length)],
      x: 0.1 + rng() * 0.8,
      wants: rng() < 0.5 ? 'dish' : 'bouquet',
    });
  }
  // A visitor buys if you have what they want.
  for (const v of state.visitors) {
    if (v.wants === 'dish') {
      const have = Object.entries(state.dishes).find(([, c]) => c > 0);
      if (have && rng() < 0.6) {
        const dish = RECIPES.find((r) => r.id === have[0]);
        state.dishes[have[0]] -= 1;
        state.coins += dish.coins;
        state.stats.earned += dish.coins;
        addLog(state, `${v.name} bought your ${dish.name} at the stall.`);
      }
    } else {
      const have = Object.entries(state.bouquets).find(([, c]) => c > 0);
      if (have && rng() < 0.6) {
        const bq = BOUQUETS.find((b) => b.id === have[0]);
        state.bouquets[have[0]] -= 1;
        state.coins += bq.coins;
        state.stats.earned += bq.coins;
        addLog(state, `${v.name} bought your ${bq.name} at the stall.`);
      }
    }
  }
}

// The Garden Show: your best ripe crop is judged on stars, rarity and variety.
export function judgeGardenShow(state) {
  const ripe = state.beds.filter((b) => b.stage === 5);
  if (!ripe.length) {
    state.showRibbon = { place: null, note: 'No ripe crop to enter — the judges went home hungry.' };
    return state.showRibbon;
  }
  let best = ripe[0];
  let bestScore = -1;
  for (const bed of ripe) {
    const crop = ALL_CROPS[bed.crop];
    const score = bed.quality * 10 + (crop.hybrid ? 15 : 0) + (crop.flower ? 5 : 0) + Math.min(8, crop.days);
    if (score > bestScore) { bestScore = score; best = bed; }
  }
  const crop = ALL_CROPS[best.crop];
  const variety = new Set(state.beds.filter((b) => b.crop).map((b) => b.crop)).size;
  const total = bestScore + variety * 2 + state.stats.hybrids * 3;
  let place = 'Third';
  let prize = 15;
  if (total >= 55) { place = 'First'; prize = 50; }
  else if (total >= 40) { place = 'Second'; prize = 30; }
  state.coins += prize;
  state.stats.earned += prize;
  state.festivalScore = total;
  state.showRibbon = { place, prize, crop: crop.name, stars: best.quality, note: `${place} place at the Garden Show with a ${'★'.repeat(best.quality)} ${crop.name} — ${prize} coins!` };
  addLog(state, state.showRibbon.note);
  return state.showRibbon;
}

export function rngForDay(seed, day) { return mulberry32(seed * 1000 + day * 97 + 13); }
export { clamp };
