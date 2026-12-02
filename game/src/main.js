// Skyhold: Verdant Year — main loop, day advance and the HUD (tools, seeds,
// harvest basket, season calendar, market orders, shop, kitchen, log).
import { GAME_TITLE, WIN_COINS, SEASONS, DAYS_PER_SEASON, WEATHER_ICON, ALL_CROPS, CROP_IDS, RECIPES, BOUQUETS, UPGRADES, seasonOf, dayInSeason, isFestivalDay } from './config.js';
import { newGame, season, countRipe, countPlanted, TOOLS, TOOL_LABEL } from './state.js';
import { growBed } from './crops.js';
import { advanceWeather, weatherWaters, weatherText } from './weather.js';
import { tickCritters } from './pests.js';
import { tickBreeding } from './breeding.js';
import { refreshOrders, tickVisitors, judgeGardenShow, rngForDay } from './market.js';
import { checkWin, buySeeds, buyUpgrade, makeFertiliser } from './economy.js';
import { cookDish, sellDish, arrangeBouquet, sellBouquet } from './kitchen.js';
import { sellHarvest } from './crops.js';
import { fulfilOrder } from './market.js';
import { render, VIEW } from './render.js';
import { bindInput } from './input.js';
import { shotFromUrl, makeStagedGame } from './shots.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);
const shot = shotFromUrl();
const state = shot ? makeStagedGame(shot) : newGame(20261203);
const ui = { mouse: null, hoverBed: null, time: 0, festival: false };
let statusMsg = 'Welcome to Skyhold! Till a bed, plant a seed, water it — and mind the crows.';

const canvas = $('garden');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

