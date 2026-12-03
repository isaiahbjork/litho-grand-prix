// Purse meter: the km/h won in corners but not yet safe ("BANK IT AT THE LINE"), and the km/h already banked.
import { el, put, setText, setFlag } from './typeset.js';
import { signedKmh } from './raceNumbers.js';

export function createPurseMeter(parent) {
  const box = el('div', 'purse-meter');
  const stack = el('div', 'purse-meter__stack');
  const sum = el('span', 'purse-meter__sum', '+0');
  const bank = el('div', 'purse-meter__bank');
  put(bank, el('div', '', 'BANK IT AT'), el('div', '', 'THE LINE →'));
  const bankedLabel = el('span', 'margin-label', 'BANKED');
  const banked = el('span', 'purse-meter__banked', '+0');
  put(stack, el('span', 'margin-label', 'PURSE'), el('span', 'margin-label', 'KM/H'));
  put(parent, put(box, stack, sum, bank, bankedLabel, banked));
  let lastPurse = NaN;
  let lastBanked = NaN;

  return {
    update(race) {
      const me = race.player;
      const purse = Math.round(me.purse || 0);
      const safe = Math.round(me.banked || 0);
      if (purse !== lastPurse) {
        lastPurse = purse;
        setText(sum, signedKmh(purse));
        setFlag(box, 'is-holding', purse > 0);
      }
      if (safe !== lastBanked) {
        lastBanked = safe;
        setText(banked, signedKmh(safe));
      }
    },
  };
}
