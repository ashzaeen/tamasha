---
name: spec-check
description: Check the current change against its Tamasha spec, DECISIONS.md and the definition of done before pushing. Use before pushing or opening a PR, or when asked whether a change matches the spec.
---

# Spec check

1. Get the change: `git diff main...HEAD` plus uncommitted work (`git diff`).
2. Work out the area from the paths (`games/<game>`, `apps/mobile`, `packages/*`) and open that area's `AGENTS.md` to find its spec.
3. Read `docs/DECISIONS.md` and the spec sections the change touches.
4. Launch the `spec-reviewer` subagent with the diff, the spec path and the sections, or do the review yourself if subagents are unavailable.
5. Check the definition of done in the root `AGENTS.md`:
   - behaviour matches the cited spec section, with DECISIONS.md applied
   - every new rule has a test naming its spec section
   - views leak no hidden information, with a test
   - Bangla and English strings, tokens only, 44px tap targets
   - `pnpm check` passes
6. Report findings as a short list, most serious first: what is wrong, where (file:line), and which spec line it breaks. Fix what is clearly within the task; ask the product manager (multiple choice) about real product questions.
