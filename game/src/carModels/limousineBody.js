// Limousine body: very long and formal, a narrow bonnet, three windows a side and a dark roof with a blind rear quarter.
import { both } from './bodyParts.js';

export function limousineBody(p, k) {
  // Lower body, rounded boot to radiator.
  p.hull(k.body, [
    [-2.75, 0.56, 0.38, 0.9, 0.25], [-2.4, 0.72, 0.3, 1.0, 0.15], [0.6, 0.72, 0.3, 1.02, 0.12],
    [1.2, 0.62, 0.32, 1.0, 0.12], [2.5, 0.42, 0.36, 0.98, 0.12], [2.62, 0.38, 0.4, 0.94, 0.12],
  ]);
  // Glasshouse, then the formal roof that comes down solid behind the rear doors.
  p.hull(k.paleGlass, [[-1.62, 0.66, 1.0, 1.45, 0, 0.92, 0], [0.55, 0.66, 1.0, 1.45, 0, 0.92, 0], [0.92, 0.64, 1.0, 1.03, 0, 0.95, 0]]);
  p.hull(k.ink, [[-2.36, 0.68, 1.0, 1.5, 0.2], [-1.6, 0.68, 1.0, 1.58, 0.15], [-1.56, 0.68, 1.42, 1.58, 0.3], [0.62, 0.68, 1.42, 1.56, 0.3]]);
  p.slab(k.paleGlass, 0.56, 0.2, 0.03, 0, 1.18, -2.365);
  both((s) => {
    // Door pillars and the bright belt line.
    for (const z of [0.5, -0.25, -1.0]) p.slab(k.body, 0.07, 0.45, 0.1, s * 0.64, 1.0, z);
    p.slab(k.trim, 0.04, 0.07, 3.0, s * 0.73, 0.9, -0.9);
    // Long wings, running boards, headlamps.
    p.arch(k.ink, 0.44, 0.51, 12, 175, 0.3, s * 0.78, 0.38, 1.95);
    p.arch(k.ink, 0.44, 0.51, 5, 165, 0.3, s * 0.78, 0.38, -1.7);
    p.slab(k.ink, 0.3, 0.06, 2.9, s * 0.78, 0.36, 0.12);
    p.tube(k.cream, 0.15, 0.14, 'z', s * 0.6, 0.84, 2.36);
    // Pennants on the front wings.
    p.slab(k.ink, 0.03, 0.42, 0.03, s * 0.78, 0.86, 2.0);
    p.profile(k.trim, [[1.99, 1.28], [1.99, 1.06], [1.66, 1.17]], 0.03, s * 0.78);
  });
  // Radiator and mascot.
  p.slab(k.trim, 0.62, 0.68, 0.1, 0, 0.36, 2.64);
  p.slab(k.ink, 0.46, 0.5, 0.03, 0, 0.43, 2.7);
  p.tube(k.trim, 0.04, 0.14, 'y', 0, 1.08, 2.6, 0.04, 6);
  return {
    wheels: [
      [0.78, 1.95, 0.38, 0.2, 'disc', true], [-0.78, 1.95, 0.38, 0.2, 'disc', true],
      [0.78, -1.7, 0.38, 0.2, 'disc'], [-0.78, -1.7, 0.38, 0.2, 'disc'],
    ],
    lamps: [[0.4, 0.66, -2.75, 0.18, 0.13], [-0.4, 0.66, -2.75, 0.18, 0.13]],
    roundels: [
      { x: 0, y: 1.6, z: -0.6, r: 0.34, face: 'rear', lean: Math.PI / 2 },
      { x: 0.745, y: 0.62, z: -0.6, r: 0.24, face: 'left' },
      { x: -0.745, y: 0.62, z: -0.6, r: 0.24, face: 'right' },
    ],
  };
}
