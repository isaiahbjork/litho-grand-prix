// The three flat shapes every effect is cut from: a tapering lance, a two-tone puff and a confetti square.
import * as THREE from 'three';

// A motion line: blunt head at x = 0, widest just behind it, a long point trailing back to x = -1. Lies in XY.
export function lanceGeometry() {
  const g = new THREE.BufferGeometry();
  const v = new Float32Array([
    0, 0, 0,
    -0.12, 0.5, 0,
    -0.12, -0.5, 0,
    -1, 0, 0,
  ]);
  g.setAttribute('position', new THREE.BufferAttribute(v, 3));
  g.setIndex([0, 1, 2, 2, 1, 3]);
  return g;
}

// A chunky smoke puff of radius 1: the faces that look down are printed a tone darker, like a two-plate litho.
export function puffGeometry() {
  const g = new THREE.IcosahedronGeometry(1, 1);
  const pos = g.getAttribute('position');
  const tone = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i += 3) {
    const y = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const x = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
    const shade = y - x * 0.35 < -0.12 ? 0.8 : 1;
    for (let k = 0; k < 9; k++) tone[i * 3 + k] = shade;
  }
  g.setAttribute('color', new THREE.BufferAttribute(tone, 3));
  return g;
}

// One square of the chequered flag, side 1, lying in XY.
export function squareGeometry() {
  return new THREE.PlaneGeometry(1, 1);
}
