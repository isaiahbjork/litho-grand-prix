// The finish: a chequered gantry carrying the circuit's name and five round start lamps, the chequered band, the grid boxes.
import * as THREE from 'three';
import { INK } from '../poster/inks.js';
import { createInkBatch, flatInkMesh, shadedInkMesh, at } from './inkBatch.js';
import { mixInk } from './inkMix.js';
import { paintPatch } from './trackRibbon.js';
import { letteredTexture, fitType } from './posterType.js';

const GANTRY_S = 3; // the gantry stands just past the line, so the painted band shows in front of it
const PAINT_Y = 0.045;
const BEAM_Y = 6.4;
const BEAM_H = 3.3;
const CHECK = 0.82; // size of a chequer on the beam
const LAMPS = 5;
const LAMP_R = 0.82;
const LAMP_GAP = 2.05;
const LAMP_Y = 5.25;
const GO_FLASH = 1.4; // seconds the lamps show "go" after lights out
const DARK = mixInk(INK.ink, INK.cream, 0.2);

function paintLineAndGrid(track) {
  const batch = createInkBatch();
  const hw = track.halfWidth;
  const cols = 10;
  for (let row = 0; row < 3; row++) {
    for (let c = 0; c < cols; c++) {
      const lat0 = -hw + (c * 2 * hw) / cols;
      const ink = (row + c) % 2 ? INK.cream : INK.ink;
      paintPatch(batch, track, -3 + row * 2, -1 + row * 2, lat0, lat0 + (2 * hw) / cols, PAINT_Y, ink);
    }
  }
  // twelve staggered grid boxes: a bar across the nose and two short sides
  for (let k = 0; k < 12; k++) {
    const s = -8 - (k * 72) / 11;
    const lat = k % 2 ? -3 : 3;
    paintPatch(batch, track, s + 2.9, s + 3.25, lat - 1.6, lat + 1.6, PAINT_Y, INK.cream);
    paintPatch(batch, track, s + 0.4, s + 2.9, lat - 1.6, lat - 1.3, PAINT_Y, INK.cream);
    paintPatch(batch, track, s + 0.4, s + 2.9, lat + 1.3, lat + 1.6, PAINT_Y, INK.cream);
  }
  return flatInkMesh(batch);
}

function nameBoard(track, width) {
  const texture = letteredTexture(1024, 96, (ctx, w, h) => {
    ctx.fillStyle = INK.cream;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = INK.vermilion;
    ctx.fillRect(0, 0, w, 7);
    ctx.fillRect(0, h - 7, w, 7);
    ctx.fillStyle = INK.ink;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '10px';
    fitType(ctx, track.name, w - 120, 84);
    ctx.fillText(track.name, w / 2, h / 2 + 5);
  });
  const board = new THREE.Mesh(new THREE.PlaneGeometry(width, 1.55), new THREE.MeshBasicMaterial({ map: texture }));
  board.position.set(0, BEAM_Y + 0.85, -0.5);
  board.rotation.y = Math.PI; // faces the cars coming up to the line
  return board;
}

export function buildFinishGantry(track) {
  const group = new THREE.Group();
  group.name = 'finishGantry';
  group.add(paintLineAndGrid(track));

  const frame = new THREE.Group();
  const line = track.posAt(GANTRY_S);
  frame.position.set(line.x, 0, line.z);
  frame.rotation.y = line.heading;
  group.add(frame);

  const post = track.halfWidth + 2.6;
  const span = post * 2 + 1.3;
  const top = BEAM_Y + BEAM_H;
  const solid = createInkBatch();
  for (const side of [1, -1]) {
    solid.box(side * post, 0, 0, 2.1, 0.7, 2.1, INK.ink);
    solid.box(side * post, 0.7, 0, 1.3, top + 0.4, 1.3, INK.vermilion);
    solid.box(side * post, 2.4, 0, 1.42, 0.9, 1.42, INK.cream);
    solid.drum(side * post, top + 1.1, 0, 1.0, 0, 1.7, INK.ink, 4, Math.PI / 4);
    solid.box(side * post, top + 2.6, 0, 0.14, 3.2, 0.14, INK.ink);
    solid.tri([side * post, top + 5.8, 0], [side * post, top + 4.5, 0], [side * post, top + 5.15, 2.4], INK.mustard);
  }
  solid.box(0, BEAM_Y, 0, span, BEAM_H, 0.9, INK.ink);
  solid.box(0, LAMP_Y - 1.1, -0.15, LAMP_GAP * (LAMPS - 1) + 2.6, 2.2, 0.6, INK.ink);
  frame.add(shadedInkMesh(solid));

  // two rows of chequers along the top of the beam, on both faces
  const flat = createInkBatch();
  const cols = Math.floor(span / CHECK);
  const x0 = (-cols * CHECK) / 2;
  for (const z of [-0.47, 0.47]) {
    for (let row = 0; row < 2; row++) {
      for (let c = 0; c < cols; c++) {
        const ink = (row + c) % 2 ? INK.cream : INK.ink;
        const xa = x0 + c * CHECK;
        const ya = top - (row + 1) * CHECK;
        flat.quad([xa, ya, z], [xa + CHECK, ya, z], [xa + CHECK, ya + CHECK, z], [xa, ya + CHECK, z], ink);
      }
    }
  }
  const disc = new THREE.CircleGeometry(LAMP_R, 24);
  const lamps = [];
  for (let k = 0; k < LAMPS; k++) {
    const x = (2 - k) * LAMP_GAP; // lamp 0 is on the driver's left
    flat.solid(new THREE.CircleGeometry(LAMP_R + 0.16, 24), INK.cream, at(x, LAMP_Y, -0.47, Math.PI));
    const lamp = new THREE.Mesh(disc, new THREE.MeshBasicMaterial({ color: DARK }));
    lamp.position.set(x, LAMP_Y, -0.5);
    lamp.rotation.y = Math.PI;
    lamps.push(lamp);
    frame.add(lamp);
  }
  frame.add(flatInkMesh(flat), nameBoard(track, span - 1.3));

  let lit = 0;
  let flash = 0;
  const show = (n, ink) => {
    for (let k = 0; k < LAMPS; k++) lamps[k].material.color.set(k < n ? ink : DARK);
  };
  return {
    group,
    // n red lamps lit; going from lit to 0 is lights out: all five flash teal for "go", then go dark
    setLights(n) {
      const count = Math.max(0, Math.min(LAMPS, n | 0));
      if (count === lit) return;
      if (count === 0) { flash = GO_FLASH; show(LAMPS, INK.teal); } else { flash = 0; show(count, INK.vermilion); }
      lit = count;
    },
    update(dt) {
      if (flash <= 0) return;
      flash -= dt;
      if (flash <= 0) show(0, DARK);
    },
  };
}
