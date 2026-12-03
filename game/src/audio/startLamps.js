// Start lamps: one short beep as each red lamp lights, and a long high one when the lights go out.
export function createStartLamps(ctx, out) {
  let lastLamp = -1;
  let lastLampAt = -9;
  let lastGoAt = -9;

  function beep(hz, seconds, level) {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = hz;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(level, t + 0.01);
    gain.gain.setValueAtTime(level, t + seconds - 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain);
    gain.connect(out);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }

  return {
    // n = how many lamps are now lit (1..5); the same lamp called twice in a row only beeps once
    lamp(n) {
      const t = ctx.currentTime;
      if (n <= 0 || (n === lastLamp && t - lastLampAt < 0.5)) return;
      lastLamp = n;
      lastLampAt = t;
      beep(392 + 12 * n, 0.16, 0.16);
    },
    go() {
      const t = ctx.currentTime;
      if (t - lastGoAt < 1.5) return;
      lastGoAt = t;
      lastLamp = -1;
      beep(784, 0.55, 0.2);
    },
  };
}
