// Keys to wheel and pedals: arrows or WASD drive, Space is the handbrake that throws the tail out.
import { TIDY_STEER } from '../drive/carPhysics.js';

const LEFT = ['ArrowLeft', 'KeyA'];
const RIGHT = ['ArrowRight', 'KeyD'];
const GO = ['ArrowUp', 'KeyW'];
const STOP = ['ArrowDown', 'KeyS'];

export function createKeyboardDriver(target = window) {
  const down = new Set();
  const taps = [];
  const input = { steer: 0, throttle: 0, brake: 0, handbrake: false };
  const any = (codes) => codes.some((c) => down.has(c));
  const onDown = (e) => {
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    if (!down.has(e.code)) taps.push(e.code);
    down.add(e.code);
  };
  const onUp = (e) => down.delete(e.code);
  const onBlur = () => down.clear();
  target.addEventListener('keydown', onDown);
  target.addEventListener('keyup', onUp);
  target.addEventListener('blur', onBlur);
  return {
    input,
    // a held key steers just inside the tyres' grip; the handbrake unlocks full lock and the slide
    read() {
      input.handbrake = down.has('Space');
      const lock = input.handbrake ? 1 : TIDY_STEER;
      input.steer = (any(LEFT) ? lock : 0) - (any(RIGHT) ? lock : 0);
      input.throttle = any(GO) ? 1 : 0;
      input.brake = any(STOP) ? 1 : 0;
      return input;
    },
    takeTaps() { return taps.splice(0, taps.length); },
    dispose() {
      target.removeEventListener('keydown', onDown);
      target.removeEventListener('keyup', onUp);
      target.removeEventListener('blur', onBlur);
    },
  };
}
