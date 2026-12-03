// Roadside trees: instanced cypresses, umbrella pines and palms scattered outside the walls, clear of the road.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';
import { createInkBatch, shadedInkMaterial } from './inkBatch.js';
import { mixInk } from './inkMix.js';
import { edgePoint } from './trackRibbon.js';
import { STAND_RUNS, STAND_DEPTH } from './grandstands.js';

const TRUNK = mixInk(INK.ink, INK.vermilion, 0.32);
const EVERY = 4; // one planting spot each side every 4 samples (about 8 m)
// how the planting leans for each circuit palette: [cypress, umbrella pine, palm]
const PLANTING = {
  riviera: [0.4, 0.35, 0.25], harbour: [0.2, 0.3, 0.5], orchard: [0.3, 0.7, 0],
  desert: [0.1, 0.1, 0.8], alpine: [0.85, 0.15, 0], dusk: [0.5, 0.3, 0.2],
};

function cypress() {
  const b = createInkBatch();
  b.drum(0, 0, 0, 0.4, 0.3, 1.6, TRUNK, 5);
  b.drum(0, 1.3, 0, 2.0, 0, 13, mixInk(INK.olive, INK.ink, 0.5), 7);
  return b.geometry();
}

function umbrellaPine() {
  const b = createInkBatch();
  const needles = mixInk(INK.olive, INK.ink, 0.28);
  b.drum(0, 0, 0, 0.5, 0.32, 7.6, TRUNK, 5);
  b.drum(0, 7.2, 0, 5.2, 4.6, 1.4, needles, 9);
  b.drum(0, 8.6, 0, 4.4, 1.6, 1.7, mixInk(INK.olive, INK.sage, 0.35), 9);
  return b.geometry();
}

function palm() {
  const b = createInkBatch();
  b.drum(0, 0, 0, 0.45, 0.3, 9.4, TRUNK, 5);
  const fronds = 7;
  for (let k = 0; k < fronds; k++) {
    const a = (k / fronds) * Math.PI * 2;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const ink = k % 2 ? INK.teal : mixInk(INK.teal, INK.ink, 0.35);
    b.tri([0, 9.8, 0], [cos * 2.6 - sin * 1.1, 9.5, sin * 2.6 + cos * 1.1], [cos * 5, 7.4, sin * 5], ink);
    b.tri([0, 9.8, 0], [cos * 5, 7.4, sin * 5], [cos * 2.6 + sin * 1.1, 9.5, sin * 2.6 - cos * 1.1], ink);
  }
  return b.geometry();
}

function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function inStand(track, near) {
  for (const [side, from, to] of STAND_RUNS) {
    let s = near.s;
    if (s > track.length / 2) s -= track.length;
    if (s > from - 8 && s < to + 8 && near.lat * side > 0 && Math.abs(near.lat) < track.wallLat + STAND_DEPTH + 3) return true;
  }
  return false;
}

// keepOut: [{ x, z, r }] circles where nothing may be planted (the landmark's plot)
export function buildRoadsideTrees(track, keepOut = []) {
  const random = seededRandom(track.count * 131 + 17);
  const mix = PLANTING[track.ink] || PLANTING.riviera;
  const spots = [[], [], []];
  for (let i = 0; i < track.count; i += EVERY) {
    for (const side of [1, -1]) {
      if (random() > 0.72) continue;
      const far = random();
      const p = edgePoint(track, i, side * (track.wallLat + 3.5 + far * far * 42), 0);
      const near = track.nearest(p[0], p[2]);
      if (Math.abs(near.lat) < track.wallLat + 3 || inStand(track, near)) continue;
      if (keepOut.some((plot) => Math.hypot(p[0] - plot.x, p[2] - plot.z) < plot.r)) continue;
      const pick = random();
      const kind = pick < mix[0] ? 0 : pick < mix[0] + mix[1] ? 1 : 2;
      spots[kind].push(p[0], p[2], 0.75 + random() * 0.7, random() * Math.PI * 2);
    }
  }
  const group = new THREE.Group();
  group.name = 'roadsideTrees';
  const shapes = [cypress(), umbrellaPine(), palm()];
  const m = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const where = new THREE.Vector3();
  const size = new THREE.Vector3();
  for (let kind = 0; kind < 3; kind++) {
    const list = spots[kind];
    if (!list.length) continue;
    const trees = new THREE.InstancedMesh(shapes[kind], shadedInkMaterial(), list.length / 4);
    for (let k = 0; k < list.length / 4; k++) {
      const scale = list[k * 4 + 2];
      turn.setFromAxisAngle(up, list[k * 4 + 3]);
      m.compose(where.set(list[k * 4], 0, list[k * 4 + 1]), turn, size.set(scale, scale, scale));
      trees.setMatrixAt(k, m);
    }
    trees.frustumCulled = false;
    group.add(trees);
  }
  return group;
}
