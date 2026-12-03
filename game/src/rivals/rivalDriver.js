// A rival's hands and feet: steer for a point ahead on the racing line, brake to the speed the next corner allows.
import { clamp, wrapAngle, TIDY_STEER } from '../drive/carPhysics.js';
import { packPace } from './packPacing.js';
import { chooseLane } from './overtakeLanes.js';

export function driveRival(car, race, dt, out) {
  const track = race.track;
  const pace = packPace(car, race);
  car.paceTop = car.autopilot ? 1 : pace;
  const i = car.nearIndex;
  const look = clamp(car.speed * 0.32, 6, 20);
  const iAhead = (i + Math.round(look / track.step)) % track.count;
  car.lineLatNow = car.line[iAhead];
  chooseLane(car, race, dt);
  const room = track.halfWidth - 1.5;
  const targetLat = clamp(car.line[iAhead] + car.lane, -room, room);
  const p = track.posAt(car.s + look, targetLat);
  const want = Math.atan2(p.x - car.x, p.z - car.z);
  out.steer = clamp(wrapAngle(want - car.heading) * 2.6, -TIDY_STEER, TIDY_STEER);

  const iSoon = (i + 1 + Math.round((car.speed * 0.12) / track.step)) % track.count;
  const brave = pace > 1 ? 1 + (pace - 1) * 0.3 : pace;
  let target = car.envelope[iSoon] * car.skill * brave;
  if (car.blocker && car.blockerGap < 6 && Math.abs(car.blocker.lat - car.lat) < 1.9) target = Math.min(target, car.blocker.speed - 0.5);
  if (car.speed > target + 0.6) {
    out.brake = clamp((car.speed - target) / 5, 0.3, 1);
    out.throttle = 0;
  } else {
    out.brake = 0;
    out.throttle = clamp((target - car.speed) / 3 + 0.3, 0, 1);
  }
  out.handbrake = false;
  return out;
}
