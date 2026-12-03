// Tourer body: the tall upright open tourer, a church-door radiator, sweeping wings and a spare wheel on the tail.
import { both } from './bodyParts.js';
import { addDriver } from './driverFigure.js';

export function tourerBody(p, k) {
  p.slab(k.ink, 1.0, 0.1, 4.0, 0, 0.42, 0.05);
  // Upright radiator with its cap, and the long bonnet behind it.
  p.slab(k.trim, 0.74, 0.98, 0.14, 0, 0.46, 2.05);
  p.slab(k.ink, 0.56, 0.76, 0.03, 0, 0.54, 2.13);
  p.tube(k.trim, 0.06, 0.12, 'y', 0, 1.48, 2.05, 0.06, 6);
  p.hull(k.body, [[0.6, 0.58, 0.5, 1.32, 0.15], [2.0, 0.35, 0.5, 1.4, 0.12]]);
  // Tall open tub with two bench seats.
  p.hull(k.body, [[-1.9, 0.6, 0.5, 1.24, 0.15], [-1.65, 0.72, 0.5, 1.3, 0.12], [0.6, 0.72, 0.5, 1.32, 0.1]]);
  p.slab(k.ink, 1.16, 0.04, 1.85, 0, 1.3, -0.62);
  p.slab(k.leather, 1.2, 0.3, 0.16, 0, 1.26, -0.3);
  p.slab(k.leather, 1.2, 0.32, 0.16, 0, 1.26, -1.42);
  // Upright windscreen and the driver sitting high behind it.
  p.slab(k.paleGlass, 1.34, 0.5, 0.05, 0, 1.32, 0.56);
  p.slab(k.ink, 1.4, 0.06, 0.07, 0, 1.82, 0.56);
  addDriver(p, k, 0.3, 1.24, -0.02);
  // Folded hood rolled on the back, spare wheel strapped to the tail.
  p.tube(k.plank, 0.15, 1.44, 'x', 0, 1.42, -1.78, 0.15, 8);
  p.tube(k.ink, 0.42, 0.18, 'z', 0, 0.98, -2.06, 0.42, 12);
  p.tube(k.trim, 0.3, 0.2, 'z', 0, 0.98, -2.07, 0.3, 12);
  both((s) => {
    // Sweeping wings joined by a running board, big headlamps.
    p.arch(k.ink, 0.46, 0.53, 15, 175, 0.28, s * 0.78, 0.4, 1.55);
    p.arch(k.ink, 0.46, 0.53, 5, 160, 0.28, s * 0.78, 0.4, -1.35);
    p.slab(k.ink, 0.28, 0.06, 2.0, s * 0.78, 0.4, 0.1);
    p.tube(k.cream, 0.16, 0.16, 'z', s * 0.52, 1.02, 2.04);
  });
  return {
    wheels: [
      [0.78, 1.55, 0.4, 0.16, 'wire', true], [-0.78, 1.55, 0.4, 0.16, 'wire', true],
      [0.78, -1.35, 0.4, 0.16, 'wire'], [-0.78, -1.35, 0.4, 0.16, 'wire'],
    ],
    lamps: [[0.52, 0.66, -1.9, 0.14, 0.18], [-0.52, 0.66, -1.9, 0.14, 0.18]],
    roundels: [
      { x: 0, y: 0.98, z: -2.19, r: 0.27, face: 'rear' },
      { x: 0.74, y: 0.92, z: -0.85, r: 0.26, face: 'left' },
      { x: -0.74, y: 0.92, z: -0.85, r: 0.26, face: 'right' },
    ],
  };
}
