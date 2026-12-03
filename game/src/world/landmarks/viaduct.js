// The viaduct: seven tall piers carrying a deck, with a little train crossing it.
import { INK } from '../../poster/inks.js';

export function buildViaduct(batch) {
  const piers = 7;
  const gap = 26;
  const deck = 44;
  for (let k = 0; k < piers; k++) {
    const x = (k - (piers - 1) / 2) * gap;
    batch.box(x, 0, 0, 7, deck, 10, INK.cream);
    batch.box(x, deck - 9, 0, 13, 4, 10.4, INK.paperDark);
    batch.box(x, deck - 5, 0, 19, 5, 10.4, INK.cream); // the stepped head that hints at an arch
  }
  batch.box(0, deck, 0, piers * gap, 4.5, 11.5, INK.vermilion);
  batch.box(0, deck + 4.5, 0, piers * gap, 0.9, 12.5, INK.ink);
  // the train: an engine with a funnel and three carriages
  batch.box(-46, deck + 5.4, 0, 16, 5.5, 5, INK.ink);
  batch.drum(-51, deck + 10.9, 0, 1.3, 1.8, 4, INK.ink, 8);
  batch.box(-39.5, deck + 10.9, 0, 5, 2.4, 5, INK.vermilion);
  for (let k = 0; k < 3; k++) batch.box(-26 + k * 17, deck + 5.4, 0, 15, 5, 5, k % 2 ? INK.mustard : INK.teal);
  return 60;
}
