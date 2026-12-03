// Scrape sparks: a fan of mustard and vermilion shards thrown back from the side of a car grinding along the wall.
import { INK } from '../poster/inks.js';
import { createInkPool } from './inkPool.js';
import { lanceGeometry } from './inkShapes.js';

const HOT = [INK.mustard, INK.mustard, INK.vermilion, INK.vermilion, INK.cream];
const RATE = 170; // shards a second from one scraping car
const MAX_CARS = 16;

export function createScrapeSparks(scene) {
  const pool = createInkPool(scene, { cap: 300, geometry: lanceGeometry(), mode: 'shard', gravity: 11, drag: 0.5 });
  const owed = new Float32Array(MAX_CARS);

  function update(race, dt, camera) {
    const cars = race.cars;
    const r = pool.rand;
    for (let c = 0; c < cars.length && c < MAX_CARS; c++) {
      const car = cars[c];
      const wall = car.scraping || 0; // +1: the wall is on the car's left
      if (!wall || car.speed < 3) { owed[c] = 0; continue; }
      owed[c] += RATE * Math.min(1, 0.35 + car.speed / 45) * dt;
      const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
      const lx = fz * wall, lz = -fx * wall; // unit vector from the car towards the wall
      while (owed[c] >= 1) {
        owed[c] -= 1;
        const along = -2.1 + r() * 3.4; // down the rubbing flank, mostly the rear corner the chase camera can see
        const keep = 0.45 + r() * 0.42; // slower than the car, so they fan back off it
        const kick = -2 + r() * 6; // most bounce off the wall towards the road, a few skip along it
        pool.emit(
          car.x + fx * along + lx * 0.92, 0.3 + r() * 0.7, car.z + fz * along + lz * 0.92,
          fx * car.speed * keep - lx * kick, 4 + r() * 9, fz * car.speed * keep - lz * kick,
          0.22 + r() * 0.24, 0.08 + r() * 0.07, 0.8 + r() * 1.0, HOT[(r() * HOT.length) | 0],
        );
      }
    }
    pool.update(dt, camera);
  }

  return { update, dispose: pool.dispose };
}
