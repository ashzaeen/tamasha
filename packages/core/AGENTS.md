# Core (@tamasha/core)

Owner: the product manager (OWNERS.md, "Core"). Every game depends on this package, so changes here affect every owner. Propose contract changes in the PR description and keep them backwards compatible where possible.

## What lives here

- `game-module.ts`: the `GameModule` contract every game implements. Changing it is a product-manager decision.
- `players.ts`, `i18n.ts`, `rng.ts`: shared basics.
- To come (PRD, "Expansion readiness"): joining over Supabase, scoring, timer, packs, translations, custom-content upload, analytics.

## Rules

- Pure TypeScript only: no React components, no React Native, no Expo. (`game-module.ts` imports React types only.)
- Nothing game-specific. If only one game needs it, it belongs in that game.
- Everything exported gets a test.
