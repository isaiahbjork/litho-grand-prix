// Grades every corner a car takes: where it got on the brakes against the latest point it could have, whether it
// kept off the grass and the wall, and what the corner pays into the purse for it. Braking early is what pays.
import { cornerSpeed } from '../drive/driftGrip.js';
import { payPurse } from './thePurse.js';

const APPROACH = 190; // metres before turn-in where we start watching the brake pedal

// what a corner is worth: the tighter it is, the more it pays
export function cornerWorth(corner) {
  return corner.radius < 40 ? 3 : corner.radius < 80 ? 2 : 1;
}

function nextCornerIndex(track, s) {
  let best = -1;
  let bestD = Infinity;
  for (let k = 0; k < track.corners.length; k++) {
    const d = track.wrap(track.corners[k].sExit - s);
    if (d < bestD) { bestD = d; best = k; }
  }
  return best;
}

function freshWatch(k) {
  return { k, braked: -1, vApproach: 0, off: false, seen: false };
}

function grade(car, race, watch) {
  const corner = race.track.corners[watch.k];
  const vCorner = cornerSpeed(car, race, corner.radius);
  if (!watch.seen || watch.vApproach < vCorner + 4) return; // taken flat: nothing to grade
  const latest = (watch.vApproach * watch.vApproach - vCorner * vCorner) / (2 * car.perf.brake);
  const earlyM = Math.round((watch.braked < 0 ? 0 : watch.braked) - latest);
  let result = 'CLEAN';
  if (car.scrapedThisCorner) result = 'SCRAPE';
  else if (watch.off || earlyM < -8) result = 'LATE';
  else if (earlyM >= 12) result = 'EARLY';
  const pays = result === 'EARLY' ? cornerWorth(corner) + 1 : result === 'CLEAN' ? cornerWorth(corner) : 0;
  car.corner = { n: corner.n, name: corner.name, grade: result, earlyM, pays, t: race.time };
  car.cornersGraded++;
  if (result === 'EARLY') car.cornersEarly++;
  if (pays > 0) payPurse(car, pays);
  race.events.push({ type: 'corner', car, t: race.time, grade: result, pays, earlyM, name: corner.name, n: corner.n });
}

export function watchCorners(car, race) {
  const track = race.track;
  if (!track.corners.length) return;
  const k = nextCornerIndex(track, car.s);
  if (!car.watch || car.watch.k !== k) {
    if (car.watch) grade(car, race, car.watch);
    car.watch = freshWatch(k);
    car.scrapedThisCorner = false;
  }
  const corner = track.corners[k];
  const toEntry = track.wrap(corner.sEntry - car.s);
  const inside = toEntry > track.length - (track.wrap(corner.sExit - corner.sEntry) + 2);
  if (!inside && toEntry < APPROACH) {
    car.watch.seen = true;
    if (car.speed > car.watch.vApproach) car.watch.vApproach = car.speed;
    if (car.watch.braked < 0 && car.brake > 0.3) car.watch.braked = toEntry;
    car.nextCorner = corner;
    car.toCorner = toEntry;
  } else if (inside) {
    if (car.offRoad) car.watch.off = true;
    car.nextCorner = corner;
    car.toCorner = 0;
  } else {
    car.nextCorner = corner;
    car.toCorner = toEntry;
  }
}
