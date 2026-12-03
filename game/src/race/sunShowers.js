// The weather: eight kinds, planned at the start. Drizzle, rain and downpour wet the road from the off; a sun shower
// brings rain in on lap 2; a heatwave wears tyres twice as fast; a crosswind pushes light cars wide; a cold morning
// leaves the tyres short of grip until the first lap is done. When it changes, every driver re-plans where to brake.
import { sidewaysGrip } from '../drive/driftGrip.js';
import { speedEnvelope } from '../rivals/racingLine.js';

export const SHOWER_LAP = 2;
export const WEATHERS = ['dry', 'drizzle', 'rain', 'downpour', 'showers', 'heatwave', 'crosswind', 'cold'];
const WET_FROM_THE_OFF = ['drizzle', 'rain', 'downpour'];

export function planWeather(race, weather) {
  race.weatherPlan = WEATHERS.includes(weather) ? weather : 'dry';
  race.weather = WET_FROM_THE_OFF.includes(race.weatherPlan) ? race.weatherPlan : 'dry';
  race.showerLap = SHOWER_LAP;
  race.wearRate = race.weatherPlan === 'heatwave' ? 2.2 : 1;
  race.cold = race.weatherPlan === 'cold';
  // the wind blows across the start-finish straight, from the left
  race.wind = race.weatherPlan === 'crosswind' ? { x: race.track.nx[0], z: race.track.nz[0], strength: 1.6 } : null;
}

// every car's braking points, worked out again for the grip the road has now
export function replanBraking(race) {
  for (const car of race.cars) {
    car.envelope = speedEnvelope(race.track, sidewaysGrip(car, race), car.perf.brake * (0.78 + 0.2 * car.nerve));
  }
}

// a crosswind pushes every car sideways, the light ones most, the faster they go
export function blowAcross(car, race, dt) {
  if (!race.wind) return;
  const push = race.wind.strength * Math.min(1, Math.abs(car.speed) / 30) * Math.max(0.5, Math.min(2, 1100 / (car.spec.weight || 1100)));
  car.x -= race.wind.x * push * dt;
  car.z -= race.wind.z * push * dt;
}

export function stepShowers(race) {
  const leader = race.order[0];
  if (race.cold && leader && leader.lapsDone >= 1) {
    race.cold = false; // the tyres are warm
    replanBraking(race);
    race.events.push({ type: 'warm', t: race.time });
  }
  if (race.weatherPlan !== 'showers' || race.weather === 'rain') return;
  if (leader && leader.lapsDone >= race.showerLap - 1) {
    race.weather = 'rain';
    race.rainSince = race.time;
    replanBraking(race);
    race.events.push({ type: 'shower', t: race.time, lap: race.showerLap });
  }
}
