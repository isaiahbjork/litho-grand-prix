// Grass dust: sand-and-sage puffs and flying clods of turf from any car with its wheels off the road.
import { INK } from '../poster/inks.js';
import { createInkPool } from './inkPool.js';
import { puffGeometry, squareGeometry } from './inkShapes.js';

const DUST = [INK.sand, INK.sand, INK.paperDark, INK.sage];
const TURF = [INK.olive, INK.olive, INK.sage, INK.ink];
const RATE = 34; // puffs a second from one car on the grass
const MAX_CARS = 16;

export function createGrassDust(scene) {
  const dust = createInkPool(scene, { cap: 260, geometry: puffGeometry(), mode: 'puff', drag: 2, tones: true, squash: 0.75 });
  const clods = createInkPool(scene, { cap: 140, geometry: squareGeometry(), mode: 'tumble', gravity: 13, drag: 0.4 });
  const owed = new Float32Array(MAX_CARS);

  function update(race, dt, camera) {
    const cars = race.cars;
    const r = dust.rand;
    for (let c = 0; c < cars.length && c < MAX_CARS; c++) {
      const car = cars[c];
      if (!car.offRoad || car.speed < 4) { owed[c] = 0; continue; }
      owed[c] += RATE * Math.min(1, car.speed / 30) * dt;
      const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
      const carry = car.speed * 0.42;
      while (owed[c] >= 1) {
        owed[c] -= 1;
        const side = r() < 0.5 ? -0.8 : 0.8;
        const along = r() < 0.65 ? -1.6 : 1.5; // mostly the driven wheels
        const x = car.x + fx * along + fz * side;
        const z = car.z + fz * along - fx * side;
        dust.emit(x, 0.25, z, fx * carry + (r() - 0.5) * 4, 0.6 + r() * 1.2, fz * carry + (r() - 0.5) * 4,
          0.8 + r() * 0.5, 0.3, 0.65 + r() * 0.4, DUST[(r() * DUST.length) | 0]);
        if (r() < 0.6) {
          clods.emit(x, 0.2, z, fx * car.speed * 0.6 + (r() - 0.5) * 7, 3 + r() * 5, fz * car.speed * 0.6 + (r() - 0.5) * 7,
            0.5 + r() * 0.4, 0.22 + r() * 0.2, 0.2, TURF[(r() * TURF.length) | 0]);
        }
      }
    }
    dust.update(dt, camera);
    clods.update(dt, camera);
  }

  function dispose() {
    dust.dispose();
    clods.dispose();
  }

  return { update, dispose };
}
