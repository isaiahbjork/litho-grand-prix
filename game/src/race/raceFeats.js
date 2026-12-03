// Feats: twenty things a driver can do in one race, checked when the flag falls and printed on the results sheet.
const sumBy = (race, type, car) => race.events.filter((e) => e.type === type && e.car === car).length;

export const FEATS = [
  { id: 'early-bird', name: 'EARLY BIRD', test: (c) => c.cornersGraded >= 6 && c.cornersEarly / c.cornersGraded >= 0.75 },
  { id: 'every-board', name: 'EVERY BOARD', test: (c) => c.cornersGraded >= 6 && c.cornersEarly === c.cornersGraded },
  { id: 'full-purse', name: 'FULL PURSE', test: (c) => c.purseWon >= 24 },
  { id: 'banker', name: 'THE BANKER', test: (c) => c.banked >= 20 },
  { id: 'vault', name: 'THE VAULT', test: (c) => c.banked >= 40 },
  { id: 'clean-sheet', name: 'CLEAN SHEET', test: (c, r) => sumBy(r, 'scrape', c) === 0 },
  { id: 'never-spilled', name: 'NOTHING SPILLED', test: (c) => c.spilled === 0 && c.purseWon > 0 },
  { id: 'photo', name: 'BY A WHISKER', test: (c, r, k) => k.winner.car === c && k.winMargin < 0.1 },
  { id: 'winner', name: 'FIRST HOME', test: (c, r, k) => k.winner.car === c },
  { id: 'podium', name: 'PODIUM', test: (c) => c.place <= 3 },
  { id: 'from-the-back', name: 'FROM THE BACK', test: (c) => c.gridSlot >= 8 && c.place <= 3 },
  { id: 'climber', name: 'SIX PLACES', test: (c) => c.gridSlot - c.place >= 5 },
  { id: 'tow-rider', name: 'TOW RIDER', test: (c) => c.towTime >= 20 },
  { id: 'sideways', name: 'SIDEWAYS', test: (c) => c.driftTime >= 6 },
  { id: 'perfect-start', name: 'PERFECT START', test: (c, r) => c.isPlayer && r.launch && r.launch.grade === 'PERFECT LAUNCH' },
  { id: 'wet-win', name: 'WET WIN', test: (c, r, k) => k.winner.car === c && r.weather === 'rain' },
  { id: 'shower-proof', name: 'SHOWER PROOF', test: (c, r) => r.weatherPlan === 'showers' && c.place <= 3 },
  { id: 'wrong-way', name: 'WRONG WAY ROUND', test: (c, r) => r.track.reverse && c.place <= 3 },
  { id: 'fast-lap', name: 'FASTEST LAP', test: (c, r) => c.bestLap > 0 && r.cars.every((o) => !o.bestLap || o.bestLap >= c.bestLap) },
  { id: 'heavy-metal', name: 'HEAVY METAL', test: (c) => c.spec.weight >= 1500 && c.place <= 3 },
];

export function featsFor(car, race, classification) {
  return FEATS.filter((f) => {
    try { return f.test(car, race, classification); } catch { return false; }
  });
}
