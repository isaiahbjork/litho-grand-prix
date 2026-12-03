// Needle body: the record-breaker, a very long low envelope with faired-in wheels and one tall tail fin.
import { both } from './bodyParts.js';

export function needleBody(p, k) {
  // The envelope, tail point to nose point.
  p.hull(k.body, [
    [-2.8, 0.06, 0.4, 0.5, 0.3], [-2.2, 0.52, 0.2, 0.62, 0.35], [-1.2, 0.9, 0.12, 0.72, 0.35],
    [0.6, 0.95, 0.12, 0.74, 0.35], [1.8, 0.8, 0.14, 0.66, 0.35], [2.5, 0.5, 0.2, 0.52, 0.35], [2.8, 0.12, 0.3, 0.42, 0.3],
  ]);
  // The tail fin: a tall blade in the trim ink.
  p.profile(k.trim, [[-2.82, 0.45], [-2.92, 1.62], [-2.35, 1.62], [-0.5, 0.72], [-2.5, 0.5]], 0.1, 0);
  // Canopy bubble and the spine behind it.
  p.dome(k.glass, 0.3, 0.32, 0.6, 0, 0.7, 0.4, 'top');
  p.hull(k.body, [[-1.3, 0.06, 0.68, 0.76, 0.3], [0.2, 0.27, 0.68, 1.0, 0.3]]);
  // Four humps over the faired wheels.
  both((s) => {
    p.dome(k.body, 0.21, 0.24, 0.8, s * 0.68, 0.58, 1.5, 'top');
    p.dome(k.body, 0.21, 0.24, 0.8, s * 0.68, 0.58, -1.3, 'top');
  });
  // Stripe down the nose.
  p.hull(k.trim, [[0.8, 0.13, 0.6, 0.755, 0], [1.8, 0.13, 0.5, 0.675, 0], [2.5, 0.1, 0.4, 0.535, 0], [2.79, 0.06, 0.3, 0.435, 0]]);
  return {
    wheels: [
      [0.72, 1.5, 0.3, 0.22, 'disc', true], [-0.72, 1.5, 0.3, 0.22, 'disc', true],
      [0.72, -1.3, 0.3, 0.22, 'disc'], [-0.72, -1.3, 0.3, 0.22, 'disc'],
    ],
    lamps: [[0, 0.42, -2.8, 0.4, 0.14]],
    roundels: [
      { x: 0.07, y: 1.22, z: -2.45, r: 0.26, face: 'left' },
      { x: -0.07, y: 1.22, z: -2.45, r: 0.26, face: 'right' },
      { x: 0.28, y: 0.7, z: -1.75, r: 0.18, face: 'rear', lean: 1.47 },
      { x: -0.28, y: 0.7, z: -1.75, r: 0.18, face: 'rear', lean: 1.47 },
    ],
  };
}
