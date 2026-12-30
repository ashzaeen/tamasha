# Tamasha - Ownership

Every area of the app has one owner. The owner decides how their area is built, reviews changes to it and keeps its spec up to date. The product manager has the final say on scope, priorities and anything that crosses areas.

## Product manager

| Role | Person |
| --- | --- |
| Final product manager | Ashzaeen (@ashzaeen) |

## Area owners

| Area | What it covers | Spec | Owner |
| --- | --- | --- | --- |
| Homepage | Home screen, game cards, language switch, Family friendly switch, seasons, ambient scene | [Design system](docs/design/Tamasha%20Design%20System%20-%20v1.md), [Home mock](docs/design/mocks/) | Ashzaeen |
| Settings | Settings screen, content deletion request, analytics opt-out, app-wide preferences. Shows the Family friendly switch, which Homepage owns | [PRD](docs/product/Tamasha%20-%20Product%20Requirements%20Document%20-%20v1.md) | Ashzaeen |
| Ashtesi, Rastay | Game 1: the late-friend lying game | [PRD, Game 1](docs/product/Tamasha%20-%20Product%20Requirements%20Document%20-%20v1.md) (full spec to be drafted) | Ashzaeen |
| Murubbi Shune Felbe | Game 2: the fill-in-the-blank game | [Game spec](docs/games/murubbi-shune-felbe/Murubbi%20Shune%20Felbe%20-%20Game%20Spec%20-%20v1.md) | Ashzaeen |
| Mafia | Game 3: Mafia | [Game spec](docs/games/mafia/Tamasha%20Mafia%20-%20Game%20Spec%20-%20v1.md) | Ashzaeen |
| Core | Everything the games share: app shell and navigation, players and saved groups, scoring, timer, joining and multiplayer (Supabase), translations, packs and pack library, custom-content upload, analytics, design system, backend | [PRD](docs/product/Tamasha%20-%20Product%20Requirements%20Document%20-%20v1.md), [Design system](docs/design/Tamasha%20Design%20System%20-%20v1.md) | Product manager (Ashzaeen) |

## Rules for working across areas

- Change code in another owner's area only with that owner's review.
- Core is owned by the product manager. A game owner who needs Core to behave differently proposes the change, and the product manager approves it, because it affects every game.
- A game never reaches into another game's code. Anything two games need goes into Core.
- A game's spec wins over the PRD for that game. A conflict between documents goes to the product manager and is recorded in [docs/DECISIONS.md](docs/DECISIONS.md).
- To hand an area to someone new, change the owner here and in `.github/CODEOWNERS` (by GitHub handle) in the same commit.

## Where each area lives in the code

| Area | Paths |
| --- | --- |
| Homepage | `apps/mobile/src/app/index.tsx` and home-only components |
| Settings | `apps/mobile/src/app/settings/` |
| Mafia | `games/mafia/` |
| Murubbi Shune Felbe | `games/murubbi/` |
| Ashtesi, Rastay | `games/ashtesi/` |
| Core | `packages/core/`, `packages/ui/`, the rest of `apps/mobile/`, `docs/` |
