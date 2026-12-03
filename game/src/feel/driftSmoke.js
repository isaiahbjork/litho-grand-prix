// Drift smoke: chunky cream puffs billowing off the rear tyres of any car with its tail out.
import { INK } from '../poster/inks.js';
import { createInkPool } from './inkPool.js';
import { puffGeometry } from './inkShapes.js';

const TONES = [INK.cream, INK.cream, INK.paper, INK.paperDark];
const RATE = 84; // puffs a second from one car in a full drift
const MAX_CARS = 16;

export function createDriftSmoke(scene) {
  // squashed and kept low, so the plume lies along the road and never hides the car from the chase camera
  const pool = createInkPool(scene, { cap: 520, geometry: puffGeometry(), mode: 'puff', drag: 2.4, tones: true, squash: 0.72 });
  const owed = new Float32Array(MAX_CARS);

  function update(race, dt, camera) {
    const cars = race.cars;
    const r = pool.rand;
    for (let c = 0; c < cars.length && c < MAX_CARS; c++) {
      const car = cars[c];
      if (!car.drifting || car.speed < 6) { owed[c] = 0; continue; }
      const amount = car.driftAmount === undefined ? 0.7 : car.driftAmount;
      owed[c] += RATE * (0.45 + 0.55 * amount) * dt;
      const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
      const going = car.heading - (car.slip || 0); // where the car is really travelling
      const gx = Math.sin(going), gz = Math.cos(going);
      while (owed[c] >= 1) {
        owed[c] -= 1;
        const side = r() < 0.5 ? -0.75 : 0.75;
        const back = 1.5 + r() * 0.7;
        const carry = car.speed * (0.15 + r() * 0.5); // some smoke hangs on the tyre, the rest is left on the road
        pool.emit(
          car.x - fx * back + fz * side, 0.24 + r() * 0.16, car.z - fz * back - fx * side,
          gx * carry + (r() - 0.5) * 6, 0.15 + r() * 0.75, gz * carry + (r() - 0.5) * 6,
          0.9 + r() * 0.6, 0.36, 0.78 + r() * 0.4 * (0.5 + amount), TONES[(r() * TONES.length) | 0],
        );
      }
    }
    pool.update(dt, camera);
  }

  return { update, dispose: pool.dispose };
}
