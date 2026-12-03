// Car inks: turns a livery's body and trim colours into the full set of inks a body is painted with.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';

const probe = new THREE.Color();
const hsl = { h: 0, s: 0, l: 0 };

function lightness(hex) {
  probe.set(hex).getHSL(hsl);
  return hsl.l;
}

export function carInks(body, trim) {
  const bodyLight = lightness(body);
  const reddish = body.toUpperCase() === INK.vermilion.toUpperCase();
  return {
    body,
    trim,
    ink: INK.ink,
    cream: INK.cream,
    steel: '#B8BFC9',
    leather: '#8A5A33',
    wood: '#C98A4B',
    plank: INK.sand,
    paleGlass: '#BFD9D6',
    // Windows are ink on a light body and pale glass on a dark one, so the glasshouse always reads.
    glass: bodyLight < 0.3 ? '#BFD9D6' : INK.ink,
    coat: bodyLight > 0.8 ? INK.sea : INK.cream,
    scarf: reddish ? INK.mustard : INK.vermilion,
    vermilion: INK.vermilion,
    mustard: INK.mustard,
    teal: INK.teal,
    sea: INK.sea,
  };
}
