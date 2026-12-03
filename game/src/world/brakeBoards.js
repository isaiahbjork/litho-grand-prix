// Brake boards: 150 / 100 / 50 in BIG numerals on the outside of the road before every corner.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';
import { createInkBatch, shadedInkMesh } from './inkBatch.js';
import { letteredTexture, fitType } from './posterType.js';

const DISTANCES = [150, 100, 50];
const PAPER = [INK.cream, INK.mustard, INK.vermilion]; // the boards count down in colour as well as in metres
const TYPE = [INK.ink, INK.ink, INK.cream];
const WIDTH = 4.6;
const HEIGHT = 3.2;
const FOOT = 1.5; // the bottom edge stands this high on its posts
const OUTSIDE = 2.5; // metres beyond the road edge

// one sheet, three cells side by side: 150 | 100 | 50
function numeralSheet() {
  return letteredTexture(768, 178, (ctx, w, h) => {
    const cell = w / 3;
    for (let k = 0; k < 3; k++) {
      const x = k * cell;
      ctx.fillStyle = INK.ink;
      ctx.fillRect(x, 0, cell, h);
      ctx.fillStyle = PAPER[k];
      ctx.fillRect(x + 9, 9, cell - 18, h - 18);
      ctx.fillStyle = TYPE[k];
      const label = String(DISTANCES[k]);
      fitType(ctx, label, cell - 44, 176);
      ctx.fillText(label, x + cell / 2, h / 2 + 10);
    }
  });
}

export function buildBrakeBoards(track) {
  const group = new THREE.Group();
  group.name = 'brakeBoards';
  const pos = [];
  const uv = [];
  const index = [];
  const posts = createInkBatch();
  let boards = 0;
  for (const corner of track.corners) {
    for (let k = 0; k < DISTANCES.length; k++) {
      const p = track.posAt(corner.sEntry - DISTANCES[k], -corner.dir * (track.halfWidth + OUTSIDE));
      const half = WIDTH / 2;
      // the driver's left is the track's left normal, so the numerals read the right way round
      const lx = p.x + p.nx * half;
      const lz = p.z + p.nz * half;
      const rx = p.x - p.nx * half;
      const rz = p.z - p.nz * half;
      pos.push(lx, FOOT, lz, rx, FOOT, rz, rx, FOOT + HEIGHT, rz, lx, FOOT + HEIGHT, lz);
      uv.push(k / 3, 0, (k + 1) / 3, 0, (k + 1) / 3, 1, k / 3, 1);
      const v = boards * 4;
      index.push(v, v + 1, v + 2, v, v + 2, v + 3);
      boards++;
      for (const side of [-1.5, 1.5]) {
        posts.box(p.x + p.nx * side + p.tx * 0.2, 0, p.z + p.nz * side + p.tz * 0.2, 0.26, FOOT + HEIGHT - 0.2, 0.26, INK.ink, p.heading);
      }
    }
  }
  if (!boards) return group;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeBoundingSphere();
  const faces = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: numeralSheet(), side: THREE.DoubleSide }));
  group.add(faces, shadedInkMesh(posts));
  return group;
}
