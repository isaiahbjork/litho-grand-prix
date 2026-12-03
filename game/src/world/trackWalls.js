// Low walls at ±wallLat: cream blocks with an ink cap, turning vermilion-and-cream round the outside of every corner.
import { INK } from '../poster/inks.js';
import { createInkBatch, shadedInkMesh } from './inkBatch.js';
import { layStrip } from './trackRibbon.js';

const HEIGHT = 1.15;
const THICK = 0.7;
const BLOCK = 3; // samples per wall block (about 6 m)
const WARN = 10; // samples of warning paint before and after a corner

// marks the samples where the wall on one side is the outside of a corner
function outsideOfCorners(track, side) {
  const flags = new Uint8Array(track.count);
  for (const corner of track.corners) {
    if (-corner.dir !== side) continue;
    let span = corner.iExit - corner.iEntry;
    if (span < 0) span += track.count;
    for (let k = -WARN; k <= span + WARN; k++) flags[(corner.iEntry + k + track.count * 2) % track.count] = 1;
  }
  return flags;
}

export function buildTrackWalls(track) {
  const batch = createInkBatch();
  for (const side of [1, -1]) {
    const warn = outsideOfCorners(track, side);
    const inner = side * track.wallLat;
    const outer = side * (track.wallLat + THICK);
    for (let i = 0; i < track.count; i++) {
      const odd = Math.floor(i / BLOCK) % 2;
      let ink = odd ? INK.cream : INK.paperDark;
      if (warn[i]) ink = odd ? INK.cream : INK.vermilion;
      layStrip(batch, track, i, inner, inner, 0, HEIGHT, ink);
      layStrip(batch, track, i, inner, outer, HEIGHT, HEIGHT, INK.ink);
      layStrip(batch, track, i, outer, outer, HEIGHT, 0, ink);
    }
  }
  const mesh = shadedInkMesh(batch);
  mesh.name = 'trackWalls';
  return mesh;
}
