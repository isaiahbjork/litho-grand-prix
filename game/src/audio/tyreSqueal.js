// Tyre squeal: band-passed noise and a wavering whistle, as loud as the car is sideways.
import { noiseLoop } from './noiseLoop.js';

export function createTyreSqueal(ctx, out) {
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 1500;
  band.Q.value = 9;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  noiseLoop(ctx).connect(band);
  band.connect(gain);
  gain.connect(out);

  const whistle = ctx.createOscillator();
  const whistleMix = ctx.createGain();
  whistle.type = 'triangle';
  whistle.frequency.value = 980;
  whistleMix.gain.value = 0.22;
  whistle.connect(whistleMix);
  whistleMix.connect(gain);
  whistle.start();

  return {
    update(driftAmount, kmh) {
      const t = ctx.currentTime;
      const slide = kmh > 25 ? Math.min(1, Math.max(0, driftAmount)) : 0;
      const hz = 1150 + 520 * slide + 2 * kmh;
      gain.gain.setTargetAtTime(slide * slide * 0.2, t, 0.06);
      band.frequency.setTargetAtTime(hz, t, 0.1);
      whistle.frequency.setTargetAtTime(hz * 0.66, t, 0.12);
    },
    silence() {
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    },
  };
}
