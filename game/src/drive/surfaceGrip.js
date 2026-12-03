// Tarmac, cobbles and dirt grip differently, and rain takes a slice off all of them.
const SURFACES = {
  tarmac: { grip: 1, label: 'TARMAC' },
  cobble: { grip: 0.9, label: 'COBBLES' },
  dirt: { grip: 0.8, label: 'DIRT' },
};

export function surfaceGrip(track, weather) {
  const base = (SURFACES[track.surface] || SURFACES.tarmac).grip;
  return base * (weather === 'rain' ? 0.82 : 1);
}

export function surfaceLabel(track) {
  return (SURFACES[track.surface] || SURFACES.tarmac).label;
}
