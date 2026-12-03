// Garage: twelve cars as black side-view silhouettes on cards, with class and four stat bars; pick one for the grid.
import { el, put } from '../hud/typeset.js';
import { silhouetteSvg } from '../hud/carSilhouettes.js';
import { openPosterSheet, sheetHead, sheetFoot } from './posterSheet.js';
import { stepInGrid } from './gridKeys.js';

const COLS = 4;
// label, spec field, low end, high end (weight's range is taken from the cars themselves)
const STATS = [['SPEED', 'topSpeed', 150, 215], ['GRIP', 'grip', 0.9, 1.5], ['BRAKES', 'brake', 10, 16], ['WEIGHT', 'weight', 0, 0]];

function statBar(label, fraction) {
  const bar = el('div', 'stat-bar');
  const fill = el('div', 'stat-bar__fill');
  fill.style.width = Math.round(Math.max(0.08, Math.min(1, fraction)) * 100) + '%';
  return put(bar, el('span', 'stat-bar__label', label), put(el('div', 'stat-bar__track'), fill));
}

function carCard(spec, weights) {
  const card = el('div', 'garage-card');
  const car = el('div', 'garage-card__car');
  car.innerHTML = silhouetteSvg(spec.silhouette);
  const roundel = el('div', 'garage-card__roundel', String(spec.number == null ? '' : spec.number));
  roundel.style.background = spec.body || '';
  roundel.style.color = spec.trim || '';
  const stats = el('div', 'garage-card__stats');
  for (const [label, field, lo, hi] of STATS) {
    const from = field === 'weight' ? weights.min * 0.6 : lo;
    const to = field === 'weight' ? weights.max : hi;
    stats.appendChild(statBar(label, (spec[field] - from) / (to - from || 1)));
  }
  return put(card, car, roundel, el('div', 'garage-card__class', spec.klass), el('div', 'garage-card__name', spec.name), stats);
}

export function showGarage(root, { specs = [], selectedId, onPick, onBrowse } = {}) {
  const weights = { min: Math.min(...specs.map((s) => s.weight)), max: Math.max(...specs.map((s) => s.weight)) };
  let index = Math.max(0, specs.findIndex((s) => s.id === selectedId));
  const page = openPosterSheet(root, 'garage', (key) => {
    if (key === 'Enter' || key === ' ') return pick(), true;
    const next = stepInGrid(index, key, COLS, specs.length);
    if (next < 0) return false;
    select(next);
    return true;
  });
  const grid = el('div', 'sheet-grid garage-grid');
  const cards = specs.map((spec, i) => {
    const card = grid.appendChild(carCard(spec, weights));
    card.addEventListener('click', () => (i === index ? pick() : select(i)));
    card.addEventListener('dblclick', pick);
    return card;
  });
  const foot = sheetFoot('', 'ENTER: TO THE GRID', pick);
  put(page.sheet, sheetHead('THE GARAGE', specs.length + ' cars, told apart by their shadows. Pick one.'), grid, foot.foot);

  function select(i) {
    index = i;
    cards.forEach((card, n) => card.classList.toggle('is-picked', n === i));
    const spec = specs[i];
    if (!spec) return;
    foot.print.textContent = spec.name + ', ' + spec.topSpeed + ' km/h. ' + (spec.blurb || '');
    if (onBrowse) onBrowse(spec.id);
  }

  function pick() {
    if (specs[index] && onPick) onPick(specs[index].id);
  }

  select(index);
  return { close: page.close };
}
