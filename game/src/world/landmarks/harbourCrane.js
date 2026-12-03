// The harbour crane: a portal on four legs, a vermilion machine house, and a long mustard jib with a crate on its hook.
import * as THREE from 'three';
import { INK } from '../../poster/inks.js';
import { at } from '../inkBatch.js';

export function buildHarbourCrane(batch) {
  for (const x of [-9, 9]) {
    for (const z of [-7, 7]) batch.box(x, 0, z, 2.4, 26, 2.4, INK.ink);
  }
  batch.box(0, 26, 0, 23, 3, 18, INK.ink);
  batch.box(3, 29, 0, 17, 9, 12, INK.vermilion);
  batch.box(3, 38, 0, 18, 1.2, 13, INK.ink);
  batch.box(-2, 39.2, 0, 3.2, 23, 3.2, INK.ink); // the mast
  batch.box(18, 36, 0, 8, 8, 9, INK.ink); // counterweight
  // the jib runs from the mast foot up and out to (-62, 78)
  batch.solid(new THREE.BoxGeometry(2.6, 71, 2.6), INK.mustard, at(-32, 59, 0, 0, 0, 1.006));
  batch.solid(new THREE.BoxGeometry(0.6, 38.2, 0.6), INK.ink, at(-21, 63.5, 0, 0, 0, 1.49)); // stay from the mast head
  batch.solid(new THREE.BoxGeometry(1, 28, 1), INK.ink, at(9, 52.5, 0, 0, 0, -0.913)); // back stay to the counterweight
  batch.box(-60, 45, 0, 0.6, 32, 0.6, INK.ink); // the cable
  batch.box(-60, 38, 0, 8, 7, 8, INK.teal); // the crate
  batch.box(-60, 41, 0, 8.4, 1.2, 8.4, INK.cream);
  return 80;
}
