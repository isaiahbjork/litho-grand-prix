// Grandstands by the line: stepped tiers under striped awnings, bunting along the front, and an instanced crowd.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';
import { createInkBatch, shadedInkMesh } from './inkBatch.js';

const BAY = 12; // metres of stand per bay; bays follow the road so a curving "straight" still fits
const TIERS = 5;
const TIER_DEPTH = 1.8;
const TIER_RISE = 0.95;
const SETBACK = 3; // metres from the wall to the first tier
const SEAT = 0.85; // metres of bench per spectator
const CROWD_INKS = [INK.vermilion, INK.cream, INK.mustard, INK.teal, INK.sea, INK.ink, INK.rose, INK.paper];
// where the stands run: [side, first s, last s]; +1 is the left of the road
export const STAND_RUNS = [[1, -12, 108], [-1, -48, 72]];
export const STAND_DEPTH = SETBACK + TIERS * TIER_DEPTH + 2;

function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildBay(batch, track, side, s, bayNumber) {
  const mid = s + BAY / 2;
  const base = track.wallLat + SETBACK;
  for (let j = 0; j < TIERS; j++) {
    const p = track.posAt(mid, side * (base + (j + 0.5) * TIER_DEPTH));
    batch.box(p.x, 0, p.z, TIER_DEPTH, (j + 1) * TIER_RISE, BAY + 0.3, j % 2 ? INK.paperDark : INK.cream, p.heading);
  }
  const back = track.posAt(mid, side * (base + TIERS * TIER_DEPTH + 0.3));
  batch.box(back.x, 0, back.z, 0.6, 9.2, BAY + 0.3, INK.ink, back.heading);
  // the awning: one bay vermilion, the next cream
  const roof = track.posAt(mid, side * (base + TIERS * TIER_DEPTH * 0.5 + 0.6));
  batch.box(roof.x, 8.6, roof.z, TIERS * TIER_DEPTH + 1.6, 0.5, BAY + 0.3, bayNumber % 2 ? INK.cream : INK.vermilion, roof.heading);
  const prop = track.posAt(s, side * (base - 0.2));
  batch.box(prop.x, 0, prop.z, 0.3, 8.6, 0.3, INK.ink, prop.heading);
}

// a string of pennants along the front of a stand, sagging between its poles
function buildBunting(batch, track, side, from, to) {
  const lat = side * (track.wallLat + 1.4);
  const inks = [INK.vermilion, INK.mustard, INK.cream, INK.teal];
  let n = 0;
  for (let s = from; s < to; s += 1.5) {
    const sag = 5.6 - 0.9 * Math.sin((((s - from) % BAY) / BAY) * Math.PI);
    const a = track.posAt(s, lat);
    const b = track.posAt(s + 1.3, lat);
    const c = track.posAt(s + 0.65, lat);
    batch.tri([a.x, sag, a.z], [b.x, sag, b.z], [c.x, sag - 1.25, c.z], inks[n++ % inks.length]);
  }
  for (let s = from; s <= to + 0.1; s += BAY) {
    const p = track.posAt(s, lat);
    batch.box(p.x, 0, p.z, 0.2, 5.7, 0.2, INK.ink, p.heading);
  }
}

export function buildGrandstands(track) {
  const group = new THREE.Group();
  group.name = 'grandstands';
  const batch = createInkBatch();
  const seats = [];
  const random = seededRandom(track.count * 31 + 7);
  for (const [side, from, to] of STAND_RUNS) {
    let bayNumber = 0;
    for (let s = from; s < to - 0.1; s += BAY) {
      buildBay(batch, track, side, s, bayNumber++);
      for (let j = 0; j < TIERS; j++) {
        for (let along = 0.5; along < BAY; along += SEAT) {
          if (random() < 0.12) continue;
          const p = track.posAt(s + along, side * (track.wallLat + SETBACK + (j + 0.5) * TIER_DEPTH));
          seats.push(p.x, (j + 1) * TIER_RISE + 0.42 + random() * 0.12, p.z, p.heading);
        }
      }
    }
    buildBunting(batch, track, side, from, to);
  }
  group.add(shadedInkMesh(batch));

  // the crowd: one instanced block per spectator, each in a random ink
  const crowd = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.6, 0.85, 0.55),
    new THREE.MeshLambertMaterial({ flatShading: true }),
    seats.length / 4,
  );
  const m = new THREE.Matrix4();
  const colour = new THREE.Color();
  for (let k = 0; k < seats.length / 4; k++) {
    m.makeRotationY(seats[k * 4 + 3]);
    m.setPosition(seats[k * 4], seats[k * 4 + 1], seats[k * 4 + 2]);
    crowd.setMatrixAt(k, m);
    crowd.setColorAt(k, colour.set(CROWD_INKS[Math.floor(random() * CROWD_INKS.length)]));
  }
  crowd.name = 'crowd';
  group.add(crowd);
  return group;
}
