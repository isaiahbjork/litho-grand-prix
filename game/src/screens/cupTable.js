// Cup table: the points a finishing place earns (12-9-7-5-4-3-2-1) and the championship standings sheet between rounds.
import { el, put } from '../hud/typeset.js';
import { openPosterSheet, sheetHead, sheetFoot } from './posterSheet.js';

export const CUP_POINTS = [12, 9, 7, 5, 4, 3, 2, 1];

export function cupPointsFor(place) {
  return CUP_POINTS[place - 1] || 0;
}

function cell(text, className = '') {
  return el('span', 'finish-cell ' + className, text == null ? '' : String(text));
}

// standings: [{ driver, car, points, wins, last (points from the last round), isPlayer }], any order.
export function showCupTable(root, { standings = [], round = 1, rounds = 12, nextTrack = '', onNext } = {}) {
  const next = () => onNext && onNext();
  const page = openPosterSheet(root, 'cup-table', (key) => (key === 'Enter' || key === ' ' ? (next(), true) : false));
  const rows = standings.slice().sort((a, b) => b.points - a.points || (b.wins || 0) - (a.wins || 0));
  const top = Math.max(1, rows.length ? rows[0].points : 1);
  const table = el('div', 'finish-table cup-table__rows');
  put(table, put(el('div', 'finish-row finish-row--head cup-row'),
    cell('POS'), cell('DRIVER'), cell('CAR'), cell('WINS', 'is-num'), cell('LAST', 'is-num'), cell('CUP POINTS', 'is-num')));
  rows.forEach((row, i) => {
    const line = el('div', 'finish-row cup-row' + (row.isPlayer ? ' is-player' : i === 0 ? ' is-winner' : ''));
    const bar = el('span', 'cup-row__bar');
    bar.style.width = Math.round((row.points / top) * 100) + '%';
    put(table, put(line, cell('P' + (i + 1), 'finish-cell--pos'), cell(row.driver), cell(row.car),
      cell(row.wins || 0, 'is-num'), cell(row.last ? '+' + row.last : '–', 'is-num'),
      put(cell('', 'is-num cup-row__points'), bar, el('b', '', String(row.points)))));
  });
  const foot = sheetFoot(nextTrack ? 'Next on the calendar: ' + nextTrack + '.' : 'The cup is decided.', 'ENTER: NEXT ROUND', next);
  put(page.sheet, sheetHead('THE POSTER CUP', 'after round ' + round + ' of ' + rounds), table, foot.foot);
  return { close: page.close };
}
