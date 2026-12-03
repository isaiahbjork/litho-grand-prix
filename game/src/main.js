// Boots the poster: title, garage, atlas, then round after round of the Litho Cup, twelve cars to a grid.
import { createRace, stepRace } from './race/raceState.js';
import { classify } from './race/photoFinish.js';
import { newCup, scoreRound, cupOver, cupTable, cupFor, CUPS } from './race/cupPoints.js';
import { WEATHERS } from './race/sunShowers.js';
import { CAR_SPECS } from './cars/carBook.js';
import { allTracks, trackById } from './tracks/trackBook.js';
import { createRaceScene } from './scene/raceScene.js';
import { createKeyboardDriver } from './input/keyboardDriver.js';
import { createHud } from './hud/posterHud.js';
import { showTitle } from './screens/titlePoster.js';
import { showGarage } from './screens/garage.js';
import { showAtlas } from './screens/atlas.js';
import { showResults } from './screens/photoFinish.js';
import { createRaceAudio } from './audio/raceAudio.js';
import { stageShot } from './shots/stagedShots.js';

const PHYSICS_STEP = 1 / 120;

const picture = document.getElementById('picture');
const margins = document.getElementById('margins');
const screens = document.getElementById('screens');
const keys = createKeyboardDriver(window);
const audio = createRaceAudio();

const game = {
  specId: CAR_SPECS[0].id,
  trackId: allTracks()[0].id,
  cup: null,
  race: null,
  scene: null,
  hud: null,
  screen: null,
  paused: false,
  round: 0,
  picture, margins, screens, keys, audio,
  startRace, endRace, openScreen,
};

function openScreen(screen) {
  if (game.screen) game.screen.close();
  game.screen = screen;
}

function endRace() {
  if (game.scene) game.scene.dispose();
  if (game.hud) game.hud.dispose();
  game.scene = game.hud = game.race = null;
}

// options: { seed, laps, weather, playerGrid, quiet } — the cup passes the round number as the seed
function startRace(trackId, options = {}) {
  endRace();
  openScreen(null);
  const track = trackById(trackId);
  game.trackId = track.id;
  game.race = createRace(track, { specs: CAR_SPECS, playerSpecId: game.specId, seed: options.seed ?? 1 + game.round, ...options });
  game.scene = createRaceScene(picture, game.race);
  game.hud = createHud(margins, track);
  game.hud.update(game.race);
  game.paused = false;
  game.resultsShown = false;
  return game.race;
}

// every round of a cup gets its own weather, each cup a different run through the eight
function cupWeather(round) {
  const cupNo = Math.max(0, CUPS.findIndex((c) => c.tracks.includes(game.trackId.replace(/-reverse$/, ''))));
  return WEATHERS[(round * 3 + cupNo) % WEATHERS.length];
}

// the cup the picked circuit belongs to, from that circuit on, all raced the way it was picked
function cupTracks() {
  const { cup } = cupFor(game.trackId);
  const reverse = game.trackId.endsWith('-reverse') ? '-reverse' : '';
  const first = Math.max(0, cup.tracks.indexOf(game.trackId.replace(/-reverse$/, '')));
  return [0, 1, 2, 3].map((k) => cup.tracks[(first + k) % cup.tracks.length] + reverse);
}

function showRoundResults() {
  game.resultsShown = true;
  const classification = classify(game.race);
  const table = scoreRound(game.cup, classification);
  openScreen(showResults(screens, {
    race: game.race, classification, cup: game.cup, table,
    onNext: () => {
      if (cupOver(game.cup)) { endRace(); toTitle(); return; }
      game.round = game.cup.round;
      startRace(game.cup.trackIds[game.cup.round], { weather: cupWeather(game.cup.round) });
    },
  }));
}

function toAtlas() {
  openScreen(showAtlas(screens, {
    tracks: allTracks(), selectedId: game.trackId,
    onPick: (id) => {
      game.trackId = id;
      game.round = 0;
      game.cup = newCup(cupTracks());
      startRace(id);
    },
  }));
}

function toGarage() {
  openScreen(showGarage(screens, { specs: CAR_SPECS, selectedId: game.specId, onPick: (id) => { game.specId = id; toAtlas(); } }));
}

function toTitle() {
  // a race runs itself behind the title, so the poster is already moving when you arrive
  const race = startRace(game.trackId, { seed: 9, quiet: true });
  race.player.autopilot = true;
  game.hud.show(false);
  openScreen(showTitle(screens, { onStart: () => { audio.mute(false); toGarage(); } }));
}

function handleTaps() {
  for (const code of keys.takeTaps()) {
    if (!game.race || game.screen) continue;
    if (code === 'KeyP' || code === 'Escape') game.paused = !game.paused;
    if (code === 'KeyR') startRace(game.trackId, { seed: 1 + game.round, weather: game.race.weatherPlan });
    if (code === 'KeyM') audio.mute('toggle');
  }
}

let last = performance.now();
let owed = 0;
function tick(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  handleTaps();
  if (game.race && game.scene && !game.frozen) {
    if (!game.paused) {
      owed += dt;
      const input = keys.read();
      let steps = 0;
      while (owed >= PHYSICS_STEP && steps < 12) { stepRace(game.race, PHYSICS_STEP, input); owed -= PHYSICS_STEP; steps++; }
      if (steps === 12) owed = 0;
    }
    game.scene.frame(game.paused ? 0 : dt);
    if (game.hud) game.hud.update(game.race);
    audio.update(game.race);
    if (game.race.phase === 'finished' && game.race.overClock > 2.2 && !game.resultsShown && game.cup) showRoundResults();
  }
  requestAnimationFrame(tick);
}

window.addEventListener('resize', () => game.scene && game.scene.resize());

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot, game, { CAR_SPECS, allTracks, classify, newCup, scoreRound, cupTable, showGarage, showAtlas, showResults, showTitle, stepRace });
else toTitle();
requestAnimationFrame(tick);
