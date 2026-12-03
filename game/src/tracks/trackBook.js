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
import shieldHill from './shieldHill.js';
import bellRock from './bellRock.js';
import kiteHeath from './kiteHeath.js';
import hexNutYard from './hexNutYard.js';
import cloverDowns from './cloverDowns.js';
import starfishSands from './starfishSands.js';
import eggCupLane from './eggCupLane.js';
import diamondFair from './diamondFair.js';

export const TRACK_DEFS = [
  crescentBay, keyholePier, fishtailQuay, theBoot, heartbreakHarbour, bowtieBoulevard,
  pearOrchard, arrowheadPoint, mittenMills, anvilWorks, kettleBend, wishboneWharf,
  shieldHill, bellRock, kiteHeath, hexNutYard, cloverDowns, starfishSands, eggCupLane, diamondFair,
];

const built = new Map();
const REVERSE = '-reverse';

// every circuit raced the other way round: the line stays where it is, so the grid still forms up on the same straight
export function reversedDef(def) {
  const [first, ...rest] = def.points;
  return {
    ...def,
    id: def.id + REVERSE,
    reverse: true,
    points: [first, ...rest.reverse()],
    cornerNames: (def.cornerNames || []).slice().reverse(),
  };
}

export function trackById(id) {
  const reverse = typeof id === 'string' && id.endsWith(REVERSE);
  const baseId = reverse ? id.slice(0, -REVERSE.length) : id;
  const base = TRACK_DEFS.find((t) => t.id === baseId) || TRACK_DEFS[0];
  const def = reverse ? reversedDef(base) : base;
  if (!built.has(def.id)) built.set(def.id, buildTrack(def));
  return built.get(def.id);
}

// all 24 layouts: each circuit forwards, then backwards
export function allLayouts() {
  return TRACK_DEFS.flatMap((def) => [trackById(def.id), trackById(def.id + REVERSE)]);
}

export function allTracks() {
  return TRACK_DEFS.map((def) => trackById(def.id));
}
