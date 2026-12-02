// Skyhold: Verdant Year — weather: daily roll + a 3-day forecast the player plans around.
import { WEATHERS, seasonOf } from './config.js';

const SEASON_TABLE = {
  Spring: [0.45, 0.30, 0.20, 0.05],
  Summer: [0.60, 0.25, 0.10, 0.05],
  Autumn: [0.30, 0.35, 0.25, 0.10],
  Winter: [0.25, 0.35, 0.30, 0.10],
};

export function rollWeather(rng, season) {
  const table = SEASON_TABLE[season] || SEASON_TABLE.Spring;
  const r = rng();
  let acc = 0;
  for (let i = 0; i < WEATHERS.length; i++) {
    acc += table[i];
    if (r < acc) return WEATHERS[i];
  }
  return 'Sunny';
}

// Roll tomorrow's weather and shift the forecast forward.
export function advanceWeather(state, rng) {
  const next = state.forecast[0] || 'Sunny';
  state.weather = next;
  const season = seasonOf(state.day);
  state.forecast = [state.forecast[1] || 'Sunny', state.forecast[2] || 'Cloudy', rollWeather(rng, season)];
  return state.weather;
}

export function weatherWaters(weather) { return weather === 'Rain' || weather === 'Storm'; }
export function weatherText(w) {
  return { Sunny: 'Bright sun — crops thirsty.', Cloudy: 'Soft light — steady growth.', Rain: 'Rain waters every bed.', Storm: 'Storm! Rain waters, but crows scatter.' }[w] || w;
}
