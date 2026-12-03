// Place badge: "P3 OF 12" as an ink plate in the top margin; the plate turns vermilion when you lead.
import { el, put, setText, setFlag } from './typeset.js';

export function createPlaceBadge(parent) {
  const box = el('div', 'place-badge');
  const plate = el('span', 'place-badge__plate', 'P1');
  const of = el('span', 'place-badge__of', 'OF 12');
  put(parent, put(box, plate, of));
  let lastPlace = -1;
  let lastField = -1;

  return {
    update(race) {
      const place = race.player.place || 1;
      const field = race.cars.length;
      if (place === lastPlace && field === lastField) return;
      lastPlace = place;
      lastField = field;
      setText(plate, 'P' + place);
      setText(of, 'OF ' + field);
      setFlag(box, 'is-leading', place === 1);
    },
  };
}
