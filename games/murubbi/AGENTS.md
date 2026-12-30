# Murubbi Shune Felbe (@tamasha/murubbi)

Owner: see the "Murubbi Shune Felbe" row in [OWNERS.md](../../OWNERS.md). Get the owner's review before changing this folder.

Spec: [Murubbi Shune Felbe - Game Spec - v1.md](../../docs/games/murubbi-shune-felbe/Murubbi%20Shune%20Felbe%20-%20Game%20Spec%20-%20v1.md). The spec wins over the PRD for this game; [DECISIONS.md](../../docs/DECISIONS.md) wins over both.

## Layout

- `src/meta.ts`: name, tagline, player range and modes shown on the home screen.
- `src/engine/`: the rules as a pure state machine (see the root AGENTS.md, "Game engines"), split by concern:
  - `index.ts` the `GameEngine` and public exports; `actions.ts` every action; `reduce.ts` the dispatcher; `setup.ts`.
  - `settings.ts` settings, defaults, presets and validation; `deck.ts` + `test-deck.ts` decks as data (the spec's test deck is the starter data).
  - `round.ts` round start, submitting, swap, Ghush, timers and missed-timer options; `judging.ts` reveal, pick, group vote, Nalish, scoring, Rishta and game end (sudden death).
  - `twists.ts` the twist table and frequency; `twist-effects.ts` what each twist does.
  - `membership.ts` joining, disconnects, the Murubbi leaving and pausing; `host.ts` game master controls.
  - `titles.ts` end titles computed from `state.history`; `view.ts` `view(state, viewer)`.
  - Tests sit beside each file. `test-kit.ts` is a small harness for them.
- `src/Screen.tsx`: the game's root screen. The game owns all navigation inside it.
- `src/index.ts`: exports `murubbiGame`, the only thing the app imports.

## Rules for this game

- Every setting has a default, and the game master can change any of them (spec, "Settings and defaults").
- Answers are anonymous until the writer is revealed: views sent to phones must never carry who wrote an answer before that.
- Name, design and card text must never copy Cards Against Humanity. Never use that name in code, copy or commits.
- The test deck in the spec is placeholder content, not launch content.

## Using the engine (for the Screen)

- Build settings with `makeSettings({...})`; `deckLanguage` must be set before `setup`. Presets: `PRESETS`, `applyPreset`.
- The host phone holds the full `MurubbiState` and applies `MurubbiAction`s with `reduce`. Send `{ type: 'tick' }` about once a second so timers and the Nalish window close.
- Players in a view: `view(state, { kind: 'player', playerId })`; the TV uses `{ kind: 'public' }`; the host screen `{ kind: 'host' }`. Only a view ever leaves the host phone.
- Hand-offs the Screen must handle itself: one-phone "hold to reveal" (the view carries the current turn's hand), the Current Gese blackout (`view.twist.blackout`), the heckle at `view.heckleAt`, and the twist entrance takeover.

## Commands

Run from the repo root: `pnpm --filter @tamasha/murubbi test` (also `lint`, `typecheck`).