function refreshHud() {
  $('coins').textContent = `🪙 ${state.coins}`;
  $('goal').textContent = `Goal ${state.goal} — ${Math.min(100, Math.round((state.coins / state.goal) * 100))}%`;
  $('goalbar').style.width = `${Math.min(100, (state.coins / state.goal) * 100)}%`;
  $('dayline').textContent = `Day ${state.day} · ${season(state)} ${dayInSeason(state.day)}/28`;
  $('weather').textContent = `${WEATHER_ICON[state.weather]} ${state.weather}`;
  $('forecast').textContent = `Next: ${state.forecast.map((w, i) => `D${state.day + i + 1} ${WEATHER_ICON[w]}`).join(' ')}`;
  $('canline').textContent = `🚰 Can ${state.canWater}/${state.canMax} · 🍂 Mulch ${state.mulchBags} · 🌿 Fertiliser ${state.fertiliser} · 🍯 Honey ${state.honey} · 🪱 Compost ${state.compost}`;
  $('status').textContent = statusMsg;
  $('toolnow').textContent = `Tool: ${TOOL_LABEL[state.tool]}`;
  // Tools.
  $('tools').innerHTML = TOOLS.map((t, i) => `<button data-tool="${t}" class="${state.tool === t ? 'on' : ''}">${TOOL_LABEL[t]} <span class="key">${i + 1}</span></button>`).join('');
  // Seed inventory.
  $('seeds').innerHTML = CROP_IDS.map((id) => {
    const c = ALL_CROPS[id];
    const inSeason = c.seasons.includes(season(state));
    return `<button data-seed="${id}" class="seed ${state.selectedSeed === id ? 'on' : ''} ${inSeason ? '' : 'offseason'}" title="${c.name} — ${c.days} days, sells ${c.price}c${inSeason ? '' : ' (out of season)'}">
      <span class="dot" style="background:${c.color}"></span>${c.name}<b>×${state.seeds[id] || 0}</b></button>`;
  }).join('') + Object.keys(state.seeds).filter((id) => ALL_CROPS[id] && ALL_CROPS[id].hybrid).map((id) => {
    const c = ALL_CROPS[id];
    return `<button data-seed="${id}" class="seed hybrid ${state.selectedSeed === id ? 'on' : ''}"><span class="dot" style="background:${c.color}"></span>✦ ${c.name}<b>×${state.seeds[id]}</b></button>`;
  }).join('');
  // Harvest basket.
  const entries = Object.entries(state.harvest).filter(([, n]) => n > 0);
  $('basket').innerHTML = entries.length ? entries.map(([id, n]) => {
    const c = ALL_CROPS[id];
    return `<div class="row"><span><span class="dot" style="background:${c.color}"></span>${c.name}</span><b>×${n}</b><button data-sell="${id}">Sell ${c.price}c</button></div>`;
  }).join('') : '<div class="dim">Basket empty — harvest ripe crops with the Hand tool.</div>';
  const dishEntries = Object.entries(state.dishes).filter(([, n]) => n > 0);
  const bqEntries = Object.entries(state.bouquets).filter(([, n]) => n > 0);
  $('pantry').innerHTML = (dishEntries.map(([id, n]) => {
    const r = RECIPES.find((x) => x.id === id);
    return `<div class="row"><span>🍳 ${r.name}</span><b>×${n}</b><button data-selldish="${id}">Sell ${r.coins}c</button></div>`;
  }).join('') + bqEntries.map(([id, n]) => {
    const b = BOUQUETS.find((x) => x.id === id);
    return `<div class="row"><span>💐 ${b.name}</span><b>×${n}</b><button data-sellbq="${id}">Sell ${b.coins}c</button></div>`;
  }).join('')) || '<div class="dim">No dishes or bouquets yet — cook in the Kitchen.</div>';
  // Calendar: 28 days of this season.
  const today = dayInSeason(state.day);
  $('calendar').innerHTML = SEASONS.map((s) => `<span class="${s === season(state) ? 'cur' : ''}">${s.slice(0, 3)}</span>`).join('') +
    Array.from({ length: DAYS_PER_SEASON }, (_, i) => {
      const d = i + 1;
      return `<span class="calday ${d === today ? 'today' : ''} ${d === DAYS_PER_SEASON ? 'fest' : ''}" title="${d === DAYS_PER_SEASON ? 'Sky Festival + Garden Show' : `Day ${d}`}">${d}</span>`;
    }).join('');
  // Market orders.
  $('orders').innerHTML = state.orders.length ? state.orders.map((o) => `<div class="row"><span>📦 ${esc(o.label)}</span><button data-order="${o.id}">Fill · ${o.pay}c</button></div>`).join('') : '<div class="dim">No orders — they refresh at dawn.</div>';
  // Visitors.
  $('visitors').innerHTML = state.visitors.length ? state.visitors.map((v) => `<div class="row"><span>🧑 ${esc(v.name)}</span><span class="quip">${esc(v.quip)}</span></div>`).join('') : '<div class="dim">No visitors yet today.</div>';
  // Festival ribbon.
  $('ribbon').innerHTML = state.showRibbon && state.showRibbon.place
    ? `<div class="ribbon">🏅 ${state.showRibbon.place} place — ${esc(state.showRibbon.crop || '')} ${'★'.repeat(state.showRibbon.stars || 0)} · +${state.showRibbon.prize}c</div>`
    : (isFestivalDay(state.day) ? '<div class="ribbon">🎪 Festival day! Your best ripe crop is judged at the Garden Show.</div>' : '');
  $('stats').textContent = `Planted ${state.stats.planted} · Harvested ${state.stats.harvested} · Earned ${state.stats.earned}c · Hybrids ${state.stats.hybrids} · Ripe now ${countRipe(state)} · Growing ${countPlanted(state)}/20 beds`;
  $('log').innerHTML = state.log.length ? state.log.map((l) => `<div>${esc(l)}</div>`).join('') : '<div class="dim">Nothing yet — plant your first seed.</div>';
  $('srstatus').textContent = statusMsg;
  if (state.won) $('winbanner').style.display = 'block';
}

