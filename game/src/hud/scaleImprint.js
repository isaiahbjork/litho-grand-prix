// The printer's imprint along the poster's foot: what the whole game holds, counted from the circuit and car books.
import { el } from './typeset.js';
import { allTracks } from '../tracks/trackBook.js';
import { CAR_SPECS } from '../cars/carBook.js';
import { CUPS } from '../race/cupPoints.js';

export function gameScale() {
  const tracks = allTracks();
  const corners = tracks.reduce((sum, t) => sum + t.corners.length, 0);
  const surfaces = new Set(tracks.map((t) => t.surface)).size;
  const classes = new Set(CAR_SPECS.map((s) => s.klass)).size;
  return { tracks: tracks.length, layouts: tracks.length * 2, cars: CAR_SPECS.length, corners, surfaces, classes, cups: CUPS.length };
}

// short enough to sit on one line at the poster's 768-pixel width
export function createScaleImprint(root) {
  const n = gameScale();
  const text = [
    `${n.tracks} CIRCUITS × BOTH WAYS = ${n.layouts} LAYOUTS`,
    `${n.cars} CARS IN ${n.classes} CLASSES`,
    `${n.corners} NAMED CORNERS`,
    `${n.surfaces} SURFACES`,
    'DRY OR RAIN',
    `${n.cups} CUPS`,
  ].join(' · ');
  const strip = root.appendChild(el('div', 'scale-imprint', text));
  return { update() {}, el: strip };
}
