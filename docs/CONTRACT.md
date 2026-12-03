# LITHO GRAND PRIX — build contract

A racing game for make.fun's "best racing game" bounty. three.js, static files, no build step, no network.
Deadline is hard and close: ship working code fast, then polish.

## The game in one paragraph

A 3D chase-cam circuit racer that looks like a **1930s lithograph race poster come alive**: flat inks on cream
paper (ink navy, vermilion, mustard, teal, sage, cream), an Art Deco **sunburst sky**, period cars with wildly
different silhouettes, and the whole interface **typeset in the poster's margins** so nothing ever sits on the road.
The rule that makes it its own: **THE LINE PAYS**. Brake before the board and clip the apex and the corner pays
km/h into your **purse**; the purse is only safe once you carry it across the **finish line**, which banks it as
top speed for the rest of the race. Scrape a wall and you spill half of what you have not banked. Twelve cars start,
the slipstream tow keeps them within a couple of seconds, and the last crossing of the line is a photo finish.

## What the judge rewards (an AI that sees 4 screenshots at 768x480 and smaller, plus file names)

1. Complete racing game in the screenshots: a track recognisable from one screenshot, a car on it, a lap counter,
   a speed readout, a finish line that means something.
2. Fun and depth: corners that reward braking early, cars and tracks that play differently, a field that stays close.
3. Feel and polish: speed you can see in the frame, a drift or a scrape that reads without sound, a start that
   feels like a start.
4. Look and originality: tracks with a shape you remember, cars told apart by silhouette, an interface that stays
   off the road.
5. Structure: source split into files with one clear job each, **named for what they do** (the judge quotes file
   names, so name files for the mechanic or thing: `brakeBoards.js`, `scrapeSparks.js`, `finishGantry.js`).

So: bold, simple shapes that read when the frame is shrunk to 250 px wide. Big type. No tiny detail. Many small,
well-named files (one job each, 30–150 lines) beat a few big ones.

## Art direction (everyone)

- Inks (use these exact values; import from `game/src/poster/inks.js`):
  paper `#F3E7CF`, paperDark `#E4D3B0`, ink `#1D2433`, vermilion `#E2432A`, mustard `#F0B429`, teal `#1F8A8A`,
  sea `#2F6DA8`, sage `#7FA37A`, olive `#5E7F4E`, sand `#E8C98F`, rose `#F4B6A0`, cream `#FFF6E0`, road `#3A3F4B`.
- Flat colour planes, hard two-tone shading (`MeshLambertMaterial({ flatShading: true })` with the shared lights, or
  `MeshBasicMaterial` for pure flats). No textures from files, no PBR, no shadow maps. Shadows are flat ink blobs.
- Poster type: `Barlow Condensed` 600/700, upper case, wide letter-spacing; `Fraunces` italic for flourishes.
  Fonts are in `game/vendor/fonts/` (`BarlowCondensed-500/600/700.woff2`, `Fraunces-var.woff2`).
- Nothing copied from any commercial game or real poster. Invented names only. No real brands.

## Conventions

- Units: metres, seconds, radians. three.js right-handed, **Y up**, the track lies on the XZ plane at y = 0.
- A heading `h` means forward = `(sin h, 0, cos h)`; `object.rotation.y = h`. Car models face **+Z**, origin on the
  ground under the car's centre. Left of travel for forward (0,0,1) is +X.
- `import * as THREE from 'three'` (index.html has an import map: `three` → `./vendor/three.module.min.js`).
  Only core three.js is available (no examples/jsm addons).
- ES modules, no build, no dependencies. Every file starts with a one-line comment saying its one job.
- Performance: one draw call per kind of thing where you can (InstancedMesh, merged BufferGeometry), no per-frame
  allocations in `update`, particle pools with fixed caps. Target 60 fps on a laptop GPU.
- The page is designed at **768 x 480 CSS px** and scales: `html { font-size: calc(min(100vw / 768, 100vh / 480) * 16px) }`,
  so size all DOM in `rem` (1rem = 16px at 768x480).

## Folders and owners (touch only your own folder; ask the lead for anything else)

