// The windmill: a tapering cream tower with an ink cap and four long lattice sails.
import * as THREE from 'three';
import { INK } from '../../poster/inks.js';
import { at } from '../inkBatch.js';

export function buildWindmill(batch) {
  batch.drum(0, 0, 0, 13, 12, 3, INK.ink, 8);
  batch.drum(0, 3, 0, 10, 6, 38, INK.cream, 8);
  batch.drum(0, 14, 0, 8.9, 8.5, 2.2, INK.vermilion, 8);
  batch.drum(0, 41, 0, 7.4, 1.5, 8, INK.ink, 8);
  const hub = 43;
  batch.solid(new THREE.CylinderGeometry(1.4, 1.4, 5, 8), INK.ink, at(0, hub, -7.5, 0, Math.PI / 2));
  // four sails in a turned cross, facing the cars (-Z)
  for (let k = 0; k < 4; k++) {
    const roll = 0.5 + (k * Math.PI) / 2;
    batch.solid(new THREE.BoxGeometry(0.9, 30, 0.6), INK.ink, at(-Math.sin(roll) * 15, hub + Math.cos(roll) * 15, -9.6, 0, 0, roll));
    batch.solid(new THREE.BoxGeometry(5.2, 22, 0.25), k % 2 ? INK.vermilion : INK.mustard,
      at(-Math.sin(roll) * 18 + Math.cos(roll) * 3, hub + Math.cos(roll) * 18 + Math.sin(roll) * 3, -9.9, 0, 0, roll));
  }
  return 74;
}
