// The airship: a banded hull riding at its mooring mast, with tail fins and a gondola.
import * as THREE from 'three';
import { INK } from '../../poster/inks.js';
import { at } from '../inkBatch.js';

const ALTITUDE = 56;
const HALF_LENGTH = 38;
const GIRTH = 10.5;
// bands along the hull, nose (-1) to tail (+1)
const BANDS = [[-1, -0.55, INK.vermilion], [-0.55, 0.2, INK.cream], [0.2, 0.55, INK.mustard], [0.55, 1, INK.vermilion]];

export function buildAirship(batch) {
  for (const [from, to, ink] of BANDS) {
    const profile = [];
    for (let k = 0; k <= 5; k++) {
      const t = from + ((to - from) * k) / 5;
      profile.push(new THREE.Vector2(GIRTH * Math.sqrt(Math.max(0, 1 - t * t)), -t * HALF_LENGTH));
    }
    // the lathe's axis is turned to lie along X: the nose points to -X, at the mast
    batch.solid(new THREE.LatheGeometry(profile, 12), ink, at(0, ALTITUDE, 0, 0, 0, -Math.PI / 2));
  }
  const tail = HALF_LENGTH;
  batch.tri([tail - 15, ALTITUDE + 6, 0], [tail + 4, ALTITUDE + 17, 0], [tail + 1, ALTITUDE + 2, 0], INK.ink);
  batch.tri([tail - 15, ALTITUDE - 6, 0], [tail + 4, ALTITUDE - 17, 0], [tail + 1, ALTITUDE - 2, 0], INK.ink);
  batch.tri([tail - 15, ALTITUDE, 6], [tail + 4, ALTITUDE, 17], [tail + 1, ALTITUDE, 2], INK.ink);
  batch.tri([tail - 15, ALTITUDE, -6], [tail + 4, ALTITUDE, -17], [tail + 1, ALTITUDE, -2], INK.ink);
  batch.box(-6, ALTITUDE - GIRTH - 3, 0, 15, 3.4, 4.4, INK.ink);
  // the mooring mast under the nose
  batch.box(-HALF_LENGTH - 2, 0, 0, 12, 2, 12, INK.ink);
  batch.drum(-HALF_LENGTH - 2, 2, 0, 3.6, 0.7, ALTITUDE - 2, INK.ink, 4, Math.PI / 4);
  return ALTITUDE + GIRTH;
}
