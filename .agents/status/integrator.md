# Integrator
Status: working
Now: 2026-12-30 13:55 UTC: main green (18/18 tasks) at 0f1557f; nothing to merge (every roster branch is on main); 93 questions in docs/OPEN-QUESTIONS.md, 84 open, 9 answered (DECISIONS #3, #25-31).

## Progress
- [x] Run 2026-12-30 13:55: main green at 0f1557f, no fix needed. home/alive, mafia/engine, mafia/screens, murubbi/engine, murubbi/screens, core/joining have no commits off main
- [x] docs/OPEN-QUESTIONS.md: added rows 69-93 (Home Builder 1, Mafia Engineer 18, Mafia Screens 2, Murubbi Screens 4); row 56 choice updated (mode combos now built). No new DECISIONS since #31
- [x] Run 2026-12-30 11:55: main green at a235731, no fix needed. home/alive, mafia/engine, mafia/screens, murubbi/engine, murubbi/screens have no commits off main; core/joining, core/design-system, docs/art-style-guide are gone from origin (merged)
- [x] docs/OPEN-QUESTIONS.md: added rows 49-68 (Home Builder 2, Mafia Engineer 5, Mafia Screens 5, Murubbi Screens 8); row 65 (late join) points to DECISIONS #30; row 8 choice updated (grain PNG now bundled)
- [x] Run 2026-12-30 09:55: main green at ab4fa51, no fix needed
- [x] Merged docs/art-style-guide (Artist, Status: blocked on Gemini free-tier quota): art style guide v1 + artist status
- [x] Skipped murubbi/screens (Status: working, 1 commit ahead) and home/alive (nothing ahead)
- [x] docs/OPEN-QUESTIONS.md: first collection, rows 1-48 from home-builder, murubbi-engineer, murubbi-screens, networker, designer, artist. Merged duplicates: the `familyFriendly` prop (Home Builder + Murubbi Screens, row 1); the Artist's three image-generation rows into the run-3 quota row
- [x] AGENTS.md: listed the Networker's new env key EXPO_PUBLIC_JOIN_BASE_URL (AGENTS.md says to list every new key)

## Questions for the product manager

- Unowned work: the late-join hook (DECISIONS #30) is now in Core (`GameEngine.join?`, 9ebcf1a), but neither game implements it. Mafia Engineer and Murubbi Engineer are both `Status: done`, and the Networker is waiting on it for its last Phase 2 item. Options: an order to the Murubbi Engineer (and Mafia Engineer: allow or refuse late joins) / let Murubbi Screens add it | Suggest: a PM order to both engineers.
- Overlap: Murubbi Screens is editing the Murubbi engine (`setAvatar` action, `PlayerView.avatar`, earlier `heckle` and `MurubbiView.picked`), which is the Murubbi Engineer's file set, and added `Avatar`/`AvatarButton` to `@tamasha/ui`. All additive, tested and green; the engineer is `done`, so nobody reviews them (rows 67, 68, 91, 93).
- Overlap: Murubbi Screens imports `@tamasha/ui/src/lib/avatar` (a deep path, not the package index) to keep React Native out of engine tests. Works, but it is the only deep import across packages; a `@tamasha/ui/avatar` subpath export would be cleaner (Core change).
- Blocked: Home Builder is `Status: blocked` only on a real-Android check (row 69), which needs a person. Artist is still blocked on the Gemini free tier (row 43: enable billing on the key's project).
- Still open: two art-only palettes in @tamasha/ui, `src/art/palette.ts` (Designer) and `src/scene/art.ts` (Home Builder). Suggest folding into one next time someone touches either.
- Resolved since last run: Mafia Party presets from 13 up are now dealable (all 47 roles built, `LATER_ROLE_IDS` empty), closing row 60's gap; the late-join hook has been built.
