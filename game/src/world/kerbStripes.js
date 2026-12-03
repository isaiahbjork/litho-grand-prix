// Fat vermilion-and-cream kerbs on the inside and the outside of every corner.
import { INK } from '../poster/inks.js';
import { createInkBatch, flatInkMesh } from './inkBatch.js';
import { layStrip } from './trackRibbon.js';

const KERB_WIDTH = 1.9;
const KERB_Y = 0.05;
const KERB_LIP = 0.18; // the outer edge stands a little proud
const LEAD_IN = 6; // samples of kerb before turn-in and after the exit
const STRIPE = 2; // samples per stripe (about 4 m)

export function buildKerbStripes(track) {
  const batch = createInkBatch();
  const hw = track.halfWidth;
  for (const corner of track.corners) {
    let span = corner.iExit - corner.iEntry;
    if (span < 0) span += track.count;
    span += LEAD_IN * 2;
    const from = corner.iEntry - LEAD_IN;
    for (let k = 0; k < span; k++) {
      const ink = Math.floor(k / STRIPE) % 2 ? INK.cream : INK.vermilion;
      layStrip(batch, track, from + k, hw - 0.1, hw + KERB_WIDTH, KERB_Y, KERB_LIP, ink);
      layStrip(batch, track, from + k, -hw + 0.1, -hw - KERB_WIDTH, KERB_Y, KERB_LIP, ink);
    }
  }
  const mesh = flatInkMesh(batch);
  mesh.name = 'kerbStripes';
  return mesh;
}
