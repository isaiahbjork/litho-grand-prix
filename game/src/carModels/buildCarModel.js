// Build a car model: picks the body for a spec's silhouette, bakes it in the livery's inks, wires wheels, lamp and lean.
import * as THREE from 'three';
import { createBodyParts } from './bodyParts.js';
import { carInks } from './carInks.js';
import { buildWheel } from './wheels.js';
import { buildBrakeLamps } from './brakeLamp.js';
import { buildRoundels } from './numberRoundel.js';
import { buildInkShadow } from './inkShadow.js';
import { cigarBody } from './cigarBody.js';
import { needleBody } from './needleBody.js';
import { teardropBody } from './teardropBody.js';
import { boattailBody } from './boattailBody.js';
import { hotrodBody } from './hotrodBody.js';
import { threewheelBody } from './threewheelBody.js';
import { tourerBody } from './tourerBody.js';
import { woodyBody } from './woodyBody.js';
import { limousineBody } from './limousineBody.js';
import { bubbleBody } from './bubbleBody.js';
import { vanBody } from './vanBody.js';
import { flatbedBody } from './flatbedBody.js';

// Each body adds its solids to the parts kit and returns { wheels, lamps, roundels }.
export const CAR_BODIES = {
  cigar: cigarBody,
  needle: needleBody,
  teardrop: teardropBody,
  boattail: boattailBody,
  hotrod: hotrodBody,
  threewheel: threewheelBody,
  tourer: tourerBody,
  woody: woodyBody,
  limousine: limousineBody,
  bubble: bubbleBody,
  van: vanBody,
  flatbed: flatbedBody,
};

export function buildCarModel(spec, opts = {}) {
  const livery = opts.livery || {};
  const inks = carInks(livery.body || spec.body, livery.trim || spec.trim);
  const number = livery.number ?? spec.number ?? 1;
  const parts = createBodyParts();
  const plan = (CAR_BODIES[spec.silhouette] || cigarBody)(parts, inks);

  const group = new THREE.Group();
  group.name = `car:${spec.id}`;
  // The chassis leans and dives; the wheels and the shadow stay flat on the road.
  const chassis = new THREE.Group();
  const body = parts.build();
  body.name = `${spec.silhouette}Body`;
  const lamps = buildBrakeLamps(plan.lamps);
  chassis.add(body, lamps.group, buildRoundels(plan.roundels, number));
  group.add(chassis);

  const wheels = plan.wheels.map((wheel) => buildWheel(wheel, inks));
  const box = body.geometry.boundingBox;
  let halfWidth = Math.max(box.max.x, -box.min.x);
  let zMin = box.min.z;
  let zMax = box.max.z;
  for (const wheel of wheels) {
    const { radius, width } = wheel.userData;
    halfWidth = Math.max(halfWidth, Math.abs(wheel.position.x) + width / 2);
    zMin = Math.min(zMin, wheel.position.z - radius);
    zMax = Math.max(zMax, wheel.position.z + radius);
    group.add(wheel);
  }
  // Slide everything so the origin sits under the middle of the car.
  const shift = -(zMin + zMax) / 2;
  chassis.position.z = shift;
  for (const wheel of wheels) wheel.position.z += shift;
  const length = zMax - zMin;
  const width = halfWidth * 2;
  group.add(buildInkShadow(length, width));

  group.userData = {
    id: spec.id,
    silhouette: spec.silhouette,
    wheels,
    chassis,
    length,
    width,
    height: box.max.y,
    // Front wheels turn; positive angle steers left (+X), same sign as a heading.
    setSteer(angle) {
      for (let i = 0; i < wheels.length; i++) {
        if (wheels[i].userData.steer) wheels[i].rotation.y = angle;
      }
    },
    // Roll every wheel by the distance travelled (metres, forward positive).
    spin(distance) {
      for (let i = 0; i < wheels.length; i++) {
        wheels[i].userData.tyre.rotation.x += distance / wheels[i].userData.radius;
      }
    },
    setBrake(on) {
      lamps.set(on);
    },
    // roll > 0 lifts the left side; pitch > 0 dips the nose (braking dive).
    setLean(roll, pitch) {
      chassis.rotation.z = roll;
      chassis.rotation.x = pitch;
    },
  };
  return group;
}
