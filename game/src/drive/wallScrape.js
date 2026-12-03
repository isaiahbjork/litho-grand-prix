// The walls: touch one and the car is held off it, loses speed, turns back along the road and is flagged as scraping.
import { wrapAngle } from './carPhysics.js';
import { spillPurse } from '../race/scrapeSpillsPurse.js';

const CAR_HALF_WIDTH = 0.95;

export function scrapeWalls(car, race, dt) {
  const track = race.track;
  const limit = track.wallLat - CAR_HALF_WIDTH;
  const over = Math.abs(car.lat) - limit;
  if (over > 0) {
    const side = Math.sign(car.lat); // +1 = the left wall
    const i = car.nearIndex;
    car.x -= track.nx[i] * over * side;
    car.z -= track.nz[i] * over * side;
    car.lat = limit * side;
    const along = track.heading[i];
    car.velHeading = wrapAngle(car.velHeading + wrapAngle(along - car.velHeading) * Math.min(1, 6 * dt));
    car.heading = wrapAngle(car.heading + wrapAngle(along - car.heading) * Math.min(1, 3 * dt));
    car.speed -= (4 + Math.abs(car.speed) * 0.25) * dt * Math.sign(car.speed) * car.perf.scrapeLoss;
    if (!car.scraping && Math.abs(car.speed) > 8) spillPurse(car, race);
    car.scraping = side;
    car.scrapeClock = 0.22;
    car.scrapedThisCorner = true;
  } else if (car.scraping) {
    car.scrapeClock -= dt;
    if (car.scrapeClock <= 0) car.scraping = 0;
  }
}
