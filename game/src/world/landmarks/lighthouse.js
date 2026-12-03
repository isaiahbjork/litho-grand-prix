// The lighthouse: a tall vermilion-and-cream banded tower on a rock, with a lantern room and flat poster beams.
import { INK } from '../../poster/inks.js';
import { mixInk } from '../inkMix.js';

export function buildLighthouse(batch) {
  batch.drum(0, 0, 0, 15, 11, 6, mixInk(INK.ink, INK.sand, 0.35), 7);
  let y = 6;
  let r = 7.4;
  for (let band = 0; band < 6; band++) {
    batch.drum(0, y, 0, r, r - 0.55, 9, band % 2 ? INK.cream : INK.vermilion, 12);
    y += 9;
    r -= 0.55;
  }
  batch.drum(0, y, 0, r + 2.4, r + 2.4, 1.3, INK.ink, 12); // the gallery
  y += 1.3;
  const lantern = y + 3.2;
  batch.drum(0, y, 0, r - 0.5, r - 0.5, 6.4, INK.mustard, 10);
  y += 6.4;
  batch.drum(0, y, 0, r + 0.9, 0, 5.5, INK.ink, 10); // the cap
  batch.box(0, y + 5, 0, 0.5, 4.5, 0.5, INK.ink);
  // two flat beams, one each way, as a poster would print them
  for (const side of [1, -1]) {
    batch.tri([side * 3, lantern, 0], [side * 95, lantern + 13, 0], [side * 95, lantern - 4, 0], INK.cream);
  }
  return 82; // metres tall
}
