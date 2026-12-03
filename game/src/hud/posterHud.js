// The poster HUD: two paper margin bands frame the picture and carry every readout, so nothing sits on the road.
import { el, put } from './typeset.js';
import { createLapCounter } from './lapCounter.js';
import { createPlaceBadge } from './placeBadge.js';
import { createRaceClock } from './raceClock.js';
import { createGapTicker } from './gapTicker.js';
import { createPurseMeter } from './purseMeter.js';
import { createTowMeter } from './towMeter.js';
import { createTyreGauge } from './tyreGauge.js';
import { createKeysLine } from './keysLine.js';
import { createSpeedReadout } from './speedReadout.js';
import { createCornerCall } from './cornerCall.js';
import { createStartCall } from './startCall.js';
import { createMiniMap } from './miniMap.js';
import { createScaleImprint } from './scaleImprint.js';
import { createWeatherStamp } from './weatherStamp.js';
import { createDriftMeter } from './driftMeter.js';

export function createHud(root, track, opts = {}) {
  const frame = el('div', 'poster-hud');
  const top = el('div', 'margin-band margin-band--top');
  const bottom = el('div', 'margin-band margin-band--bottom');
  const sky = el('div', 'sky-slot'); // the top 30% of the picture: the only place anything may hang
  const skyCentre = sky.appendChild(el('div', 'sky-slot__centre'));
  const zone = (band, side) => band.appendChild(el('div', 'margin-zone margin-zone--' + side));

  const topLeft = zone(top, 'left');
  const topCentre = zone(top, 'centre');
  const topRight = zone(top, 'right');
  const bottomLeft = zone(bottom, 'left');
  const bottomCentre = zone(bottom, 'centre');
  const bottomRight = zone(bottom, 'right');
  const stack = bottomCentre.appendChild(el('div', 'margin-stack'));
  const meters = stack.appendChild(el('div', 'margin-row'));

  const lap = createLapCounter(topLeft);
  topLeft.appendChild(el('span', 'margin-rule'));
  const parts = [
    lap,
    createPlaceBadge(topLeft),
    createRaceClock(topCentre, track),
    createGapTicker(topRight),
    createPurseMeter(bottomLeft),
    createTowMeter(meters),
    createDriftMeter(meters),
    createTyreGauge(meters),
    createKeysLine(stack, opts.keys),
    createSpeedReadout(bottomRight),
    createStartCall(skyCentre),
    createCornerCall(skyCentre),
    createMiniMap(sky, track),
    createWeatherStamp(sky, track),
    createScaleImprint(frame),
  ];
  put(frame, sky, top, bottom);
  root.appendChild(frame);

  return {
    update(race) {
      if (!race || !race.player) return;
      for (let i = 0; i < parts.length; i++) parts[i].update(race);
    },
    show(on) {
      frame.style.display = on === false ? 'none' : '';
    },
    dispose() {
      frame.remove();
    },
  };
}
