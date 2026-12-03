// Lays strips and painted patches along the centre line (shared by the road, kerbs, verge, walls and grid paint).

// the point lat metres left of centre-line sample i, at height y
export function edgePoint(track, i, lat, y) {
  const n = track.count;
  const j = ((i % n) + n) % n;
  return [track.px[j] + track.nx[j] * lat, y, track.pz[j] + track.nz[j] * lat];
}

// one quad from sample i to i + 1, running from (latA, yA) across to (latB, yB)
export function layStrip(batch, track, i, latA, latB, yA, yB, ink) {
  batch.quad(
    edgePoint(track, i, latA, yA),
    edgePoint(track, i + 1, latA, yA),
    edgePoint(track, i + 1, latB, yB),
    edgePoint(track, i, latB, yB),
    ink,
  );
}

// a painted rectangle on the road between distances s0..s1 and offsets lat0..lat1
export function paintPatch(batch, track, s0, s1, lat0, lat1, y, ink) {
  const a = track.posAt(s0, lat0);
  const b = track.posAt(s1, lat0);
  const c = track.posAt(s1, lat1);
  const d = track.posAt(s0, lat1);
  batch.quad([a.x, y, a.z], [b.x, y, b.z], [c.x, y, c.z], [d.x, y, d.z], ink);
}
