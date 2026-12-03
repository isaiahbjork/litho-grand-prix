// Mixes two poster inks into a third, the way a printer overlays two plates.
function channels(hex) {
  const v = parseInt(hex.slice(1), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

// t = 0 gives ink a, t = 1 gives ink b
export function mixInk(a, b, t) {
  const ca = channels(a);
  const cb = channels(b);
  let out = '#';
  for (let k = 0; k < 3; k++) {
    const v = Math.round(ca[k] + (cb[k] - ca[k]) * t);
    out += v.toString(16).padStart(2, '0');
  }
  return out;
}

// how light an ink is, 0 (black) to 1 (white)
export function inkLightness(hex) {
  const c = channels(hex);
  return (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255;
}
