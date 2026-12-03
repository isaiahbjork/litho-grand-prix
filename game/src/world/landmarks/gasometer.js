// The gasometer: a huge teal drum riding inside a ring of ink columns and girders.
import { INK } from '../../poster/inks.js';

export function buildGasometer(batch) {
  const radius = 26;
  batch.drum(0, 0, 0, radius, radius, 14, INK.teal, 20);
  batch.drum(0, 14, 0, radius - 1.5, radius - 1.5, 14, INK.cream, 20);
  batch.drum(0, 28, 0, radius - 3, radius - 3, 12, INK.teal, 20);
  batch.drum(0, 40, 0, radius - 3, 4, 5, INK.ink, 20);
  const columns = 12;
  for (let k = 0; k < columns; k++) {
    const a = (k / columns) * Math.PI * 2;
    batch.box(Math.sin(a) * (radius + 2), 0, Math.cos(a) * (radius + 2), 1.3, 58, 1.3, INK.ink, a);
  }
  for (const y of [19, 38, 57]) batch.drum(0, y, 0, radius + 2.9, radius + 2.9, 1.2, INK.vermilion, 12);
  return 59;
}
