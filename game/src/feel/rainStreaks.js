// Rain, printed the poster way: hundreds of slanted pale strokes falling through the air around the camera,
// and a spray of mist off every fast car's rear wheels. Only built for a wet race.
import * as THREE from 'three';

const DROPS = 840; // a downpour's worth; drizzle and rain draw fewer
const BOX = 34; // metres: the cube of air around the camera that holds the rain
const SPRAY_PER_CAR = 6;

const DENSITY = { drizzle: 0.4, rain: 1, downpour: 1.6 };

export function createRainStreaks(scene, carCount, kind = 'rain') {
  const geo = new THREE.PlaneGeometry(0.035, 1.5);
  const mat = new THREE.MeshBasicMaterial({ color: '#E8EEF2', transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });
  const rain = new THREE.InstancedMesh(geo, mat, DROPS);
  rain.frustumCulled = false;
  rain.count = Math.min(DROPS, Math.round(520 * (DENSITY[kind] || 1)));
  rain.renderOrder = 5;
  scene.add(rain);

  const sprayGeo = new THREE.IcosahedronGeometry(0.6, 0);
  const sprayMat = new THREE.MeshBasicMaterial({ color: '#DCE3E8', transparent: true, opacity: 0.55, depthWrite: false });
  const spray = new THREE.InstancedMesh(sprayGeo, sprayMat, carCount * SPRAY_PER_CAR);
  spray.frustumCulled = false;
  scene.add(spray);

  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const px = new Float32Array(DROPS);
  const py = new Float32Array(DROPS);
  const pz = new Float32Array(DROPS);
  for (let i = 0; i < DROPS; i++) { px[i] = (rand() - 0.5) * BOX; py[i] = rand() * 16; pz[i] = (rand() - 0.5) * BOX; }
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  const size = new THREE.Vector3();
  let clock = 0;

  function update(race, dt, camera) {
    clock += dt;
    const cx = camera.position.x;
    const cz = camera.position.z;
    const yaw = Math.atan2(camera.position.x - race.player.x, camera.position.z - race.player.z);
    e.set(0, yaw, 0.32); // slanted, and turned to face the lens
    q.setFromEuler(e);
    for (let i = 0; i < DROPS; i++) {
      py[i] -= dt * 22;
      if (py[i] < 0) py[i] += 16;
      let x = px[i] + cx;
      let z = pz[i] + cz;
      x = cx + ((((x - cx) + BOX / 2) % BOX + BOX) % BOX) - BOX / 2;
      z = cz + ((((z - cz) + BOX / 2) % BOX + BOX) % BOX) - BOX / 2;
      m.compose(v.set(x, py[i], z), q, one);
      rain.setMatrixAt(i, m);
    }
    rain.instanceMatrix.needsUpdate = true;

    // spray: a short trail of mist balls behind each car, bigger the faster it goes
    const cars = race.cars;
    for (let c = 0; c < cars.length; c++) {
      const car = cars[c];
      const fx = Math.sin(car.heading);
      const fz = Math.cos(car.heading);
      const fast = Math.min(1, Math.max(0, (car.kmh - 40) / 120));
      for (let k = 0; k < SPRAY_PER_CAR; k++) {
        const back = 2.0 + k * 1.1;
        const wob = Math.sin(clock * 9 + k * 1.7 + c) * 0.25;
        const s = fast * (0.45 + k * 0.22) * (car.isPlayer ? 0.25 : 0.8); // the player's own spray stays small: the chase camera sits in it
        m.compose(v.set(car.x - fx * back + fz * wob, 0.35 + k * 0.12, car.z - fz * back - fx * wob), q.identity(), size.set(s * 1.6, s * 0.7, s * 1.3));
        spray.setMatrixAt(c * SPRAY_PER_CAR + k, m);
      }
    }
    spray.instanceMatrix.needsUpdate = true;
  }

  function dispose() {
    scene.remove(rain, spray);
    geo.dispose(); mat.dispose(); sprayGeo.dispose(); sprayMat.dispose();
  }

  return { update, dispose };
}
