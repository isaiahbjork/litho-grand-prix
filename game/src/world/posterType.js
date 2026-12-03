// Poster lettering for boards and the gantry: Barlow Condensed capitals drawn onto a small canvas texture.
import * as THREE from 'three';

const FACE = 'Barlow Condensed';
const waiting = [];
let asked = false;
let loaded = false;

function loadFace() {
  if (asked || typeof FontFace === 'undefined') return;
  asked = true;
  const url = new URL('../../vendor/fonts/BarlowCondensed-700.woff2', import.meta.url);
  new FontFace(FACE, `url(${url.href})`, { weight: '700' }).load().then((face) => {
    document.fonts.add(face);
    loaded = true;
    for (const redraw of waiting) redraw();
    waiting.length = 0;
  }).catch(() => {});
}

export function posterFont(px) {
  return `700 ${px}px "${FACE}", "Arial Narrow", sans-serif`;
}

// the biggest size (up to px) at which the text fits in maxWidth
export function fitType(ctx, text, maxWidth, px) {
  let size = px;
  ctx.font = posterFont(size);
  while (size > 8 && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = posterFont(size);
  }
  return size;
}

// paint(ctx, width, height) runs now, and once more when the poster face has arrived
export function letteredTexture(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    paint(ctx, width, height);
    texture.needsUpdate = true;
  };
  draw();
  if (!loaded) {
    waiting.push(draw);
    loadFace();
  }
  return texture;
}
