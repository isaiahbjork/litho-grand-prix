// Teardrop body: the enclosed streamliner coupe, a round cabin falling to a pointed tail under a dorsal fin.
import { both } from './bodyParts.js';

export function teardropBody(p, k) {
  // Lower shell, tail point to nose.
  p.hull(k.body, [
    [-2.3, 0.08, 0.4, 0.56, 0.3], [-1.7, 0.6, 0.25, 0.8, 0.3], [-0.8, 0.86, 0.2, 0.9, 0.3], [0.6, 0.88, 0.2, 0.92, 0.3],
    [1.5, 0.8, 0.22, 0.86, 0.3], [2.1, 0.6, 0.26, 0.7, 0.35], [2.3, 0.36, 0.32, 0.58, 0.35],
  ]);
  // Glasshouse, then the roof running back into the fastback tail.
  p.hull(k.glass, [[-0.88, 0.5, 0.85, 1.2, 0, 0.72, 0], [0, 0.72, 0.88, 1.36, 0, 0.72, 0], [0.7, 0.72, 0.88, 1.32, 0, 0.72, 0], [1.3, 0.66, 0.84, 0.9, 0, 0.8, 0]]);
  p.hull(k.body, [
    [-2.25, 0.07, 0.5, 0.62, 0.3], [-1.6, 0.42, 0.7, 0.98, 0.3], [-0.9, 0.56, 0.85, 1.3, 0.3], [-0.84, 0.56, 1.14, 1.31, 0.3],
    [0, 0.6, 1.33, 1.48, 0.3], [0.7, 0.58, 1.3, 1.44, 0.3], [0.98, 0.5, 1.2, 1.3, 0.3],
  ]);
  // Dorsal fin from the roof to the tail.
  p.profile(k.trim, [[0.35, 1.45], [-2.3, 1.2], [-2.36, 0.5], [-1.6, 0.92], [-0.9, 1.26]], 0.09, 0);
  both((s) => {
    // Spats over the rear wheels, wing swells over the fronts, headlamps.
    p.slab(k.body, 0.2, 0.5, 1.0, s * 0.81, 0.12, -1.25);
    p.dome(k.body, 0.2, 0.28, 0.6, s * 0.76, 0.56, 1.45, 'top');
    p.tube(k.cream, 0.11, 0.14, 'z', s * 0.42, 0.56, 2.2);
  });
  p.slab(k.trim, 0.34, 0.2, 0.05, 0, 0.36, 2.3);
  return {
    wheels: [
      [0.76, 1.45, 0.33, 0.2, 'disc', true], [-0.76, 1.45, 0.33, 0.2, 'disc', true],
      [0.7, -1.25, 0.33, 0.2, 'disc'], [-0.7, -1.25, 0.33, 0.2, 'disc'],
    ],
    lamps: [[0.24, 0.46, -2.24, 0.17, 0.13], [-0.24, 0.46, -2.24, 0.17, 0.13]],
    roundels: [
      { x: 0.9, y: 0.58, z: 0.1, r: 0.26, face: 'left' },
      { x: -0.9, y: 0.58, z: 0.1, r: 0.26, face: 'right' },
      { x: 0.26, y: 1.09, z: -1.45, r: 0.17, face: 'rear', lean: 1.14 },
      { x: -0.26, y: 1.09, z: -1.45, r: 0.17, face: 'rear', lean: 1.14 },
    ],
  };
}
