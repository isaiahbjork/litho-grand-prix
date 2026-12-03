// Number roundels: the cream racing disc with the car's number, drawn once per number on a small canvas.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';

const materials = new Map();

function roundelMaterial(number) {
  if (materials.has(number)) return materials.get(number);
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const g = canvas.getContext('2d');
  g.fillStyle = INK.cream;
  g.fillRect(0, 0, 64, 64);
  g.strokeStyle = INK.ink;
  g.lineWidth = 5;
  g.beginPath();
  g.arc(32, 32, 28, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = INK.ink;
  g.font = '700 40px "Barlow Condensed", "Arial Narrow", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(String(number), 32, 35);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({ map: texture });
  materials.set(number, material);
  return material;
}

// roundel = { x, y, z, r, face: 'rear' | 'left' | 'right', lean } (lean tips a rear disc back to face the sky).
function roundelDisc(roundel) {
  const g = new THREE.CircleGeometry(roundel.r, 16).toNonIndexed();
  if (roundel.face === 'left') g.rotateY(Math.PI / 2);
  else if (roundel.face === 'right') g.rotateY(-Math.PI / 2);
  else {
    g.rotateY(Math.PI);
    g.rotateX(roundel.lean || 0);
  }
  g.translate(roundel.x, roundel.y, roundel.z);
  return g;
}

// All of a car's roundels as one mesh.
export function buildRoundels(roundels, number) {
  const discs = roundels.map(roundelDisc);
  let count = 0;
  for (const disc of discs) count += disc.attributes.position.count;
  const positions = new Float32Array(count * 3);
  const uvs = new Float32Array(count * 2);
  let o = 0;
  for (const disc of discs) {
    positions.set(disc.attributes.position.array, o * 3);
    uvs.set(disc.attributes.uv.array, o * 2);
    o += disc.attributes.position.count;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  const mesh = new THREE.Mesh(geometry, roundelMaterial(number));
  mesh.name = 'numberRoundels';
  return mesh;
}
