# Mafia (@tamasha/mafia)

Owner: see the "Mafia" row in [OWNERS.md](../../OWNERS.md). Get the owner's review before changing this folder.

Spec: [Tamasha Mafia - Game Spec - v1.md](../../docs/games/mafia/Tamasha%20Mafia%20-%20Game%20Spec%20-%20v1.md). The spec wins over the PRD for this game; [DECISIONS.md](../../docs/DECISIONS.md) wins over both.

## Layout

- `src/meta.ts`: name, tagline, player range and modes shown on the home screen.
- `src/engine.ts`: the rules as a pure state machine (see the root AGENTS.md, "Game engines").
- `src/Screen.tsx`: the game's root screen. The game owns all navigation inside it.
- `src/index.ts`: exports `mafiaGame`, the only thing the app imports.

## Rules for this game

- Build order is in the spec, "Build order": stage 1 is one phone with a human host and the 13 core roles.
- The night resolution order and the role clash table are the rules engine. Every ruling in the clash table gets a unit test (spec, "Done when").
- Night screens must look and take about the same time for every role, so tapping reveals nothing.
- DECISIONS.md overrides the spec: joining uses Supabase, not a local web server (#1); custom cards are uploaded (#2); the game is called Mafia (#5).

## Commands

Run from the repo root: `pnpm --filter @tamasha/mafia test` (also `lint`, `typecheck`).