| folder | owner | what |
| --- | --- | --- |
| `game/index.html`, `game/src/main.js`, `game/src/race/`, `game/src/drive/`, `game/src/rivals/`, `game/src/shots/`, `game/src/scene/raceScene.js`, `game/src/input/`, `game/src/poster/inks.js` | lead | boot, rules, physics, AI, staged screenshots, glue |
| `game/src/world/` | WORLD agent | road, kerbs, brake boards, finish gantry + start lamps, walls, stands, trees, landmarks, sunburst sky, chase camera |
| `game/src/cars/`, `game/src/carModels/` | CARS agent | 12 car spec files + 12 3D bodies told apart by silhouette |
| `game/src/hud/`, `game/src/screens/`, `game/styles/` | HUD agent | poster-margin HUD, mini-map, garage, atlas, results, title |
| `game/src/tracks/` (not `trackSpline.js`), `game/src/audio/` | TRACKS agent | 11 more circuits shaped like things, track check, WebAudio engine/squeal/beeps |
| `game/src/feel/` | FEEL agent | speed lines, drift smoke, skid marks, scrape sparks, tow ribbons, camera shake |

Your own test pages go in `devtest/<you>/` at the repo root (not shipped). The repo root is served at
`http://localhost:8090/` (so the game is `http://localhost:8090/game/index.html`, your page
`http://localhost:8090/devtest/<you>/x.html`; give your page the same import map, pointing at
`/game/vendor/three.module.min.js`). Screenshot rig:
`/opt/homebrew/bin/node <scratch>/tools/shoot.mjs "<url>" <out.png> 768 480 1 2500` then look at the PNG.
**Look at no more than 8 screenshots in total** (transcript size is capped) and convert to a small JPEG before
reading: `python3 -c "from PIL import Image; Image.open('a.png').convert('RGB').save('a.jpg', quality=72)"`.

## Shared data

### Track (built by `tracks/trackSpline.js`, get one with `trackById(id)` from `tracks/trackBook.js`)

```
track = {
  id, name, shape, place, landmark, surface: 'tarmac'|'cobble'|'dirt', ink (palette key), laps, width,   // from the def
  halfWidth, wallLat (= halfWidth + 6: walls stand this far left/right of the centre line),
  length (m), step (~2 m), count,
  px, pz, tx, tz, nx, nz, heading, curv: Float32Array(count)   // centre, unit tangent, unit LEFT normal, signed curvature (>0 left)
  corners: [{ n, name, dir (+1 left / -1 right), radius, turn, iEntry, iApex, iExit, sEntry, sApex, sExit, sBoard }],
  posAt(s, lat = 0) -> { x, z, tx, tz, nx, nz, heading, curv },   nearest(x, z, hint) -> { i, s, lat },
  wrap(s), indexAt(s), bounds: { minX, maxX, minZ, maxZ, cx, cz }
}
```
The start/finish line is at `s = 0`, crossing the road; cars drive towards increasing `s`. The grid forms up behind
the line (s from -8 back to -80), two columns at lat = ±3. Brake boards for each corner stand at `sEntry - 150`,
`- 100`, `- 50` on the outside of the corner (lat = -dir * (halfWidth + 2.5)).

A track def file (`tracks/<name>.js`) is `export default { id, name, shape, place, landmark, surface, ink, laps,
width, points: [[x, z], ...], cornerNames: [...] }` — see `tracks/crescentBay.js`.

### Car spec (`cars/<id>.js`, listed in `cars/carBook.js` as `CAR_SPECS`, `carById(id)`)

```
{ id, name, maker, klass: 'Grand Prix'|'Sports'|'Touring'|'Trade', silhouette: one of the 12 body keys below,
  body: '#hex', trim: '#hex', number: 7,
  topSpeed (km/h, 150..215), accel (m/s², 5..9), brake (m/s², 10..16), grip (lateral g, 0.9..1.5), weight (kg),
  drift (0..1, how willingly the tail steps out), blurb: 'one line on how it plays' }
```
Body keys (12 silhouettes, all invented, 1920s–50s flavour): `cigar` (open-wheel monoposto, long nose, tapering
tail), `needle` (record-breaker: very long, low, tail fin, faired wheels), `teardrop` (enclosed streamliner coupe
with a dorsal fin), `boattail` (two-seat roadster, pointed boat tail, cycle wings), `hotrod` (highboy, exposed
engine, big rear wheels), `threewheel` (cyclecar: two wheels in front, one behind), `tourer` (tall upright tourer,
big radiator, spare wheel on the tail), `woody` (wood-panelled estate with a roof rack), `limousine` (very long,
formal roof), `bubble` (tiny round microcar), `van` (tall baker's delivery van), `flatbed` (pickup truck carrying
barrels).

