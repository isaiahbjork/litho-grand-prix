// One car, one step: wheel and pedals in; speed, heading and slide out.
import { sidewaysGrip, driftKick } from './driftGrip.js';
import { grassDrag } from './grassDrag.js';
import { wearTyres } from './tyreWear.js';

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const wrapAngle = (a) => {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
};

// Full lock asks the tyres for this much more than they can give; a held key stops just short of it.
export const LOCK_OVER_GRIP = 1.18;
export const TIDY_STEER = 0.84;

export function stepCar(car, input, dt, race) {
  const perf = car.perf;
  car.steer += clamp(input.steer - car.steer, -dt * 5.5, dt * 5.5);
  car.throttle = input.throttle;
  car.brake = input.brake;
  car.handbrake = !!input.handbrake;

  const v = car.speed;
  const fwd = Math.max(Math.abs(v), 7);
  const grip = sidewaysGrip(car, race);

  // the drift: kicked by the handbrake, by braking hard with lock on, or by asking for more than the tyres have
  const kicked = driftKick(car, grip, fwd);
  const holding = Math.abs(car.steer) > 0.3 && car.driftAmount > 0.15 && car.throttle > 0.2 && v > 9;
  const driftTarget = kicked ? 1 : holding ? car.driftAmount : 0;
  car.driftAmount += clamp(driftTarget - car.driftAmount, -dt * 2.2, dt * 3.6);
  car.drifting = car.driftAmount > 0.3 && v > 8;

  // the body turns with the wheel (faster once the tail is out) and straightens itself when you ease off
  const lock = Math.min(2.4, (grip * LOCK_OVER_GRIP) / fwd);
  let yaw = car.steer * lock * (1 + 0.9 * car.driftAmount * perf.drift) * (v < 0 ? -1 : 1);
  yaw -= car.slip * (2.6 - 1.9 * car.driftAmount);
  car.heading = wrapAngle(car.heading + yaw * dt);

  // the path follows the body only as fast as the tyres allow: the difference is the slide you see
  const pathGrip = grip * (1 + 0.15 * car.driftAmount);
  const follow = (pathGrip / fwd) * dt;
  car.velHeading = wrapAngle(car.velHeading + clamp(wrapAngle(car.heading - car.velHeading), -follow, follow));
  car.slip = wrapAngle(car.heading - car.velHeading);

  // pedals
  const top = (car.topNow / 3.6) * (1 + 0.07 * car.tow) * car.paceTop;
  let acc = 0;
  if (v >= -0.2) {
    acc += perf.accel * car.launchBoost * (1 + 0.25 * car.tow) * car.throttle * Math.max(0, 1 - Math.pow(Math.max(v, 0) / top, 2.2));
    if (v > 0.3) acc -= car.brake * perf.brake * (race.weather !== 'dry' ? 0.85 : 1);
    else if (car.brake > 0.5 && car.throttle < 0.1) acc -= 3; // back out of trouble
  } else {
    acc += car.throttle * perf.accel + (car.brake > 0.5 ? (v > -6 ? -3 : 0) : 2.5);
  }
  if (car.throttle < 0.05 && v > 0) acc -= 0.8 + v * 0.02;
  if (v > top) acc -= (v - top) * 1.5;
  acc -= (3 + 9 * Math.abs(Math.sin(car.slip))) * car.driftAmount * (v > 6 ? 1 : 0); // a slide scrubs speed
  acc -= grassDrag(car, race);
  car.accelNow = acc;
  car.speed = v + acc * dt;
  if (Math.abs(car.speed) < 0.05 && car.throttle < 0.05 && car.brake < 0.05) car.speed = 0;

  car.x += Math.sin(car.velHeading) * car.speed * dt;
  car.z += Math.cos(car.velHeading) * car.speed * dt;
  car.kmh = Math.abs(car.speed) * 3.6;
  car.sideLoad = (yaw * v) / 9.81; // lateral g, for body roll and tyre wear
  wearTyres(car, dt, race);
}
