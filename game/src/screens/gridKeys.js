// Grid keys: move a selection around a grid of cards with the arrow keys or WASD; returns the new index.
const STEPS = {
  ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0], D: [1, 0],
  ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
  ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
};

export function stepInGrid(index, key, cols, count) {
  const step = STEPS[key];
  if (!step) return -1;
  const rows = Math.ceil(count / cols);
  let col = (index % cols + step[0] + cols) % cols;
  let row = (Math.floor(index / cols) + step[1] + rows) % rows;
  let next = row * cols + col;
  if (next >= count) next = step[1] ? col : count - 1; // a short last row: wrap to the top, or stop at the last card
  return next;
}
