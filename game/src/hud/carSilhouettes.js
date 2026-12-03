// Car silhouettes: the twelve bodies as black side-view stencils (nose to the right), hand-drawn SVG paths, one per body key.
const GROUND = 70;
const PAPER = 'var(--sil-paper, #FFF6E0)';
const ink = (d) => `<path d="${d}"/>`;
const cut = (d) => `<path fill="${PAPER}" d="${d}"/>`;
const line = (d, w = 2.4) => `<path fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" d="${d}"/>`;
const cutLine = (d, w = 1.6) => `<path fill="none" stroke="${PAPER}" stroke-width="${w}" d="${d}"/>`;
const dot = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
const cutDot = (cx, cy, r) => `<circle fill="${PAPER}" cx="${cx}" cy="${cy}" r="${r}"/>`;
// A wheel standing on the ground line: a paper gap, the black tyre, a paper hub.
const wheel = (cx, r, cy = GROUND - r) => cutDot(cx, cy, r + 1.8) + dot(cx, cy, r) + cutDot(cx, cy, (r * 0.34).toFixed(1));
// A cycle wing: a thin arc hugging the top of a wheel.
const wing = (cx, r) => line(`M${cx - r - 4},${GROUND - r - 4} A${r + 5},${r + 5} 0 0 1 ${cx + r + 4},${GROUND - r - 4}`, 3);
const barrel = (x) => ink(`M${x},46 C${x - 3},38 ${x - 3},28 ${x},20 L${x + 22},20 C${x + 25},28 ${x + 25},38 ${x + 22},46 Z`)
  + cutLine(`M${x - 1},27 L${x + 23},27 M${x - 1},39 L${x + 23},39`, 1.8);

