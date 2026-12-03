// How much sideways grip a car has right now, and what kicks its tail out into a drift.
import { surfaceGrip } from './surfaceGrip.js';

const G = 9.81;

// metres per second squared the tyres can hold sideways: car, tyre wear, road surface, rain, grass
export function sidewaysGrip(car, race) {
  const tyres = 0.82 + 0.18 * car.tyre;
  const onGrass = car.offRoad ? 0.7 : 1;
  const cold = race.cold && car.lapsDone < 1 ? 0.9 : 1; // a cold morning: no grip till the tyres warm
  return car.perf.grip * G * tyres * surfaceGrip(race.track, race.weather) * onGrass * cold;
}

// the speed this car can carry round a corner of the given radius without sliding
export function cornerSpeed(car, race, radius) {
  return Math.sqrt(sidewaysGrip(car, race) * radius);
}

export function driftKick(car, grip, speed) {
  if (speed < 14) return false;
  if (car.handbrake && Math.abs(car.steer) > 0.2) return true;
  if (car.rival) return false; // rivals keep it tidy; only a human throws the car
  if (car.brake > 0.6 && Math.abs(car.steer) > 0.7 && speed > 16) return true; // braked too late, turned anyway
  return Math.abs(car.steer) > 0.9; // more lock than the tyres have
}
