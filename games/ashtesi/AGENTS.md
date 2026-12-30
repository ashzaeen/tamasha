# Ashtesi, Rastay (@tamasha/ashtesi)

Owner: see the "Ashtesi, Rastay" row in [OWNERS.md](../../OWNERS.md). Get the owner's review before changing this folder.

Spec: [Tamasha - Product Requirements Document - v1.md](../../docs/product/Tamasha%20-%20Product%20Requirements%20Document%20-%20v1.md). The spec wins over the PRD for this game; [DECISIONS.md](../../docs/DECISIONS.md) wins over both.

## Layout

- `src/meta.ts`: name, tagline, player range and modes shown on the home screen.
- `src/engine.ts`: the rules as a pure state machine (see the root AGENTS.md, "Game engines").
- `src/Screen.tsx`: the game's root screen. The game owns all navigation inside it.
- `src/index.ts`: exports `ashtesiGame`, the only thing the app imports.

## Rules for this game

- There is no full game spec yet. Until there is one, build only from the PRD section "Game 1: Ashtesi, Rastay", and ask the product manager before inventing rules (DECISIONS.md #6).
- This game is built last (DECISIONS.md #7).

## Commands

Run from the repo root: `pnpm --filter @tamasha/ashtesi test` (also `lint`, `typecheck`).
