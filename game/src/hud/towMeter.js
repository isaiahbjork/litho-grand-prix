// Tow meter: how hard the slipstream of the car ahead is pulling you, as teal segments in the bottom margin.
import { setFlag } from './typeset.js';
import { createInkSegments } from './inkSegments.js';

export function createTowMeter(parent) {
  const meter = createInkSegments(parent, 'tow-meter', 'TOW', 5);

  return {
    update(race) {
      const tow = race.player.tow || 0;
      meter.fill(tow);
      setFlag(meter.box, 'is-towing', tow > 0.3);
      meter.label(tow > 0.3 ? 'IN THE TOW' : 'TOW');
    },
  };
}
