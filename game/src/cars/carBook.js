// The car book: all twelve car specs in garage order (Grand Prix class first) and a lookup by id.
import cigar from './cigar.js';
import needle from './needle.js';
import teardrop from './teardrop.js';
import boattail from './boattail.js';
import hotrod from './hotrod.js';
import threewheel from './threewheel.js';
import tourer from './tourer.js';
import woody from './woody.js';
import limousine from './limousine.js';
import bubble from './bubble.js';
import van from './van.js';
import flatbed from './flatbed.js';

export const CAR_SPECS = [
  cigar, needle, teardrop,
  boattail, hotrod, threewheel,
  tourer, woody, limousine,
  bubble, van, flatbed,
];

export const CAR_CLASSES = ['Grand Prix', 'Sports', 'Touring', 'Trade'];

const BY_ID = new Map(CAR_SPECS.map((spec) => [spec.id, spec]));

export function carById(id) {
  return BY_ID.get(id) || CAR_SPECS[0];
}
