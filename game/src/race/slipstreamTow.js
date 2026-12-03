// The tow: sit in the hole a car ahead punches in the air and you are pulled along, so nobody escapes for long.
const TOW_REACH = 30; // metres behind another car where the tow still works
const TOW_WIDTH = 2.6; // metres to either side of its tail

export function updateTows(race, dt) {
  const cars = race.cars;
  const L = race.track.length;
  for (const car of cars) {
    let best = 0;
    let from = null;
    for (const other of cars) {
      if (other === car) continue;
      let gap = other.progress - car.progress;
      if (gap > L / 2) gap -= L; // lapped traffic tows too
      if (gap < 2 || gap > TOW_REACH) continue;
      if (Math.abs(other.lat - car.lat) > TOW_WIDTH) continue;
      const pull = (1 - (gap - 2) / (TOW_REACH - 2)) * Math.min(1, other.speed / 30);
      if (pull > best) { best = pull; from = other; }
    }
    car.tow += (best - car.tow) * Math.min(1, dt * 1.6);
    car.towFrom = car.tow > 0.15 ? from || car.towFrom : null;
  }
}
