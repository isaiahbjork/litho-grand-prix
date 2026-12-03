// Finds the landmark's plot: ahead of the start straight and a little to the right, clear of every part of the road.

const ASIDE = 0.17; // radians right of dead ahead, so the sun (left), the gantry and the landmark sit side by side
const CLEAR = 50; // metres of open ground between the landmark and the nearest wall

export function landmarkSite(track) {
  const start = track.posAt(0);
  const bearing = start.heading - ASIDE;
  const dx = Math.sin(bearing);
  const dz = Math.cos(bearing);
  for (let d = 230; d <= 1200; d += 15) {
    const x = start.x + dx * d;
    const z = start.z + dz * d;
    // heading = bearing turns the landmark's front (its -Z face) back towards the grid
    if (Math.abs(track.nearest(x, z).lat) > track.wallLat + CLEAR) return { x, z, heading: bearing, r: 40 };
  }
  return { x: start.x + dx * 1200, z: start.z + dz * 1200, heading: bearing, r: 40 };
}
