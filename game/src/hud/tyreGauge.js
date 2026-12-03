// Tyre gauge: how much rubber is left (1 fresh .. 0 worn) as ink segments; the last two print in vermilion.
import { setFlag } from './typeset.js';
import { createInkSegments } from './inkSegments.js';

export function createTyreGauge(parent) {
  const gauge = createInkSegments(parent, 'tyre-gauge', 'TYRES', 5);

  return {
    update(race) {
      const tyre = race.player.tyre == null ? 1 : race.player.tyre;
      gauge.fill(tyre);
      setFlag(gauge.box, 'is-worn', tyre < 0.45);
    },
  };
}
