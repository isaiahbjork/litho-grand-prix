// The purse: km/h a car has won in corners this lap. It is not the car's until it crosses the line with it.
export const PURSE_CAP = 24; // the most a car can carry at once
export const BANK_CAP = 45; // the most top speed the line will ever bank for one car

export function payPurse(car, kmh) {
  car.purse = Math.min(PURSE_CAP, car.purse + kmh);
  car.purseWon += kmh;
}

export function emptyPurse(car) {
  const carried = car.purse;
  car.purse = 0;
  return carried;
}
