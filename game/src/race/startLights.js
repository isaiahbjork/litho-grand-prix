// The start: five red lamps come on one by one, hold for a moment nobody can predict, and go out together.
// Where your right foot is when they go out decides the launch.
const LAMP_GAP = 0.75; // seconds between lamps
const GRID_PAUSE = 1.6; // seconds the grid sits before the first lamp

export function armStart(race, rng) {
  race.phase = 'grid';
  race.lights = 0;
  race.startClock = 0;
  race.hold = 0.7 + rng() * 1.1;
  race.launch = null;
  race.throttleDownAt = null;
}

function gradeLaunch(race) {
  const player = race.player;
  const at = race.throttleDownAt; // seconds relative to lights out (negative = early), null = not yet
  let grade = 'LATE';
  let boost = 0.9;
  if (at !== null && at < -0.45) { grade = 'WHEELSPIN'; boost = 0.72; }
  else if (at !== null && at <= 0.22) { grade = 'PERFECT LAUNCH'; boost = 1.3; }
  else if (at !== null && at <= 0.5) { grade = 'GOOD LAUNCH'; boost = 1.1; }
  player.launchBoost = boost;
  player.launchClock = 1.6;
  race.launch = { grade, reaction: at, t: 0 };
  race.events.push({ type: 'launch', car: player, t: 0, grade });
}

export function stepStart(race, dt, playerInput) {
  if (race.phase === 'grid') {
    race.startClock += dt;
    if (race.startClock >= GRID_PAUSE) { race.phase = 'countdown'; race.startClock = 0; }
    return;
  }
  if (race.phase !== 'countdown') return;
  race.startClock += dt;
  const lit = Math.min(5, 1 + Math.floor(race.startClock / LAMP_GAP));
  if (lit !== race.lights) { race.lights = lit; race.events.push({ type: 'lamp', t: race.time, n: lit }); }
  const lightsOutAt = 5 * LAMP_GAP + race.hold;
  race.time = race.startClock - lightsOutAt;
  const down = playerInput.throttle > 0.5;
  if (down && race.throttleDownAt === null) race.throttleDownAt = race.time;
  if (!down && race.time < -0.45) race.throttleDownAt = null; // lifting before the last lamp resets the foot
  if (race.startClock >= lightsOutAt) {
    race.phase = 'racing';
    race.lights = 0;
    race.time = 0;
    race.lightsOutClock = 0;
    race.events.push({ type: 'lightsOut', t: 0 });
    if (race.throttleDownAt !== null) gradeLaunch(race);
    for (const car of race.cars) if (car.rival) { car.launchBoost = 0.95 + car.nerve * 0.25; car.launchClock = 1.6; }
  }
}

// after lights out: a late right foot still gets graded, and every launch boost fades after a second and a half
export function stepLaunch(race, dt, playerInput) {
  if (!race.launch && playerInput.throttle > 0.5) { race.throttleDownAt = race.time; gradeLaunch(race); }
  for (const car of race.cars) {
    if (car.launchClock > 0) {
      car.launchClock -= dt;
      if (car.launchClock <= 0) car.launchBoost = 1;
    }
  }
}
