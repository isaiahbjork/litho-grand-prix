// Seven road surfaces, each with its own grip and its own ink; rain takes a slice off all of them.
const SURFACES = {
  tarmac: { grip: 1, label: 'TARMAC', ink: null },
  brick: { grip: 0.94, label: 'BRICK', ink: '#6E4740' },
  cobble: { grip: 0.9, label: 'COBBLES', ink: '#4A4D57' },
  boards: { grip: 0.87, label: 'PIER BOARDS', ink: '#5E5045' },
  sand: { grip: 0.83, label: 'PACKED SAND', ink: '#8C7458' },
  dirt: { grip: 0.8, label: 'DIRT', ink: '#5A4E48' },
  gravel: { grip: 0.77, label: 'GRAVEL', ink: '#625F5C' },
};

export function surfaceGrip(track, weather) {
  const base = (SURFACES[track.surface] || SURFACES.tarmac).grip;
  return base * (weather === 'rain' ? 0.82 : 1);
}

export function surfaceLabel(track) {
  return (SURFACES[track.surface] || SURFACES.tarmac).label;
}

// the road's ink for this surface, or null to keep the circuit's own
export function surfaceInk(track) {
  return (SURFACES[track.surface] || SURFACES.tarmac).ink;
}
