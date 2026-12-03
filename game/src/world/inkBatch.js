// Collects flat-inked triangles, boxes and solids into one vertex-coloured BufferGeometry: one draw call per thing.
import * as THREE from 'three';

const colour = new THREE.Color();
const point = new THREE.Vector3();
const matrix = new THREE.Matrix4();
const turn = new THREE.Quaternion();
const euler = new THREE.Euler();
const scale = new THREE.Vector3(1, 1, 1);
const origin = new THREE.Vector3();

// A shared matrix: move to (x, y, z), yaw about Y, then tilt about X and roll about Z. Use it before the next call.
export function at(x, y, z, yaw = 0, tilt = 0, roll = 0) {
  euler.set(tilt, yaw, roll, 'YXZ');
  turn.setFromEuler(euler);
  return matrix.compose(origin.set(x, y, z), turn, scale);
}

export function createInkBatch() {
  const pos = [];
  const col = [];
  const batch = {
    // one flat triangle; corners are [x, y, z]
    tri(a, b, c, ink) {
      colour.set(ink);
      pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
      for (let k = 0; k < 3; k++) col.push(colour.r, colour.g, colour.b);
      return batch;
    },
    quad(a, b, c, d, ink) {
      return batch.tri(a, b, c, ink).tri(a, c, d, ink);
    },
    // any three.js geometry in one ink, moved by a matrix from at()
    solid(geometry, ink, m) {
      colour.set(ink);
      const flat = geometry.index ? geometry.toNonIndexed() : geometry;
      const p = flat.attributes.position;
      for (let i = 0; i < p.count; i++) {
        point.fromBufferAttribute(p, i);
        if (m) point.applyMatrix4(m);
        pos.push(point.x, point.y, point.z);
        col.push(colour.r, colour.g, colour.b);
      }
      return batch;
    },
    // a box standing on height y, centred on (x, z)
    box(x, y, z, sx, sy, sz, ink, yaw = 0) {
      return batch.solid(new THREE.BoxGeometry(sx, sy, sz), ink, at(x, y + sy / 2, z, yaw));
    },
    // a drum, cone or (with 4 sides and a quarter-turn yaw) a square spire, standing on height y
    drum(x, y, z, rBase, rTop, h, ink, sides = 12, yaw = 0) {
      return batch.solid(new THREE.CylinderGeometry(rTop, rBase, h, sides, 1), ink, at(x, y + h / 2, z, yaw));
    },
    geometry() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      g.computeBoundingSphere();
      return g;
    },
  };
  return batch;
}

let flatInk = null;
let shadedInk = null;

// Pure flat ink, untouched by the lights (road paint, kerbs, sky).
export function flatInkMesh(batch) {
  flatInk = flatInk || new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  return new THREE.Mesh(batch.geometry(), flatInk);
}

// Hard two-tone shading from the shared poster lights (walls, stands, trees, landmarks).
export function shadedInkMaterial() {
  shadedInk = shadedInk || new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  return shadedInk;
}

export function shadedInkMesh(batch) {
  return new THREE.Mesh(batch.geometry(), shadedInkMaterial());
}
