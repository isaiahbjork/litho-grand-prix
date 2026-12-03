// Poster sheet: the full-window paper page every screen is typeset on; it owns the keyboard and closes cleanly.
import { el, put } from '../hud/typeset.js';

export function openPosterSheet(root, className, onKey) {
  const sheet = el('div', 'poster-sheet ' + className);
  root.appendChild(sheet);
  let open = true;

  function keydown(e) {
    if (!open) return;
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) return;
    if (onKey && onKey(e.key) === true) e.preventDefault();
  }
  window.addEventListener('keydown', keydown);

  return {
    sheet,
    close() {
      if (!open) return;
      open = false;
      window.removeEventListener('keydown', keydown);
      sheet.remove();
    },
  };
}

// The sheet's headline row: a big title at the left, a flourish note at the right, an ink rule under both.
export function sheetHead(title, note) {
  return put(el('div', 'sheet-head'), el('div', 'sheet-head__title', title), el('div', 'sheet-head__note poster-flourish', note));
}

// The sheet's foot: a line of small print at the left and the vermilion ENTER plate at the right.
export function sheetFoot(smallPrint, enterText, onEnter) {
  const foot = el('div', 'sheet-foot');
  const print = el('div', 'sheet-foot__print poster-flourish', smallPrint);
  const enter = el('div', 'sheet-enter', enterText);
  enter.addEventListener('click', (e) => {
    e.stopPropagation();
    onEnter();
  });
  put(foot, print, enter);
  return { foot, print };
}
