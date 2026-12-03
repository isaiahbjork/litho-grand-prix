// Drift meter: the angle the car is sliding at, in degrees, beside the tow and tyre gauges in the bottom margin.
import { setFlag } from './typeset.js';
import { createInkSegments } from './inkSegments.js';

const FULL_DEGREES = 40;

export function createDriftMeter(parent) {
  const meter = createInkSegments(parent, 'drift-meter', 'DRIFT', 5);
  return {
    update(race) {
      const deg = Math.round(Math.abs(race.player.slip || 0) * 180 / Math.PI);
      const sliding = race.player.drifting && deg >= 4;
      meter.fill(sliding ? Math.min(1, deg / FULL_DEGREES) : 0);
      setFlag(meter.box, 'is-drifting', sliding);
      meter.label(sliding ? `DRIFT ${deg}°` : 'DRIFT');
    },
  };
}
