// The chase camera: behind and above the player, a view that widens with speed and hangs wide when the tail steps out.
import * as THREE from 'three';

const BACK = 7.5; // metres behind the car
const UP = 3.2; // metres above the road
const AHEAD = 9; // looks at a point this far in front of the car
const FOV_SLOW = 58;
const FOV_FAST = 72;
const FAST_KMH = 200;
const HORIZON = 0.38; // the horizon sits this far down the frame, so every shot keeps lots of circuit in view
const SWING = 0.7; // how much of the slide angle the camera keeps (it stays behind the direction of travel)

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function createChaseCamera(camera) {
  camera.near = 0.5;
  camera.far = 4000;
  const shake = { x: 0, y: 0 };
  const look = new THREE.Vector3();
  let yaw = 0;
  let fov = FOV_SLOW;
  let lastX = 0;
  let lastZ = 0;
  let placed = false;

  function place(car) {
    const sin = Math.sin(yaw);
    const cos = Math.cos(yaw);
    const drop = (BACK + AHEAD) * (1 - 2 * HORIZON) * Math.tan((fov * Math.PI) / 360);
    // shake.x slides the camera along its own right-hand side, which is (-cos, 0, sin)
    camera.position.set(car.x - sin * BACK - cos * shake.x, UP + shake.y, car.z - cos * BACK + sin * shake.x);
    look.set(car.x + sin * AHEAD, UP - drop, car.z + cos * AHEAD);
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.lookAt(look);
  }

  const chase = {
    shake,
    // jump straight behind the car (race start, restart, track change)
    snap(car) {
      if (!car) return;
      yaw = car.heading;
      fov = FOV_SLOW;
      lastX = car.x;
      lastZ = car.z;
      placed = true;
      place(car);
    },
    update(car, dt, race) {
      if (!car) return;
      const dx = car.x - lastX;
      const dz = car.z - lastZ;
      if (!placed || dx * dx + dz * dz > 900) return chase.snap(car);
      lastX = car.x;
      lastZ = car.z;
      // the slide angle: where the car is really going against where its nose points
      let slide = 0;
      if (dt > 0 && dx * dx + dz * dz > 9 * dt * dt) {
        slide = wrapAngle(Math.atan2(dx, dz) - car.heading);
        if (Math.abs(slide) > 1.2) slide = 0;
      }
      const want = car.heading + slide * SWING;
      yaw += wrapAngle(want - yaw) * (1 - Math.exp(-dt * 6));
      const pace = Math.min(1, Math.max(0, (car.kmh || 0) / FAST_KMH));
      const wantFov = FOV_SLOW + (FOV_FAST - FOV_SLOW) * pace * pace * (3 - 2 * pace);
      fov += (wantFov - fov) * (1 - Math.exp(-dt * 3));
      place(car);
    },
  };
  return chase;
}