function endDay() {
  if (state.over) return;
  const rng = rngForDay(state.seed, state.day + 1);
  state.day += 1;
  advanceWeather(state, rng);
  // Rain waters every bed; sprinklers water the open beds.
  for (const bed of state.beds) {
    if (weatherWaters(state.weather)) bed.water = Math.min(2, bed.water + 1);
    else if (state.upgrades.sprinkler && !bed.greenhouse && bed.crop) bed.water = Math.min(2, bed.water + 1);
  }
  const notes = [];
  for (const bed of state.beds) {
    const n = growBed(state, bed, rng);
    if (n) notes.push(n);
  }
  tickCritters(state, rng);
  tickBreeding(state, rng);
  tickVisitors(state, rng);
  refreshOrders(state, rng);
  if (isFestivalDay(state.day)) {
    ui.festival = true;
    judgeGardenShow(state);
    sfx.festival();
  } else {
    ui.festival = false;
  }
  for (const n of notes) state.log.unshift(`Day ${state.day}: ${n}`);
  state.canWater = Math.min(state.canMax, state.canWater + 2); // morning dew top-up
  checkWin(state);
  statusMsg = notes[0] || `Dawn of day ${state.day} — ${state.weather.toLowerCase()} ${weatherWaters(state.weather) ? 'watered the beds' : 'over the garden'}.`;
  if (!notes[0]) sfx.dawn();
  refreshHud();
}

function openPanel(kind) {
  const panel = $('panel');
  const body = $('panelbody');
  $('paneltitle').textContent = kind === 'shop' ? '🛒 Seed Shop & Upgrades' : kind === 'kitchen' ? '🍳 Preserving Kitchen' : '💐 Flower-Arranging Table';
  if (kind === 'shop') {
    body.innerHTML = '<h3>Seeds</h3>' + CROP_IDS.map((id) => {
      const c = ALL_CROPS[id];
      return `<div class="row"><span><span class="dot" style="background:${c.color}"></span>${c.name} — ${c.days}d · ${c.price}c sell</span><button data-buyseed="${id}">Buy ${c.seed}c</button></div>`;
    }).join('') + '<h3>Upgrades</h3>' + UPGRADES.map((u) => `<div class="row"><span><b>${u.name}</b> — ${u.desc}</span><button data-buyup="${u.id}" ${state.upgrades[u.id] ? 'disabled' : ''}>${state.upgrades[u.id] ? 'Owned ✓' : `Buy ${u.cost}c`}</button></div>`).join('') +
      `<div class="row"><span><b>Composter</b> — 2 compost → 1 fertiliser (have ${state.compost})</span><button data-compost="1">Make fertiliser</button></div>`;
  } else if (kind === 'kitchen') {
    body.innerHTML = RECIPES.map((r) => {
      const can = Object.entries(r.needs).every(([id, n]) => (id === 'honey' ? state.honey : (state.harvest[id] || 0)) >= n);
      return `<div class="row"><span><b>${r.name}</b> — ${r.desc}<br><span class="dim">${Object.entries(r.needs).map(([id, n]) => `${n}× ${id === 'honey' ? 'Honey' : ALL_CROPS[id].name}`).join(' + ')} → sells ${r.coins}c</span></span><button data-cook="${r.id}" ${can ? '' : 'disabled'}>Cook</button></div>`;
    }).join('');
  } else {
    body.innerHTML = BOUQUETS.map((b) => {
      const can = Object.entries(b.needs).every(([id, n]) => (state.harvest[id] || 0) >= n);
      return `<div class="row"><span><b>${b.name}</b><br><span class="dim">${Object.entries(b.needs).map(([id, n]) => `${n}× ${ALL_CROPS[id].name}`).join(' + ')} → sells ${b.coins}c</span></span><button data-arrange="${b.id}" ${can ? '' : 'disabled'}>Arrange</button></div>`;
    }).join('');
  }
  panel.style.display = 'block';
}

