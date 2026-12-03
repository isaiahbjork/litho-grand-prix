// Van body: the tall baker's delivery van, a slab-sided box with a snub bonnet and a bread loaf on the roof.
import { both } from './bodyParts.js';

export function vanBody(p, k) {
  // Tall box and cab in one piece, under an arched roof in the trim ink.
  p.hull(k.body, [[-2.25, 0.9, 0.42, 1.98, 0.05], [0.55, 0.9, 0.42, 1.98, 0.05], [1.3, 0.88, 0.42, 1.88, 0.05]]);
  p.hull(k.trim, [[-2.3, 0.92, 1.95, 2.1, 0, 0.5, 0.35], [0.6, 0.92, 1.95, 2.1, 0, 0.5, 0.35], [1.34, 0.9, 1.85, 1.98, 0, 0.5, 0.35]]);
  // Snub bonnet and grille.
  p.hull(k.body, [[1.3, 0.68, 0.42, 1.2, 0.12], [2.15, 0.58, 0.45, 1.12, 0.15], [2.28, 0.52, 0.5, 1.06, 0.15]]);
  p.slab(k.trim, 0.7, 0.46, 0.05, 0, 0.54, 2.29);
  // Windscreen.
  p.slab(k.glass, 1.5, 0.5, 0.05, 0, 1.28, 1.3);
  both((s) => {
    // Cab window, the painted sign band, front wing, headlamp, back-door window.
    p.slab(k.glass, 0.05, 0.48, 0.5, s * 0.885, 1.3, 0.92);
    p.slab(k.trim, 0.04, 0.5, 2.3, s * 0.91, 1.1, -0.9);
    p.arch(k.trim, 0.44, 0.51, 12, 172, 0.26, s * 0.78, 0.38, 1.4);
    p.tube(k.cream, 0.14, 0.12, 'z', s * 0.72, 0.9, 2.02);
    p.slab(k.glass, 0.52, 0.4, 0.04, s * 0.4, 1.36, -2.26);
  });
  // Back doors' seam and the bumper.
  p.slab(k.ink, 0.04, 1.5, 0.03, 0, 0.46, -2.26);
  p.slab(k.ink, 1.7, 0.12, 0.12, 0, 0.36, -2.28);
  // The baker's sign: a bread loaf on the roof, scored on top.
  p.hull(k.wood, [
    [-1.6, 0.26, 2.06, 2.24, 0, 0.5, 0.4], [-1.3, 0.4, 2.06, 2.38, 0, 0.6, 0.5],
    [-0.3, 0.4, 2.06, 2.38, 0, 0.6, 0.5], [0, 0.26, 2.06, 2.24, 0, 0.5, 0.4],
  ]);
  for (const z of [-1.15, -0.8, -0.45]) p.slab(k.cream, 0.44, 0.03, 0.09, 0, 2.38, z);
  return {
    wheels: [
      [0.78, 1.4, 0.38, 0.22, 'disc', true], [-0.78, 1.4, 0.38, 0.22, 'disc', true],
      [0.84, -1.25, 0.38, 0.22, 'disc'], [-0.84, -1.25, 0.38, 0.22, 'disc'],
    ],
    lamps: [[0.74, 0.72, -2.25, 0.14, 0.22], [-0.74, 0.72, -2.25, 0.14, 0.22]],
    roundels: [
      { x: 0, y: 0.92, z: -2.3, r: 0.3, face: 'rear' },
      { x: 0.94, y: 1.35, z: -0.9, r: 0.32, face: 'left' },
      { x: -0.94, y: 1.35, z: -0.9, r: 0.32, face: 'right' },
    ],
  };
}
