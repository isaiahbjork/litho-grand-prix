// Lap medals: bronze, silver and gold on every layout, set against the fastest lap the car could ever turn there
// (its own grip and brakes, flat out between corners, braking at the last moment for each one).
import { speedEnvelope } from '../rivals/racingLine.js';
import { sidewaysGrip } from '../drive/driftGrip.js';

export const MEDALS = [
  { name: 'GOLD', within: 1.24 },
  { name: 'SILVER', within: 1.3 },
  { name: 'BRONZE', within: 1.38 },
];

// seconds for one perfect lap of this track in this car on this day
export function perfectLap(car, race) {
  const env = speedEnvelope(race.track, sidewaysGrip(car, race) / 0.86, car.perf.brake);
  const top = (car.topNow || car.baseTop) / 3.6;
  let t = 0;
  for (let i = 0; i < race.track.count; i++) t += race.track.step / Math.min(env[i], top);
  return t;
}

export function medalFor(car, race) {
  if (!car.bestLap) return null;
  const ratio = car.bestLap / perfectLap(car, race);
  return MEDALS.find((m) => ratio <= m.within) || null;
}

// three medals for every layout in the atlas
export function medalCount(layouts) {
  return layouts * MEDALS.length;
}
