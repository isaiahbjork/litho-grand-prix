// Line confetti: a burst of chequered ink and cream squares thrown up when a car banks its purse at the finish line.
import { INK } from '../poster/inks.js';
import { createInkPool } from './inkPool.js';
import { squareGeometry } from './inkShapes.js';

const SQUARES = 90; // per burst
const FLAG = [INK.ink, INK.cream, INK.ink, INK.cream, INK.vermilion];

export function createLineConfetti(scene, track) {
  const pool = createInkPool(scene, { cap: 300, geometry: squareGeometry(), mode: 'tumble', gravity: 8, drag: 0.7 });

  // thrown forward with the car, so the chase camera drives through the shower instead of leaving it behind
  function burst(car, squares = SQUARES) {
    const r = pool.rand;
    const heading = car ? car.heading : track.heading[0];
    const fx = Math.sin(heading), fz = Math.cos(heading);
    const x = car ? car.x : track.px[0];
    const z = car ? car.z : track.pz[0];
    const speed = car ? car.speed : 0;
    for (let i = 0; i < squares; i++) {
      const across = (r() - 0.5) * 9;
      const ahead = 1 + r() * 9;
      const fling = speed * (0.8 + r() * 0.45);
      pool.emit(
        x + fx * ahead + fz * across, 0.4 + r() * 2.2, z + fz * ahead - fx * across,
        fx * fling + fz * (across * 0.9 + (r() - 0.5) * 5), 4 + r() * 8, fz * fling - fx * (across * 0.9 + (r() - 0.5) * 5),
        1.3 + r() * 0.9, 0.3 + r() * 0.24, 0.3, FLAG[i % FLAG.length],
      );
    }
  }

  function update(race, dt, camera) {
    pool.update(dt, camera);
  }

  return { burst, update, dispose: pool.dispose };
}
