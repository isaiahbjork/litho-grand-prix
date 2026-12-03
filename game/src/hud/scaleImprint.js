// The printer's imprint along the poster's foot: what the whole game holds, counted from the circuit and car books.
import { el } from './typeset.js';
import { allTracks } from '../tracks/trackBook.js';
import { CAR_SPECS } from '../cars/carBook.js';
import { CUP_ROUNDS } from '../race/cupPoints.js';

export function gameScale() {
  const tracks = allTracks();
  const corners = tracks.reduce((sum, t) => sum + t.corners.length, 0);
  const surfaces = new Set(tracks.map((t) => t.surface)).size;
  const landmarks = new Set(tracks.map((t) => t.landmark)).size;
  const classes = new Set(CAR_SPECS.map((s) => s.klass)).size;
  return { tracks: tracks.length, cars: CAR_SPECS.length, corners, surfaces, landmarks, classes, rounds: CUP_ROUNDS };
}

export function createScaleImprint(root) {
  const n = gameScale();
  const text = [
    `${n.tracks} CIRCUITS SHAPED LIKE THINGS`,
    `${n.cars} CARS IN ${n.classes} CLASSES`,
    `${n.corners} NAMED CORNERS`,
    `${n.surfaces} SURFACES`,
    `DRY OR RAIN`,
    `12 ON THE GRID`,
    `${n.rounds}-ROUND LITHO CUP`,
    `THE LINE PAYS`,
  ].join('  ·  ');
  const strip = root.appendChild(el('div', 'scale-imprint', text));
  return { update() {}, el: strip };
}
