// The starting grid: two staggered columns of boxes behind the line, pole on the left.
export const GRID_FIRST = 10; // metres from the line back to the pole box
export const GRID_ROW = 9; // metres between rows
export const GRID_STAGGER = 4.5; // the right-hand column sits this much further back
export const GRID_LAT = 3; // metres either side of the centre line

export function gridSlot(track, k) {
  const row = Math.floor(k / 2);
  const left = k % 2 === 0;
  const back = GRID_FIRST + row * GRID_ROW + (left ? 0 : GRID_STAGGER);
  const p = track.posAt(-back, left ? GRID_LAT : -GRID_LAT);
  return { x: p.x, z: p.z, heading: p.heading, s: track.wrap(-back), lat: left ? GRID_LAT : -GRID_LAT };
}
