// Three-wheeler body: the cyclecar, two wire wheels and a V-twin out in front, one wheel under the tail.
import { both } from './bodyParts.js';
import { addDriver } from './driverFigure.js';

export function threewheelBody(p, k) {
  // Barrel tub, beetle tail to nose.
  p.hull(k.body, [
    [-1.15, 0.12, 0.62, 0.8, 0.3], [-0.8, 0.4, 0.4, 0.9, 0.3], [-0.2, 0.52, 0.3, 0.9, 0.25],
    [0.6, 0.48, 0.3, 0.86, 0.25], [1.3, 0.36, 0.32, 0.76, 0.25], [1.42, 0.3, 0.36, 0.7, 0.25],
  ]);
  // V-twin engine hung out ahead of the nose.
  p.tube(k.ink, 0.17, 0.36, 'x', 0, 0.5, 1.56);
  both((s) => {
    p.tube(k.steel, 0.1, 0.36, 'y', s * 0.17, 0.74, 1.56, 0.1, 8);
    p.tube(k.cream, 0.1, 0.1, 'z', s * 0.34, 0.8, 1.36);
    // Rear fork down to the single wheel.
    p.slab(k.ink, 0.06, 0.08, 0.7, s * 0.14, 0.3, -1.1);
  });
  p.slab(k.ink, 1.3, 0.07, 0.09, 0, 0.31, 1.0);
  // Mudguard over the single rear wheel.
  p.arch(k.trim, 0.38, 0.44, 35, 185, 0.24, 0, 0.34, -1.3);
  // Cockpit, screen, driver.
  p.slab(k.ink, 0.7, 0.04, 0.6, 0, 0.87, -0.25);
  p.slab(k.paleGlass, 0.62, 0.18, 0.04, 0, 0.9, 0.14);
  addDriver(p, k, 0.12, 0.84, -0.32);
  return {
    wheels: [
      [0.68, 1.0, 0.34, 0.12, 'wire', true], [-0.68, 1.0, 0.34, 0.12, 'wire', true],
      [0, -1.3, 0.34, 0.16, 'wire'],
    ],
    lamps: [[0, 0.38, -1.74, 0.18, 0.13]],
    roundels: [
      { x: 0, y: 0.92, z: -0.85, r: 0.17, face: 'rear', lean: 1.3 },
      { x: 0.54, y: 0.6, z: -0.05, r: 0.2, face: 'left' },
      { x: -0.54, y: 0.6, z: -0.05, r: 0.2, face: 'right' },
    ],
  };
}
