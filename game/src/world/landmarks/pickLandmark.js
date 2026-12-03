// Picks the circuit's landmark by name, builds it as one mesh and stands it on its plot (lighthouse if unknown).
import { createInkBatch, shadedInkMesh } from '../inkBatch.js';
import { buildLighthouse } from './lighthouse.js';
import { buildWindmill } from './windmill.js';
import { buildGasometer } from './gasometer.js';
import { buildViaduct } from './viaduct.js';
import { buildClockTower } from './clockTower.js';
import { buildFerrisWheel } from './ferrisWheel.js';
import { buildAirship } from './airship.js';
import { buildCathedral } from './cathedral.js';
import { buildHarbourCrane } from './harbourCrane.js';
import { buildWaterTower } from './waterTower.js';
import { buildObelisk } from './obelisk.js';
import { buildBandstand } from './bandstand.js';

const BUILDERS = {
  lighthouse: buildLighthouse, windmill: buildWindmill, gasometer: buildGasometer, viaduct: buildViaduct,
  clocktower: buildClockTower, ferriswheel: buildFerrisWheel, airship: buildAirship, cathedral: buildCathedral,
  harbourcrane: buildHarbourCrane, watertower: buildWaterTower, obelisk: buildObelisk, bandstand: buildBandstand,
};

export const LANDMARK_NAMES = Object.keys(BUILDERS);

// name is forgiving: 'clockTower', 'clock tower' and 'clock-tower' all find the clock tower
export function buildLandmark(name, site) {
  const key = String(name || '').toLowerCase().replace(/[^a-z]/g, '');
  const batch = createInkBatch();
  (BUILDERS[key] || buildLighthouse)(batch);
  const mesh = shadedInkMesh(batch);
  mesh.name = `landmark:${BUILDERS[key] ? key : 'lighthouse'}`;
  mesh.position.set(site.x, 0, site.z);
  mesh.rotation.y = site.heading;
  return mesh;
}
