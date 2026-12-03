// The clock tower: a square banded shaft, four cream clock faces with ink hands, and a steep ink roof.
import * as THREE from 'three';
import { INK } from '../../poster/inks.js';
import { at } from '../inkBatch.js';

const FACE_Y = 53;
const OUT = 7.6; // the faces stand this far from the tower's axis

// one hand on the face that looks along yaw, turned roll radians from twelve o'clock
function hand(batch, yaw, roll, length, width) {
  const half = length / 2;
  const x = Math.sin(yaw) * (OUT + 0.2) - Math.sin(roll) * Math.cos(yaw) * half;
  const z = Math.cos(yaw) * (OUT + 0.2) + Math.sin(roll) * Math.sin(yaw) * half;
  batch.solid(new THREE.BoxGeometry(width, length, 0.1), INK.ink, at(x, FACE_Y + Math.cos(roll) * half, z, yaw, 0, roll));
}

export function buildClockTower(batch) {
  batch.box(0, 0, 0, 17, 6, 17, INK.ink);
  batch.box(0, 6, 0, 12, 40, 12, INK.sand);
  for (const y of [14, 26, 38]) batch.box(0, y, 0, 12.6, 1.6, 12.6, INK.vermilion);
  batch.box(0, 46, 0, 15, 14, 15, INK.cream);
  for (let k = 0; k < 4; k++) {
    const yaw = (k * Math.PI) / 2;
    batch.solid(new THREE.CircleGeometry(5.6, 20), INK.ink, at(Math.sin(yaw) * OUT, FACE_Y, Math.cos(yaw) * OUT, yaw));
    batch.solid(new THREE.CircleGeometry(4.7, 20), INK.cream, at(Math.sin(yaw) * (OUT + 0.1), FACE_Y, Math.cos(yaw) * (OUT + 0.1), yaw));
    hand(batch, yaw, 0.95, 4.2, 0.7); // ten to two, on every face
    hand(batch, yaw, -1.0, 3, 0.9);
  }
  batch.box(0, 60, 0, 17, 1.6, 17, INK.ink);
  batch.drum(0, 61.6, 0, 11.4, 0, 17, INK.ink, 4, Math.PI / 4);
  batch.box(0, 78, 0, 0.5, 5, 0.5, INK.ink);
  return 83;
}
