// Race clock: the circuit's name over the running race time, centred in the top margin.
import { el, put, setText } from './typeset.js';
import { clockText } from './raceNumbers.js';

export function createRaceClock(parent, track) {
  const box = el('div', 'race-clock');
  const circuit = el('span', 'race-clock__circuit', track ? track.name : '');
  const time = el('span', 'race-clock__time', '0:00.0');
  put(parent, put(box, circuit, time));
  let lastTenths = -1;

  return {
    update(race) {
      const me = race.player;
      const t = me.finished && me.finishTime > 0 ? me.finishTime : race.time;
      const tenths = t > 0 ? Math.floor(t * 10) : 0;
      if (tenths === lastTenths) return;
      lastTenths = tenths;
      setText(time, clockText(t));
    },
  };
}
