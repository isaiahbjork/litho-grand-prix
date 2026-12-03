// Tyres wear with every slide and every hard corner; worn tyres hold less, so the last lap is the slipperiest.
export function wearTyres(car, dt, race) {
  const heat = race && race.wearRate ? race.wearRate : 1; // a heatwave wears them twice as fast
  const slide = car.driftAmount * 0.0045;
  const load = Math.min(1.6, Math.abs(car.sideLoad || 0)) * 0.0009;
  car.tyre = Math.max(0, car.tyre - (slide + load) * dt * heat * (car.rival ? 0.6 : 1));
}
