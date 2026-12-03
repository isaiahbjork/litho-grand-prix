// The shared poster lights: one flat fill and one hard key, so every solid prints in two tones. No shadow maps.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';

// three r170 lights are physical: a face needs about pi of light to print at its full ink
const FILL = 2.45;
const KEY = 1.4;

export function addPosterLights(group) {
  const fill = new THREE.HemisphereLight('#FFFFFF', '#8C93AD', FILL);
  fill.name = 'posterFill';
  const key = new THREE.DirectionalLight(INK.cream, KEY);
  key.name = 'posterKey';
  key.position.set(-0.55, 0.62, -0.56);
  group.add(fill, key);
  return { fill, key };
}