### Race state (lead's sim; everyone else only READS it)

```
race = {
  track, laps, phase: 'grid'|'countdown'|'racing'|'finished',
  lights: 0..5 red start lamps lit (0 after lights out), time: seconds since lights out (negative in countdown),
  cars: [car], player: car, order: [car] sorted by place, packSpread: seconds from P1 to last,
  weather: 'dry'|'rain', events: [{ type, car, t, ... }] newest last
     // types: 'lightsOut' 'launch' 'corner' 'bank' 'spill' 'scrape' 'overtake' 'lap' 'finish'
}
car = {
  id (0..n-1), spec, driver: 'M. Okafor', isPlayer,
  x, z, heading, speed (m/s forward), kmh, steer (-1..1, + left), throttle (0..1), brake (0..1),
  slip (rad, signed drift angle), drifting (bool), driftAmount (0..1),
  scraping (0, +1 = left wall, -1 = right wall), offRoad (bool),
  s, lat, lap (1-based), lapsDone, progress (m), place (1-based), gapLeader (s), gapAhead (s),
  finished, finishTime,
  purse (km/h won in corners, not yet banked), banked (km/h banked at the line), topNow (km/h: spec.topSpeed + banked),
  tyre (1 fresh .. 0 worn), tow (0..1 slipstream strength),
  corner: null | { n, name, grade: 'EARLY'|'CLEAN'|'LATE'|'SCRAPE', earlyM, pays, t },
  bestLap, lastLap
}
```

## What each module must export

### WORLD (`game/src/world/`)
- `buildWorld.js`: `export function buildWorld(track, opts = {}) -> { group: THREE.Group, update(race, dt, camera), setLights(n), dispose() }`
  composing one file per thing: `roadRibbon.js` (road + centre dashes + cream edge lines), `kerbStripes.js`
  (vermilion/cream kerbs inside and outside every corner), `brakeBoards.js` (150 / 100 / 50 boards with BIG
  numerals before each corner), `finishGantry.js` (a chequered gantry over s = 0 carrying the circuit's name and
  five round start lamps; a chequered band painted across the road; grid boxes behind it), `trackWalls.js` (low
  walls / hay bales at ±wallLat), `grassVerge.js`, `grandstands.js` (stands + bunting + instanced crowd near the
  line), `roadsideTrees.js` (instanced cypresses, umbrella pines, palms), `landmarks/<name>.js` (one bold landmark
  per circuit, 40–90 m tall so it shows over the road from the chase cam: lighthouse, windmill, gasometer,
  viaduct, clockTower, ferrisWheel, airship, cathedral, harbourCrane, waterTower, obelisk, bandstand — pick by
  `track.landmark`, fall back to lighthouse), `posterSky.js` (the signature: a huge sun disc with alternating
  cream/rose/mustard **rays**, banded hills in flat silhouettes, a flat sea with poster wave lines; it follows
  the camera), `lights.js`.
- `chaseCamera.js`: `export function createChaseCamera(camera) -> { update(car, dt, race), snap(car), shake: { x, y } }`
  — sits behind and above the player (about 7.5 m back, 3.2 m up, looking 9 m ahead), field of view widens from
  58° to 72° with speed, swings slightly to the outside in a drift. Add `shake.x/y` (set by FEEL) to its position.
- Shots need lots of the circuit in frame: keep the horizon at about 38% from the top.

