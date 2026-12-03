// Scrape a wall and half of the purse you have not banked spills on the road.
export function spillPurse(car, race) {
  const spilled = Math.ceil(car.purse / 2);
  car.purse -= spilled;
  car.spilled += spilled;
  race.events.push({ type: 'scrape', car, t: race.time, side: Math.sign(car.lat) });
  if (spilled > 0) race.events.push({ type: 'spill', car, t: race.time, amount: spilled });
  return spilled;
}
