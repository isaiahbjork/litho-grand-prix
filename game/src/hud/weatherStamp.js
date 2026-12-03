// The weather stamp, hung in the sky at the left: on a wet race it says so, and what the rain costs in grip.
import { el } from './typeset.js';
import { surfaceGrip, surfaceLabel } from '../drive/surfaceGrip.js';

export function createWeatherStamp(sky, track) {
  const stamp = sky.appendChild(el('div', 'weather-stamp'));
  const head = stamp.appendChild(el('div', 'weather-stamp__head', ''));
  const line = stamp.appendChild(el('div', 'weather-stamp__line', ''));
  let shown = null;
  return {
    update(race) {
      if (shown === race.weather) return;
      shown = race.weather;
      const wet = race.weather === 'rain';
      stamp.style.display = wet ? '' : 'none';
      if (!wet) return;
      const loss = Math.round((1 - surfaceGrip(track, 'rain') / surfaceGrip(track, 'dry')) * 100);
      head.textContent = `RAIN · GRIP −${loss}%`;
      line.textContent = `WET ${surfaceLabel(track)} · BRAKE EARLIER`;
    },
  };
}
