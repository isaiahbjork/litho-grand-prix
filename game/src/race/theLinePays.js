// The finish line means something every lap: crossing it banks the purse as top speed for the rest of the race,
// counts the lap, and on the last lap stops the clock to the thousandth.
import { emptyPurse, BANK_CAP } from './thePurse.js';

export function crossTheLine(car, race, sBefore) {
  const L = race.track.length;
  const forward = sBefore > L * 0.7 && car.s < L * 0.3;
  const backward = sBefore < L * 0.3 && car.s > L * 0.7;
  if (backward) { car.lapsDone--; return; }
  if (!forward) return;
  car.lapsDone++;
  const overshoot = car.s / Math.max(car.speed, 1); // seconds since the nose actually crossed
  const crossedAt = race.time - overshoot;
  if (car.lapsDone >= 1) {
    car.lastLap = crossedAt - car.lapStartedAt;
    if (!car.bestLap || car.lastLap < car.bestLap) car.bestLap = car.lastLap;
    const carried = emptyPurse(car);
    if (carried > 0) {
      const before = car.banked;
      car.banked = Math.min(BANK_CAP, car.banked + carried);
      car.topNow = car.baseTop + car.banked;
      race.events.push({ type: 'bank', car, t: race.time, amount: car.banked - before, banked: car.banked });
    }
    race.events.push({ type: 'lap', car, t: race.time, lap: car.lapsDone, time: car.lastLap });
  }
  car.lapStartedAt = crossedAt;
  if (car.lapsDone >= race.laps && !car.finished) {
    car.finished = true;
    car.finishTime = crossedAt;
    race.finishers.push(car);
    race.events.push({ type: 'finish', car, t: race.time, place: race.finishers.length, time: crossedAt });
  }
  car.lap = Math.min(race.laps, Math.max(1, car.lapsDone + 1));
}
