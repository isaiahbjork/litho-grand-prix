// Bubble body: the tiny round microcar, an egg shell under a glass dome with frog-eye lamps and toy wheels.
import { both } from './bodyParts.js';

export function bubbleBody(p, k) {
  // Egg shell: livery ink above the waist, a trim skirt below it.
  p.dome(k.body, 0.74, 0.5, 1.56, 0, 0.64, 0, 'top');
  p.dome(k.trim, 0.75, 0.46, 1.57, 0, 0.64, 0, 'bottom');
  // Glass dome with a little roof cap.
  p.dome(k.paleGlass, 0.62, 0.66, 0.98, 0, 0.86, -0.05, 'top');
  p.dome(k.body, 0.42, 0.2, 0.66, 0, 1.36, -0.05, 'top');
  both((s) => {
    // Frog-eye headlamps and mudguards over the toy wheels.
    p.dome(k.cream, 0.13, 0.13, 0.13, s * 0.42, 0.82, 1.18, 'full');
    p.arch(k.trim, 0.27, 0.32, 20, 170, 0.18, s * 0.62, 0.24, 0.95);
    p.arch(k.trim, 0.27, 0.32, 10, 160, 0.18, s * 0.5, 0.24, -0.95);
  });
  // Axles and bumper bars.
  p.slab(k.ink, 1.24, 0.06, 0.08, 0, 0.21, 0.95);
  p.slab(k.ink, 1.0, 0.06, 0.08, 0, 0.21, -0.95);
  p.tube(k.steel, 0.05, 1.2, 'x', 0, 0.5, 1.55, 0.05, 6);
  p.tube(k.steel, 0.05, 1.1, 'x', 0, 0.5, -1.55, 0.05, 6);
  return {
    wheels: [
      [0.62, 0.95, 0.24, 0.14, 'disc', true], [-0.62, 0.95, 0.24, 0.14, 'disc', true],
      [0.5, -0.95, 0.24, 0.14, 'disc'], [-0.5, -0.95, 0.24, 0.14, 'disc'],
    ],
    lamps: [[0.4, 0.66, -1.33, 0.17, 0.14], [-0.4, 0.66, -1.33, 0.17, 0.14]],
    roundels: [
      { x: 0, y: 0.8, z: -1.5, r: 0.19, face: 'rear', lean: 0.3 },
      { x: 0.76, y: 0.7, z: 0.1, r: 0.2, face: 'left' },
      { x: -0.76, y: 0.7, z: 0.1, r: 0.2, face: 'right' },
    ],
  };
}
