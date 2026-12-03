// Launch smoke: wheelspin clouds thrown back off every rear tyre in the second after the lights go out.
import { INK } from '../poster/inks.js';
import { createInkPool } from './inkPool.js';
import { puffGeometry } from './inkShapes.js';

const TONES = [INK.cream, INK.cream, INK.paper, INK.paperDark];
const SPIN = 1.5; // seconds of wheelspin after lights out
const RATE = 24; // puffs a second per car at the instant of the start
const MAX_CARS = 16;

export function createLaunchSmoke(scene) {
  const pool = createInkPool(scene, { cap: 460, geometry: puffGeometry(), mode: 'puff', drag: 1.8, tones: true, squash: 0.72 });
  const owed = new Float32Array(MAX_CARS);
  let fired = false;

  function puff(car, back, size) {
    const r = pool.rand;
    const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
    const side = r() < 0.5 ? -0.75 : 0.75;
    pool.emit(
      car.x - fx * (1.7 + r() * 0.6) + fz * side, 0.3 + r() * 0.2, car.z - fz * (1.7 + r() * 0.6) - fx * side,
      -fx * back + (r() - 0.5) * 4 + fx * car.speed * 0.3, 0.2 + r() * 0.9, -fz * back + (r() - 0.5) * 4 + fz * car.speed * 0.3,
      1.1 + r() * 0.8, 0.4, size * (0.75 + r() * 0.5), TONES[(r() * TONES.length) | 0],
    );
  }

  // the instant the lamps go out: every car lights its tyres at once
  function burst(race) {
    if (fired) return;
    fired = true;
    for (let c = 0; c < race.cars.length && c < MAX_CARS; c++) {
      for (let i = 0; i < 7; i++) puff(race.cars[c], 2 + pool.rand() * 6, 1.0);
    }
  }

  function update(race, dt, camera) {
    const spinning = race.phase === 'racing' && race.time >= 0 && race.time < SPIN;
    if (!spinning) fired = race.phase === 'racing' && race.time >= SPIN;
    else {
      burst(race);
      const fade = 1 - race.time / SPIN;
      for (let c = 0; c < race.cars.length && c < MAX_CARS; c++) {
        owed[c] += RATE * fade * dt;
        while (owed[c] >= 1) {
          owed[c] -= 1;
          puff(race.cars[c], 3 + pool.rand() * 4, 0.85);
        }
      }
    }
    pool.update(dt, camera);
  }

  return { burst, update, dispose: pool.dispose };
}
