// The ferris wheel: an ink rim on twelve spokes, bright gondolas, and a vermilion A-frame.
import * as THREE from 'three';
import { INK } from '../../poster/inks.js';
import { at } from '../inkBatch.js';

const HUB = 38;
const RADIUS = 32;
const CARS = [INK.vermilion, INK.mustard, INK.teal, INK.cream];

export function buildFerrisWheel(batch) {
  batch.box(0, 0, 0, 46, 2, 15, INK.ink);
  batch.solid(new THREE.TorusGeometry(RADIUS, 1.1, 6, 40), INK.ink, at(0, HUB, 0));
  batch.solid(new THREE.TorusGeometry(RADIUS * 0.56, 0.7, 5, 30), INK.vermilion, at(0, HUB, 0));
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    batch.solid(new THREE.BoxGeometry(0.6, RADIUS, 0.6), INK.ink, at((-Math.sin(a) * RADIUS) / 2, HUB + (Math.cos(a) * RADIUS) / 2, 0, 0, 0, a));
    batch.box(-Math.sin(a) * RADIUS, HUB + Math.cos(a) * RADIUS - 4.4, 0, 4.6, 3.8, 4.6, CARS[k % CARS.length]);
  }
  // the A-frame: two legs each side of the wheel, leaning in to the hub
  for (const z of [-4.5, 4.5]) {
    for (const lean of [-1, 1]) batch.solid(new THREE.BoxGeometry(1.7, 41.5, 1.7), INK.vermilion, at(lean * 8, 19, z, 0, 0, lean * 0.399));
  }
  batch.solid(new THREE.CylinderGeometry(3, 3, 11, 10), INK.mustard, at(0, HUB, 0, 0, Math.PI / 2));
  return 71;
}
