// The race's sound, mixed from one file per noise. Silent and harmless until the first key press starts WebAudio.
import { createEngineNote } from './engineNote.js';
import { createTyreSqueal } from './tyreSqueal.js';
import { createWallScrape } from './wallScrape.js';
import { createStartLamps } from './startLamps.js';
import { createLineBell } from './lineBell.js';

const VOLUME = 0.55;

export function createRaceAudio() {
  let ctx = null;
  let master = null;
  let engine = null;
  let squeal = null;
  let scrape = null;
  let lamps = null;
  let bell = null;
  let muted = false;
  let lastLights = 0;
  let primed = false; // false until the events already in the list have been skipped
  const heard = new WeakSet();

  function start() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AudioCtor = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtor) return;
    try {
      ctx = new AudioCtor();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : VOLUME;
      master.connect(ctx.destination);
      engine = createEngineNote(ctx, master);
      squeal = createTyreSqueal(ctx, master);
      scrape = createWallScrape(ctx, master);
      lamps = createStartLamps(ctx, master);
      bell = createLineBell(ctx, master);
    } catch (err) {
      ctx = null; // no sound on this machine: every call below stays a no-op
    }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', start);
    window.addEventListener('pointerdown', start);
  }

  function isPlayers(event, player) {
    return event.car === player || event.car === player.id || (event.car && event.car.isPlayer === true);
  }

  function play(event, player) {
    if (event.type === 'lightsOut') { lamps.go(); return; }
    if (!isPlayers(event, player)) return;
    if (event.type === 'bank') bell.ring();
    else if (event.type === 'finish') bell.flag();
    else if (event.type === 'spill') scrape.thump(1);
    else if (event.type === 'corner') {
      const pays = event.pays != null ? event.pays : (player.corner ? player.corner.pays : 0);
      if (pays > 0) bell.chime(pays); else bell.knock();
    }
  }

  return {
    // call every frame; reads the player's speed, throttle, drift and scrape, and any new race events
    update(race) {
      if (!ctx || !race || !race.player) return;
      const player = race.player;
      const kmh = Math.abs(player.kmh || 0);
      if (race.phase === 'finished' && player.finished && kmh < 5) engine.silence();
      else engine.update(kmh, player.throttle || 0);
      squeal.update(player.driftAmount || 0, kmh);
      scrape.update(player.scraping || 0, kmh);

      const lights = race.lights || 0;
      if (lights > lastLights) lamps.lamp(lights);
      else if (lights === 0 && lastLights > 0 && race.phase === 'racing') lamps.go();
      lastLights = lights;

      const events = race.events;
      if (!events) return;
      for (let i = events.length - 1; i >= 0 && i >= events.length - 24; i--) {
        const event = events[i];
        if (!event || heard.has(event)) break;
        heard.add(event);
        if (primed) play(event, player);
      }
      primed = true;
    },
    lightsOut() {
      if (lamps) lamps.go();
    },
    lamp(n) {
      if (lamps) lamps.lamp(n);
    },
    mute(on) {
      muted = !!on;
      if (master) master.gain.setTargetAtTime(muted ? 0 : VOLUME, ctx.currentTime, 0.03);
    },
  };
}