### CARS (`game/src/cars/`, `game/src/carModels/`)
- `cars/<id>.js` × 12 (one per body key, invented names) and `cars/carBook.js`:
  `export const CAR_SPECS`, `export function carById(id)`. **Write these first** (the lead's sim needs them).
- `carModels/buildCarModel.js`: `export function buildCarModel(spec, opts = {}) -> THREE.Group` facing +Z, origin on
  the ground, real size (3.2–5.6 m long), composed from one file per body (`carModels/cigarBody.js`, …) plus shared
  `wheels.js`, `driverFigure.js` (leather helmet, goggles, scarf), `numberRoundel.js`, `inkShadow.js` (flat blob).
  `group.userData = { wheels: [...], length, width, setSteer(angle), spin(distance), setBrake(on), setLean(roll, pitch) }`.
  Bodies must be told apart **as silhouettes from behind and above** (chase cam) as well as from the side.
  `opts.livery = { body, trim, number }` overrides the spec's colours (the field uses 12 liveries).

### HUD (`game/src/hud/`, `game/src/screens/`, `game/styles/`)
- `hud/posterHud.js`: `export function createHud(root, track) -> { update(race), show(on), dispose() }`. A cream
  **top margin band** (2.6rem) and **bottom margin band** (3.1rem) frame the picture like a poster's border; all
  readouts are typeset there, one file each: `lapCounter.js` (LAP 2/3, huge), `placeBadge.js` (P3 of 12),
  `speedReadout.js` (187 KM/H, huge, plus gear), `purseMeter.js` (PURSE +9 KM/H → "BANK IT AT THE LINE", and
  BANKED +14), `gapTicker.js` ("12 CARS IN 2.4 S", car ahead/behind with gaps), `towMeter.js`, `tyreGauge.js`,
  `raceClock.js`, `cornerCall.js` (a banner in the SKY area under the top band: "T3 EAST HORN · BRAKED 22 M EARLY ·
  PAYS +3 KM/H", "SCRAPE! PURSE SPILLED −4", "THE LINE PAYS: +9 KM/H BANKED"; never over the road),
  `miniMap.js` (the circuit's shape as a bold ink line in a paper stamp hanging under the top band at the right,
  7rem wide, all cars as dots, the line marked; `export function drawTrackShape(canvas, track, opts)` reused by
  the atlas), `startCall.js` (five lamps + "LIGHTS OUT", launch grade), `keysLine.js`.
- `screens/titlePoster.js` (`showTitle(root, { onStart })`), `screens/garage.js`
  (`showGarage(root, { specs, selectedId, onPick })`: 12 cars as **black side-view silhouettes** drawn in SVG by
  `hud/carSilhouettes.js`, with class, stat bars and blurb), `screens/atlas.js`
  (`showAtlas(root, { tracks, selectedId, onPick })`: every circuit's shape + name + length + corners + surface),
  `screens/photoFinish.js` (`showResults(root, { race, onNext })`: "PHOTO FINISH · WON BY 0.043 S", the full
  classification with gaps, best laps, purse banked, cup points), `screens/cupTable.js`. Each returns `{ close() }`.
- All screens: poster layout, big type, readable at 250 px wide.

### TRACKS (`game/src/tracks/`, `game/src/audio/`)
- 11 more circuit files, each a closed loop **shaped like a thing you can name at a glance** and named for it
  (keyhole, fish, boot, pear, arrowhead, bow tie with a pinched waist, mitten, heart, anvil, kettle, wishbone…),
  no crossings, 1.2–2.4 km, min radius ≥ 22 m, any two non-neighbouring parts ≥ 40 m apart, a straight of
  ≥ 150 m through points[0] → points[1] for the grid, varied `surface`, `landmark`, `ink`, 6–12 named corners.
  Add them to `trackBook.js`. Check with `/opt/homebrew/bin/node <scratch>/tools/trackcheck.mjs` (must print OK).
- `audio/raceAudio.js`: `export function createRaceAudio() -> { update(race), lightsOut(), lamp(n), mute(on) }`
  from one file per sound (`engineNote.js`, `tyreSqueal.js`, `wallScrape.js`, `startLamps.js`, `lineBell.js`),
  WebAudio oscillators and noise only, started on the first key press.

### FEEL (`game/src/feel/`)
- `raceFeel.js`: `export function createRaceFeel(scene, track) -> { update(race, dt, camera, chaseCamera), dispose() }`
  composing one file per effect: `speedLines.js` (poster speed streaks: long cream/ink lines streaming past the
  road edges and off the car tails, stronger with speed), `driftSmoke.js` (flat cream puffs off the rear tyres when
  `car.drifting`), `skidMarks.js` (dark ribbons left on the road, ring buffer), `scrapeSparks.js` (mustard/vermilion
  sparks at the wall side when `car.scraping`), `grassDust.js` (off road), `towRibbons.js` (slipstream ribbons
  between a car and the one it is towing behind when `car.tow > 0.3`), `lineConfetti.js` (chequered burst when a
  car banks at the line: `race.events` type `'bank'`), `launchSmoke.js`, `cameraShake.js` (sets `chaseCamera.shake`).
  Every effect must **read in a still frame** — the judge sees screenshots only.
