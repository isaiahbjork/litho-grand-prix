// The obelisk: a tapering cream needle on a stepped plinth, banded in vermilion and tipped in mustard.
import { INK } from '../../poster/inks.js';

const QUARTER = Math.PI / 4; // turns a four-sided drum square to its plinth

export function buildObelisk(batch) {
  batch.box(0, 0, 0, 32, 3, 32, INK.paperDark);
  batch.box(0, 3, 0, 23, 3, 23, INK.cream);
  batch.box(0, 6, 0, 14, 8, 14, INK.ink);
  batch.drum(0, 14, 0, 7.6, 4.8, 52, INK.cream, 4, QUARTER);
  batch.drum(0, 26, 0, 7.2, 7.0, 3, INK.vermilion, 4, QUARTER);
  batch.drum(0, 46, 0, 6.1, 5.9, 3, INK.vermilion, 4, QUARTER);
  batch.drum(0, 66, 0, 4.8, 0, 9, INK.mustard, 4, QUARTER);
  return 75;
}
