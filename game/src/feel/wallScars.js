// Wall scars: the cream scrape line a car leaves along the wall it is grinding against.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';

const SEGMENTS = 220; // ring buffer of short upright quads
const MAX_CARS = 16;
const REACH = 0.88; // metres from the car's centre towards the wall: a hand's width proud of the wall's face
const LOW = 0.42;
const HIGH = 0.72;

export function createWallScars(scene) {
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
  const material = new THREE.MeshBasicMaterial({ color: INK.cream, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.name = 'feel:wallScars';
  scene.add(mesh);
  const last = new Float32Array(MAX_CARS * 2);
  const down = new Uint8Array(MAX_CARS);
  let head = 0;

  function update(race) {
    const cars = race.cars;
    let wrote = false;
    for (let c = 0; c < cars.length && c < MAX_CARS; c++) {
      const car = cars[c];
      const wall = car.scraping || 0;
      if (!wall || car.speed < 3) { down[c] = 0; continue; }
      const x = car.x + Math.cos(car.heading) * wall * REACH - Math.sin(car.heading) * 1.2;
      const z = car.z - Math.sin(car.heading) * wall * REACH - Math.cos(car.heading) * 1.2;
      const o = c * 2;
      if (down[c]) {
        const moved = (x - last[o]) * (x - last[o]) + (z - last[o + 1]) * (z - last[o + 1]);
        if (moved < 0.5) continue;
        if (moved < 120) {
          const p = head * 12;
          positions[p] = last[o]; positions[p + 1] = LOW; positions[p + 2] = last[o + 1];
          positions[p + 3] = last[o]; positions[p + 4] = HIGH; positions[p + 5] = last[o + 1];
          positions[p + 6] = x; positions[p + 7] = LOW; positions[p + 8] = z;
          positions[p + 9] = x; positions[p + 10] = HIGH; positions[p + 11] = z;
          head = (head + 1) % SEGMENTS;
          wrote = true;
        }
      }
      last[o] = x; last[o + 1] = z;
      down[c] = 1;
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
