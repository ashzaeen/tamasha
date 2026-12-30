# Tamasha - agent guide

This is the shared guide for every coding agent (Claude Code, Codex, Cursor and the rest) and every developer. Read it fully before starting. Folders have their own `AGENTS.md` with local rules; the nearest one adds to this file and never contradicts it.

## What Tamasha is

A free Android app (iOS later) of Bangladesh-themed party games for people in the same room. One host installs; others join from a browser when a game needs their phones. Three launch games: Mafia, Murubbi Shune Felbe and Ashtesi, Rastay. Bangla leads, English supports, and every screen works in both.

The product docs are the source of truth. Read the parts that touch your task before writing code:

| Read | When |
| --- | --- |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Always. Its rulings override every v1 document |
| [docs/product/…PRD - v1.md](docs/product/Tamasha%20-%20Product%20Requirements%20Document%20-%20v1.md) | Anything app-wide: home, settings, packs, uploads, analytics, privacy |
| The game's spec, linked from `games/<game>/AGENTS.md` | Any work on that game |
| [docs/design/Tamasha Design System - v1.md](docs/design/Tamasha%20Design%20System%20-%20v1.md) and the home mock in `docs/design/mocks/` | Any screen |

Order of authority: DECISIONS.md, then a game's spec (for that game), then the PRD. When documents conflict or are silent on something that matters, ask the product manager; do not invent product rules.

## Ownership

Every area has one owner, listed in [OWNERS.md](OWNERS.md) and mirrored in `.github/CODEOWNERS`. The product manager owns Core and has the final say.

- Work inside the area your task is about. If you must touch another area, keep the change minimal and say so in the PR.
- Never change Core (`packages/`, `apps/mobile` shell) to suit one game without the product manager's approval. Propose it in the PR description.

## Repo layout

```
apps/mobile/        Expo app: the shell (home, settings, routing) and the web join/TV pages
packages/core/      @tamasha/core: GameModule contract, players, i18n, seeded RNG; later joining, scoring, timer, packs, analytics
packages/ui/        @tamasha/ui: design tokens and shared components
games/mafia/        @tamasha/mafia
games/murubbi/      @tamasha/murubbi (Murubbi Shune Felbe)
games/ashtesi/      @tamasha/ashtesi (Ashtesi, Rastay)
docs/               Product docs, decisions, design system
```

Stack: Expo (SDK 58, Expo Router, React Native 0.88, React 19), TypeScript strict, pnpm workspaces + Turborepo, Vitest, ESLint. Supabase for joining, uploads and packs (DECISIONS.md #1, #2).

## Commands

Run from the repo root. Node 22+, pnpm 10.

| Command | Does |
| --- | --- |
| `pnpm install` | Install everything |
| `pnpm dev` | Start the Expo dev server |
| `pnpm web` | Run the app in a browser |
| `pnpm check` | Lint, typecheck and test every package (cached; only changed packages rerun) |
| `pnpm --filter @tamasha/mafia test` | One package only (also `lint`, `typecheck`) |

Add packages to the app with `npx expo install <pkg>` from `apps/mobile` so versions match the SDK. Add packages elsewhere with `pnpm --filter <package> add <pkg>`.

## Module boundaries (enforced by ESLint)

- **A game imports only `@tamasha/core` and `@tamasha/ui`.** Never another game, never the app. Anything two games need goes into Core.
- **Core and ui never import a game or the app.**
- **The app registers games in one place:** `apps/mobile/src/games.ts`. Adding a game is a new package plus one line there.
- **Each game exports one `GameModule`** (see `packages/core/src/game-module.ts`): `meta`, `engine`, `defaultSettings` and a root `Screen`. The game owns all navigation inside its Screen.

## Game engines

Rules live in a pure engine: `setup`, `reduce`, `view`, `isOver`.

- No React, no platform APIs, no I/O inside an engine. No `Math.random()` or `Date.now()`: use `ctx.rng` and `ctx.now`. This makes games replayable (story replay) and testable, and ESLint enforces it.
- `reduce` never mutates; it returns new state and throws on an illegal action.
- **Hidden information:** game logic and the full state stay on the host phone. Every other screen receives only `engine.view(state, viewer)`. A view must never include another player's secret: roles, hands, picks, who wrote an answer before the reveal. Write a test for each view that proves it.
- Every rule from a spec gets a unit test that names the spec section. For Mafia, every ruling in the clash table has a test.

## Screens and design

- Use tokens from `@tamasha/ui` (`colors`, `space`, `radius`, `type`, `drop`, `stroke`). No raw hex values or ad hoc sizes in screens.
- Follow the design system: flat fills, ink outlines, hard drops (never soft shadows), one primary key per screen, tap targets of 44px or more, nothing that must be read under 12px.
- Working screens (turns, votes, typing) use the wall background and stay calm; arrival screens (home, lobby, results) get the full scene.
- Every user-facing string exists in Bangla and English (`LocalizedText`). In Bangla copy, a game is গেম, never খেলা.
- Voice: a cheeky best friend. Tease the play, never looks or background. No politics, religion jokes, slurs or body shaming.
- Respect reduced motion. Never depend on vibration (iPhone browsers lack it).
- Check every screen in both languages before calling it done.

## Privacy rules

- Player names stay on the device and never go into analytics.
- Selfies never leave the phones in the room and are never uploaded.
- No secrets in the repo: it is public. Keys go in `.env` (gitignored) or GitHub/EAS secrets. Agents do not read `.env` files.
- Environment keys (list every new one here): `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_JOIN_BASE_URL`. `EXPO_PUBLIC_` values are bundled into the app and visible to anyone, so only public keys get that prefix.

## How we work: fast, light process

- `main` is always working. Small changes can go straight to `main`; bigger ones go on a branch with a PR. No approvals are required, so do not wait for one.
- Branches: `<area>/<topic>`, for example `mafia/night-order`. Areas: `core`, `home`, `settings`, `mafia`, `murubbi`, `ashtesi`, `docs`.
- Commits: Conventional Commits with the area as scope: `feat(mafia): resolve night actions in spec order`.
- **Before every push run `pnpm check`.** CI runs the same on every push and PR; fix it immediately if it goes red.
- Prefer small, complete slices: one rule with its tests, one screen in both languages.
- Several agents can work at once: use a separate git worktree or cloud session per branch, and keep each one inside one area.

## Definition of done

- The behaviour matches the spec section it implements, cited in the PR or commit.
- `pnpm check` passes. New rules have tests; views have hidden-information tests.
- Screens work in Bangla and English, use tokens, and meet the 44px tap target.
- Nothing hardcoded that belongs in a pack (cards, roles, lines) or a translation.
- Docs updated if behaviour changed: a new spec version or a DECISIONS.md entry, never an edit to a v1 file.

## Docs rules

- v1 documents in `docs/` are frozen. To change one, copy it to `- v2.md`, edit, and regenerate its PDF.
- A product ruling goes in `docs/DECISIONS.md` with the date and what it overrides.

## Asking questions

Ask the product manager before inventing product rules, when docs conflict, or before anything hard to undo (deleting data, changing Core contracts, adding a paid service). Claude Code agents ask as multiple choice; see CLAUDE.md.
