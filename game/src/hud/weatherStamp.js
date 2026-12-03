// The weather stamp, hung in the sky at the left: the forecast for a sun shower, and on a wet road what the rain costs.
import { el } from './typeset.js';
import { surfaceGrip, surfaceLabel } from '../drive/surfaceGrip.js';

export function createWeatherStamp(sky, track) {
  const stamp = sky.appendChild(el('div', 'weather-stamp'));
  const head = stamp.appendChild(el('div', 'weather-stamp__head', ''));
  const line = stamp.appendChild(el('div', 'weather-stamp__line', ''));
  let shown = '';
  return {
    update(race) {
      const key = race.weatherPlan + '/' + race.weather;
      if (shown === key) return;
      shown = key;
      const wet = race.weather === 'rain';
      const forecast = race.weatherPlan === 'showers';
      stamp.style.display = wet || forecast ? '' : 'none';
      const loss = Math.round((1 - surfaceGrip(track, 'rain') / surfaceGrip(track, 'dry')) * 100);
      if (forecast && !wet) {
        head.textContent = `SHOWER DUE ON LAP ${race.showerLap}`;
        line.textContent = `GRIP WILL FALL ${loss}% · BANK BEFORE IT`;
      } else if (forecast) {
        head.textContent = `SUN SHOWER · GRIP −${loss}%`;
        line.textContent = `RAIN SINCE LAP ${race.showerLap} · BRAKE EARLIER`;
      } else if (wet) {
        head.textContent = `RAIN · GRIP −${loss}%`;
        line.textContent = `WET ${surfaceLabel(track)} · BRAKE EARLIER`;
      }
    },
  };
}
