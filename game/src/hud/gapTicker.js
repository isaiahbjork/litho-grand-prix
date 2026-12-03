// Gap ticker: "12 CARS IN 2.4 S" (how close the whole field is) and the gaps to the car ahead and the car behind.
import { el, put, setText } from './typeset.js';
import { gapText, surname } from './raceNumbers.js';

export function createGapTicker(parent) {
  const box = el('div', 'gap-ticker');
  const pack = el('div', 'gap-ticker__pack');
  const cars = el('span', 'gap-ticker__cars', '12 CARS IN ');
  const spread = el('span', 'gap-ticker__spread', '0.0 S');
  const rows = el('div', 'gap-ticker__rows');
  const ahead = el('span', 'gap-ticker__row');
  const behind = el('span', 'gap-ticker__row');
  put(parent, put(box, put(pack, cars, spread), put(rows, ahead, behind)));
  let lastSpread = -1;
  let lastAhead = -2;
  let lastBehind = -2;
  let lastPlace = -1;

  return {
    update(race) {
      const me = race.player;
      const order = race.order || race.cars;
      const tenths = Math.round((race.packSpread || 0) * 10);
      if (tenths !== lastSpread) {
        lastSpread = tenths;
        setText(cars, race.cars.length + ' CARS IN ');
        setText(spread, (tenths / 10).toFixed(1) + ' S');
      }
      const front = me.place > 1 ? order[me.place - 2] : null;
      const back = me.place < order.length ? order[me.place] : null;
      const a = front ? Math.round((me.gapAhead || 0) * 10) : -1;
      const b = back ? Math.round((back.gapAhead || 0) * 10) : -1;
      if (a === lastAhead && b === lastBehind && me.place === lastPlace) return;
      lastAhead = a;
      lastBehind = b;
      lastPlace = me.place;
      setText(ahead, front ? '▲ ' + surname(front.driver) + ' ' + gapText(a / 10) : '▲ CLEAR ROAD');
      setText(behind, back ? '▼ ' + surname(back.driver) + ' ' + gapText(b / 10) : '▼ NOBODY');
    },
  };
}
