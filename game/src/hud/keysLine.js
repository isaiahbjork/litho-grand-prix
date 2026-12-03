// Keys line: one small line of driving keys under the meters in the bottom margin.
import { el } from './typeset.js';

export const DEFAULT_KEYS = 'ARROWS OR WASD: DRIVE · SPACE: HANDBRAKE';

export function createKeysLine(parent, text = DEFAULT_KEYS) {
  const line = el('div', 'keys-line', text || DEFAULT_KEYS);
  parent.appendChild(line);

  return {
    update() {},
    set(newText) {
      line.textContent = newText;
    },
  };
}
