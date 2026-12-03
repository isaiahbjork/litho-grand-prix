// Turns a circuit's control points into an evenly sampled closed centre line: position, tangent,
// left normal, signed curvature, plus the corners found on it (entry, apex, exit, brake board).

export const SAMPLE_STEP = 2; // metres between centre-line samples
export const VERGE = 6; // metres of grass between the road edge and the wall, each side

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3);
}

function densePolyline(points) {
  const n = points.length;
  const dense = [];
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    for (let k = 0; k < 32; k++) {
      const t = k / 32;
      dense.push([catmullRom(p0[0], p1[0], p2[0], p3[0], t), catmullRom(p0[1], p1[1], p2[1], p3[1], t)]);
    }
  }
  return dense;
}

function resampleEvenly(dense) {
  const m = dense.length;
  const cum = [0];
  for (let i = 0; i < m; i++) {
    const a = dense[i];
    const b = dense[(i + 1) % m];
    cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
  }
  const total = cum[m];
  const count = Math.round(total / SAMPLE_STEP);
  const step = total / count;
  const px = new Float32Array(count);
  const pz = new Float32Array(count);
  let seg = 0;
  for (let i = 0; i < count; i++) {
    const d = i * step;
    while (cum[seg + 1] < d) seg++;
    const a = dense[seg];
    const b = dense[(seg + 1) % m];
    const f = (d - cum[seg]) / Math.max(1e-6, cum[seg + 1] - cum[seg]);
    px[i] = a[0] + (b[0] - a[0]) * f;
    pz[i] = a[1] + (b[1] - a[1]) * f;
  }
  return { px, pz, count, step, total };
}

function smoothLoop(values, radius) {
  const n = values.length;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) sum += values[(i + k + n) % n];
    out[i] = sum / (2 * radius + 1);
  }
  return out;
}

// A corner is a run of samples tighter than CORNER_RADIUS that turns at least MIN_TURN radians.
const CORNER_RADIUS = 150;
const MIN_TURN = 0.38;

function findCorners(curv, step, count, names) {
  const tight = (i) => Math.abs(curv[i]) > 1 / CORNER_RADIUS;
  let start = 0;
  while (start < count && tight(start)) start++;
  if (start === count) start = 0;
  const runs = [];
  let i = start;
  let walked = 0;
  while (walked < count) {
    const at = (start + walked) % count;
    if (tight(at)) {
      const sign = Math.sign(curv[at]);
      let len = 0;
      let turn = 0;
      let apex = at;
      while (walked + len < count) {
        const j = (start + walked + len) % count;
        if (!tight(j) || Math.sign(curv[j]) !== sign) break;
        turn += Math.abs(curv[j]) * step;
        if (Math.abs(curv[j]) > Math.abs(curv[apex])) apex = j;
        len++;
      }
      runs.push({ entry: at, exit: (at + len - 1) % count, apex, turn, dir: sign, len });
      walked += len;
    } else walked++;
    i++;
  }
  const corners = runs.filter((r) => r.turn >= MIN_TURN).sort((a, b) => a.entry - b.entry);
  return corners.map((r, k) => {
    const radius = 1 / Math.abs(curv[r.apex]);
    return {
      n: k + 1,
      name: (names && names[k]) || `Turn ${k + 1}`,
      dir: r.dir, // +1 turns left, -1 turns right
      radius,
      turn: r.turn,
      iEntry: r.entry,
      iApex: r.apex,
      iExit: r.exit,
      sEntry: r.entry * step,
      sApex: r.apex * step,
      sExit: r.exit * step,
      // the "100" brake board stands 100 m before turn-in; 150 and 50 boards sit either side of it
      sBoard: ((r.entry * step - 100) % (count * step) + count * step) % (count * step),
    };
  });
}

export function buildTrack(def) {
  const { px, pz, count, step, total } = resampleEvenly(densePolyline(def.points));
  const tx = new Float32Array(count);
  const tz = new Float32Array(count);
  const nx = new Float32Array(count);
  const nz = new Float32Array(count);
  const heading = new Float32Array(count);
  const rawCurv = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = (i - 1 + count) % count;
    const b = (i + 1) % count;
    const dx = px[b] - px[a];
    const dz = pz[b] - pz[a];
    const len = Math.hypot(dx, dz) || 1;
    tx[i] = dx / len;
    tz[i] = dz / len;
    nx[i] = tz[i]; // left of travel (y is up, forward (0,1) has left (1,0))
    nz[i] = -tx[i];
    heading[i] = Math.atan2(tx[i], tz[i]);
  }
  for (let i = 0; i < count; i++) {
    const a = (i - 1 + count) % count;
    const b = (i + 1) % count;
    const dtx = (tx[b] - tx[a]) / (2 * step);
    const dtz = (tz[b] - tz[a]) / (2 * step);
    rawCurv[i] = dtx * nx[i] + dtz * nz[i]; // > 0 turns left
  }
  const curv = smoothLoop(rawCurv, 4);
  const width = def.width || 14;
  const wrap = (s) => ((s % total) + total) % total;

  const track = {
    ...def,
    width,
    halfWidth: width / 2,
    wallLat: width / 2 + VERGE,
    length: total,
    step,
    count,
    px, pz, tx, tz, nx, nz, heading, curv,
    corners: findCorners(curv, step, count, def.cornerNames),
    wrap,
    indexAt: (s) => Math.floor(wrap(s) / step) % count,
    // centre-line frame at distance s, moved lat metres to the left
    posAt(s, lat = 0) {
      const d = wrap(s) / step;
      const i = Math.floor(d) % count;
      const j = (i + 1) % count;
      const f = d - Math.floor(d);
      const ntx = tx[i] + (tx[j] - tx[i]) * f;
      const ntz = tz[i] + (tz[j] - tz[i]) * f;
      const l = Math.hypot(ntx, ntz) || 1;
      const lx = ntz / l;
      const lz = -ntx / l;
      return {
        x: px[i] + (px[j] - px[i]) * f + lx * lat,
        z: pz[i] + (pz[j] - pz[i]) * f + lz * lat,
        tx: ntx / l, tz: ntz / l, nx: lx, nz: lz,
        heading: Math.atan2(ntx, ntz),
        curv: curv[i] + (curv[j] - curv[i]) * f,
      };
    },
    // nearest centre-line point to (x, z); pass the last index as a hint to search locally
    nearest(x, z, hint = -1) {
      let best = 0;
      let bestD = Infinity;
      const scan = (from, span) => {
        for (let k = -span; k <= span; k++) {
          const i = (from + k + count * 4) % count;
          const d = (px[i] - x) * (px[i] - x) + (pz[i] - z) * (pz[i] - z);
          if (d < bestD) { bestD = d; best = i; }
        }
      };
      if (hint >= 0) scan(hint, 30);
      if (hint < 0 || bestD > 60 * 60) { bestD = Infinity; for (let i = 0; i < count; i += 4) { const d = (px[i] - x) * (px[i] - x) + (pz[i] - z) * (pz[i] - z); if (d < bestD) { bestD = d; best = i; } } scan(best, 5); }
      const ox = x - px[best];
      const oz = z - pz[best];
      const along = ox * tx[best] + oz * tz[best];
      return { i: best, s: wrap(best * step + along), lat: ox * nx[best] + oz * nz[best] };
    },
    bounds: null,
  };
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < count; i++) {
    minX = Math.min(minX, px[i]); maxX = Math.max(maxX, px[i]);
    minZ = Math.min(minZ, pz[i]); maxZ = Math.max(maxZ, pz[i]);
  }
  track.bounds = { minX, maxX, minZ, maxZ, cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2 };
  return track;
}
