// The line a rival drives (out wide before a corner, in to the apex, out again) and the fastest speed each metre
// of it can be taken at, worked backwards from every corner so the braking starts in time.
const lines = new Map();

function smooth(values, radius) {
  const n = values.length;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let sum = 0;
    for (let k = -radius; k <= radius; k++) sum += values[(i + k + n) % n];
    out[i] = sum / (2 * radius + 1);
  }
  return out;
}

// metres left (+) or right (-) of the centre line, per track sample
export function racingLine(track) {
  if (lines.has(track.id)) return lines.get(track.id);
  const n = track.count;
  const reach = track.halfWidth - 2;
  const bend = smooth(track.curv, 10);
  const inside = new Float32Array(n);
  for (let i = 0; i < n; i++) inside[i] = reach * Math.tanh(bend[i] * 90);
  const raw = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const ahead = inside[(i + 25) % n]; // the corner coming: set up on its outside
    const behind = inside[(i - 18 + n) % n]; // the corner just gone: let the car run out
    raw[i] = Math.max(-reach, Math.min(reach, inside[i] - 0.55 * ahead - 0.3 * behind));
  }
  const line = smooth(raw, 8);
  lines.set(track.id, line);
  return line;
}

// metres per second, per track sample, for a car with this much sideways grip and these brakes
export function speedEnvelope(track, gripAccel, brakeAccel) {
  const n = track.count;
  const env = new Float32Array(n);
  // 0.86 of the grip: a rival keeps a little in hand so it can hold its line with a car alongside
  for (let i = 0; i < n; i++) env[i] = Math.min(80, Math.sqrt((gripAccel * 0.86) / Math.max(Math.abs(track.curv[i]), 1e-4)));
  for (let pass = 0; pass < 2; pass++) {
    for (let i = n - 1; i >= 0; i--) {
      const next = env[(i + 1) % n];
      const reachable = Math.sqrt(next * next + 2 * brakeAccel * track.step);
      if (env[i] > reachable) env[i] = reachable;
    }
  }
  return env;
}
