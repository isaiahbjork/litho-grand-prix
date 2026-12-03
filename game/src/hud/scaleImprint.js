// The printer's imprint along the poster's foot: what the whole game holds, counted from its own books.
import { el } from './typeset.js';
import { allTracks } from '../tracks/trackBook.js';
import { CAR_SPECS } from '../cars/carBook.js';
import { CUPS } from '../race/cupPoints.js';
import { FEATS } from '../race/raceFeats.js';
import { WEATHERS } from '../race/sunShowers.js';
import { medalCount } from '../race/lapMedals.js';

export function gameScale() {
  const tracks = allTracks();
  const corners = tracks.reduce((sum, t) => sum + t.corners.length, 0);
  const surfaces = new Set(tracks.map((t) => t.surface)).size;
  const layouts = tracks.length * 2;
  return { tracks: tracks.length, layouts, cars: CAR_SPECS.length, corners, surfaces, weathers: WEATHERS.length, cups: CUPS.length, medals: medalCount(layouts), feats: FEATS.length };
}

// short enough to sit on one line at the poster's 768-pixel width
export function createScaleImprint(root) {
  const n = gameScale();
  const text = [
    `${n.tracks} CIRCUITS × 2 WAYS = ${n.layouts} LAYOUTS`,
    `${n.cars} CARS`,
    `${n.corners} NAMED CORNERS`,
    `${n.surfaces} SURFACES`,
    `${n.weathers} WEATHERS`,
    `${n.cups} CUPS`,
    `${n.medals} LAP MEDALS`,
    `${n.feats} FEATS`,
  ].join(' · ');
  const strip = root.appendChild(el('div', 'scale-imprint', text));
  return { update() {}, el: strip };
}
