// Skid marks: dark ink ribbons laid on the road behind the rear wheels while a car drifts or brakes hard.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';

const SEGMENTS = 1400; // ring buffer: the oldest marks are overprinted first
const MAX_CARS = 16;
const HALF = 0.19; // half the width of one tyre mark
const Y = 0.07; // just proud of the road paint (0.04) and the kerbs (0.05)

export function createSkidMarks(scene) {
  const positions = new Float32Array(SEGMENTS * 12);
  const index = new Uint16Array(SEGMENTS * 6);
  for (let i = 0; i < SEGMENTS; i++) {
    const v = i * 4;
    index.set([v, v + 1, v + 2, v + 2, v + 1, v + 3], i * 6);
  }
  const geometry = new THREE.BufferGeometry();
  const attribute = new THREE.BufferAttribute(positions, 3);
  attribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', attribute);
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  const material = new THREE.MeshBasicMaterial({
    color: INK.ink, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.name = 'feel:skidMarks';
  scene.add(mesh);
  const last = new Float32Array(MAX_CARS * 2 * 4); // per rear wheel: the two edges of the mark's last end
  const down = new Uint8Array(MAX_CARS * 2);
  let head = 0;

  function update(race) {
    const cars = race.cars;
    let wrote = false;
    for (let c = 0; c < cars.length && c < MAX_CARS; c++) {
      const car = cars[c];
      const marking = !car.offRoad && car.speed > 5 && (car.drifting || (car.brake > 0.7 && car.speed > 14));
      const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
      for (let w = 0; w < 2; w++) {
        const slot = c * 2 + w;
        const o = slot * 4;
        if (!marking) { down[slot] = 0; continue; }
        const side = w ? 0.75 : -0.75;
        const wx = car.x - fx * 1.6 + fz * side;
        const wz = car.z - fz * 1.6 - fx * side;
        const ax = wx + fz * HALF, az = wz - fx * HALF;
        const bx = wx - fz * HALF, bz = wz + fx * HALF;
        if (down[slot]) {
          const moved = (ax - last[o]) * (ax - last[o]) + (az - last[o + 1]) * (az - last[o + 1]);
          if (moved < 0.3) continue;
          if (moved < 120) {
            const p = head * 12;
            positions[p] = last[o]; positions[p + 1] = Y; positions[p + 2] = last[o + 1];
            positions[p + 3] = last[o + 2]; positions[p + 4] = Y; positions[p + 5] = last[o + 3];
            positions[p + 6] = ax; positions[p + 7] = Y; positions[p + 8] = az;
            positions[p + 9] = bx; positions[p + 10] = Y; positions[p + 11] = bz;
            head = (head + 1) % SEGMENTS;
            wrote = true;
          }
        }
        last[o] = ax; last[o + 1] = az; last[o + 2] = bx; last[o + 3] = bz;
        down[slot] = 1;
      }
    }
    if (wrote) attribute.needsUpdate = true;
  }

  function dispose() {
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
  }

  return { mesh, update, dispose };
}
