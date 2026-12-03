// The classification once the flag falls: finishing times to the thousandth, the winning margin, and cup points.
import { CUP_POINTS } from './cupPoints.js';

// a car still on the road when the results go up is timed from where it is and how fast it is going
function projectedTime(car, race) {
  const left = race.laps * race.track.length - car.progress;
  return race.time + left / Math.max(car.speed, 25);
}

export function classify(race) {
  const rows = race.cars.map((car) => ({
    car,
    driver: car.driver,
    carName: car.spec.name,
    isPlayer: car.isPlayer,
    time: car.finished ? car.finishTime : projectedTime(car, race),
    bestLap: car.bestLap || 0,
    banked: car.banked,
    purseWon: car.purseWon,
    spilled: car.spilled,
    cornersEarly: car.cornersEarly,
    cornersGraded: car.cornersGraded,
  }));
  rows.sort((a, b) => a.time - b.time);
  rows.forEach((row, k) => {
    row.place = k + 1;
    row.gap = row.time - rows[0].time;
    row.points = CUP_POINTS[k] || 0;
  });
  const winMargin = rows.length > 1 ? rows[1].time - rows[0].time : 0;
  return { rows, winMargin, photo: winMargin < 0.25, winner: rows[0], player: rows.find((r) => r.isPlayer) };
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return `${m}:${s < 10 ? '0' : ''}${s.toFixed(3)}`;
}
