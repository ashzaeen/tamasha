/**
 * Art-only shades used inside drawn SVG, copied from the design-system
 * previews (docs/design/design-system/components/*). They are not tokens:
 * never use them for controls, text on screens or backgrounds. If one is
 * needed outside art, add it to tokens.json first.
 */
export const art = {
  /** Masking tape. */
  tape: '#e9d9a8',
  /** Cha in a glass. */
  cha: '#b9662f',
  chaLight: '#d08048',
  /** Skin on drawn faces. */
  skin: '#c98a5b',
  /** The "cleared" stamp ink: a deep teal that reads on paper. */
  tealDeep: '#0b5c54',
  /** Shading on marigold paper. */
  marigoldLight: '#ffc94d',
  marigoldShade: '#b86a0a',
  marigoldCrease: '#ffe29a',
  /** Faded poster underneath another. */
  posterPurple: '#8e6fa8',
  /** Painted plaster patch. */
  plaster: '#4a3a68',
  /** Ash on a burnt coil. */
  ash: '#8a8496',
  /** The shadowed half of a face. */
  shadow: '#1a0f1e',
  /** Chalk on the wall (paper, slightly see-through). */
  chalkOpacity: 0.92,

  /** Home scene (ported from the home mock by scripts/port-mock-art.py). */
  /** Wires and the crow's body: a touch darker than ink. */
  wire: '#05060f',
  /** Bricks: three more close purples beside the `brick` token. */
  brickA: '#31254c',
  brickB: '#2f2349',
  brickC: '#2a1f42',
  /** Plaster stain under the ledge. */
  ledgeStain: '#4a2e3e',
  /** The night when the current is on (sky behind lit windows). */
  nightLit: '#2b3a7a',
  /** Deeper sky shades. */
  skyDeep: '#1b2050',
  tinDeep: '#3b4c96',
  /** Ferris wheel frame. */
  wheel: '#5563a8',
  /** Crow beak. */
  beak: '#6e6880',
  /** Cat stripes. */
  catDeep: '#c9601c',
  /** Shop shutter in the dark. */
  shutterDark: '#120e22',
  /** Wood shades: shelf, bat, counter. */
  shelfWood: '#7a3b2a',
  woodDeep: '#5c3020',
  woodMid: '#8a5a33',
  woodLight: '#d99a5b',
  cord: '#5c3a2a',
  rust: '#b4513a',
  /** Burnt marigold (cassette and jar shading). */
  marigoldBurnt: '#9a5a0a',
  /** Teal shades: TV sea, jars. */
  tealSea: '#2b8c8a',
  tealShade: '#2a7f78',
  tealLight: '#5fc2b8',
  lime: '#b7d67a',
  /** TV glass and steel. */
  screenGlass: '#bfe4e8',
  steel: '#c9c9d6',
  /** Shaded paper. */
  paperShade: '#c9bc98',
  /** Warm bulb glow. */
  bulbGlow: '#ffe8a3',
  /** Rain streaks. */
  rain: '#b9d6ff',
} as const;
