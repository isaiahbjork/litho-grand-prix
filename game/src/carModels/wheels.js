// Wheels: tyre-and-hub solids in period styles (wire, disc), baked once per size and shared between cars.
import * as THREE from 'three';
import { createBodyParts, inkMaterial } from './bodyParts.js';
import { INK } from '../poster/inks.js';

const cache = new Map();

function wheelGeometry(radius, width, style, hubInk) {
  const key = `${radius}|${width}|${style}|${hubInk}`;
  if (cache.has(key)) return cache.get(key);
  const p = createBodyParts();
  p.tube(INK.ink, radius, width, 'x', 0, 0, 0, radius, 12);
  if (style === 'wire') {
    // Tall thin wire wheel: a cream spoke disc with an ink cross so the spin shows.
    p.tube(INK.cream, radius * 0.72, width * 1.08, 'x', 0, 0, 0, radius * 0.72, 12);
    p.slab(INK.ink, width * 1.14, radius * 1.3, radius * 0.1, 0, -radius * 0.65, 0);
    p.slab(INK.ink, width * 1.14, radius * 0.1, radius * 1.3, 0, -radius * 0.05, 0);
    p.tube(hubInk, radius * 0.22, width * 1.3, 'x', 0, 0, 0, radius * 0.22, 8);
  } else {
    // Pressed disc wheel: whitewall ring, livery hub cap, one ink bar across it.
    p.tube(INK.cream, radius * 0.74, width * 1.05, 'x', 0, 0, 0, radius * 0.74, 12);
    p.tube(hubInk, radius * 0.54, width * 1.12, 'x', 0, 0, 0, radius * 0.54, 10);
    p.slab(INK.ink, width * 1.18, radius * 0.16, radius * 0.96, 0, -radius * 0.08, 0);
  }
  const geometry = p.build().geometry;
  cache.set(key, geometry);
  return geometry;
}

// wheel = [x, z, radius, width, style, steer]; returns a pivot (steers about Y) holding the tyre (spins about X).
export function buildWheel(wheel, inks) {
  const [x, z, radius, width, style = 'disc', steer = false] = wheel;
  const hubInk = style === 'wire' ? inks.trim : inks.trim;
  const pivot = new THREE.Group();
  pivot.position.set(x, radius, z);
  const tyre = new THREE.Mesh(wheelGeometry(radius, width, style, hubInk), inkMaterial());
  pivot.add(tyre);
  pivot.userData = { radius, width, steer, tyre, front: z > 0, side: Math.sign(x) };
  return pivot;
}
