// One lint config for the whole repo. The boundary rules below are what keep
// areas independent: see "Module boundaries" in AGENTS.md.
import tseslint from 'typescript-eslint';

const GAMES = ['mafia', 'murubbi', 'ashtesi'];

/** A game may import core and ui, never another game or the app. */
const gameBoundary = (game) => ({
  files: [`games/${game}/**/*.{ts,tsx}`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            group: GAMES.filter((g) => g !== game).map((g) => `@tamasha/${g}`).concat(['@tamasha/mobile', '../../*']),
            message: 'A game imports only @tamasha/core and @tamasha/ui. Shared code belongs in core (owned by the product manager).',
          },
        ],
      },
    ],
  },
});

export default tseslint.config(
  { ignores: ['**/node_modules/**', '**/.expo/**', '**/dist/**', '**/.turbo/**', 'docs/**', '**/expo-env.d.ts'] },
  ...tseslint.configs.recommended,
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  ...GAMES.map(gameBoundary),
  {
    // Engines are pure: same input, same output. Randomness and time come in through EngineContext.
    files: ['games/*/src/engine/**/*.ts', 'games/*/src/engine.ts', 'packages/core/src/**/*.ts'],
    ignores: ['**/*.test.ts', 'packages/core/src/rng.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'Use ctx.rng so games can be replayed and tested.' },
        { object: 'Date', property: 'now', message: 'Use ctx.now so engines stay pure.' },
      ],
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['react', 'react-native', 'expo*', '@tamasha/ui'], message: 'Engines and core logic have no UI or platform imports.' }] },
      ],
    },
  },
  {
    files: ['packages/core/src/game-module.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  {
    files: ['packages/**/*.{ts,tsx}'],
    ignores: ['packages/core/src/game-module.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@tamasha/mafia', '@tamasha/murubbi', '@tamasha/ashtesi', '@tamasha/mobile'], message: 'Shared packages never depend on a game or the app.' }] },
      ],
    },
  },
);
