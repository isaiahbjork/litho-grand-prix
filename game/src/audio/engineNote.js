// The player's engine: two detuned saws over a sub-octave square, pitched by speed through four gears.
const GEAR_TOPS = [58, 102, 150, 240]; // km/h at the top of each gear

export function gearFor(kmh) {
  let gear = 0;
  while (gear < GEAR_TOPS.length - 1 && kmh > GEAR_TOPS[gear]) gear++;
  return gear;
}

export function createEngineNote(ctx, out) {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.Q.value = 2.5;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  filter.connect(gain);
  gain.connect(out);
  const voice = (type, level) => {
    const osc = ctx.createOscillator();
    const mix = ctx.createGain();
    osc.type = type;
    mix.gain.value = level;
    osc.connect(mix);
    mix.connect(filter);
    osc.start();
    return osc;
  };
  const sawA = voice('sawtooth', 0.5);
  const sawB = voice('sawtooth', 0.35);
  const sub = voice('square', 0.3);

  return {
    update(kmh, throttle) {
      const t = ctx.currentTime;
      const gear = gearFor(kmh);
      const low = gear === 0 ? 0 : GEAR_TOPS[gear - 1] * 0.55; // revs drop to about a third on each upshift
      const rev = Math.min(1, Math.max(0, (kmh - low) / (GEAR_TOPS[gear] - low)));
      const hz = 44 + 96 * rev + 7 * gear + 10 * throttle;
      sawA.frequency.setTargetAtTime(hz, t, 0.05);
      sawB.frequency.setTargetAtTime(hz * 1.013 + 0.7, t, 0.05);
      sub.frequency.setTargetAtTime(hz / 2, t, 0.05);
      filter.frequency.setTargetAtTime(340 + 1500 * throttle + 520 * rev, t, 0.08);
      gain.gain.setTargetAtTime(0.09 + 0.15 * throttle + 0.04 * rev, t, 0.08);
    },
    silence() {
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    },
  };
}
