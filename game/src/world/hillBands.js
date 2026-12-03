// Banded hills: two rings of flat two-tone silhouettes round the circuit, with gaps that open onto the sea.
import { INK, trackInks } from '../poster/inks.js';
import { createInkBatch, flatInkMesh } from './inkBatch.js';
import { mixInk } from './inkMix.js';

const SIDES = 180;

// hill height round the ring; where it dips below zero the horizon is open sea
function profile(a, phase) {
  const h = 0.24 + 0.36 * Math.sin(2 * a + phase) + 0.2 * Math.sin(5 * a + phase * 2.3) + 0.09 * Math.sin(11 * a + phase * 0.7);
  return Math.max(0, h);
}

function paintRing(batch, cx, cz, radius, height, topInk, footInk, phase) {
  for (let k = 0; k < SIDES; k++) {
    const a0 = (k / SIDES) * Math.PI * 2;
    const a1 = ((k + 1) / SIDES) * Math.PI * 2;
    const h0 = profile(a0, phase) * height;
    const h1 = profile(a1, phase) * height;
    if (h0 <= 0 && h1 <= 0) continue;
    const x0 = cx + Math.sin(a0) * radius;
    const z0 = cz + Math.cos(a0) * radius;
    const x1 = cx + Math.sin(a1) * radius;
    const z1 = cz + Math.cos(a1) * radius;
    batch.quad([x0, -8, z0], [x1, -8, z1], [x1, h1 * 0.5, z1], [x0, h0 * 0.5, z0], footInk);
    batch.quad([x0, h0 * 0.5, z0], [x1, h1 * 0.5, z1], [x1, h1, z1], [x0, h0, z0], topInk);
  }
}

export function buildHillBands(track) {
  const inks = trackInks(track);
  const b = track.bounds;
  const reach = Math.hypot(b.maxX - b.minX, b.maxZ - b.minZ) / 2;
  const batch = createInkBatch();
  paintRing(batch, b.cx, b.cz, reach + 950, 170, mixInk(inks.far, inks.sky, 0.6), mixInk(inks.far, inks.sky, 0.38), 1.7);
  paintRing(batch, b.cx, b.cz, reach + 560, 95, mixInk(inks.ground, INK.ink, 0.38), mixInk(inks.ground, INK.ink, 0.58), 4.1);
  const mesh = flatInkMesh(batch);
  mesh.name = 'hillBands';
  return mesh;
}