export const CAR_SILHOUETTES = {
  // open-wheel monoposto: long nose, headrest hump, tapering tail, big bare wheels
  cigar: ink('M14,50 C40,38 70,35 100,35 L150,37 C172,38 186,44 190,51 C186,58 172,62 150,62 L52,62 C34,61 22,56 14,50 Z')
    + ink('M54,40 Q66,24 80,37 Z') + dot(86, 28, 6.5) + ink('M74,38 Q86,26 98,38 Z') + line('M101,35 L106,26')
    + cutDot(120, 49, 7.5) + wheel(48, 14) + wheel(156, 13),

  // record-breaker: very long and low, a tall tail fin, wheels hidden in the body
  needle: dot(52, 62, 8) + dot(150, 62, 8)
    + ink('M2,57 C40,46 80,43 112,43 C150,43 180,50 198,60 C180,66 150,67 110,67 L30,67 C16,66 6,62 2,57 Z')
    + ink('M8,55 L16,12 L34,12 L64,47 Z') + ink('M98,45 Q114,28 134,45 Z') + cut('M108,43 Q115,35 125,43 Z')
    + cutLine('M44,57 L176,57', 2),

  // streamliner coupe: a dome that runs down into a long tail, with a dorsal fin along the back
  teardrop: dot(58, 61, 9.5)
    + ink('M10,60 C30,54 44,46 62,36 C80,26 100,22 118,22 C138,22 150,30 160,40 C176,42 188,48 190,56 L190,62 C190,65 187,66 184,66 L16,66 C10,66 8,63 10,60 Z')
    + ink('M104,23 L34,26 L16,58 L60,40 Z') + cut('M114,28 C130,28 141,33 150,41 L114,41 Z') + cut('M108,28 L108,41 L84,41 C90,34 97,30 108,28 Z')
    + wheel(152, 11),

  // two-seat roadster: long bonnet, pointed boat tail, thin cycle wings over bare wheels
  boattail: ink('M8,42 C30,44 48,42 64,38 L96,40 L150,41 C168,42 178,46 180,54 L180,60 L44,60 C28,58 14,50 8,42 Z')
    + dot(80, 31, 6) + line('M99,40 L92,27', 2.6) + cutLine('M116,46 l0,9 M123,46 l0,9 M130,46 l0,9 M137,46 l0,9 M144,46 l0,9')
    + wheel(52, 13) + wheel(152, 13) + wing(52, 13) + wing(152, 13),

  // highboy hot rod: a tall cab at the back, the engine bare with three stacks, huge rear wheel, small front
  hotrod: ink('M52,56 L52,26 C52,22 55,20 59,20 L90,20 C94,20 96,22 97,26 L104,56 Z') + cut('M60,26 L88,26 L92,40 L60,40 Z')
    + ink('M40,52 L176,54 L176,59 L40,59 Z') + ink('M108,38 L140,38 L140,54 L108,54 Z')
    + ink('M112,38 L110,24 L115,24 L117,38 Z M121,38 L119,24 L124,24 L126,38 Z M130,38 L128,24 L133,24 L135,38 Z')
    + ink('M144,32 L156,32 L158,56 L144,56 Z') + wheel(64, 18) + wheel(164, 11),

  // three-wheeler cyclecar: V-twin out in front of one big wire wheel, a single wheel tucked under the tail
  threewheel: dot(38, 60, 10)
    + ink('M20,50 C40,38 60,34 84,34 L100,36 L138,40 L146,48 L146,60 L60,62 C42,62 30,58 20,50 Z')
    + dot(84, 27, 6) + line('M100,36 L95,23', 2.6)
    + ink('M150,52 L146,34 L153,32 L158,50 Z M160,50 L169,33 L175,37 L166,54 Z') + dot(158, 55, 7.5)
    + wheel(126, 15),

  // tall upright tourer: canvas roof on posts, big radiator, spare wheel on the tail
  tourer: ink('M36,60 L36,36 L112,36 L116,40 L150,40 L150,60 Z')
    + ink('M32,22 C32,18 36,16 42,16 L108,16 C114,16 116,19 116,22 L116,24 L32,24 Z')
    + ink('M38,24 L42,24 L42,36 L38,36 Z M74,24 L78,24 L78,36 L74,36 Z M110,24 L114,24 L116,40 L112,40 Z')
    + dot(58, 31, 5) + dot(94, 31, 5)
    + ink('M150,38 L160,38 L160,28 L170,28 L170,60 L150,60 Z M163,28 L163,23 L167,23 L167,28 Z')
    + ink('M76,59 L138,59 L138,63 L76,63 Z') + wheel(22, 12, 44) + wheel(58, 13) + wheel(152, 13),

  // wood-panelled estate: a long box with framed panels and luggage on a roof rack
  woody: ink('M20,60 L20,30 C20,26 23,24 27,24 L112,24 L128,40 L166,42 C176,43 182,48 182,54 L182,60 Z')
    + cut('M28,29 L52,29 L52,40 L28,40 Z M57,29 L81,29 L81,40 L57,40 Z M86,29 L108,29 L119,40 L86,40 Z')
    + cutLine('M28,45 L52,45 L52,57 L28,57 Z M57,45 L81,45 L81,57 L57,57 Z M86,45 L120,45 L120,57 L86,57 Z')
    + line('M26,19 L110,19 M32,19 L32,24 M58,19 L58,24 M84,19 L84,24 M106,19 L106,24', 2.2)
    + ink('M36,7 L62,7 L62,18 L36,18 Z M66,11 L98,11 L98,18 L66,18 Z') + wheel(52, 12) + wheel(152, 12),

  // limousine: the longest car on the grid, a formal roof over three windows, a pennant on the wing
  limousine: ink('M4,60 L4,46 C4,42 7,40 12,40 L20,40 L22,24 C22,20 25,18 30,18 L106,18 C110,18 112,20 113,24 L118,40 L176,42 C188,43 196,48 196,54 L196,60 Z')
    + cut('M28,24 L48,24 L48,38 L28,38 Z M54,24 L78,24 L78,38 L54,38 Z M84,24 L106,24 L110,38 L84,38 Z')
    + ink('M150,42 L150,27 L164,31 L152,35 L152,42 Z') + cutLine('M56,55 L146,55')
    + wheel(36, 12) + wheel(166, 12),

  // bubble microcar: one round dome, tiny wheels, an aerial with a ball on top
  bubble: ink('M64,62 C58,40 74,20 100,20 C126,20 142,40 138,62 Z')
    + cut('M101,26 C119,27 129,38 130,46 L101,46 Z M95,26 L95,46 L71,46 C72,38 80,27 95,26 Z')
    + line('M114,24 L126,6', 1.8) + dot(126, 6, 2.6) + dot(139, 51, 3.2) + wheel(80, 8.5) + wheel(122, 8.5),

  // baker's van: a tall box with a small cab and a loaf painted on the side
  van: ink('M26,60 L26,12 C26,8 29,6 33,6 L118,6 C123,6 126,8 128,12 L136,38 L160,40 C166,41 168,45 168,50 L168,60 Z')
    + cut('M108,14 L122,14 L129,36 L108,36 Z') + cutLine('M36,15 L98,15 L98,45 L36,45 Z')
    + `<ellipse fill="${PAPER}" cx="67" cy="30" rx="21" ry="9.5"/>` + line('M58,25 L54,35 M68,24 L64,36 M78,25 L74,35', 1.8)
    + wheel(52, 12) + wheel(146, 12),

  // flatbed truck: the cab at the front, three barrels standing on the bed
  flatbed: ink('M12,46 L104,46 L104,60 L12,60 Z') + cutLine('M16,53 L100,53')
    + ink('M108,60 L108,24 C108,20 110,18 114,18 L138,18 L148,36 L172,38 C180,39 184,44 184,50 L184,60 Z')
    + cut('M116,24 L135,24 L142,36 L116,36 Z') + barrel(18) + barrel(46) + barrel(74) + wheel(44, 13) + wheel(156, 13),
};

// The stencil for a body key as an SVG string; it prints in the element's text colour (currentColor).
export function silhouetteSvg(key, className = 'car-silhouette') {
  const art = CAR_SILHOUETTES[key] || CAR_SILHOUETTES.cigar;
  return `<svg class="${className}" viewBox="0 0 200 72" preserveAspectRatio="xMidYMax meet" fill="currentColor">${art}</svg>`;
}
