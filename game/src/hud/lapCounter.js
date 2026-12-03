// Lap counter: "LAP 2/3" in huge numerals at the left of the top margin; the last lap prints in vermilion.
import { el, put, setText, setFlag } from './typeset.js';

export function createLapCounter(parent) {
  const box = el('div', 'lap-counter');
  const label = el('span', 'lap-counter__label', 'LAP');
  const now = el('span', 'lap-counter__now', '1');
  const of = el('span', 'lap-counter__of', '/3');
  put(parent, put(box, label, now, of));
  let lastLap = -1;
  let lastLaps = -1;

  return {
    update(race) {
      const laps = race.laps || race.track.laps || 3;
      const lap = Math.min(Math.max(race.player.lap || 1, 1), laps);
      if (lap === lastLap && laps === lastLaps) return;
      lastLap = lap;
      lastLaps = laps;
      setText(now, String(lap));
      setText(of, '/' + laps);
      setText(label, lap === laps ? 'LAST LAP' : 'LAP');
      setFlag(box, 'is-last-lap', lap === laps);
    },
  };
}
