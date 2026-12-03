// Two wheels on the verge cost speed: the grass drags harder the faster you cross it.
export function grassDrag(car, race) {
  if (!car.offRoad) return 0;
  const v = Math.abs(car.speed);
  return v > 12 ? 2.5 + v * 0.12 : 0.6;
}
