// Cigar body: the open-wheel monoposto, a slim fuselage between four bare wheels with a long nose and a pointed tail.
import { addDriver } from './driverFigure.js';

export function cigarBody(p, k) {
  // Fuselage, tail point to nose.
  p.hull(k.body, [
    [-2.1, 0.04, 0.6, 0.7, 0.3], [-1.5, 0.27, 0.38, 0.92, 0.3], [-0.7, 0.43, 0.26, 1.0, 0.3],
    [0.3, 0.45, 0.24, 0.94, 0.3], [1.3, 0.37, 0.26, 0.84, 0.3], [1.95, 0.27, 0.3, 0.74, 0.3], [2.1, 0.2, 0.36, 0.68, 0.3],
  ]);
  // Nose band and radiator grille.
  p.hull(k.trim, [[1.45, 0.365, 0.25, 0.84, 0.3], [1.7, 0.33, 0.265, 0.805, 0.3]]);
  p.slab(k.ink, 0.28, 0.24, 0.04, 0, 0.4, 2.1);
  // Headrest fairing behind the driver.
  p.hull(k.body, [[-1.2, 0.06, 0.9, 0.97, 0.3], [-0.72, 0.2, 0.92, 1.26, 0.3]]);
  // Cockpit, aero screen, driver.
  p.slab(k.ink, 0.5, 0.05, 0.62, 0, 0.94, -0.36);
  p.slab(k.paleGlass, 0.5, 0.17, 0.04, 0, 0.94, 0.04);
  addDriver(p, k, 0, 0.9, -0.42);
  // Exhaust pipe down the left flank, axle beams.
  p.tube(k.steel, 0.055, 2.0, 'z', 0.5, 0.5, -0.9);
  p.slab(k.ink, 1.5, 0.07, 0.09, 0, 0.32, 1.3);
  p.slab(k.ink, 1.5, 0.07, 0.09, 0, 0.32, -1.25);
  return {
    wheels: [
      [0.78, 1.3, 0.36, 0.2, 'wire', true], [-0.78, 1.3, 0.36, 0.2, 'wire', true],
      [0.78, -1.25, 0.36, 0.22, 'wire'], [-0.78, -1.25, 0.36, 0.22, 'wire'],
    ],
    lamps: [[0, 0.63, -2.1, 0.22, 0.14]],
    roundels: [
      { x: 0, y: 0.96, z: -1.55, r: 0.2, face: 'rear', lean: 1.25 },
      { x: 0.47, y: 0.6, z: 0.55, r: 0.22, face: 'left' },
      { x: -0.47, y: 0.6, z: 0.55, r: 0.22, face: 'right' },
    ],
  };
}
