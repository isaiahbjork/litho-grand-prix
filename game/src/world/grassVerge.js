// The ground plate and the mown verge: banded grass between the road edge and the wall, so speed shows at the roadside.
import * as THREE from 'three';
import { trackInks } from '../poster/inks.js';
import { createInkBatch, flatInkMesh } from './inkBatch.js';
import { mixInk } from './inkMix.js';
import { layStrip } from './trackRibbon.js';

const GROUND_SIZE = 7000;
const BAND = 5; // samples per mown band (about 10 m)

export function buildGrassVerge(track) {
  const inks = trackInks(track);
  const group = new THREE.Group();
  group.name = 'grassVerge';

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(GROUND_SIZE, GROUND_SIZE),
    new THREE.MeshBasicMaterial({ color: inks.ground }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(track.bounds.cx, -0.1, track.bounds.cz);
  group.add(ground);

  const batch = createInkBatch();
  const light = inks.verge;
  const dark = mixInk(inks.verge, inks.ground, 0.75);
  const hw = track.halfWidth;
  const out = track.wallLat + 0.4;
  for (let i = 0; i < track.count; i++) {
    const ink = Math.floor(i / BAND) % 2 ? light : dark;
    layStrip(batch, track, i, hw, out, 0, 0, ink);
    layStrip(batch, track, i, -out, -hw, 0, 0, ink);
  }
  group.add(flatInkMesh(batch));
  return group;
}