// Delegated clicks for every HUD button.
document.addEventListener('click', (evt) => {
  const el = evt.target.closest('[data-tool],[data-seed],[data-sell],[data-selldish],[data-sellbq],[data-order],[data-buyseed],[data-buyup],[data-cook],[data-arrange],[data-compost]');
  if (!el) return;
  let msg = null;
  if (el.dataset.tool) { state.tool = el.dataset.tool; msg = `Tool: ${TOOL_LABEL[state.tool]}`; }
  if (el.dataset.seed) { state.selectedSeed = el.dataset.seed; state.tool = 'seeds'; msg = `Planting ${ALL_CROPS[el.dataset.seed].name} — click a tilled bed.`; }
  if (el.dataset.sell) { const m = sellHarvest(state, el.dataset.sell); msg = m || `Sold 1× ${ALL_CROPS[el.dataset.sell].name}.`; if (!m) sfx.coin(); }
  if (el.dataset.selldish) { const m = sellDish(state, el.dataset.selldish); msg = m || 'Sold a dish.'; if (!m) sfx.coin(); }
  if (el.dataset.sellbq) { const m = sellBouquet(state, el.dataset.sellbq); msg = m || 'Sold a bouquet.'; if (!m) sfx.coin(); }
  if (el.dataset.order) { const o = state.orders.find((x) => x.id === el.dataset.order); if (o) { const m = fulfilOrder(state, o); msg = m || `Order filled — ${o.pay} coins!`; if (!m) sfx.coin(); } }
  if (el.dataset.buyseed) { const m = buySeeds(state, el.dataset.buyseed); msg = m || `Bought ${ALL_CROPS[el.dataset.buyseed].name} seeds.`; }
  if (el.dataset.buyup) { const m = buyUpgrade(state, el.dataset.buyup); msg = m || 'Upgrade bought!'; if (!m) sfx.coin(); }
  if (el.dataset.cook) { const m = cookDish(state, el.dataset.cook); msg = m || 'Dish cooked!'; }
  if (el.dataset.arrange) { const m = arrangeBouquet(state, el.dataset.arrange); msg = m || 'Bouquet arranged!'; }
  if (el.dataset.compost) { const m = makeFertiliser(state); msg = m || 'Fertiliser made.'; }
  if (msg) { statusMsg = msg; if (/^(Not|No |Need)/.test(msg)) sfx.error(); }
  checkWin(state);
  refreshHud();
});

$('endday').addEventListener('click', endDay);
$('shopbtn').addEventListener('click', () => openPanel('shop'));
$('kitchenbtn').addEventListener('click', () => openPanel('kitchen'));
$('bouquetbtn').addEventListener('click', () => openPanel('bouquets'));
$('panelclose').addEventListener('click', () => { $('panel').style.display = 'none'; });
$('mutebtn').addEventListener('click', () => { $('mutebtn').textContent = toggleMute() ? '🔇 Muted' : '🔊 Sound'; });
$('howbtn').addEventListener('click', () => {
  statusMsg = 'How to play: 1 Hoe till · 2 Seeds plant · 3 Can water · 4 Hand harvest · R refill · Space end day. Reach 400 coins!';
  refreshHud();
});

bindInput(canvas, state, {
  ui,
  onHover: () => {},
  onAction: (msg) => { if (msg) statusMsg = msg; checkWin(state); refreshHud(); },
  onEndDay: endDay,
  onMute: () => { $('mutebtn').textContent = isMuted() ? '🔇 Muted' : '🔊 Sound'; },
});

// Seed the first day's orders and visitors.
if (!shot) {
  refreshOrders(state, rngForDay(state.seed, 1));
  tickVisitors(state, rngForDay(state.seed, 7));
}
refreshHud();

// Render loop.
function frame(now) {
  ui.time = now;
  render(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__skyhold = { state, endDay, version: 'v4-verdant-year' };
document.title = `${GAME_TITLE} — make the best gardening game`;
