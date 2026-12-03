// Woody body: the wood-panelled estate, a long glazed box with timber framing and luggage roped to the roof rack.
import { both } from './bodyParts.js';

export function woodyBody(p, k) {
  // Lower body and bonnet.
  p.hull(k.body, [[-2.3, 0.8, 0.3, 1.0, 0.1], [0.5, 0.8, 0.3, 1.0, 0.1], [1.6, 0.64, 0.32, 0.94, 0.2], [2.25, 0.5, 0.34, 0.8, 0.2], [2.35, 0.44, 0.38, 0.74, 0.2]]);
  p.slab(k.cream, 0.62, 0.26, 0.05, 0, 0.42, 2.35);
  // Long glasshouse and roof.
  p.hull(k.glass, [[-2.26, 0.76, 1.0, 1.5, 0, 0.92, 0], [0.3, 0.76, 1.0, 1.5, 0, 0.92, 0], [0.8, 0.74, 1.0, 1.03, 0, 0.95, 0]]);
  p.hull(k.body, [[-2.34, 0.76, 1.48, 1.6, 0.3], [0.4, 0.76, 1.48, 1.6, 0.3]]);
  both((s) => {
    // Timber framing with paler planks, timber window posts.
    p.slab(k.trim, 0.05, 0.62, 2.5, s * 0.82, 0.36, -1.05);
    for (const z of [-1.86, -1.05, -0.24]) p.slab(k.plank, 0.03, 0.4, 0.66, s * 0.845, 0.47, z);
    for (const z of [0.3, -0.55, -1.4, -2.24]) p.slab(k.trim, 0.07, 0.5, 0.09, s * 0.74, 1.0, z);
    p.dome(k.body, 0.2, 0.3, 0.6, s * 0.7, 0.52, 1.45, 'top');
    p.tube(k.cream, 0.12, 0.1, 'z', s * 0.5, 0.66, 2.3);
    // Tailgate planks and roof-rack side rails.
    p.slab(k.plank, 0.6, 0.4, 0.03, s * 0.38, 0.46, -2.33);
    p.slab(k.ink, 0.05, 0.05, 2.05, s * 0.66, 1.6, -1.1);
  });
  // Timber tailgate and the post between the back windows.
  p.slab(k.trim, 1.56, 0.64, 0.05, 0, 0.34, -2.31);
  p.slab(k.trim, 0.09, 0.5, 0.06, 0, 1.0, -2.26);
  // Roof rack: cross rails, a trunk, two cases and a rolled rug.
  p.slab(k.ink, 1.36, 0.05, 0.05, 0, 1.6, -2.1);
  p.slab(k.ink, 1.36, 0.05, 0.05, 0, 1.6, -0.1);
  p.slab(k.vermilion, 0.72, 0.32, 0.95, -0.24, 1.6, -1.5);
  p.slab(k.mustard, 0.5, 0.24, 0.62, 0.4, 1.6, -1.62);
  p.slab(k.teal, 0.8, 0.2, 0.6, 0.1, 1.6, -0.55);
  p.tube(k.sea, 0.11, 1.1, 'x', 0, 1.91, -0.55, 0.11, 8);
  return {
    wheels: [
      [0.78, 1.45, 0.36, 0.2, 'disc', true], [-0.78, 1.45, 0.36, 0.2, 'disc', true],
      [0.8, -1.3, 0.36, 0.2, 'disc'], [-0.8, -1.3, 0.36, 0.2, 'disc'],
    ],
    lamps: [[0.7, 0.86, -2.34, 0.13, 0.2], [-0.7, 0.86, -2.34, 0.13, 0.2]],
    roundels: [
      { x: 0, y: 0.66, z: -2.37, r: 0.25, face: 'rear' },
      { x: 0.83, y: 0.68, z: 0.46, r: 0.23, face: 'left' },
      { x: -0.83, y: 0.68, z: 0.46, r: 0.23, face: 'right' },
    ],
  };
}
