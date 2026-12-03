// Flatbed body: the cooper's pickup truck, an upright cab ahead of a plank bed stacked with barrels.
import { both } from './bodyParts.js';

export function flatbedBody(p, k) {
  p.slab(k.ink, 1.1, 0.14, 4.5, 0, 0.42, -0.15);
  // Bonnet and grille.
  p.hull(k.body, [[0.85, 0.62, 0.5, 1.25, 0.12], [2.1, 0.5, 0.5, 1.15, 0.15], [2.25, 0.45, 0.55, 1.1, 0.15]]);
  p.slab(k.cream, 0.6, 0.46, 0.05, 0, 0.58, 2.26);
  // Upright cab: doors, glass, roof, back panel with its little window.
  p.hull(k.body, [[0, 0.85, 0.5, 1.22, 0.06], [0.85, 0.85, 0.5, 1.25, 0.06]]);
  p.hull(k.glass, [[0.04, 0.8, 1.2, 1.72, 0, 0.92, 0], [0.75, 0.8, 1.2, 1.72, 0, 0.92, 0], [0.98, 0.78, 1.2, 1.24, 0, 0.95, 0]]);
  p.hull(k.trim, [[-0.04, 0.82, 1.7, 1.83, 0.3], [0.86, 0.82, 1.7, 1.83, 0.3]]);
  p.slab(k.body, 1.62, 0.52, 0.06, 0, 1.2, 0.03);
  p.slab(k.glass, 0.6, 0.24, 0.03, 0, 1.38, -0.01);
  // Plank bed with low side boards and a tail board.
  p.slab(k.plank, 1.8, 0.1, 2.5, 0, 0.72, -1.25);
  p.slab(k.body, 1.86, 0.36, 0.06, 0, 0.78, -2.5);
  both((s) => {
    p.slab(k.body, 0.06, 0.3, 2.5, s * 0.9, 0.82, -1.25);
    p.arch(k.trim, 0.46, 0.53, 12, 172, 0.28, s * 0.8, 0.4, 1.5);
    p.tube(k.cream, 0.14, 0.12, 'z', s * 0.62, 0.95, 2.05);
    // The barrel lying across the top has a hoop at each end.
    p.tube(k.ink, 0.285, 0.06, 'x', s * 0.22, 1.7, -0.92);
  });
  // Six barrels standing two by two, hooped and lidded, and one lying across the top of them.
  const barrel = (x, z) => {
    p.tube(k.wood, 0.27, 0.66, 'y', x, 1.15, z);
    p.tube(k.ink, 0.285, 0.06, 'y', x, 0.98, z);
    p.tube(k.ink, 0.285, 0.06, 'y', x, 1.32, z);
    p.tube(k.plank, 0.2, 0.02, 'y', x, 1.49, z);
  };
  for (const z of [-0.55, -1.3, -2.05]) {
    barrel(0.4, z);
    barrel(-0.4, z);
  }
  p.tube(k.wood, 0.27, 0.74, 'x', 0, 1.7, -0.92);
  return {
    wheels: [
      [0.8, 1.5, 0.4, 0.24, 'disc', true], [-0.8, 1.5, 0.4, 0.24, 'disc', true],
      [0.8, -1.45, 0.4, 0.24, 'disc'], [-0.8, -1.45, 0.4, 0.24, 'disc'],
    ],
    lamps: [[0.76, 0.9, -2.53, 0.15, 0.16], [-0.76, 0.9, -2.53, 0.15, 0.16]],
    roundels: [
      { x: 0, y: 0.96, z: -2.55, r: 0.19, face: 'rear' },
      { x: 0.87, y: 0.86, z: 0.42, r: 0.24, face: 'left' },
      { x: -0.87, y: 0.86, z: 0.42, r: 0.24, face: 'right' },
    ],
  };
}
