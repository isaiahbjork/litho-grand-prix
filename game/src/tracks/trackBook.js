// The atlas: every circuit, one file each, each named for the shape it draws on the map.
import { buildTrack } from './trackSpline.js';
import crescentBay from './crescentBay.js';
import keyholePier from './keyholePier.js';
import fishtailQuay from './fishtailQuay.js';
import theBoot from './theBoot.js';
import heartbreakHarbour from './heartbreakHarbour.js';
import bowtieBoulevard from './bowtieBoulevard.js';
import pearOrchard from './pearOrchard.js';
import arrowheadPoint from './arrowheadPoint.js';
import mittenMills from './mittenMills.js';
import anvilWorks from './anvilWorks.js';
import kettleBend from './kettleBend.js';
import wishboneWharf from './wishboneWharf.js';

export const TRACK_DEFS = [
  crescentBay, keyholePier, fishtailQuay, theBoot, heartbreakHarbour, bowtieBoulevard,
  pearOrchard, arrowheadPoint, mittenMills, anvilWorks, kettleBend, wishboneWharf,
];

const built = new Map();

export function trackById(id) {
  const def = TRACK_DEFS.find((t) => t.id === id) || TRACK_DEFS[0];
  if (!built.has(def.id)) built.set(def.id, buildTrack(def));
  return built.get(def.id);
}

export function allTracks() {
  return TRACK_DEFS.map((def) => trackById(def.id));
}
