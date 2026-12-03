// Cars cannot share a piece of road: two that touch are pushed apart and the one behind loses a little speed.
const REACH = 2.5; // metres between centres at which two cars rub

export function separateCars(race) {
  const cars = race.cars;
  for (let a = 0; a < cars.length; a++) {
    for (let b = a + 1; b < cars.length; b++) {
      const A = cars[a];
      const B = cars[b];
      const dx = B.x - A.x;
      const dz = B.z - A.z;
      const d2 = dx * dx + dz * dz;
      if (d2 >= REACH * REACH || d2 < 1e-6) continue;
      const d = Math.sqrt(d2);
      const push = (REACH - d) / 2;
      const ux = dx / d;
      const uz = dz / d;
      A.x -= ux * push; A.z -= uz * push;
      B.x += ux * push; B.z += uz * push;
      const behind = A.progress < B.progress ? A : B;
      behind.speed *= 0.985;
      A.rubbing = B.rubbing = 0.2;
    }
  }
}
