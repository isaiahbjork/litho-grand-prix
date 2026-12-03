// Atlas: every circuit as its shape drawn big in ink, with its name, what it is shaped like, length, corners and surface.
import { el, put } from '../hud/typeset.js';
import { drawTrackShape } from '../hud/miniMap.js';
import { openPosterSheet, sheetHead, sheetFoot } from './posterSheet.js';
import { stepInGrid } from './gridKeys.js';
import { cupFor, CUPS } from '../race/cupPoints.js';

function columnsFor(count) {
  return count <= 1 ? 1 : count <= 4 ? 2 : count <= 9 ? 3 : count <= 12 ? 4 : 5;
}

function circuitCard(track, round, cols) {
  const card = el('div', 'atlas-card');
  const shape = el('canvas', 'atlas-card__shape');
  shape.width = 480;
  shape.height = 270;
  drawTrackShape(shape, track, { line: cols >= 3 ? 24 : cols === 2 ? 19 : 13 });
  const km = (track.length / 1000).toFixed(2);
  const corners = track.corners ? track.corners.length : 0;
  return put(card,
    el('div', 'atlas-card__round', cupFor(track.id).cup.name.replace(' CUP', '') + ' · R' + cupFor(track.id).round),
    el('div', 'atlas-card__surface', track.surface || ''),
    shape,
    el('div', 'atlas-card__name', track.name),
    el('div', 'atlas-card__like poster-flourish', 'shaped like ' + track.shape),
    el('div', 'atlas-card__facts', km + ' KM · ' + corners + ' CORNERS · ' + (track.laps || 3) + ' LAPS'));
}

export function showAtlas(root, { tracks = [], selectedId, onPick, onBrowse } = {}) {
  const cols = columnsFor(tracks.length);
  let index = Math.max(0, tracks.findIndex((t) => t.id === selectedId));
  const page = openPosterSheet(root, 'atlas', (key) => {
    if (key === 'Enter' || key === ' ') return pick(), true;
    if (key === 'r' || key === 'R') return flip(), true;
    const next = stepInGrid(index, key, cols, tracks.length);
    if (next < 0) return false;
    select(next);
    return true;
  });
  const grid = el('div', 'sheet-grid atlas-grid atlas-grid--' + cols);
  grid.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
  grid.style.gridTemplateRows = 'repeat(' + Math.ceil(tracks.length / cols) + ', minmax(0, 1fr))';
  const cards = tracks.map((track, i) => {
    const card = grid.appendChild(circuitCard(track, i + 1, cols));
    card.addEventListener('click', () => (i === index ? pick() : select(i)));
    card.addEventListener('dblclick', pick);
    return card;
  });
  const foot = sheetFoot('', 'ENTER: RACE HERE', pick);
  const count = tracks.length === 1 ? 'one circuit' : tracks.length + ' circuits';
  put(page.sheet, sheetHead('THE ATLAS', count + ' shaped like things · raced both ways: ' + tracks.length * 2 + ' layouts · ' + CUPS.length + ' cups'), grid, foot.foot);
  let reverse = false;

  function select(i) {
    index = i;
    cards.forEach((card, n) => card.classList.toggle('is-picked', n === i));
    const track = tracks[i];
    if (!track) return;
    foot.print.textContent = track.name.charAt(0) + track.name.slice(1).toLowerCase() + ': ' + track.shape + ' on ' + (track.place || 'the map')
      + ', under the ' + (track.landmark || 'sun') + (reverse ? '. Raced BACKWARDS.' : '. R: race it backwards.');
    if (onBrowse) onBrowse(track.id);
  }

  function pick() {
    if (tracks[index] && onPick) onPick(tracks[index].id + (reverse ? '-reverse' : ''));
  }

  function flip() {
    reverse = !reverse;
    page.sheet.classList.toggle('is-reverse', reverse);
    select(index);
  }

  select(index);
  return { close: page.close };
}
