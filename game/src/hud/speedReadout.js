// Speed readout: "187 KM/H" in the biggest numerals on the poster, bottom right, with the gear on an ink tab.
import { el, put, setText, setFlag } from './typeset.js';
import { gearFor } from './raceNumbers.js';

export function createSpeedReadout(parent) {
  const box = el('div', 'speed-readout');
  const kmh = el('span', 'speed-readout__kmh', '0');
  const side = el('div', 'speed-readout__side');
  const unit = el('span', 'speed-readout__unit', 'KM/H');
  const gear = el('span', 'speed-readout__gear', 'GEAR 1');
  put(parent, put(box, kmh, put(side, unit, gear)));
  let lastKmh = -1;
  let lastGear = -1;

  return {
    update(race) {
      const me = race.player;
      const now = Math.max(0, Math.round(me.kmh != null ? me.kmh : (me.speed || 0) * 3.6));
      const top = me.topNow || (me.spec && me.spec.topSpeed) || 200;
      if (now !== lastKmh) {
        lastKmh = now;
        setText(kmh, String(now));
        setFlag(box, 'is-flat-out', now >= top - 1);
      }
      const g = gearFor(now, top);
      if (g !== lastGear) {
        lastGear = g;
        setText(gear, 'GEAR ' + g);
      }
    },
  };
}
