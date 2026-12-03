// Race feel: runs every still-frame effect (speed, drift, scrape, tow, start, the line) off the race state.
import { createSpeedLines } from './speedLines.js';
import { createDriftSmoke } from './driftSmoke.js';
import { createSkidMarks } from './skidMarks.js';
import { createScrapeSparks } from './scrapeSparks.js';
import { createWallScars } from './wallScars.js';
import { createGrassDust } from './grassDust.js';
import { createTowRibbons } from './towRibbons.js';
import { createLineConfetti } from './lineConfetti.js';
import { createLaunchSmoke } from './launchSmoke.js';
import { createCameraShake } from './cameraShake.js';
import { createEventTap } from './eventTap.js';

export function createRaceFeel(scene, track) {
  const confetti = createLineConfetti(scene, track);
  const launch = createLaunchSmoke(scene);
  const shake = createCameraShake(track);
  const effects = [
    createSkidMarks(scene),
    createWallScars(scene, track),
    createSpeedLines(scene, track),
    createTowRibbons(scene),
    createDriftSmoke(scene),
    createGrassDust(scene),
    createScrapeSparks(scene),
    launch,
    confetti,
  ];
  const tap = createEventTap((event, race) => {
    // the player's own bank or finish gets the full shower; the rest of the field a handful each
    if (event.type === 'bank' || event.type === 'finish') confetti.burst(event.car || race.player, event.car && event.car !== race.player ? 22 : 90);
    else if (event.type === 'lightsOut') launch.burst(race);
    else if (event.type === 'scrape' || event.type === 'spill') shake.jolt(event.car, race);
  });

  function update(race, dt, camera, chaseCamera) {
    if (!race || !race.cars || !race.cars.length) return;
    const step = Math.min(dt, 0.05);
    tap.read(race);
    for (let i = 0; i < effects.length; i++) effects[i].update(race, step, camera);
    shake.update(race, step, chaseCamera);
  }

  function dispose() {
    for (let i = 0; i < effects.length; i++) effects[i].dispose();
  }

  return { update, dispose };
}
