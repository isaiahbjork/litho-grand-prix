// Photo finish: the results sheet. "WON BY 0.043 S", the two leaders' shadows at the line, and the full classification.
import { el, put } from '../hud/typeset.js';
import { silhouetteSvg } from '../hud/carSilhouettes.js';
import { clockText, lapTimeText } from '../hud/raceNumbers.js';
import { openPosterSheet, sheetFoot } from './posterSheet.js';
import { featsFor, FEATS } from '../race/raceFeats.js';
import { classify } from '../race/photoFinish.js';
import { medalFor } from '../race/lapMedals.js';
import { cupPointsFor } from './cupTable.js';

function cell(text, className = '') {
  return el('span', 'finish-cell ' + className, text == null ? '' : String(text));
}

function marginText(seconds) {
  return seconds.toFixed(seconds < 1 ? 3 : 2);
}

function gapCell(car, winner) {
  if (car === winner) return car.finished ? lapTimeText(car.finishTime) : 'LEADER';
  if (car.finished && winner.finished) return '+' + marginText(Math.max(0, car.finishTime - winner.finishTime));
  return car.gapLeader > 0 ? '+' + car.gapLeader.toFixed(1) + ' *' : 'RUNNING';
}

// The photograph: first and second as silhouettes in two lanes, noses at the chequered line, the gap drawn to scale-ish.
function finishPhoto(first, second, margin) {
  const photo = el('div', 'finish-photo');
  const lane = (car, back) => {
    const row = el('div', 'finish-photo__lane');
    row.innerHTML = silhouetteSvg(car.spec.silhouette);
    row.style.paddingRight = back + 'rem';
    return row;
  };
  put(photo, lane(first, 0.2), second ? lane(second, 0.2 + Math.min(1.6, 0.25 + margin * 3)) : el('div'), el('div', 'finish-photo__line'));
  return photo;
}

export function showResults(root, { race, onNext } = {}) {
  const next = () => onNext && onNext();
  const page = openPosterSheet(root, 'photo-finish', (key) => (key === 'Enter' || key === ' ' ? (next(), true) : false));
  const order = race.order && race.order.length ? race.order : race.cars.slice().sort((a, b) => a.place - b.place);
  const winner = order[0];
  const second = order[1];
  const margin = second ? (second.finished && winner.finished ? second.finishTime - winner.finishTime : second.gapLeader || 0) : 0;
  const me = race.player;

  const head = el('div', 'finish-head');
  const words = el('div', 'finish-head__words');
  put(words, el('div', 'finish-head__title', 'PHOTO FINISH'),
    el('div', 'finish-head__where poster-flourish', race.track.name.toLowerCase() + ', ' + race.laps + ' laps, ' + order.length + ' cars'));
  const won = el('div', 'finish-head__won');
  put(won, el('div', 'finish-head__by', second ? 'WON BY' : 'WON'), el('div', 'finish-head__margin', second ? marginText(Math.max(0, margin)) + ' S' : ''));
  put(head, words, finishPhoto(winner, second, Math.max(0, margin)), won);

  const table = el('div', 'finish-table');
  put(table, put(el('div', 'finish-row finish-row--head'), cell('POS'), cell('DRIVER'), cell('CAR'),
    cell('GAP', 'is-num'), cell('BEST LAP', 'is-num'), cell('BANKED', 'is-num'), cell('CUP', 'is-num')));
  order.forEach((car, i) => {
    const row = el('div', 'finish-row' + (car === me ? ' is-player' : i === 0 ? ' is-winner' : ''));
    const points = cupPointsFor(i + 1);
    put(table, put(row, cell('P' + (i + 1), 'finish-cell--pos'), cell(car.driver), cell(car.spec.name),
      cell(gapCell(car, winner), 'is-num'), cell(lapTimeText(car.bestLap), 'is-num'),
      cell('+' + Math.round(car.banked || 0) + ' KM/H', 'is-num'), cell(points ? '+' + points : '–', 'is-num finish-cell--cup')));
  });

  const feats = featsFor(me, race, classify(race));
  const medal = medalFor(me, race);
  const mine = (medal ? medal.name + ' LAP MEDAL · ' : '') + 'You: P' + me.place + ' of ' + order.length + ', ' + cupPointsFor(me.place) + ' pts · FEATS ' + feats.length + '/' + FEATS.length
    + (feats.length ? ': ' + feats.slice(0, 4).map((f) => f.name).join(', ') : '') + '.';
  const foot = sheetFoot(mine, 'ENTER: NEXT ROUND', next);
  put(page.sheet, head, table, foot.foot);
  return { close: page.close };
}
