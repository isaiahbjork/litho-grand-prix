// Corner call: a ribbon in the sky that says what the last corner paid, when the purse spills, and when the line banks it.
import { el, put, setText } from './typeset.js';

const HOLD = 3.4; // seconds a call stays up
const MINUS = '−';

function amountOf(ev) {
  const v = ev.amount ?? ev.pays ?? ev.kmh ?? ev.value ?? ev.purse ?? ev.lost ?? 0;
  return Math.round(Math.abs(v) * 10) / 10;
}

function gradeWords(c) {
  const early = Math.round(c.earlyM || 0);
  if (c.grade === 'EARLY') return 'BRAKED ' + early + ' M EARLY';
  if (c.grade === 'CLEAN') return early > 0 ? 'BRAKED ' + early + ' M EARLY' : 'CLEAN APEX';
  if (c.grade === 'LATE') return 'BRAKED TOO LATE';
  return 'SCRAPED THE WALL';
}

export function createCornerCall(parent) {
  const box = el('div', 'corner-call');
  const kicker = el('div', 'corner-call__kicker');
  const pays = el('div', 'corner-call__pays');
  put(parent, put(box, kicker, pays));
  let seenCornerT = null;
  let seenEvent = null;
  let until = -Infinity;
  let up = false;

  function say(kind, small, big, now) {
    box.className = 'corner-call is-up corner-call--' + kind;
    setText(kicker, small);
    setText(pays, big);
    until = now + HOLD;
    up = true;
  }

  function sayCorner(c, now) {
    const paid = Math.round((c.pays || 0) * 10) / 10;
    const kind = paid > 0 ? 'paid' : c.grade === 'SCRAPE' ? 'spill' : 'late';
    const big = paid > 0 ? 'PAYS +' + paid + ' KM/H' : c.grade === 'SCRAPE' ? 'SCRAPE! NO PAY' : 'PAYS NOTHING';
    say(kind, 'T' + c.n + ' ' + c.name + ' · ' + gradeWords(c), big, now);
  }

  function sayEvent(ev, me, now) {
    const sum = amountOf(ev);
    if (ev.type === 'spill') say('spill', 'INTO THE WALL', 'SCRAPE! PURSE SPILLED ' + MINUS + sum, now);
    else if (sum > 0) say('bank', 'LAP ' + (me.lapsDone || 0) + ' DONE · OVER THE LINE', 'THE LINE PAYS: +' + sum + ' KM/H BANKED', now);
  }

  return {
    update(race) {
      const me = race.player;
      const now = race.time;
      const c = me.corner;
      if (c && c.t !== seenCornerT) {
        seenCornerT = c.t;
        if (now - c.t < HOLD) sayCorner(c, c.t);
      }
      const evs = race.events;
      const newest = evs && evs.length ? evs[evs.length - 1] : null;
      if (newest && newest !== seenEvent) {
        for (let i = evs.length - 1, n = 0; i >= 0 && n < 16 && evs[i] !== seenEvent; i--, n++) {
          const ev = evs[i];
          if (ev.car !== me && ev.car !== me.id) continue;
          if ((ev.type === 'spill' || ev.type === 'bank') && now - ev.t < HOLD) {
            sayEvent(ev, me, ev.t);
            break;
          }
        }
        seenEvent = newest;
      }
      if (up && now > until) {
        up = false;
        box.className = 'corner-call';
      }
    },
  };
}
