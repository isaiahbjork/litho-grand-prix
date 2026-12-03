// The signature sky: a huge sun disc low on a flat sea, its rays fanning across the whole sky. It follows the camera.
import * as THREE from 'three';
import { INK, trackInks } from '../poster/inks.js';
import { createInkBatch } from './inkBatch.js';
import { mixInk, inkLightness } from './inkMix.js';

const R = 300; // radius of the sky wall round the camera (it is drawn first, behind everything)
const SEA_TOP = 0.046 * R; // the sea's horizon stands 2.6 degrees above eye level so it reads as a band
const SUN_Y = SEA_TOP + 0.035 * R;
const SUN_R = 0.2 * R; // about 11 degrees: the sun fills half the height of the sky
const RAYS = 24;
const RAY_REACH = 2.4 * R;
const RAY_STEPS = 12;
const SUN_SIDE = 0.2; // the sun sits a little left of dead ahead, beside the road's vanishing point
const MAX_LAG = 0.4; // radians the sun may trail the view in a corner before it is pulled along

// a point on the sky wall: u metres round the wall from straight ahead (+ = left), v metres above eye level
function wall(u, v) {
  const a = u / R;
  return [Math.sin(a) * R, v, Math.cos(a) * R];
}

function ray(r, a) {
  return wall(r * Math.cos(a), SUN_Y + r * Math.sin(a));
}

function paintRays(batch, rayInks) {
  const from = -0.16;
  const sweep = Math.PI + 0.32;
  for (let k = 0; k < RAYS; k++) {
    const a0 = from + (sweep * k) / RAYS;
    const a1 = from + (sweep * (k + 1)) / RAYS;
    const ink = rayInks[k % rayInks.length];
    for (let j = 0; j < RAY_STEPS; j++) {
      const r0 = (RAY_REACH * j) / RAY_STEPS;
      const r1 = (RAY_REACH * (j + 1)) / RAY_STEPS;
      batch.quad(ray(r0, a0), ray(r1, a0), ray(r1, a1), ray(r0, a1), ink);
    }
  }
}

function paintDisc(batch, radius, ink) {
  const sides = 48;
  for (let k = 0; k < sides; k++) {
    const a0 = (k / sides) * Math.PI * 2;
    const a1 = ((k + 1) / sides) * Math.PI * 2;
    batch.tri(ray(0, 0), ray(radius, a0), ray(radius, a1), ink);
  }
}

function paintBar(batch, u, v, halfWidth, thick, ink) {
  batch.quad(wall(u - halfWidth, v), wall(u + halfWidth, v), wall(u + halfWidth, v + thick), wall(u - halfWidth, v + thick), ink);
}

function paintSea(batch, seaInk, sunInk) {
  const steps = 40;
  const du = (RAY_REACH * 2) / steps;
  for (let k = 0; k < steps; k++) {
    const u0 = -RAY_REACH + k * du;
    batch.quad(wall(u0, -0.35 * R), wall(u0 + du, -0.35 * R), wall(u0 + du, SEA_TOP), wall(u0, SEA_TOP), seaInk);
  }
  // poster wave lines: three rows of cream dashes
  const rows = [0.74, 0.46, 0.16];
  for (let row = 0; row < rows.length; row++) {
    for (let u = -RAY_REACH + row * 0.07 * R; u < RAY_REACH; u += 0.21 * R) {
      paintBar(batch, u, SEA_TOP * rows[row], 0.04 * R, SEA_TOP * 0.07, INK.cream);
    }
  }
  // the sun's path on the water
  paintBar(batch, 0, SEA_TOP * 0.84, SUN_R * 0.8, SEA_TOP * 0.11, sunInk);
  paintBar(batch, 0, SEA_TOP * 0.58, SUN_R * 0.52, SEA_TOP * 0.11, sunInk);
  paintBar(batch, 0, SEA_TOP * 0.32, SUN_R * 0.27, SEA_TOP * 0.11, sunInk);
}

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function buildPosterSky(track) {
  const inks = trackInks(track);
  const pale = inkLightness(inks.sky) > 0.8;
  const rayInks = [
    inks.sky,
    pale ? mixInk(inks.sky, INK.rose, 0.5) : mixInk(inks.sky, INK.cream, 0.66),
    inks.sky,
    pale ? mixInk(inks.sky, INK.mustard, 0.45) : mixInk(inks.sky, inks.sun, 0.42),
  ];
  const sunPale = inkLightness(inks.sun) > 0.9;
  const batch = createInkBatch();
  // painted back to front in one draw call: rays, the sun's halo, the sun, then the sea across its foot
  paintRays(batch, rayInks);
  paintDisc(batch, SUN_R * 1.13, sunPale ? INK.mustard : INK.cream);
  paintDisc(batch, SUN_R, inks.sun);
  paintSea(batch, inks.far, sunPale ? INK.cream : inks.sun);

  const material = new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.DoubleSide, depthTest: false, depthWrite: false, fog: false,
  });
  const mesh = new THREE.Mesh(batch.geometry(), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  const group = new THREE.Group();
  group.name = 'posterSky';
  group.add(mesh);

  const view = new THREE.Vector3();
  let yaw = 0;
  let started = false;
  return {
    group,
    // keeps the sunburst in front of whichever camera is looking; it trails a little in corners so turning shows
    update(camera, dt) {
      camera.getWorldDirection(view);
      const want = Math.atan2(view.x, view.z) + SUN_SIDE;
      if (!started) { yaw = want; started = true; }
      yaw += wrapAngle(want - yaw) * (1 - Math.exp(-(dt || 0) * 2.5));
      const lag = wrapAngle(want - yaw);
      if (lag > MAX_LAG) yaw = want - MAX_LAG;
      else if (lag < -MAX_LAG) yaw = want + MAX_LAG;
      group.rotation.y = yaw;
      group.position.setFromMatrixPosition(camera.matrixWorld);
    },
  };
}
