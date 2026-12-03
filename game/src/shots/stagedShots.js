// Photo mode (?shot=cover|start|garage|atlas|finish): sets up a moment of a real race, lets the game's own code
// run it forward, then holds the frame so a photograph can be taken. Nothing here draws; the game does.
import { packOnTrack } from './packOnTrack.js';

const STEP = 1 / 120;

// run the real race and the real picture forward together, without painting, so smoke and skids are in the air
function runOn(game, seconds, input, stepRace) {
  const idle = { steer: 0, throttle: 0, brake: 0, handbrake: false };
  let t = 0;
  let sinceFrame = 0;
  while (t < seconds) {
    stepRace(game.race, STEP, typeof input === 'function' ? input(t) : input || idle);
    t += STEP;
    sinceFrame += STEP;
    if (sinceFrame >= 1 / 60) { game.scene.frame(sinceFrame, false); sinceFrame = 0; }
  }
}

function hold(game) {
  game.frozen = true;
  game.scene.frame(0, true);
  if (game.hud) game.hud.update(game.race);
  requestAnimationFrame(() => {
    game.scene.frame(0, true);
    if (game.hud) game.hud.update(game.race);
    window.__shotReady = true;
  });
}

const SHOTS = {
  // lap 2 of 3: out of the last corner in a pack, a purse to bank, the line and its gantry dead ahead
  cover(game, kit, q) {
    game.specId = q.get('car') || 'cigar';
    const place = +(q.get('place') || 5);
    const race = game.startRace(q.get('track') || 'crescent-bay', { seed: +(q.get('seed') || 4), playerGrid: place - 1, weather: q.get('weather') || 'dry' });
    packOnTrack(race, {
      lap: 2, time: 61.3, back: +(q.get('back') || 150), playerPlace: place,
      purse: 9, banked: 14, rivalBank: [16, 14, 12, 15, 13, 11, 14, 12, 10, 13, 12],
    });
    race.player.autopilot = true; // the player drives the racing line flat out while the moment is set up
    runOn(game, +(q.get('run') || 0.8), null, kit.stepRace);
    const me = race.player;
    me.autopilot = false;
    me.purse = 9;
    if (!me.corner || me.corner.grade !== 'EARLY') {
      const c = race.track.corners[race.track.corners.length - 1];
      me.corner = { n: c.n, name: c.name, grade: 'EARLY', earlyM: 18, pays: 4, t: race.time - 1.1 };
    }
    hold(game);
  },
  // mid-corner in a pack, the player's tail out on the handbrake: smoke, skid marks and the drift angle in the margin
  drift(game, kit, q) {
    game.specId = q.get('car') || 'cigar';
    const place = +(q.get('place') || 5);
    const race = game.startRace(q.get('track') || 'crescent-bay', { seed: +(q.get('seed') || 4), playerGrid: place - 1, weather: q.get('weather') || 'dry' });
    packOnTrack(race, {
      lap: 2, time: 58.6, back: +(q.get('back') || 425), playerPlace: place,
      purse: 9, banked: 14, rivalBank: [16, 14, 12, 15, 13, 11, 14, 12, 10, 13, 12],
    });
    const me = race.player;
    me.autopilot = true;
    runOn(game, +(q.get('run') || 0.9), null, kit.stepRace);
    me.autopilot = false;
    const dir = me.nextCorner ? me.nextCorner.dir : 1;
    const slide = { steer: dir, throttle: 1, brake: 0, handbrake: true };
    runOn(game, +(q.get('slide') || 0.7), slide, kit.stepRace);
    me.purse = 9;
    if (!me.corner) {
      const c = race.track.corners[Math.max(0, race.track.corners.length - 2)];
      me.corner = { n: c.n, name: c.name, grade: 'EARLY', earlyM: 16, pays: 3, t: race.time - 4 };
    }
    hold(game);
  },
  // the last lap's crossing: the winner takes the flag under the chequered gantry with the field a breath behind
  line(game, kit, q) {
    game.specId = q.get('car') || 'cigar';
    const race = game.startRace(q.get('track') || 'anvil-works', { seed: 1, playerGrid: +(q.get('grid') || 7), weather: q.get('weather') || 'dry' });
    race.player.autopilot = true;
    const foot = { steer: 0, throttle: 1, brake: 0, handbrake: false };
    const near = () => { const L = race.order[0]; return L.lapsDone === race.laps - 1 && race.track.length - L.s < +(q.get('near') || 60); };
    let guard = 0;
    while (!near() && race.finishers.length === 0 && guard++ < 60000) kit.stepRace(race, STEP, foot);
    while (race.finishers.length === 0 && guard++ < 62000) runOn(game, 1 / 30, foot, kit.stepRace);
    runOn(game, +(q.get('after') || 0.12), foot, kit.stepRace);
    hold(game);
  },
  // the grid under five red lamps, a breath before they go out
  start(game, kit, q) {
    game.specId = q.get('car') || 'cigar';
    const race = game.startRace(q.get('track') || 'crescent-bay', { seed: +(q.get('seed') || 2), playerGrid: +(q.get('grid') || 7), weather: q.get('weather') || 'dry' });
    const foot = { steer: 0, throttle: 1, brake: 0, handbrake: false };
    let guard = 0;
    while (race.lights < 5 && guard++ < 4000) kit.stepRace(race, STEP, { steer: 0, throttle: 0, brake: 0 });
    runOn(game, 0.5, foot, kit.stepRace);
    hold(game);
  },
  // just after lights out: the launch graded, smoke off the line
  launch(game, kit, q) {
    game.specId = q.get('car') || 'cigar';
    const race = game.startRace(q.get('track') || 'crescent-bay', { seed: +(q.get('seed') || 2), playerGrid: +(q.get('grid') || 7), weather: q.get('weather') || 'dry' });
    let guard = 0;
    const still = { steer: 0, throttle: 0, brake: 0 };
    while (race.lights < 5 && guard++ < 8000) kit.stepRace(race, STEP, still); // all five lamps lit
    while (race.time < -0.1 && guard++ < 8000) kit.stepRace(race, STEP, still); // a tenth before they go out
    race.player.autopilot = true;
    runOn(game, +(q.get('run') || 1.3), { steer: 0, throttle: 1, brake: 0, handbrake: false }, kit.stepRace);
    hold(game);
  },
  garage(game, kit, q) {
    game.startRace('crescent-bay', { seed: 2 });
    game.hud.show(false);
    game.openScreen(kit.showGarage(game.screens, { specs: kit.CAR_SPECS, selectedId: q.get('car') || 'cigar', onPick() {} }));
    hold(game);
  },
  atlas(game, kit, q) {
    game.startRace('crescent-bay', { seed: 2 });
    game.hud.show(false);
    game.openScreen(kit.showAtlas(game.screens, { tracks: kit.allTracks(), selectedId: 'crescent-bay', onPick() {} }));
    hold(game);
  },
  // a whole race run by the game itself, then the classification it produced
  finish(game, kit, q) {
    game.specId = q.get('car') || 'cigar';
    const race = game.startRace(q.get('track') || 'crescent-bay', { seed: +(q.get('seed') || 3), playerGrid: +(q.get('grid') || 7), weather: q.get('weather') || 'dry' });
    race.player.autopilot = true;
    let guard = 0;
    const foot = { steer: 0, throttle: 1, brake: 0, handbrake: false };
    while (!(race.phase === 'finished' && race.overClock > 2.2) && guard++ < 60000) kit.stepRace(race, STEP, foot);
    game.scene.frame(1 / 60, false);
    const classification = kit.classify(race);
    const cup = kit.newCup([race.track.id]);
    const table = kit.scoreRound(cup, classification);
    game.openScreen(kit.showResults(game.screens, { race, classification, cup, table, onNext() {} }));
    hold(game);
  },
  title(game, kit) {
    const race = game.startRace('crescent-bay', { seed: 9 });
    race.player.autopilot = true;
    game.hud.show(false);
    game.openScreen(kit.showTitle(game.screens, { onStart() {} }));
    hold(game);
  },
};

export function stageShot(name, game, kit) {
  window.__shotReady = false;
  const q = new URLSearchParams(location.search);
  (SHOTS[name] || SHOTS.cover)(game, kit, q);
}
