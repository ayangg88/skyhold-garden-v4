// Skyhold: Verdant Year — game configuration.
// Every number, name and palette here is original to this game.
export const GAME_TITLE = 'Skyhold: Verdant Year';
export const WIN_COINS = 400;
export const DAYS_PER_SEASON = 28;
export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SEASON_COLORS = {
  Spring: { grass: '#7ec850', grassDark: '#68ad3f', sky: '#bfe8ff', leaf: '#5da83a' },
  Summer: { grass: '#5fb53e', grassDark: '#4d9c31', sky: '#9fd8ff', leaf: '#3f8f2a' },
  Autumn: { grass: '#a8a04a', grassDark: '#8f8738', sky: '#ffd9a0', leaf: '#c96a1e' },
  Winter: { grass: '#cfe0d8', grassDark: '#aec9bd', sky: '#dfeef7', leaf: '#7fae9c' },
};

// Crops: id, display name, colour, days to ripen, seasons it grows in,
// base sell price, yield per bed, water need (0-2), flower? (for bouquets),
// and the seed price. Growth has 6 visible stages (0 seed .. 5 ripe).
export const CROPS = {
  tomato:    { name: 'Sky Tomato',   color: '#e23b2e', leaf: '#2f7d32', days: 5, seasons: ['Spring', 'Summer'], price: 6,  yield: 3, water: 1, seed: 2, flower: false },
  carrot:    { name: 'Ember Carrot', color: '#f07f13', leaf: '#3e9e4d', days: 4, seasons: ['Spring', 'Summer', 'Autumn'], price: 4, yield: 4, water: 1, seed: 1, flower: false },
  pumpkin:   { name: 'Moon Pumpkin', color: '#f5a623', leaf: '#2f7d32', days: 8, seasons: ['Autumn'], price: 14, yield: 2, water: 2, seed: 4, flower: false },
  lettuce:   { name: 'Cloud Lettuce', color: '#8fce5a', leaf: '#6db33f', days: 3, seasons: ['Spring', 'Autumn'], price: 3, yield: 3, water: 1, seed: 1, flower: false },
  strawberry:{ name: 'Dawn Berry',   color: '#ff4d6d', leaf: '#2f7d32', days: 6, seasons: ['Spring', 'Summer'], price: 8, yield: 3, water: 2, seed: 3, flower: false },
  corn:      { name: 'Gold Corn',    color: '#ffd23e', leaf: '#4d8f2f', days: 7, seasons: ['Summer'], price: 9, yield: 2, water: 2, seed: 3, flower: false },
  potato:    { name: 'Stone Potato', color: '#c9a06a', leaf: '#3e7d32', days: 5, seasons: ['Spring', 'Autumn', 'Winter'], price: 5, yield: 4, water: 1, seed: 2, flower: false },
  sunflower: { name: 'Sunwheel',     color: '#ffc300', leaf: '#3e7d32', days: 6, seasons: ['Summer', 'Autumn'], price: 7, yield: 2, water: 1, seed: 2, flower: true },
  rose:      { name: 'Sky Rose',     color: '#ff5e8a', leaf: '#2f7d32', days: 6, seasons: ['Spring', 'Summer', 'Autumn'], price: 9, yield: 2, water: 2, seed: 3, flower: true },
  lavender:  { name: 'Dusk Lavender', color: '#9b7ede', leaf: '#5a7d4d', days: 5, seasons: ['Summer', 'Autumn'], price: 8, yield: 3, water: 1, seed: 3, flower: true },
  blueberry: { name: 'Frost Berry',  color: '#4d6fd1', leaf: '#2f5d32', days: 7, seasons: ['Summer', 'Autumn', 'Winter'], price: 10, yield: 3, water: 2, seed: 4, flower: false },
  chili:     { name: 'Comet Chili',  color: '#d21f1f', leaf: '#2f7d32', days: 6, seasons: ['Summer'], price: 8, yield: 3, water: 1, seed: 3, flower: false },
};
export const CROP_IDS = Object.keys(CROPS);

