// The weather stamp, hung in the sky at the left: what today's weather is and what it does to the racing.
import { el } from './typeset.js';
import { surfaceGrip, surfaceLabel } from '../drive/surfaceGrip.js';

const WET_NAMES = { drizzle: 'DRIZZLE', rain: 'RAIN', downpour: 'DOWNPOUR' };

export function createWeatherStamp(sky, track) {
  const stamp = sky.appendChild(el('div', 'weather-stamp'));
  const head = stamp.appendChild(el('div', 'weather-stamp__head', ''));
  const line = stamp.appendChild(el('div', 'weather-stamp__line', ''));
  let shown = '';
  const show = (a, b) => { head.textContent = a; line.textContent = b; stamp.style.display = ''; };
  return {
    update(race) {
      const key = race.weatherPlan + '/' + race.weather + '/' + race.cold;
      if (shown === key) return;
      shown = key;
      const loss = (w) => Math.round((1 - surfaceGrip(track, w) / surfaceGrip(track, 'dry')) * 100);
      const plan = race.weatherPlan;
      if (plan === 'showers' && race.weather === 'dry') show(`SHOWER DUE ON LAP ${race.showerLap}`, `GRIP WILL FALL ${loss('rain')}% · BANK BEFORE IT`);
      else if (plan === 'showers') show(`SUN SHOWER · GRIP −${loss('rain')}%`, `RAIN SINCE LAP ${race.showerLap} · BRAKE EARLIER`);
      else if (WET_NAMES[race.weather]) show(`${WET_NAMES[race.weather]} · GRIP −${loss(race.weather)}%`, `WET ${surfaceLabel(track)} · BRAKE EARLIER`);
      else if (plan === 'heatwave') show('HEATWAVE · TYRES WEAR 2×', 'EVERY SLIDE COSTS DOUBLE');
      else if (plan === 'crosswind') show('CROSSWIND · LIGHT CARS PUSHED', 'HOLD THE LINE IN THE GUSTS');
      else if (plan === 'cold') show(race.cold ? 'COLD MORNING · GRIP −10%' : 'TYRES WARM · FULL GRIP', race.cold ? 'TYRES WARM AFTER LAP 1' : 'THE COLD LAP IS DONE');
      else stamp.style.display = 'none';
    },
  };
}
