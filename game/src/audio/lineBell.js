// The line bell: a brass bell that rings when the purse is banked at the finish line, and a small chime for a paid corner.
const PARTIALS = [[1, 1], [2.76, 0.5], [5.4, 0.25], [8.93, 0.12]]; // [pitch ratio, level] of a struck bell

export function createLineBell(ctx, out) {
  function strike(hz, level, seconds, delay = 0) {
    const t = ctx.currentTime + delay;
    for (let i = 0; i < PARTIALS.length; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const life = seconds / (1 + i * 0.7);
      osc.frequency.value = hz * PARTIALS[i][0];
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(level * PARTIALS[i][1], t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + life);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + life + 0.02);
    }
  }

  return {
    // the purse crossing the line: a bright two-note ring
    ring(level = 0.22) {
      strike(660, level, 1.3);
      strike(880, level * 0.9, 1.5, 0.11);
    },
    // the chequered flag: three rings
    flag() {
      strike(660, 0.22, 1.2);
      strike(660, 0.22, 1.2, 0.3);
      strike(990, 0.24, 2.2, 0.6);
    },
    // a corner that paid: one small chime, higher the more it paid
    chime(pays = 1) {
      strike(1040 + 60 * Math.min(6, pays), 0.07, 0.35);
    },
    // a late or scrappy corner: a dull knock
    knock() {
      strike(196, 0.09, 0.2);
    },
  };
}
