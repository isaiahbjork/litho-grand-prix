// Ink segments: a labelled row of small printed blocks, filled left to right; shared by the tow meter and the tyre gauge.
import { el, put, setText } from './typeset.js';

export function createInkSegments(parent, className, labelText, count = 5) {
  const box = el('div', 'ink-segments ' + className);
  const label = el('span', 'ink-segments__label', labelText);
  const bar = el('span', 'ink-segments__bar');
  const segs = [];
  for (let i = 0; i < count; i++) segs.push(bar.appendChild(el('span', 'ink-segments__seg')));
  put(parent, put(box, label, bar));
  let lit = -1;

  return {
    box,
    fill(fraction) {
      const n = Math.max(0, Math.min(count, Math.round(fraction * count)));
      if (n === lit) return;
      lit = n;
      for (let i = 0; i < count; i++) segs[i].classList.toggle('is-on', i < n);
    },
    label(text) {
      setText(label, text);
    },
  };
}
