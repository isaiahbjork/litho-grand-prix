// Start call: five lamps in the sky that light one by one, then "LIGHTS OUT" and how good your launch was.
import { el, put, setText, setFlag } from './typeset.js';

const LAMPS = 5;
const OUT_HOLD = 2.2; // seconds "LIGHTS OUT" stays up after the start

function launchWords(race) {
  const evs = race.events || [];
  for (let i = evs.length - 1, n = 0; i >= 0 && n < 40; i--, n++) {
    const ev = evs[i];
    if (ev.type !== 'launch' || (ev.car !== race.player && ev.car !== race.player.id)) continue;
    const grade = ev.grade || ev.label || '';
    return grade ? 'LIGHTS OUT · ' + String(grade).toUpperCase() + ' START' : 'LIGHTS OUT';
  }
  return 'LIGHTS OUT';
}

export function createStartCall(parent) {
  const box = el('div', 'start-call');
  const row = el('div', 'start-call__lamps');
  const lamps = [];
  for (let i = 0; i < LAMPS; i++) lamps.push(row.appendChild(el('span', 'start-call__lamp')));
  const word = el('div', 'start-call__word');
  put(parent, put(box, row, word));
  let lastLit = -1;

  function light(n) {
    if (n === lastLit) return;
    lastLit = n;
    for (let i = 0; i < LAMPS; i++) lamps[i].classList.toggle('is-lit', i < n);
  }

  return {
    update(race) {
      const waiting = race.phase === 'grid' || race.phase === 'countdown';
      const justOut = race.phase === 'racing' && race.time >= 0 && race.time < OUT_HOLD;
      setFlag(box, 'is-up', waiting || justOut);
      setFlag(box, 'is-out', justOut);
      if (waiting) {
        light(race.lights || 0);
        setText(word, race.phase === 'grid' ? 'ON THE GRID' : race.lights >= LAMPS ? 'WAIT FOR IT' : '');
      } else if (justOut) {
        light(0);
        setText(word, launchWords(race));
      }
    },
  };
}
