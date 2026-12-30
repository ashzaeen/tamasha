# Murubbi Shune Felbe (@tamasha/murubbi)

Owner: see the "Murubbi Shune Felbe" row in [OWNERS.md](../../OWNERS.md). Get the owner's review before changing this folder.

Spec: [Murubbi Shune Felbe - Game Spec - v1.md](../../docs/games/murubbi-shune-felbe/Murubbi%20Shune%20Felbe%20-%20Game%20Spec%20-%20v1.md). The spec wins over the PRD for this game; [DECISIONS.md](../../docs/DECISIONS.md) wins over both.

## Layout

- `src/meta.ts`: name, tagline, player range and modes shown on the home screen.
- `src/engine.ts`: the rules as a pure state machine (see the root AGENTS.md, "Game engines").
- `src/Screen.tsx`: the game's root screen. The game owns all navigation inside it.
- `src/index.ts`: exports `murubbiGame`, the only thing the app imports.

## Rules for this game

- Every setting has a default, and the game master can change any of them (spec, "Settings and defaults").
- Answers are anonymous until the writer is revealed: views sent to phones must never carry who wrote an answer before that.
- Name, design and card text must never copy Cards Against Humanity. Never use that name in code, copy or commits.
- The test deck in the spec is placeholder content, not launch content.

## Commands

Run from the repo root: `pnpm --filter @tamasha/murubbi test` (also `lint`, `typecheck`).
