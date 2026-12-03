// How a rival gets past: it picks the emptier side of the car ahead and moves over, or sits in the tow and waits.
export function chooseLane(car, race, dt) {
  let blocker = null;
  let nearest = 16;
  for (const other of race.cars) {
    if (other === car) continue;
    const gap = other.progress - car.progress;
    if (gap > 1.5 && gap < nearest && Math.abs(other.lat - car.lat) < 2.4) { nearest = gap; blocker = other; }
  }
  let want = car.homeLane;
  if (blocker) {
    const room = race.track.halfWidth - 1.6;
    const goLeft = blocker.lat < 0 ? true : blocker.lat > 0 ? false : car.homeLane > 0;
    want = Math.max(-room, Math.min(room, blocker.lat + (goLeft ? 2.7 : -2.7))) - car.lineLatNow;
  }
  car.lane += Math.max(-2.6 * dt, Math.min(2.6 * dt, want - car.lane));
  car.blocker = blocker;
  car.blockerGap = blocker ? nearest : Infinity;
}
