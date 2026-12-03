// Wall scrape: gritty low noise while the car rubs a wall, and a thump when it first hits or spills its purse.
import { noiseLoop } from './noiseLoop.js';

export function createWallScrape(ctx, out) {
  const grit = ctx.createBiquadFilter();
  grit.type = 'bandpass';
  grit.frequency.value = 520;
  grit.Q.value = 1.4;
  const rub = ctx.createGain();
  rub.gain.value = 0;
  const hit = ctx.createGain();
  hit.gain.value = 0;
  noiseLoop(ctx).connect(grit);
  grit.connect(rub);
  grit.connect(hit);
  rub.connect(out);
  hit.connect(out);
  let wasScraping = false;

  function thump(strength = 1) {
    const t = ctx.currentTime;
    hit.gain.cancelScheduledValues(t);
    hit.gain.setValueAtTime(0.5 * strength, t);
    hit.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    const drop = ctx.createOscillator();
    const dropGain = ctx.createGain();
    drop.frequency.setValueAtTime(150, t);
    drop.frequency.exponentialRampToValueAtTime(45, t + 0.18);
    dropGain.gain.setValueAtTime(0.4 * strength, t);
    dropGain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    drop.connect(dropGain);
    dropGain.connect(out);
    drop.start(t);
    drop.stop(t + 0.26);
  }

  return {
    thump,
    update(scraping, kmh) {
      const t = ctx.currentTime;
      const on = scraping !== 0 && kmh > 8;
      if (on && !wasScraping) thump(Math.min(1, 0.4 + kmh / 200));
      wasScraping = on;
      rub.gain.setTargetAtTime(on ? 0.16 + Math.min(0.2, kmh / 900) : 0, t, 0.04);
      grit.frequency.setTargetAtTime(380 + 3 * kmh, t, 0.1);
    },
    silence() {
      rub.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    },
  };
}
