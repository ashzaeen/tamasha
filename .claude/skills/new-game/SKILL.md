---
name: new-game
description: Add a new game package to Tamasha the standard way (package, GameModule, registration, owner, spec). Use when someone asks to add, scaffold or start a new game.
---

# Add a new game

A new game is a package under `games/` plus one line in the app. Follow these steps in order.

1. **Spec and owner first.** Confirm a spec exists in `docs/games/<game>/` and the product manager has named an owner. If not, ask (multiple choice) before writing code.
2. **Copy the shape of an existing game.** Mirror `games/ashtesi/` exactly: `package.json` (name `@tamasha/<id>`), `tsconfig.json`, `src/meta.ts`, `src/engine.ts`, `src/Screen.tsx`, `src/index.ts`, `src/engine.test.ts`, `AGENTS.md`, `CLAUDE.md` (`@AGENTS.md`).
3. **Meta.** Fill `name` and `tagline` in Bangla and English, the player range and the play modes from the spec.
4. **Core types.** Add the id to `GameId` in `packages/core/src/game-module.ts` (this is a Core change: mention it in the PR).
5. **Register.** Add the package to `apps/mobile/package.json` dependencies (`"@tamasha/<id>": "workspace:*"`) and one line in `apps/mobile/src/games.ts`.
6. **Boundaries.** Add the id to the `GAMES` list in `eslint.config.mjs`.
7. **Ownership.** Add a row to `OWNERS.md` and a line to `.github/CODEOWNERS`.
8. **Verify.** Run `pnpm install` then `pnpm check`. All green before pushing.
9. **Commit** as `feat(<id>): add <Game name> package` on branch `<id>/scaffold`.
