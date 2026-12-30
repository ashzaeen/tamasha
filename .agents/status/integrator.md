# Integrator
Status: working
Now: 2026-12-30 11:55 UTC: main green (18/18 tasks) at a235731; nothing to merge (all roster branches already on main); 68 questions in docs/OPEN-QUESTIONS.md, 59 open, 9 answered (DECISIONS #3, #25-31).

## Progress
- [x] Run 2026-12-30 11:55: main green at a235731, no fix needed. home/alive, mafia/engine, mafia/screens, murubbi/engine, murubbi/screens have no commits off main; core/joining, core/design-system, docs/art-style-guide are gone from origin (merged)
- [x] docs/OPEN-QUESTIONS.md: added rows 49-68 (Home Builder 2, Mafia Engineer 5, Mafia Screens 5, Murubbi Screens 8); row 65 (late join) points to DECISIONS #30; row 8 choice updated (grain PNG now bundled)
- [x] Run 2026-12-30 09:55: main green at ab4fa51, no fix needed
- [x] Merged docs/art-style-guide (Artist, Status: blocked on Gemini free-tier quota): art style guide v1 + artist status
- [x] Skipped murubbi/screens (Status: working, 1 commit ahead) and home/alive (nothing ahead)
- [x] docs/OPEN-QUESTIONS.md: first collection, rows 1-48 from home-builder, murubbi-engineer, murubbi-screens, networker, designer, artist. Merged duplicates: the `familyFriendly` prop (Home Builder + Murubbi Screens, row 1); the Artist's three image-generation rows into the run-3 quota row
- [x] AGENTS.md: listed the Networker's new env key EXPO_PUBLIC_JOIN_BASE_URL (AGENTS.md says to list every new key)

## Questions for the product manager

- Unowned work: DECISIONS #30 approves a late-join hook in the Core game contract, but nobody is building it. Networker (owner of joining) is `Status: done`, and Murubbi Screens is waiting on it (rows 33, 65). Options: restart the Networker with an order / let Murubbi Screens add it (Core change) | Suggest: a PM order to the Networker.
- Overlap: Murubbi Screens edits Core files: `packages/core/src/game-module.ts` (15cf3fb, `familyFriendly` per DECISIONS #27, approved) and earlier `RemoteScreen`/`GameRooms` plus `apps/mobile/src/net/rooms.ts` and the game route (row 62). All additive and green, but joining is the Networker's area; worth your look.
- Overlap: `apps/mobile/src/app/game/[id].tsx` was changed by home, murubbi and core in the last two hours. No conflict yet; Mafia Screens will be next to touch it.
- Resolved: `familyFriendly` now reaches games (DECISIONS #27, wired in the game route).
- Still open: two art-only palettes in @tamasha/ui, `src/art/palette.ts` (Designer) and `src/scene/art.ts` (Home Builder). Suggest folding into one next time someone touches either.
- Mafia Screens: Party presets from 13 players up use roles not built yet, so those tables cannot be dealt (row 60). Mafia Engineer is on Stage 2 batch C (Jailor, Silencer, Old Hag), which closes part of the gap.
- Artist is still blocked: the Gemini key is on the free tier (HTTP 429). Enable billing on the key's Google project to unblock images.
