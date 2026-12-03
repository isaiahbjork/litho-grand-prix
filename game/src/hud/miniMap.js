// Mini-map stamp: the circuit's shape as one fat ink line on paper, the chequered line, and every car as a dot.
import { el, put } from './typeset.js';

const INK = '#1D2433';
const PAPER = '#F3E7CF';
const CREAM = '#FFF6E0';
const VERMILION = '#E2432A';
const TAU = Math.PI * 2;

// Draws `track` to fit `canvas`, seen from above: +X to the right, +Z down the page, the way the circuits are drawn
// in their files (a true top-down view, so the heart is the right way up and left turns are left turns).
// Returns the projection so callers can place dots: { x(wx), y(wz), line }.
export function drawTrackShape(canvas, track, opts = {}) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const line = opts.line || Math.max(3, Math.min(W, H) * 0.085);
  const pad = opts.pad != null ? opts.pad : line * 1.6;
  const b = track.bounds;
  const cx = (b.minX + b.maxX) / 2;
  const cz = (b.minZ + b.maxZ) / 2;
  const k = Math.min((W - pad * 2) / (b.maxX - b.minX || 1), (H - pad * 2) / (b.maxZ - b.minZ || 1));
  const map = { line, k, x: (wx) => W / 2 + (wx - cx) * k, y: (wz) => H / 2 + (wz - cz) * k };

  ctx.clearRect(0, 0, W, H);
  if (opts.paper) {
    ctx.fillStyle = opts.paper;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.beginPath();
  for (let i = 0; i < track.count; i += 2) {
    if (i === 0) ctx.moveTo(map.x(track.px[i]), map.y(track.pz[i]));
    else ctx.lineTo(map.x(track.px[i]), map.y(track.pz[i]));
  }
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = opts.ink || INK;
  ctx.lineWidth = line;
  ctx.stroke();
  if (opts.finish !== false) drawChequerTick(ctx, track, map, line);
  return map;
}

// The finish line: a little chequered bar laid across the ink line at s = 0.
function drawChequerTick(ctx, track, map, line) {
  const cell = line * 0.5;
  ctx.save();
  ctx.translate(map.x(track.px[0]), map.y(track.pz[0]));
  ctx.rotate(Math.atan2(track.nz[0], track.nx[0]));
  ctx.fillStyle = INK;
  ctx.fillRect(-cell * 2 - 1.5, -cell - 1.5, cell * 4 + 3, cell * 2 + 3);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 2; r++) {
      ctx.fillStyle = (c + r) % 2 ? INK : CREAM;
      ctx.fillRect(-cell * 2 + c * cell, -cell + r * cell, cell, cell);
    }
  }
  ctx.restore();
}

export function createMiniMap(parent, track) {
  const SCALE = 3; // canvas pixels per design pixel, so the stamp stays crisp on big windows
  const box = el('div', 'mini-map');
  const canvas = el('canvas', 'mini-map__canvas');
  canvas.width = Math.round(6.3 * 16 * SCALE);
  canvas.height = Math.round(4.7 * 16 * SCALE);
  const name = el('div', 'mini-map__name', track.name);
  put(parent, put(box, canvas, name));

  const base = document.createElement('canvas');
  base.width = canvas.width;
  base.height = canvas.height;
  const map = drawTrackShape(base, track, { line: 7.5 * SCALE });
  const ctx = canvas.getContext('2d');

  function dot(car, isPlayer) {
    const r = map.line * (isPlayer ? 0.78 : 0.42);
    ctx.beginPath();
    ctx.arc(map.x(car.x), map.y(car.z), r, 0, TAU);
    ctx.fillStyle = isPlayer ? VERMILION : CREAM;
    ctx.fill();
    ctx.lineWidth = isPlayer ? SCALE * 1.2 : SCALE * 0.7;
    ctx.strokeStyle = isPlayer ? CREAM : INK;
    ctx.stroke();
  }

  return {
    update(race) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(base, 0, 0);
      const cars = race.cars;
      for (let i = 0; i < cars.length; i++) if (!cars[i].isPlayer) dot(cars[i], false);
      dot(race.player, true);
    },
  };
}

export { PAPER as MAP_PAPER };
