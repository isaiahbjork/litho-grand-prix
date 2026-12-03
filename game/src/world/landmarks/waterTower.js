// The water tower: a banded vermilion tank with a cone roof, high on six splayed ink legs.
import * as THREE from 'three';
import { INK } from '../../poster/inks.js';
import { at } from '../inkBatch.js';

export function buildWaterTower(batch) {
  const legs = 6;
  for (let k = 0; k < legs; k++) {
    const a = (k / legs) * Math.PI * 2;
    batch.solid(new THREE.BoxGeometry(1.5, 44, 1.5), INK.ink, at(Math.sin(a) * 11.5, 22, Math.cos(a) * 11.5, a));
  }
  batch.drum(0, 13, 0, 12, 12, 1, INK.ink, 6);
  batch.drum(0, 28, 0, 12, 12, 1, INK.ink, 6);
  batch.drum(0, 0, 0, 1.8, 1.8, 40, INK.ink, 8); // the riser pipe
  batch.drum(0, 37, 0, 3, 14.5, 6, INK.vermilion, 14); // the tank's bowl
  batch.drum(0, 43, 0, 14.5, 14.5, 6, INK.vermilion, 14);
  batch.drum(0, 49, 0, 14.9, 14.9, 4, INK.cream, 14);
  batch.drum(0, 53, 0, 14.5, 14.5, 5, INK.vermilion, 14);
  batch.drum(0, 58, 0, 15.6, 0, 8.5, INK.ink, 14);
  batch.box(0, 66, 0, 0.5, 5, 0.5, INK.ink);
  return 71;
}
