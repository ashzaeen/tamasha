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
} as const;
