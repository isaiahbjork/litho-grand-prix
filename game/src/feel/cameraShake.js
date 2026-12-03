// Camera shake: a tiny judder on the chase camera from speed, kerbs, grass and the wall. Sets chaseCamera.shake.
export function createCameraShake(track) {
  let clock = 0;
  let knock = 0; // a one-off jolt (wall strike) that dies away in a third of a second

  function jolt(car, race) {
    if (!car || car === race.player) knock = 1;
  }

  function update(race, dt, chaseCamera) {
    if (!chaseCamera || !chaseCamera.shake) return;
    const car = race.player || race.cars[0];
    clock += dt;
    knock = Math.max(0, knock - dt * 3);
    let size = 0;
    if (race.phase === 'racing' || race.phase === 'finished') {
      const fast = Math.min(1, Math.max(0, (car.kmh - 120) / 90));
      const onKerb = !car.offRoad && Math.abs(car.lat) > track.halfWidth - 0.7;
      size = 0.012 * fast + (car.scraping ? 0.05 : 0) + (car.offRoad ? 0.03 : 0) + (onKerb ? 0.02 : 0) + 0.09 * knock;
    }
    chaseCamera.shake.x = size * (Math.sin(clock * 61) + 0.6 * Math.sin(clock * 37.3 + 1.3)) * 0.6;
    chaseCamera.shake.y = size * (Math.sin(clock * 53 + 0.7) + 0.6 * Math.sin(clock * 29.1)) * 0.6;
  }

  return { update, jolt };
}
