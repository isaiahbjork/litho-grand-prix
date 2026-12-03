// A race from grid to flag: builds the twelve cars on their grid boxes and steps the whole field forward in time.
import { stepCar } from '../drive/carPhysics.js';
import { scrapeWalls } from '../drive/wallScrape.js';
import { separateCars } from '../drive/carContact.js';
import { sidewaysGrip } from '../drive/driftGrip.js';
import { watchCorners } from './brakeEarlyCorners.js';
import { crossTheLine } from './theLinePays.js';
import { updateTows } from './slipstreamTow.js';
import { armStart, stepStart, stepLaunch } from './startLights.js';
import { updateStandings } from './standings.js';
import { gridSlot } from './gridSlots.js';
import { racingLine, speedEnvelope } from '../rivals/racingLine.js';
import { driveRival } from '../rivals/rivalDriver.js';
import { RIVALS } from '../rivals/rivalRoster.js';
import { LIVERIES } from '../poster/inks.js';
import { planWeather, stepShowers, blowAcross } from './sunShowers.js';

export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// rivals' cars are pulled part of the way towards the field's average so twelve different silhouettes can race
// wheel to wheel; the player's car keeps every one of its own numbers
function performance(spec, isPlayer, mean) {
  const mix = (key) => (isPlayer ? spec[key] : spec[key] * 0.4 + mean[key] * 0.6);
  return {
    topSpeed: mix('topSpeed'), accel: mix('accel'), brake: mix('brake'), grip: mix('grip'),
    drift: spec.drift ?? 0.6,
    scrapeLoss: spec.weight > 1500 ? 0.65 : 1,
  };
}

function makeCar(id, spec, who, isPlayer, slot, track, mean, livery) {
  const perf = performance(spec, isPlayer, mean);
  return {
    id, spec, perf, livery, driver: who.driver, isPlayer, rival: !isPlayer, autopilot: false,
    skill: who.skill ?? 1, nerve: who.nerve ?? 0.5, homeLane: who.lane ?? 0, lane: who.lane ?? 0, lineLatNow: 0,
    x: slot.x, z: slot.z, heading: slot.heading, velHeading: slot.heading, speed: 0, kmh: 0,
    steer: 0, throttle: 0, brake: 0, handbrake: false, slip: 0, drifting: false, driftAmount: 0,
    scraping: 0, scrapeClock: 0, scrapedThisCorner: false, offRoad: false, rubbing: 0, sideLoad: 0, accelNow: 0,
    s: slot.s, lat: slot.lat, nearIndex: track.indexAt(slot.s), lap: 1, lapsDone: -1, progress: slot.s - track.length,
    place: id + 1, gapLeader: 0, gapAhead: 0, finished: false, finishTime: 0,
    purse: 0, banked: 0, purseWon: 0, spilled: 0, baseTop: perf.topSpeed, topNow: perf.topSpeed,
    tyre: 1, tow: 0, towFrom: null, paceTop: 1, launchBoost: 1, launchClock: 0,
    corner: null, nextCorner: null, toCorner: 0, watch: null, cornersGraded: 0, cornersEarly: 0,
    bestLap: 0, lastLap: 0, lapStartedAt: 0, line: null, envelope: null, blocker: null, blockerGap: Infinity,
    gridSlot: id + 1, towTime: 0, driftTime: 0,
  };
}

export function createRace(track, options = {}) {
  const specs = options.specs;
  const rng = seededRandom(options.seed ?? 1);
  const playerSpec = specs.find((s) => s.id === options.playerSpecId) || specs[0];
  const others = specs.filter((s) => s !== playerSpec);
  const mean = {};
  for (const key of ['topSpeed', 'accel', 'brake', 'grip']) mean[key] = specs.reduce((sum, s) => sum + s[key], 0) / specs.length;
  const playerGrid = Math.min(options.playerGrid ?? 7, others.length);
  const race = {
    track, laps: options.laps ?? track.laps ?? 3, phase: 'grid', lights: 0, time: 0, clock: 0,
    cars: [], player: null, order: [], finishers: [], packSpread: 0, bunch: 1,
    weather: 'dry', events: [], launch: null, rng, over: false, overClock: 0,
  };
  planWeather(race, options.weather);
  const line = racingLine(track);
  let rivalAt = 0;
  for (let k = 0; k <= others.length; k++) {
    const isPlayer = k === playerGrid;
    const spec = isPlayer ? playerSpec : others[rivalAt];
    const who = isPlayer ? { driver: 'YOU', skill: 0.985, nerve: 0.6, lane: 0 } : RIVALS[rivalAt % RIVALS.length];
    const livery = isPlayer ? { body: spec.body, trim: spec.trim, number: spec.number } : LIVERIES[(rivalAt + 1) % LIVERIES.length];
    const car = makeCar(k, spec, who, isPlayer, gridSlot(track, k), track, mean, livery);
    car.line = line;
    // nervy drivers brake late (full brakes), careful ones early (four fifths of them)
    car.envelope = speedEnvelope(track, sidewaysGrip(car, race), car.perf.brake * (0.78 + 0.2 * car.nerve));
    race.cars.push(car);
    if (isPlayer) race.player = car; else rivalAt++;
  }
  race.order = race.cars.slice();
  armStart(race, rng);
  updateStandings(race);
  return race;
}

const rivalInput = { steer: 0, throttle: 0, brake: 0, handbrake: false };
const idle = { steer: 0, throttle: 0, brake: 0, handbrake: false };

function locate(car, race) {
  const track = race.track;
  const at = track.nearest(car.x, car.z, car.nearIndex);
  const before = car.s;
  car.nearIndex = at.i;
  car.s = at.s;
  car.lat = at.lat;
  car.offRoad = Math.abs(at.lat) > track.halfWidth + 0.3;
  crossTheLine(car, race, before);
  car.progress = car.lapsDone * track.length + car.s;
}

export function stepRace(race, dt, playerInput = idle) {
  race.clock += dt;
  if (race.phase === 'grid' || race.phase === 'countdown') {
    stepStart(race, dt, playerInput);
    if (race.phase !== 'racing') return;
  }
  race.time += dt;
  stepLaunch(race, dt, playerInput);
  for (const car of race.cars) {
    const selfDriven = car.rival || car.autopilot || car.finished;
    const input = selfDriven ? driveRival(car, race, dt, rivalInput) : playerInput;
    stepCar(car, input, dt, race);
    blowAcross(car, race, dt);
    locate(car, race);
    scrapeWalls(car, race, dt);
    watchCorners(car, race);
    if (car.rubbing > 0) car.rubbing -= dt;
    if (car.tow > 0.3) car.towTime += dt;
    if (car.drifting) car.driftTime += dt;
  }
  separateCars(race);
  updateTows(race, dt);
  updateStandings(race);
  stepShowers(race);
  if (race.player.finished && race.phase === 'racing') race.phase = 'finished';
  if (race.phase === 'finished') race.overClock += dt;
}
