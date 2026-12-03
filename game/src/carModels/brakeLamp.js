// Brake lamps: dull red lenses on the tail that flare hot inside a vermilion halo when the driver brakes.
import * as THREE from 'three';
import { createBodyParts } from './bodyParts.js';
import { INK } from '../poster/inks.js';

const LENS_OFF = new THREE.Color('#7A2A20');
const LENS_ON = new THREE.Color('#FFE2B0');
let haloInk = null;

// lamps = [[x, y, z, w, h], ...] on the tail, facing backwards (y is the lamp's centre).
export function buildBrakeLamps(lamps) {
  const lens = createBodyParts();
  const halo = createBodyParts();
  for (const [x, y, z, w, h] of lamps) {
    lens.slab(INK.vermilion, w, h, 0.1, x, y - h / 2, z - 0.02);
    halo.slab(INK.vermilion, w * 1.9, h * 2.1, 0.06, x, y - h * 1.05, z + 0.01);
  }
  if (!haloInk) haloInk = new THREE.MeshBasicMaterial({ color: INK.vermilion });
  const lensMesh = new THREE.Mesh(lens.build().geometry, new THREE.MeshBasicMaterial({ color: LENS_OFF }));
  const haloMesh = new THREE.Mesh(halo.build().geometry, haloInk);
  lensMesh.name = 'brakeLens';
  haloMesh.name = 'brakeHalo';
  haloMesh.visible = false;
  const group = new THREE.Group();
  group.add(lensMesh, haloMesh);
  return {
    group,
    set(on) {
      haloMesh.visible = !!on;
      lensMesh.material.color.copy(on ? LENS_ON : LENS_OFF);
    },
  };
}
