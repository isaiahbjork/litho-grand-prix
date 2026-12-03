// Who is where: places by distance covered (finishers by time), and every gap in seconds.
export function updateStandings(race) {
  const order = race.order;
  order.sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished !== b.finished) return a.finished ? -1 : 1;
    return b.progress - a.progress;
  });
  const leader = order[0];
  for (let k = 0; k < order.length; k++) {
    const car = order[k];
    if (car.place && car.place !== k + 1 && race.phase === 'racing' && k + 1 < car.place) {
      race.events.push({ type: 'overtake', car, t: race.time, place: k + 1 });
    }
    car.place = k + 1;
    const pace = Math.max(car.speed, 18);
    car.gapLeader = car.finished && leader.finished ? car.finishTime - leader.finishTime : (leader.progress - car.progress) / pace;
    car.gapAhead = k === 0 ? 0 : car.finished && order[k - 1].finished ? car.finishTime - order[k - 1].finishTime : (order[k - 1].progress - car.progress) / pace;
  }
  race.packSpread = order[order.length - 1].gapLeader;
  // how many cars are covered by the tightest bunch around the player: "8 CARS IN 1.9 S"
  let bunch = 1;
  const me = race.player;
  for (const car of order) if (car !== me && Math.abs(car.gapLeader - me.gapLeader) < 2.5) bunch++;
  race.bunch = bunch;
}
