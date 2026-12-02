// Skyhold: Verdant Year — seed cross-breeding.
// Two different crops planted side by side can gift a hybrid seed at dawn.
import { HYBRIDS, ALL_CROPS } from './config.js';
import { addLog } from './state.js';

export function hybridKey(a, b) {
  return [a, b].sort().join('+');
}

// Neighbours are beds next to each other in the same row.
export function neighboursOf(state, bed) {
  const row = bed.greenhouse ? state.beds.slice(14) : state.beds.slice(0, 14);
  const idx = row.indexOf(bed);
  const out = [];
  if (idx > 0) out.push(row[idx - 1]);
  if (idx < row.length - 1) out.push(row[idx + 1]);
  return out;
}

export function tickBreeding(state, rng) {
  for (const bed of state.beds) {
    if (!bed.crop || bed.stage < 3) continue;
    for (const nb of neighboursOf(state, bed)) {
      if (!nb.crop || nb.crop === bed.crop) continue;
      const hybrid = HYBRIDS[hybridKey(bed.crop, nb.crop)];
      if (!hybrid) continue;
      if (rng() < 0.30) {
        state.seeds[hybrid.id] = (state.seeds[hybrid.id] || 0) + 1;
        state.stats.hybrids += 1;
        addLog(state, `Cross-breeding! ${ALL_CROPS[bed.crop].name} × ${ALL_CROPS[nb.crop].name} made a ${hybrid.name} seed.`);
        return; // one hybrid gift per dawn keeps it special
      }
    }
  }
}
