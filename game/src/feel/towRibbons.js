// Tow ribbons: two wavy cream slipstream lines from the tail of the car in front to the nose of the car it is towing.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';

const PAIRS = 6; // tows drawn at once
const LINKS = 10; // quads along one ribbon
const ROW = (LINKS + 1) * 2; // vertices in one ribbon
const REACH = 46; // metres: no tow is drawn across more road than this

export function createTowRibbons(scene) {
  const ribbons = PAIRS * 2;
  const positions = new Float32Array(ribbons * ROW * 3);
  const index = new Uint16Array(ribbons * LINKS * 6);
  for (let r = 0; r < ribbons; r++) {
    for (let k = 0; k < LINKS; k++) {
      const v = r * ROW + k * 2;
      index.set([v, v + 1, v + 2, v + 2, v + 1, v + 3], (r * LINKS + k) * 6);
    }
  }
  const geometry = new THREE.BufferGeometry();
  const attribute = new THREE.BufferAttribute(positions, 3);
  attribute.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', attribute);
  geometry.setIndex(new THREE.BufferAttribute(index, 1));
  const material = new THREE.MeshBasicMaterial({ color: INK.cream, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.name = 'feel:towRibbons';
  scene.add(mesh);
  let clock = 0;

  // the car that `car` is tucked in behind, or null
  function leaderOf(car, cars) {
    const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
    let best = null;
    let bestAhead = REACH;
    for (let i = 0; i < cars.length; i++) {
      const other = cars[i];
      if (other === car) continue;
      const dx = other.x - car.x, dz = other.z - car.z;
      const ahead = dx * fx + dz * fz;
      const across = Math.abs(dx * fz - dz * fx);
      if (ahead > 3 && ahead < bestAhead && across < 5) { best = other; bestAhead = ahead; }
    }
    return best;
  }

  function draw(r, lead, car, side, camera) {
    const lfx = Math.sin(lead.heading), lfz = Math.cos(lead.heading);
    const fx = Math.sin(car.heading), fz = Math.cos(car.heading);
    // off the leader's tail corners, down both flanks of the towed car and away past its tail: it sits in a tunnel of air
    const ax = lead.x - lfx * 2.1 + lfz * side * 0.7, az = lead.z - lfz * 2.1 - lfx * side * 0.7;
    const past = car.isPlayer ? -1.4 : 3.4; // the player's ribbons stop at its nose, clear of the chase camera's lens
    const bx = car.x - fx * past + fz * side * 1.4, bz = car.z - fz * past - fx * side * 1.4;
    const len = Math.hypot(bx - ax, bz - az) || 1;
    const ux = (bx - ax) / len, uz = (bz - az) / len;
    const half = 0.06 + 0.07 * car.tow;
    for (let k = 0; k <= LINKS; k++) {
      const t = k / LINKS;
      const belly = Math.sin(Math.PI * t);
      const wave = Math.sin(t * 9 - clock * 14 + side) * 0.2 * belly - side * 0.3 * belly;
      const x = ax + (bx - ax) * t + uz * wave;
      const z = az + (bz - az) * t - ux * wave;
      const y = 0.8 + 0.3 * belly;
      // widen the ribbon across the line of sight so it is never seen edge-on
      const ex = camera.position.x - x, ey = camera.position.y - y, ez = camera.position.z - z;
      let sx = -uz * ey, sy = uz * ex - ux * ez, sz = ux * ey;
      const sl = Math.hypot(sx, sy, sz) || 1;
      const w = (half * (0.15 + 0.85 * belly)) / sl; // drawn to a point at both ends, like a brush stroke
      sx *= w; sy *= w; sz *= w;
      const p = (r * ROW + k * 2) * 3;
      positions[p] = x + sx; positions[p + 1] = y + sy; positions[p + 2] = z + sz;
      positions[p + 3] = x - sx; positions[p + 4] = y - sy; positions[p + 5] = z - sz;
    }
  }

  function update(race, dt, camera) {
    clock += dt;
    const cars = race.cars;
    let used = 0;
    for (let c = 0; c < cars.length && used < PAIRS; c++) {
      const car = cars[c];
      if (!(car.tow > 0.3) || car.speed < 10) continue;
      const lead = car.towFrom && car.towFrom.heading !== undefined ? car.towFrom : leaderOf(car, cars);
      if (!lead) continue;
      draw(used * 2, lead, car, 1, camera);
      draw(used * 2 + 1, lead, car, -1, camera);
      used++;
    }
    positions.fill(0, used * 2 * ROW * 3);
    attribute.needsUpdate = true;
  }

  function dispose() {
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
  }

  return { mesh, update, dispose };
}
