// Hot rod body: the highboy, a chopped coupe cabin behind a bare engine, skinny fronts and huge rear tyres.
import { both } from './bodyParts.js';

export function hotrodBody(p, k) {
  // Frame rails.
  p.slab(k.ink, 0.78, 0.1, 3.3, 0, 0.36, 0.05);
  // Chopped coupe cabin: tub, slit windows, low roof, back panel.
  p.hull(k.body, [[-1.75, 0.48, 0.42, 0.98, 0.15], [-1.45, 0.56, 0.4, 1.1, 0.12], [-0.25, 0.56, 0.4, 1.1, 0.1], [0.05, 0.52, 0.42, 1.0, 0.1]]);
  p.hull(k.glass, [[-1.3, 0.52, 1.08, 1.34, 0, 0.9, 0], [-0.28, 0.52, 1.08, 1.34, 0, 0.9, 0]]);
  p.hull(k.body, [[-1.4, 0.52, 1.3, 1.43, 0.3], [-0.2, 0.52, 1.3, 1.43, 0.3]]);
  p.slab(k.body, 1.08, 0.26, 0.06, 0, 1.08, -1.3);
  p.slab(k.glass, 0.5, 0.12, 0.03, 0, 1.15, -1.335);
  // Bare engine with a blower scoop, then the grille shell.
  p.slab(k.steel, 0.46, 0.36, 0.95, 0, 0.44, 0.78);
  p.slab(k.trim, 0.3, 0.22, 0.44, 0, 0.8, 0.78);
  p.slab(k.body, 0.52, 0.66, 0.12, 0, 0.34, 1.36);
  p.slab(k.steel, 0.38, 0.5, 0.03, 0, 0.42, 1.43);
  both((s) => {
    p.slab(k.body, 0.07, 0.26, 0.1, s * 0.49, 1.08, -0.3);
    // Flames licking back along the doors.
    p.profile(k.trim, [[-0.2, 0.5], [-1.15, 0.6], [-0.55, 0.7], [-1.3, 0.84], [-0.45, 0.88], [-0.2, 0.96]], 0.03, s * 0.565);
    // Exhaust stacks and headlamps.
    for (const z of [0.5, 0.78, 1.06]) p.tube(k.cream, 0.05, 0.36, 'y', s * 0.29, 0.88, z, 0.05, 6);
    p.tube(k.cream, 0.1, 0.1, 'z', s * 0.4, 0.8, 1.38);
  });
  // Axles.
  p.slab(k.ink, 1.4, 0.06, 0.08, 0, 0.27, 1.45);
  p.slab(k.ink, 1.2, 0.12, 0.12, 0, 0.46, -1.1);
  return {
    wheels: [
      [0.72, 1.45, 0.3, 0.16, 'disc', true], [-0.72, 1.45, 0.3, 0.16, 'disc', true],
      [0.78, -1.1, 0.52, 0.42, 'disc'], [-0.78, -1.1, 0.52, 0.42, 'disc'],
    ],
    lamps: [[0.36, 0.72, -1.75, 0.13, 0.17], [-0.36, 0.72, -1.75, 0.13, 0.17]],
    roundels: [
      { x: 0, y: 1.45, z: -0.8, r: 0.3, face: 'rear', lean: Math.PI / 2 },
      { x: 0, y: 0.72, z: -1.78, r: 0.19, face: 'rear' },
    ],
  };
}
