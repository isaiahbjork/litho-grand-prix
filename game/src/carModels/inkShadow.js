// Ink shadow: the flat blob of ink under a car, thrown a little to one side like a poster's drop shadow.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';

let blob = null;
let ink = null;

export function buildInkShadow(length, width) {
  if (!blob) {
    blob = new THREE.CircleGeometry(1, 20);
    blob.rotateX(-Math.PI / 2);
    ink = new THREE.MeshBasicMaterial({ color: INK.ink, transparent: true, opacity: 0.34, depthWrite: false });
  }
  const shadow = new THREE.Mesh(blob, ink);
  shadow.name = 'inkShadow';
  shadow.scale.set(width * 0.62, 1, length * 0.56);
  shadow.position.set(-0.28, 0.04, -0.12);
  shadow.renderOrder = -1;
  return shadow;
}
