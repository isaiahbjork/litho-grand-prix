// Event tap: hands each new entry of race.events to the effects exactly once.
const LOOK_BACK = 24; // events are appended newest last; nothing fires more than this many in one frame

export function createEventTap(handle) {
  const seen = new WeakSet();

  function read(race) {
    const events = race.events;
    if (!events || !events.length) return;
    for (let i = Math.max(0, events.length - LOOK_BACK); i < events.length; i++) {
      const event = events[i];
      if (!event || seen.has(event)) continue;
      seen.add(event);
      const stale = typeof event.t === 'number' && typeof race.time === 'number' && event.t < race.time - 1;
      if (!stale) handle(event, race);
    }
  }

  return { read };
}
