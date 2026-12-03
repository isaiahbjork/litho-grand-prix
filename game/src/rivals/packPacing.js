// Keeps the field close for the whole race: a car alone in clean air out front eases a touch to save its tyres,
// a car dropped off the back pushes on, and the tow does the rest. Nobody is ever out of the fight.
export function packPace(car, race) {
  const me = race.player;
  const gap = car.progress - me.progress; // metres ahead of the player (+) or behind (-)
  if (gap > 30) return 1 - Math.min(0.085, (gap - 30) / 800);
  if (gap < -30) return 1 + Math.min(0.075, (-gap - 30) / 650);
  return 1;
}
