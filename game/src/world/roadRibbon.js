// The road itself: a dark ribbon along the centre line with cream edge lines and centre dashes.
import { INK, trackInks } from '../poster/inks.js';
import { surfaceInk } from '../drive/surfaceGrip.js';
import { createInkBatch, flatInkMesh } from './inkBatch.js';
import { layStrip } from './trackRibbon.js';

const ROAD_Y = 0.02;
const PAINT_Y = 0.04;
const EDGE_LINE = 0.45; // metres wide
const DASH_ON = 3; // samples painted (about 6 m)
const DASH_EVERY = 7; // samples per dash + gap

export function buildRoadRibbon(track) {
  const inks = trackInks(track);
  const roadInk = surfaceInk(track) || inks.road; // planks, brick, gravel and sand print in their own ink
  const batch = createInkBatch();
  const hw = track.halfWidth;
  for (let i = 0; i < track.count; i++) layStrip(batch, track, i, -hw, hw, ROAD_Y, ROAD_Y, roadInk);
  for (let i = 0; i < track.count; i++) {
    layStrip(batch, track, i, hw - 0.5 - EDGE_LINE, hw - 0.5, PAINT_Y, PAINT_Y, INK.cream);
    layStrip(batch, track, i, -hw + 0.5, -hw + 0.5 + EDGE_LINE, PAINT_Y, PAINT_Y, INK.cream);
    if (i % DASH_EVERY < DASH_ON) layStrip(batch, track, i, -0.22, 0.22, PAINT_Y, PAINT_Y, INK.cream);
  }
  const mesh = flatInkMesh(batch);
  mesh.name = 'roadRibbon';
  return mesh;
}
