/**
 * Art-only shades used inside the drawn scene (SVG fills and strokes), lifted
 * unchanged from the Home - Alive mock (docs/design/mocks). They never style a
 * screen, text or control: screens use `colors()` from tokens.ts. Each sits
 * close to a token (brick shades around `brick`, wire near `ink`, and so on).
 * TODO(ui): fold into tokens.json if the design system adopts them.
 */
export const art = {
  amberDark: '#b86a0a',
  amberDeep: '#9a5a0a',
  beak: '#6e6880',
  brickDark: '#2a1f42',
  brickDeep: '#2f2349',
  brickMid: '#31254c',
  brickRed: '#b4513a',
  catStripe: '#c9601c',
  chipInk: '#06201d',
  copper: '#b9662f',
  crowWing: '#1b2050',
  glassLight: '#bfe4e8',
  glow: '#ffe8a3',
  glowWarm: '#ffe29a',
  leaf: '#b7d67a',
  lilac: '#8e6fa8',
  marigoldLight: '#ffc94d',
  nightLit: '#2b3a7a',
  paperDim: '#c9bc98',
  paperShade: '#e9d9a8',
  pinkLight: '#ff8fb1',
  rain: '#b9d6ff',
  rust: '#5c3020',
  shopDark: '#1a0f1e',
  shutterDark: '#120e22',
  skin: '#c98a5b',
  skinLight: '#d99a5b',
  stain: '#4a2e3e',
  soot: '#05060f',
  steel: '#c9c9d6',
  tealDark: '#2a7f78',
  tealDeep: '#2b8c8a',
  tealLight: '#5fc2b8',
  tinDeep: '#3b4c96',
  wallShade: '#4a3a68',
  wheel: '#5563a8',

  woodDark: '#7a3b2a',
  woodDeep: '#5c3a2a',
  woodMid: '#8a5a33',
} as const;

export type ArtColor = keyof typeof art;
