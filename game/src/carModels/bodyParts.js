// Body parts kit: flat-inked solids (slab, hull, tube, dome, profile, arch) baked into one vertex-coloured mesh.
import * as THREE from 'three';

const scratch = new THREE.Color();
let posterMaterial = null;

// One material for every car body and wheel: the ink lives in the vertices.
export function inkMaterial() {
  if (!posterMaterial) {
    posterMaterial = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide });
  }
  return posterMaterial;
}

// Run a part twice, mirrored left (+1) and right (-1).
export function both(fn) {
  fn(1);
  fn(-1);
}

// One hull cross-section: ring = [z, halfWidth, yBottom, yTop, chamfer, topWidth, shoulder] -> eight corners.
function ringPoints(ring, x) {
  const [z, hw, y0, y1, ch = 0.22, top = 1 - ch, sh = 1 - ch] = ring;
  const h = y1 - y0;
  const b = hw * (1 - ch);
  const t = hw * top;
  const yk = y0 + h * ch;
  const ys = y0 + h * sh;
  return [
    [x - b, y0, z], [x + b, y0, z], [x + hw, yk, z], [x + hw, ys, z],
    [x + t, y1, z], [x - t, y1, z], [x - hw, ys, z], [x - hw, yk, z],
  ];
}

// Skin a row of rings (rear to front) into a closed hull.
function hullGeometry(rings, x) {
  const out = [];
  const tri = (a, b, c) => out.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  const sections = rings.map((ring) => ringPoints(ring, x));
  for (let i = 0; i < sections.length - 1; i++) {
    const A = sections[i];
    const B = sections[i + 1];
    for (let k = 0; k < 8; k++) {
      const n = (k + 1) % 8;
      tri(A[k], A[n], B[n]);
      tri(A[k], B[n], B[k]);
    }
  }
  const first = sections[0];
  const last = sections[sections.length - 1];
  for (let k = 1; k < 7; k++) {
    tri(first[0], first[k + 1], first[k]);
    tri(last[0], last[k], last[k + 1]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  return geometry;
}

export function createBodyParts() {
  const chunks = [];
  const kit = {
    add(geometry, ink) {
      const flat = geometry.index ? geometry.toNonIndexed() : geometry;
      chunks.push({ positions: flat.attributes.position.array, ink });
      return kit;
    },
    // A box centred on x and z, standing with its bottom at y.
    slab(ink, w, h, l, x, y, z) {
      const g = new THREE.BoxGeometry(w, h, l);
      g.translate(x, y + h / 2, z);
      return kit.add(g, ink);
    },
    // A lofted hull through rings [z, halfWidth, yBottom, yTop, chamfer, topWidth, shoulder].
    hull(ink, rings, x = 0) {
      return kit.add(hullGeometry(rings, x), ink);
    },
    // A cylinder centred at x, y, z along axis 'x' | 'y' | 'z'; rFront tapers it.
    tube(ink, r, len, axis, x, y, z, rFront = r, seg = 10) {
      const g = new THREE.CylinderGeometry(rFront, r, len, seg);
      if (axis === 'x') g.rotateZ(Math.PI / 2);
      else if (axis === 'z') g.rotateX(Math.PI / 2);
      g.translate(x, y, z);
      return kit.add(g, ink);
    },
    // A faceted ellipsoid ('full') or its upper / lower half ('top' | 'bottom').
    dome(ink, rx, ry, rz, x, y, z, part = 'top') {
      const full = part === 'full';
      const g = new THREE.SphereGeometry(1, 10, full ? 6 : 3, 0, Math.PI * 2, part === 'bottom' ? Math.PI / 2 : 0, full ? Math.PI : Math.PI / 2);
      g.scale(rx, ry, rz);
      g.translate(x, y, z);
      return kit.add(g, ink);
    },
    // A side-view polygon [[z, y], ...] extruded across the car, centred on x.
    profile(ink, pts, thick, x = 0) {
      const shape = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
      const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false });
      g.rotateY(-Math.PI / 2);
      g.translate(x + thick / 2, 0, 0);
      return kit.add(g, ink);
    },
    // A mudguard: an arc band around (z, y) from a0 to a1 degrees (0 = forward, 90 = up, 180 = back).
    arch(ink, r0, r1, a0, a1, thick, x, y, z, steps = 6) {
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
        pts.push([z + r1 * Math.cos(a), y + r1 * Math.sin(a)]);
      }
      for (let i = steps; i >= 0; i--) {
        const a = ((a0 + ((a1 - a0) * i) / steps) * Math.PI) / 180;
        pts.push([z + r0 * Math.cos(a), y + r0 * Math.sin(a)]);
      }
      return kit.profile(ink, pts, thick, x);
    },
    // Bake everything added so far into one mesh.
    build() {
      let count = 0;
      for (const chunk of chunks) count += chunk.positions.length;
      const positions = new Float32Array(count);
      const colours = new Float32Array(count);
      let o = 0;
      for (const chunk of chunks) {
        positions.set(chunk.positions, o);
        scratch.set(chunk.ink);
        for (let i = 0; i < chunk.positions.length; i += 3) {
          colours[o + i] = scratch.r;
          colours[o + i + 1] = scratch.g;
          colours[o + i + 2] = scratch.b;
        }
        o += chunk.positions.length;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3));
      geometry.computeVertexNormals();
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      return new THREE.Mesh(geometry, inkMaterial());
    },
  };
  return kit;
}
