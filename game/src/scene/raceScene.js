// Puts the picture together every frame: the circuit's world, twelve car bodies, the chase camera and the motion effects.
import * as THREE from 'three';
import { buildWorld } from '../world/buildWorld.js';
import { createChaseCamera } from '../world/chaseCamera.js';
import { buildCarModel } from '../carModels/buildCarModel.js';
import { createRaceFeel } from '../feel/raceFeel.js';
import { createRainStreaks } from '../feel/rainStreaks.js';

let renderer = null;

function sharedRenderer(canvas) {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  }
  return renderer;
}

export function createRaceScene(canvas, race) {
  const gl = sharedRenderer(canvas);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 1.6, 0.5, 9000);
  const wet = race.weather === 'rain' || race.weather === 'downpour';
  const world = buildWorld(wet ? { ...race.track, ink: 'storm' } : race.track, {}); // a wet race is printed in the storm inks
  scene.add(world.group);
  const chase = createChaseCamera(camera);
  const feel = createRaceFeel(scene, race.track);
  let rain = race.weather !== 'dry' ? createRainStreaks(scene, race.cars.length, race.weather) : null; // a sun shower starts it later
  const bodies = race.cars.map((car) => {
    const body = buildCarModel(car.spec, { livery: car.livery, isPlayer: car.isPlayer });
    scene.add(body);
    return body;
  });

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    gl.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function placeBodies(dt) {
    for (let k = 0; k < bodies.length; k++) {
      const car = race.cars[k];
      const body = bodies[k];
      const use = body.userData;
      body.position.set(car.x, 0, car.z);
      body.rotation.y = car.heading;
      if (use.setSteer) use.setSteer(car.steer * 0.42);
      if (use.spin) use.spin(car.speed * dt);
      if (use.setBrake) use.setBrake(car.brake > 0.2);
      if (use.setLean) use.setLean(Math.max(-0.09, Math.min(0.09, -car.sideLoad * 0.05)), Math.max(-0.05, Math.min(0.05, -car.accelNow * 0.004)));
    }
  }

  let lastLights = -1;
  // moves everything on by dt; pass draw = false to fast-forward without painting (staged photographs use it)
  function frame(dt, draw = true) {
    placeBodies(dt);
    if (race.lights !== lastLights) { world.setLights(race.lights); lastLights = race.lights; }
    chase.update(race.player, dt, race); // the camera first: the sunburst sky follows it
    world.update(race, dt, camera);
    feel.update(race, dt, camera, chase);
    if (!rain && race.weather !== 'dry') rain = createRainStreaks(scene, race.cars.length, race.weather);
    if (rain) rain.update(race, dt, camera);
    if (draw) gl.render(scene, camera);
  }

  function dispose() {
    feel.dispose();
    if (rain) rain.dispose();
    world.dispose();
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
    });
  }

  resize();
  placeBodies(0);
  chase.snap(race.player);
  return { scene, camera, chase, world, frame, resize, dispose, renderer: gl };
}
