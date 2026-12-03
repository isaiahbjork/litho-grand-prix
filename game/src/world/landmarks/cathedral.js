// The cathedral: twin towers with ink spires, a rose window between them, and a long vermilion roof behind.
import * as THREE from 'three';
import { INK } from '../../poster/inks.js';
import { at } from '../inkBatch.js';

export function buildCathedral(batch) {
  batch.box(0, 0, 14, 22, 26, 52, INK.cream); // the nave, running back from the west front
  batch.quad([-11, 26, -12], [0, 39, -12], [0, 39, 40], [-11, 26, 40], INK.vermilion);
  batch.quad([11, 26, -12], [0, 39, -12], [0, 39, 40], [11, 26, 40], INK.vermilion);
  batch.tri([-11, 26, 40], [11, 26, 40], [0, 39, 40], INK.cream);
  batch.box(0, 0, -13, 12, 36, 8, INK.cream); // the front between the towers
  batch.tri([-6, 36, -17], [6, 36, -17], [0, 44, -17], INK.cream);
  batch.solid(new THREE.CircleGeometry(5.6, 16), INK.ink, at(0, 25, -17.1, Math.PI));
  batch.solid(new THREE.CircleGeometry(4.5, 16), INK.vermilion, at(0, 25, -17.2, Math.PI));
  batch.box(0, 0, -17.2, 6, 11, 0.5, INK.ink); // the great door
  for (const side of [1, -1]) {
    batch.box(side * 11, 0, -14, 10, 50, 10, INK.sand);
    batch.box(side * 11, 36, -14, 10.6, 2, 10.6, INK.vermilion);
    batch.box(side * 11, 41, -19, 3.4, 6.5, 0.5, INK.ink); // belfry opening
    batch.drum(side * 11, 50, -14, 7.4, 0, 28, INK.ink, 4, Math.PI / 4);
  }
  batch.drum(0, 38, 24, 3.2, 0, 24, INK.ink, 6); // the fleche over the crossing
  return 78;
}
