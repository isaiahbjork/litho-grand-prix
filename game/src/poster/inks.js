// The poster's inks: every colour in the game comes from this short list, like a lithograph's plates.
export const INK = {
  paper: '#F3E7CF',
  paperDark: '#E4D3B0',
  ink: '#1D2433',
  vermilion: '#E2432A',
  mustard: '#F0B429',
  teal: '#1F8A8A',
  sea: '#2F6DA8',
  sage: '#7FA37A',
  olive: '#5E7F4E',
  sand: '#E8C98F',
  rose: '#F4B6A0',
  cream: '#FFF6E0',
  road: '#3A3F4B',
};

// Twelve liveries for the field: body ink, trim ink, and the number on the roundel.
export const LIVERIES = [
  { body: INK.vermilion, trim: INK.cream, number: 7 },
  { body: INK.sea, trim: INK.mustard, number: 12 },
  { body: INK.mustard, trim: INK.ink, number: 3 },
  { body: INK.teal, trim: INK.cream, number: 21 },
  { body: INK.cream, trim: INK.vermilion, number: 5 },
  { body: INK.ink, trim: INK.mustard, number: 9 },
  { body: INK.sage, trim: INK.ink, number: 16 },
  { body: INK.rose, trim: INK.ink, number: 2 },
  { body: '#8A4FA0', trim: INK.cream, number: 14 },
  { body: '#C96F2B', trim: INK.cream, number: 18 },
  { body: '#2E6B4A', trim: INK.mustard, number: 11 },
  { body: '#B8BFC9', trim: INK.vermilion, number: 4 },
];

// Circuit palettes, keyed by a track's `ink`.
export const TRACK_INKS = {
  riviera: { ground: INK.sage, verge: '#8FB489', road: INK.road, far: INK.sea, sky: INK.rose, sun: INK.mustard },
  harbour: { ground: '#9DB7A8', verge: '#A9C4B4', road: '#40444F', far: INK.teal, sky: '#F7D9B5', sun: INK.vermilion },
  orchard: { ground: INK.olive, verge: '#7C9A63', road: '#454852', far: '#3F6E58', sky: INK.cream, sun: INK.mustard },
  desert: { ground: INK.sand, verge: '#DDB877', road: '#4A4650', far: '#C96F2B', sky: '#F9D7A0', sun: INK.vermilion },
  alpine: { ground: '#A7C4B5', verge: '#B9D2C4', road: '#3E4350', far: '#5B7FA6', sky: '#DCE9E4', sun: INK.cream },
  dusk: { ground: '#56708A', verge: '#63809B', road: '#2C3140', far: '#2B3A5C', sky: '#F29C6B', sun: INK.cream },
  // a wet day: the same plates printed over a grey wash, the road dark and shining
  storm: { ground: '#6F8A7C', verge: '#7E998B', road: '#2A2F3A', far: '#3F5370', sky: '#B9C3CC', sun: '#E9E4D6' },
};

export function trackInks(track) {
  return TRACK_INKS[track.ink] || TRACK_INKS.riviera;
}
