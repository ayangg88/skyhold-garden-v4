// Skyhold: Verdant Year — garden life: bees, ladybugs, aphids, crows and scarecrows.
import { clamp } from './config.js';
import { addLog } from './state.js';

// Bees drift between flowering beds and pollinate them (+1 star at harvest).
// Ladybugs patrol and eat aphids. Aphids appear on untended crops and slow growth.
export function tickCritters(state, rng) {
  const planted = state.beds.filter((b) => b.crop && b.stage < 5);
  // Bees: each bee visits one flowering or budding bed.
  const beeCount = state.bees + (state.upgrades.hive ? 4 : 0);
  for (let i = 0; i < beeCount; i++) {
    if (!planted.length || rng() > 0.55) continue;
    const bed = planted[Math.floor(rng() * planted.length)];
    if (bed.stage >= 2 && !bed.pollinated) {
      bed.pollinated = true;
      if (rng() < 0.25) addLog(state, 'A bee pollinated a crop — it will grow a star brighter.');
    }
  }
  // Aphids: damp, crowded beds attract them.
  for (const bed of planted) {
    if (bed.aphids < 3 && rng() < 0.08) bed.aphids += 1;
    if (bed.aphids > 0 && rng() < 0.12) addLog(state, `Aphids on bed ${bed.id + 1} — ladybugs will help, or harvest soon.`);
  }
  // Ladybugs eat aphids.
  for (let i = 0; i < state.ladybugs; i++) {
    const infested = state.beds.filter((b) => b.aphids > 0);
    if (!infested.length) continue;
    const bed = infested[Math.floor(rng() * infested.length)];
    bed.aphids = Math.max(0, bed.aphids - 1);
  }
  // Crows: they steal ripe crops unless a scarecrow stands guard.
  const ripe = state.beds.filter((b) => b.stage === 5);
  const guarded = state.scarecrows > 0 || state.upgrades.scarecrow;
  state.crows = 0;
  if (ripe.length && !guarded && rng() < 0.45) {
    state.crows = 1 + Math.floor(rng() * 2);
    const victim = ripe[Math.floor(rng() * ripe.length)];
    const name = victim.crop;
    victim.crop = null; victim.stage = -1; victim.growth = 0; victim.tilled = true;
    addLog(state, `A crow stole the ripe ${name}! A scarecrow would keep them off.`);
  }
  // A hive produces honey every 4th day.
  if (state.upgrades.hive && state.day % 4 === 0) {
    state.honey += 1;
    addLog(state, 'The beehive gave a jar of honey. 🍯');
  }
}

export function placeScarecrow(state, bed) {
  if (state.scarecrows <= 0 && !state.upgrades.scarecrow) return 'No scarecrow — buy one in the shop (25 coins).';
  if (!state.upgrades.scarecrow) state.scarecrows -= 1;
  else if (state.scarecrows <= 0) return 'The shop scarecrow already guards the garden.';
  addLog(state, 'Scarecrow posted — crows keep their distance.');
  return null;
}

// Critter positions for the renderer: deterministic drift from the day + time.
export function critterPositions(state, t) {
  const out = { bees: [], ladybugs: [], crows: [] };
  for (let i = 0; i < state.bees + (state.upgrades.hive ? 2 : 0); i++) {
    out.bees.push({
      x: 0.5 + 0.42 * Math.sin(t * 0.0006 + i * 2.1),
      y: 0.28 + 0.16 * Math.cos(t * 0.0009 + i * 1.3),
    });
  }
  for (let i = 0; i < state.ladybugs; i++) {
    out.ladybugs.push({
      x: 0.2 + 0.6 * Math.abs(Math.sin(t * 0.0002 + i * 3.0)),
      y: 0.55 + 0.2 * Math.abs(Math.cos(t * 0.0003 + i)),
    });
  }
  for (let i = 0; i < state.crows; i++) {
    out.crows.push({ x: 0.15 + i * 0.2 + 0.05 * Math.sin(t * 0.001 + i), y: 0.12 + i * 0.06 });
  }
  return out;
}
export { clamp };
