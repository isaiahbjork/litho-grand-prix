// The driver: leather helmet, goggles and a scarf streaming back, added to an open cockpit as flat-inked solids.

// x, z = where the driver sits; y = the height of the cockpit rim (shoulders start here).
export function addDriver(p, k, x, y, z) {
  // Shoulders in racing overalls.
  p.hull(k.coat, [[z - 0.15, 0.25, y - 0.05, y + 0.3, 0.3], [z + 0.13, 0.22, y - 0.05, y + 0.27, 0.3]], x);
  // Leather helmet with the goggle strap round it.
  p.dome(k.leather, 0.16, 0.18, 0.17, x, y + 0.44, z, 'full');
  p.tube(k.cream, 0.168, 0.055, 'y', x, y + 0.47, z, 0.168, 8);
  p.slab(k.ink, 0.25, 0.08, 0.05, x, y + 0.41, z + 0.14);
  // Scarf streaming back in the wind.
  p.profile(k.scarf, [[z - 0.08, y + 0.33], [z - 0.85, y + 0.5], [z - 0.78, y + 0.34], [z - 0.08, y + 0.22]], 0.14, x + 0.07);
  // Steering wheel in front of the chest.
  p.tube(k.ink, 0.17, 0.035, 'z', x, y + 0.14, z + 0.4, 0.17, 8);
}
