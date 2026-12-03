// Composes the whole circuit scenery for one track: ground, road, kerbs, boards, walls, finish, stands, trees, landmark, sky.
import * as THREE from 'three';
import { buildGrassVerge } from './grassVerge.js';
import { buildRoadRibbon } from './roadRibbon.js';
import { buildKerbStripes } from './kerbStripes.js';
import { buildBrakeBoards } from './brakeBoards.js';
import { buildTrackWalls } from './trackWalls.js';
import { buildFinishGantry } from './finishGantry.js';
import { buildGrandstands } from './grandstands.js';
import { buildRoadsideTrees } from './roadsideTrees.js';
import { landmarkSite } from './landmarks/landmarkSite.js';
import { buildLandmark } from './landmarks/pickLandmark.js';
import { buildHillBands } from './hillBands.js';
import { buildPosterSky } from './posterSky.js';
import { addPosterLights } from './lights.js';

// opts.landmark overrides the track's own landmark; opts.lights = false leaves the shared lights out
export function buildWorld(track, opts = {}) {
  const group = new THREE.Group();
  group.name = `world:${track.id}`;

  const sky = buildPosterSky(track);
  const gantry = buildFinishGantry(track);
  const site = landmarkSite(track);
  group.add(
    sky.group,
    buildHillBands(track),
    buildGrassVerge(track),
    buildRoadRibbon(track),
    buildKerbStripes(track),
    buildBrakeBoards(track),
    buildTrackWalls(track),
    gantry.group,
    buildGrandstands(track),
    buildRoadsideTrees(track, [site]),
    buildLandmark(opts.landmark || track.landmark, site),
  );
  if (opts.lights !== false) addPosterLights(group);

  const world = {
    group,
    landmarkSite: site,
    // call once a frame, after the camera has been placed
    update(race, dt, camera) {
      if (race && typeof race.lights === 'number') gantry.setLights(race.lights);
      gantry.update(dt || 0);
      if (camera) sky.update(camera, dt || 0);
    },
    // n of the five start lamps lit red; 0 after they were lit flashes "go" and goes dark
    setLights(n) {
      gantry.setLights(n);
    },
    dispose() {
      group.traverse((thing) => {
        if (thing.geometry) thing.geometry.dispose();
        const materials = Array.isArray(thing.material) ? thing.material : thing.material ? [thing.material] : [];
        for (const material of materials) {
          if (material.map) material.map.dispose();
          material.dispose();
        }
      });
      group.removeFromParent();
    },
  };
  return world;
}
