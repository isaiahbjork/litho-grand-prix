// Sun showers: a race that starts dry and gets rain from a set lap, under the same sun. When it comes, grip falls
// on every surface at once and every driver re-plans where to brake for the wetter road.
import { sidewaysGrip } from '../drive/driftGrip.js';
import { speedEnvelope } from '../rivals/racingLine.js';

export const SHOWER_LAP = 2;

export function planWeather(race, weather) {
  race.weatherPlan = weather || 'dry';
  race.weather = race.weatherPlan === 'rain' ? 'rain' : 'dry';
  race.showerLap = SHOWER_LAP;
}

// every car's braking points, worked out again for the grip the road has now
export function replanBraking(race) {
  for (const car of race.cars) {
    car.envelope = speedEnvelope(race.track, sidewaysGrip(car, race), car.perf.brake * (0.78 + 0.2 * car.nerve));
  }
}

export function stepShowers(race) {
  if (race.weatherPlan !== 'showers' || race.weather === 'rain') return;
  const leader = race.order[0];
  if (leader && leader.lapsDone >= race.showerLap - 1) {
    race.weather = 'rain';
    race.rainSince = race.time;
    replanBraking(race);
    race.events.push({ type: 'shower', t: race.time, lap: race.showerLap });
  }
}
