// Boat-tail body: the two-seat roadster, an upright radiator, cycle wings and a planked deck coming to a point.
import { both } from './bodyParts.js';
import { addDriver } from './driverFigure.js';

export function boattailBody(p, k) {
  // Body, tail point to radiator.
  p.hull(k.body, [
    [-2.15, 0.04, 0.5, 0.62, 0.3], [-1.5, 0.38, 0.34, 0.86, 0.3], [-0.9, 0.62, 0.28, 0.92, 0.25], [0.2, 0.62, 0.28, 0.94, 0.2],
    [1.1, 0.48, 0.3, 0.9, 0.2], [1.9, 0.4, 0.32, 0.84, 0.2], [2.0, 0.38, 0.34, 0.82, 0.2],
  ]);
  // The planked boat-tail deck.
  p.hull(k.trim, [[-2.12, 0.04, 0.58, 0.64, 0], [-1.5, 0.3, 0.8, 0.885, 0], [-0.95, 0.5, 0.86, 0.945, 0]]);
  // Radiator shell and grille.
  p.slab(k.trim, 0.66, 0.6, 0.08, 0, 0.3, 2.02);
  p.slab(k.ink, 0.5, 0.44, 0.03, 0, 0.38, 2.07);
  // Cockpit: seat back, screen, driver on the left.
  p.slab(k.ink, 0.9, 0.04, 0.78, 0, 0.91, -0.42);
  p.slab(k.leather, 0.96, 0.2, 0.14, 0, 0.9, -0.86);
  p.slab(k.paleGlass, 0.96, 0.26, 0.04, 0, 0.94, 0.14);
  addDriver(p, k, 0.24, 0.88, -0.5);
  both((s) => {
    // Cycle wings over every wheel, headlamps beside the radiator.
    p.arch(k.body, 0.42, 0.48, 15, 170, 0.24, s * 0.74, 0.36, 1.35);
    p.arch(k.body, 0.42, 0.48, 10, 165, 0.24, s * 0.74, 0.36, -1.1);
    p.tube(k.cream, 0.12, 0.12, 'z', s * 0.52, 0.64, 1.92);
  });
  p.slab(k.ink, 1.4, 0.07, 0.08, 0, 0.32, 1.35);
  p.slab(k.ink, 1.4, 0.07, 0.08, 0, 0.32, -1.1);
  p.tube(k.steel, 0.05, 1.7, 'z', -0.66, 0.4, -0.7);
  return {
    wheels: [
      [0.74, 1.35, 0.36, 0.16, 'wire', true], [-0.74, 1.35, 0.36, 0.16, 'wire', true],
      [0.74, -1.1, 0.36, 0.16, 'wire'], [-0.74, -1.1, 0.36, 0.16, 'wire'],
    ],
    lamps: [[0, 0.52, -2.15, 0.22, 0.14]],
    roundels: [
      { x: 0, y: 0.94, z: -1.3, r: 0.2, face: 'rear', lean: 1.42 },
      { x: 0.645, y: 0.62, z: -0.15, r: 0.22, face: 'left' },
      { x: -0.645, y: 0.62, z: -0.15, r: 0.22, face: 'right' },
    ],
  };
}
