// A fixed pool of flat ink particles in one InstancedMesh: puffs that swell, shards that fly, squares that tumble.
import * as THREE from 'three';

const STRIDE = 12; // x y z  vx vy vz  age life  size0 size1  seed spin
const mat4 = new THREE.Matrix4();
const quat = new THREE.Quaternion();
const euler = new THREE.Euler();
const pos = new THREE.Vector3();
const scl = new THREE.Vector3();
const tint = new THREE.Color();

export function createInkPool(scene, { cap, geometry, mode = 'puff', gravity = 0, drag = 0, tones = false, squash = 1 }) {
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, vertexColors: tones });
  const mesh = new THREE.InstancedMesh(geometry, material, cap);
  mesh.frustumCulled = false;
  mesh.name = 'feel:' + mode;
  const f = new Float32Array(cap * STRIDE);
  mat4.makeScale(0, 0, 0);
  for (let i = 0; i < cap; i++) {
    mesh.setMatrixAt(i, mat4);
    mesh.setColorAt(i, tint.set('#ffffff'));
  }
  scene.add(mesh);
  let next = 0;
  let seed = 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  // size0 → size1 over the life (puff radius / shard width → length / square side)
  function emit(x, y, z, vx, vy, vz, life, size0, size1, hex) {
    const o = next * STRIDE;
    f[o] = x; f[o + 1] = y; f[o + 2] = z;
    f[o + 3] = vx; f[o + 4] = vy; f[o + 5] = vz;
    f[o + 6] = 0; f[o + 7] = life; f[o + 8] = size0; f[o + 9] = size1;
    f[o + 10] = rand() * 6.283; f[o + 11] = (rand() - 0.5) * 14;
    mesh.setColorAt(next, tint.set(hex));
    mesh.instanceColor.needsUpdate = true;
    next = (next + 1) % cap;
  }

  function update(dt, camera) {
    const m = mat4.elements;
    const slow = Math.max(0, 1 - drag * dt);
    for (let i = 0; i < cap; i++) {
      const o = i * STRIDE;
      const life = f[o + 7];
      if (life <= 0) continue;
      const age = (f[o + 6] += dt);
      if (age >= life) {
        f[o + 7] = 0;
        mat4.makeScale(0, 0, 0);
        mesh.setMatrixAt(i, mat4);
        continue;
      }
      f[o + 4] -= gravity * dt;
      f[o + 3] *= slow; f[o + 4] *= slow; f[o + 5] *= slow;
      const x = (f[o] += f[o + 3] * dt);
      let y = (f[o + 1] += f[o + 4] * dt);
      const z = (f[o + 2] += f[o + 5] * dt);
      const k = age / life;
      const out = k > 0.72 ? (1 - k) / 0.28 : 1; // flat inks do not fade: they shrink away
      if (mode === 'shard') {
        if (y < 0.05) { y = f[o + 1] = 0.05; f[o + 4] *= -0.35; }
        let dx = f[o + 3], dy = f[o + 4], dz = f[o + 5];
        const dl = Math.hypot(dx, dy, dz) || 1;
        dx /= dl; dy /= dl; dz /= dl;
        const ex = camera.position.x - x, ey = camera.position.y - y, ez = camera.position.z - z;
        let sx = dy * ez - dz * ey, sy = dz * ex - dx * ez, sz = dx * ey - dy * ex;
        const sl = Math.hypot(sx, sy, sz) || 1;
        sx /= sl; sy /= sl; sz /= sl;
        const len = f[o + 9] * out, wid = f[o + 8] * out;
        m[0] = dx * len; m[1] = dy * len; m[2] = dz * len; m[3] = 0;
        m[4] = sx * wid; m[5] = sy * wid; m[6] = sz * wid; m[7] = 0;
        m[8] = dy * sz - dz * sy; m[9] = dz * sx - dx * sz; m[10] = dx * sy - dy * sx; m[11] = 0;
        m[12] = x; m[13] = y; m[14] = z; m[15] = 1;
      } else {
        const size = (f[o + 8] + (f[o + 9] - f[o + 8]) * Math.sqrt(k)) * out;
        if (mode === 'tumble') {
          if (y < 0.06) { y = f[o + 1] = 0.06; f[o + 3] = f[o + 4] = f[o + 5] = 0; f[o + 11] = 0; }
          euler.set(f[o + 10] + f[o + 11] * age, f[o + 10] * 1.7 + f[o + 11] * 0.6 * age, 0);
        } else {
          euler.set(0, f[o + 10], 0);
        }
        mat4.compose(pos.set(x, y, z), quat.setFromEuler(euler), scl.set(size, size * squash, size));
      }
      mesh.setMatrixAt(i, mat4);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    scene.remove(mesh);
    geometry.dispose();
    material.dispose();
    mesh.dispose();
  }

  return { mesh, emit, update, rand, dispose };
}
