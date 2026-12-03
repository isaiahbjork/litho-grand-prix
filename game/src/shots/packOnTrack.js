// Drops the whole field onto the circuit mid-race, bunched as a real pack runs, so a staged moment starts from
// racing speed instead of from the grid. The race then carries on by its own rules.
const SPACING = [0, 9, 17, 24, 33, 41, 52, 60, 71, 80, 92, 103]; // metres behind the leader, place by place
const LANES = [1.2, -2.6, 2.9, -0.8, 3.4, -3.2, 0.6, -2.2, 2.4, -1.4, 3, -3];

export function packOnTrack(race, plan) {
  const track = race.track;
  const leaderS = track.length - plan.back; // the leader sits this far before the line
  const rivals = race.cars.filter((c) => !c.isPlayer);
  const order = rivals.slice();
  order.splice(plan.playerPlace - 1, 0, race.player);
  order.forEach((car, k) => {
    const s = leaderS - SPACING[k];
    const lat = LANES[k];
    const p = track.posAt(s, lat);
    const i = track.indexAt(s);
    car.x = p.x; car.z = p.z;
    car.heading = car.velHeading = p.heading;
    car.s = track.wrap(s); car.lat = lat; car.nearIndex = i;
    car.lapsDone = plan.lap - 1; car.lap = plan.lap;
    car.progress = car.lapsDone * track.length + car.s;
    car.speed = Math.min(car.envelope[i] * 0.97, (car.baseTop + 12) / 3.6);
    car.kmh = car.speed * 3.6;
    car.lapStartedAt = plan.time - 43 + k * 0.2;
    car.bestLap = 43.4 + k * 0.11;
    car.tyre = 0.78 - k * 0.01;
    car.watch = null;
    if (car.isPlayer) { car.purse = plan.purse; car.banked = plan.banked; }
    else { const r = rivals.indexOf(car); car.banked = plan.rivalBank[r % plan.rivalBank.length]; car.purse = 3 + (r * 5) % 8; }
    car.topNow = car.baseTop + car.banked;
  });
  race.phase = 'racing';
  race.lights = 0;
  race.time = plan.time;
  race.launch = { grade: 'GOOD LAUNCH', reaction: 0.3, t: 0 };
}
