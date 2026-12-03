// The bandstand: a giant eight-sided pavilion on a mound, with a teal roof, a lantern and a pennant.
import { INK } from '../../poster/inks.js';
import { mixInk } from '../inkMix.js';

export function buildBandstand(batch) {
  batch.drum(0, 0, 0, 32, 23, 9, mixInk(INK.olive, INK.ink, 0.3), 10);
  batch.drum(0, 9, 0, 18, 18, 3, INK.cream, 8);
  for (let k = 0; k < 8; k++) {
    const a = ((k + 0.5) / 8) * Math.PI * 2;
    batch.box(Math.sin(a) * 15, 12, Math.cos(a) * 15, 1.5, 17, 1.5, INK.ink, a);
  }
  batch.drum(0, 29, 0, 20, 20, 1.8, INK.vermilion, 8);
  batch.drum(0, 30.8, 0, 19, 7.5, 9, INK.teal, 8);
  batch.drum(0, 39.8, 0, 7, 7, 3.4, INK.cream, 8);
  batch.drum(0, 43.2, 0, 8.6, 0, 9.5, INK.vermilion, 8);
  batch.box(0, 52.7, 0, 0.6, 9, 0.6, INK.ink);
  batch.tri([0, 61.5, 0], [0, 57.5, 0], [9, 59.5, 0], INK.mustard);
  return 62;
}