// Cross-breeding: two neighbours can yield a hybrid seed.
// key is the two crop ids sorted and joined with '+'.
export const HYBRIDS = {
  'chili+tomato':      { id: 'firetomato', name: 'Fire Tomato', color: '#ff5a00', days: 6, seasons: ['Summer'], price: 16, yield: 3, water: 2, seed: 0, flower: false, hybrid: true },
  'rose+strawberry':   { id: 'rosaberry', name: 'Rosaberry',   color: '#ff7eb0', days: 6, seasons: ['Spring', 'Summer'], price: 18, yield: 2, water: 2, seed: 0, flower: true, hybrid: true },
  'lavender+sunflower':{ id: 'twilight',  name: 'Twilight Bloom', color: '#b06fd8', days: 7, seasons: ['Summer', 'Autumn'], price: 20, yield: 2, water: 1, seed: 0, flower: true, hybrid: true },
  'blueberry+pumpkin': { id: 'moonberry', name: 'Moonberry',   color: '#7a5fd0', days: 8, seasons: ['Autumn'], price: 22, yield: 2, water: 2, seed: 0, flower: false, hybrid: true },
  'carrot+corn':       { id: 'goldroot',  name: 'Goldroot',    color: '#ffb347', days: 6, seasons: ['Summer', 'Autumn'], price: 15, yield: 3, water: 1, seed: 0, flower: false, hybrid: true },
};
export const ALL_CROPS = { ...CROPS, ...Object.fromEntries(Object.values(HYBRIDS).map((h) => [h.id, h])) };

// Preserving-kitchen recipes: inputs are harvested crops, output sells high.
export const RECIPES = [
  { id: 'jam',       name: 'Dawn Berry Jam',    needs: { strawberry: 3 },              coins: 32, desc: 'Sweet, keeps all winter.' },
  { id: 'pie',       name: 'Moon Pumpkin Pie',  needs: { pumpkin: 2, blueberry: 1 },   coins: 40, desc: 'Festival favourite.' },
  { id: 'soup',      name: 'Sky Tomato Soup',   needs: { tomato: 3, carrot: 1 },       coins: 28, desc: 'Warm as a summer noon.' },
  { id: 'salad',     name: 'Cloud Garden Salad',needs: { lettuce: 2, carrot: 2 },      coins: 22, desc: 'Crisp and bright.' },
  { id: 'sachet',    name: 'Lavender Sachet',   needs: { lavender: 3 },                coins: 30, desc: 'Smells like dusk.' },
  { id: 'honeyglaze',name: 'Honey-Glazed Corn', needs: { corn: 2, honey: 1 },          coins: 38, desc: 'Sticky gold.' },
];

// Bouquets: flower arrangements sold to visitors and ordered by the market.
export const BOUQUETS = [
  { id: 'sunrise', name: 'Sunrise Bouquet', needs: { sunflower: 2, rose: 1 }, coins: 34 },
  { id: 'dusk',    name: 'Dusk Bouquet',    needs: { lavender: 2, rose: 1 },  coins: 36 },
  { id: 'meadow',  name: 'Meadow Bouquet',  needs: { sunflower: 1, lavender: 1, rose: 1 }, coins: 42 },
];

// Shop upgrades. Each is bought once (or levelled) with coins.
export const UPGRADES = [
  { id: 'can2',      name: 'Copper Can',      cost: 30,  desc: 'Waters 2 beds per pour. Holds 12 water.' },
  { id: 'can3',      name: 'Silver Can',      cost: 70,  desc: 'Waters a whole row. Holds 20 water.' },
  { id: 'sprinkler', name: 'Sprinkler',       cost: 60,  desc: 'Waters every open bed each morning.' },
  { id: 'heater',    name: 'Greenhouse Heater', cost: 50, desc: 'Greenhouse crops grow through Winter.' },
  { id: 'hive',      name: 'Beehive',         cost: 45,  desc: 'Bees pollinate +1 star. Honey every 4 days.' },
  { id: 'scarecrow', name: 'Scarecrow',       cost: 25,  desc: 'Crows stay away from ripe crops.' },
  { id: 'mulch',     name: 'Mulch Pile',      cost: 20,  desc: 'Mulched beds keep water 2 days.' },
  { id: 'composter', name: 'Composter',       cost: 35,  desc: 'Turns harvest waste into fertiliser.' },
];

export const WEATHERS = ['Sunny', 'Cloudy', 'Rain', 'Storm'];
export const WEATHER_ICON = { Sunny: '☀', Cloudy: '☁', Rain: '🌧', Storm: '⛈' };

// Small deterministic RNG (mulberry32) so screenshot staging is repeatable.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function seasonOf(day) { return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % 4]; }
export function dayInSeason(day) { return ((day - 1) % DAYS_PER_SEASON) + 1; }
export function isFestivalDay(day) { return dayInSeason(day) === DAYS_PER_SEASON; }
