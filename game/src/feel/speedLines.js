// Poster speed streaks: tapering cream and ink lines streaming past the road edges and off every fast car's tail.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';
import { lanceGeometry } from './inkShapes.js';

const EDGE = 84; // streaks streaming past the player
const TAIL = 5; // streaks per car tail
const MAX_CARS = 12;
const AHEAD = 100; // metres of road ahead of the player that carries streaks
const BEHIND = -3; // a streak is dealt again once the player is this close to its head
const TAIL_LAT = [-0.95, 0.95, -0.5, 0.5, 0];
const TAIL_Y = [0.5, 0.5, 0.95, 0.95, 1.3];
const TAIL_INK = [INK.cream, INK.cream, INK.paperDark, INK.paperDark, INK.cream];
const mat4 = new THREE.Matrix4();
const tint = new THREE.Color();

export function createSpeedLines(scene, track) {
  const geometry = lanceGeometry();
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const total = EDGE + MAX_CARS * TAIL;
  const mesh = new THREE.InstancedMesh(geometry, material, total);
  mesh.frustumCulled = false;
  mesh.name = 'feel:speedLines';
  const off = new Float32Array(EDGE); // metres ahead of the player
  const lat = new Float32Array(EDGE);
  const high = new Float32Array(EDGE);
  const long = new Float32Array(EDGE);
  const wide = new Float32Array(EDGE);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  let clock = 0;

  function deal(i, fresh) {
    off[i] = fresh ? -BEHIND + rand() * (AHEAD + BEHIND) : AHEAD - rand() * 18;
    const side = rand() < 0.5 ? -1 : 1;
    const overRoad = i % 3 === 0;
    lat[i] = overRoad ? side * (1.9 + rand() * (track.halfWidth - 2.2)) : side * (track.halfWidth + 0.4 + rand() * 5);
    high[i] = overRoad ? 0.14 + rand() * 0.3 : 0.45 + rand() * 2.6;
    long[i] = 0.6 + rand() * 0.9;
    wide[i] = overRoad ? 0.1 + rand() * 0.08 : 0.16 + rand() * 0.2;
    mesh.setColorAt(i, tint.set(overRoad || i % 3 === 1 ? INK.cream : INK.ink));
  }
  for (let i = 0; i < total; i++) mesh.setColorAt(i, tint.set(TAIL_INK[(i - EDGE + TAIL * MAX_CARS) % TAIL]));
  for (let i = 0; i < EDGE; i++) deal(i, true);
  mat4.makeScale(0, 0, 0);
  for (let i = 0; i < total; i++) mesh.setMatrixAt(i, mat4);
  scene.add(mesh);

  // head at (x, y, z), pointing along the unit (dx, 0, dz), turned about its length to face the camera
  function place(i, x, y, z, dx, dz, len, wid, camera) {
    const m = mat4.elements;
    const ex = camera.position.x - x, ey = camera.position.y - y, ez = camera.position.z - z;
    let sx = -dz * ey, sy = dz * ex - dx * ez, sz = dx * ey;
    const sl = Math.hypot(sx, sy, sz) || 1;
    sx /= sl; sy /= sl; sz /= sl;
    m[0] = dx * len; m[1] = 0; m[2] = dz * len; m[3] = 0;
    m[4] = sx * wid; m[5] = sy * wid; m[6] = sz * wid; m[7] = 0;
    m[8] = -dz * sy; m[9] = dz * sx - dx * sz; m[10] = dx * sy; m[11] = 0;
    m[12] = x; m[13] = y; m[14] = z; m[15] = 1;
    mesh.setMatrixAt(i, mat4);
  }
  function hide(i) {
    mat4.makeScale(0, 0, 0);
    mesh.setMatrixAt(i, mat4);
  }

  function update(race, dt, camera) {
    clock += dt;
    const player = race.player || race.cars[0];
    const fast = Math.min(1, Math.max(0, (player.kmh - 90) / 80));
    const wild = Math.min(1, Math.max(0, (player.kmh - 170) / 40));
    const active = player.kmh > 90 ? Math.round(EDGE * (0.3 + 0.7 * fast)) : 0;
    for (let i = 0; i < EDGE; i++) {
      off[i] -= player.speed * dt * 0.85;
      if (off[i] < -BEHIND) deal(i, false);
      if (i >= active) { hide(i); continue; }
      if (high[i] < 0.5 && off[i] < 3) { hide(i); continue; } // road-level streaks stay ahead of the car, never under the lens
      const d = track.wrap(player.s + off[i]) / track.step;
      const k = Math.floor(d) % track.count;
      const along = (d - Math.floor(d)) * track.step;
      let side = lat[i];
      if (high[i] < 0.5 && Math.abs(side - player.lat) < 1.7) side += side > player.lat ? 1.7 : -1.7;
      const x = track.px[k] + track.tx[k] * along + track.nx[k] * side;
      const z = track.pz[k] + track.tz[k] * along + track.nz[k] * side;
      // streaks close to the camera are kept short and fine so they frame the road instead of covering it
      const near = Math.min(1, 0.3 + Math.max(0, off[i]) / 45);
      place(i, x, high[i], z, track.tx[k], track.tz[k], (3 + 10 * fast + 9 * wild) * long[i] * near, wide[i] * (1 + 0.4 * wild) * near, camera);
    }
    const cars = race.cars;
    for (let c = 0; c < MAX_CARS; c++) {
      const car = cars[c];
      const quick = car ? Math.min(1, Math.max(0, (car.kmh - 90) / 80)) : 0;
      const n = car && car.kmh > 90 ? 3 + Math.round(2 * quick) : 0;
      const fx = car ? Math.sin(car.heading) : 0;
      const fz = car ? Math.cos(car.heading) : 1;
      const going = car ? car.heading - (car.slip || 0) : 0; // the streaks lie along the way the car is travelling
      const gx = Math.sin(going), gz = Math.cos(going);
      for (let j = 0; j < TAIL; j++) {
        const i = EDGE + c * TAIL + j;
        if (j >= n) { hide(i); continue; }
        const flick = 0.78 + 0.22 * Math.sin(clock * 11 + j * 2.1 + c * 1.3);
        let len = (2.2 + 4.5 * quick + 4 * Math.max(0, (car.kmh - 170) / 40)) * flick;
        if (car === player) len = Math.min(len, 1.7 + j * 0.25); // the chase camera sits 7.5 m back: taper well before it
        const x = car.x - fx * 2.0 + fz * TAIL_LAT[j];
        const z = car.z - fz * 2.0 - fx * TAIL_LAT[j];
        place(i, x, TAIL_Y[j], z, gx, gz, len, car === player ? 0.07 + 0.03 * quick : 0.13 + 0.05 * quick, camera);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  }

  function dispose() {
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
    mesh.dispose();
  }

  return { mesh, update, dispose };
}
