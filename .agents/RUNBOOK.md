# Builder runbook

Every recurring builder agent follows this on every run. Builders wake every 2 hours as cloud scheduled tasks and keep going until their whole area is built. If a run stops early (usage limit, crash, timeout), the next run picks up from the backlog and status file, so always leave the repo in a state the next run can continue from.

The product manager's goal: **the Home screen, the whole Mafia game and the whole Murubbi Shune Felbe game, built end to end**, following their specs and docs/DECISIONS.md. Everything in a spec counts, built in phases.

## 1. Start

1. Read AGENTS.md, CLAUDE.md, docs/DECISIONS.md, **docs/PM-ORDERS.md** (if it exists) and your area's `AGENTS.md`. Skim only the spec sections your next items need.
2. `git fetch origin`. Check out your branch (create it from `origin/main` if missing) and merge `origin/main` into it.
3. **Overlap guard:** if your status file says `Status: working` and your branch's last commit is less than 40 minutes old, another run of you is probably still going. Stop now without changing anything.
4. If your status file says `Status: done` and nothing in your backlog is unchecked, stop now.

## Orders from the product manager

`docs/PM-ORDERS.md` holds orders the product manager filed from the agent board, newest last. An order addressed to you by name or to everyone ("All") overrides your backlog order and this runbook's defaults, never AGENTS.md's safety rules (no secrets, no force-push, never a red main). Follow every order you have not acted on yet: reorder or add backlog items, pause (stop the run after updating your status), change direction. Record each order you acted on in your status file as `- Order #<issue>: <what you did>` under Progress, so you never act on it twice and the Manager can report it.

## 2. Backlog

Your backlog is `.agents/backlog/<slug>.md` on `main`. If it does not exist, create it first: a phased checklist that covers your **whole** scope from the spec, PRD and design docs, cut into small vertical slices (one rule with its tests, one screen in both languages, one flow). Phase 1 is the smallest playable or usable version; later phases add the rest of the spec. Commit it and merge it to main in your first slice.

Work top to bottom. Add items when you find missing work. Never delete an item: check it off or mark it `(dropped: reason)`.

## 3. Work loop

Repeat until the session runs low:

1. Pick the next unchecked item. Set `Now:` in your status file.
2. Build it to the definition of done in AGENTS.md: spec behaviour, tests (name the spec section or DECISIONS number), hidden-information view tests, both languages, tokens, 44px targets, reduced motion.
3. Run `pnpm install` if dependencies changed, then `pnpm check`. Fix until green.
4. Commit (Conventional Commits, area scope), check the item off in the backlog and status file, push your branch.
5. **Merge to main yourself:**
   ```
   git checkout main && git pull --ff-only origin main
   git merge --no-ff <your-branch> -m "merge(<area>): <what landed>"
   pnpm check
   git push origin main
   git checkout <your-branch> && git merge main
   ```
   If the push is rejected because main moved, pull again (`git pull --no-rebase origin main`), resolve, re-run `pnpm check`, push. If a conflict touches another builder's files, keep their side and adapt yours. Never force-push. Never push a red main.

Prefer many small merges over one big one: other builders depend on your work.

## 4. Boundaries

- Stay in your area. Games import only `@tamasha/core` and `@tamasha/ui`.
- The product manager has approved **small, additive** changes to `packages/core` and `packages/ui` when your work needs them (a component, a helper, a type). Do not change or remove an existing export another package uses; propose that under Questions instead.
- Nothing that belongs in a pack (cards, roles, lines) is hardcoded in screens.
- No secrets, ever. The repo is public.

## 5. Questions

Nobody answers during a run. When the docs are unclear, choose the most reasonable option, keep building, and add it under `## Questions for the product manager` in your status file as `- Q: ... | Options: a / b / c | Chose: ...`. The product manager's answers land in docs/DECISIONS.md; read it each run and update your work to match any new ruling.

If you are truly blocked (needs a key, an account, a decision you cannot reasonably guess), set `Status: blocked`, explain under Questions, and work on any other unblocked item.

## 6. End of run

Before the session ends: status file up to date (Now, Progress, Questions), everything committed, pushed and merged if green. When every backlog item is checked, set `Status: done`.

## Status file

`.agents/status/<slug>.md`, kept on your branch and merged to main with your work:

```
# <Name>
Status: working | blocked | done
Now: <one line>

## Progress
- [x] Phase 1: ...
- [ ] Phase 2: ...

## Questions for the product manager
- Q: ... | Options: ... | Chose: ...
```
