// Title poster: LITHO GRAND PRIX over a window onto the live picture, the rule "THE LINE PAYS" in three lines, PRESS ENTER.
import { el, put } from '../hud/typeset.js';
import { openPosterSheet } from './posterSheet.js';

const HOW_TO = ['BRAKE BEFORE THE BOARD', 'THE CORNER PAYS YOUR PURSE', 'CARRY IT OVER THE LINE TO BANK IT'];

// opts.picture: true (default) leaves a window onto the 3D canvas behind; false prints a sunburst there instead.
export function showTitle(root, { onStart, picture = true, circuits = 12, cars = 12 } = {}) {
  const start = () => onStart && onStart();
  const page = openPosterSheet(root, 'title-poster', (key) => (key === 'Enter' || key === ' ' ? (start(), true) : false));
  page.sheet.addEventListener('click', start);

  const top = el('div', 'title-poster__top');
  put(top,
    el('div', 'title-poster__kicker poster-flourish', 'a motor race printed in six inks'),
    el('div', 'title-poster__name', 'LITHO GRAND PRIX'));

  const window_ = el('div', 'title-poster__picture' + (picture ? '' : ' is-printed'));

  const bottom = el('div', 'title-poster__bottom');
  const rule = el('div', 'title-poster__rule');
  put(rule, el('div', 'title-poster__pays', 'THE LINE PAYS'), el('div', 'title-poster__pays-note poster-flourish', 'and only the line'));
  const how = el('div', 'title-poster__how');
  HOW_TO.forEach((text, i) => {
    put(how, put(el('div', 'title-poster__step'), el('span', 'title-poster__step-n', String(i + 1)), el('span', '', text)));
  });
  const scale = el('div', 'title-poster__scale', circuits + ' CIRCUITS · ' + cars + ' CARS · 12 ON THE GRID');
  const enter = el('div', 'title-poster__enter', 'PRESS ENTER');
  put(bottom, put(el('div', 'title-poster__row'), rule, how), put(el('div', 'title-poster__row title-poster__row--last'), scale, enter));

  put(page.sheet, top, window_, bottom);
  return { close: page.close };
}
