// The Litho Cup: four rounds on four circuits, points for the first eight home, the purse you banked breaks ties.
export const CUP_POINTS = [12, 9, 7, 5, 4, 3, 2, 1];
export const CUP_ROUNDS = 4;

// five cups of four circuits each, in the atlas's order
export const CUPS = [
  { name: 'SEASIDE CUP', tracks: ['crescent-bay', 'keyhole-pier', 'fishtail-quay', 'the-boot'] },
  { name: 'COUNTRY CUP', tracks: ['heartbreak-harbour', 'bowtie-boulevard', 'pear-orchard', 'arrowhead-point'] },
  { name: 'MILL TOWN CUP', tracks: ['mitten-mills', 'anvil-works', 'kettle-bend', 'wishbone-wharf'] },
  { name: 'HIGH DOWNS CUP', tracks: ['shield-hill', 'bell-rock', 'kite-heath', 'hex-nut-yard'] },
  { name: 'FAIRGROUND CUP', tracks: ['clover-downs', 'starfish-sands', 'egg-cup-lane', 'diamond-fair'] },
];

export function cupFor(trackId) {
  const base = trackId.replace(/-reverse$/, '');
  const cup = CUPS.find((c) => c.tracks.includes(base)) || CUPS[0];
  return { cup, round: cup.tracks.indexOf(base) + 1 };
}

export function newCup(trackIds) {
  return { round: 0, trackIds, table: new Map() };
}

export function scoreRound(cup, classification) {
  for (const row of classification.rows) {
    const entry = cup.table.get(row.driver) || { driver: row.driver, carName: row.carName, isPlayer: row.isPlayer, points: 0, banked: 0, wins: 0 };
    entry.points += row.points;
    entry.banked += row.banked;
    if (row.place === 1) entry.wins++;
    cup.table.set(row.driver, entry);
  }
  cup.round++;
  return cupTable(cup);
}

export function cupTable(cup) {
  return [...cup.table.values()].sort((a, b) => b.points - a.points || b.banked - a.banked);
}

export function cupOver(cup) {
  return cup.round >= Math.min(CUP_ROUNDS, cup.trackIds.length);
}
