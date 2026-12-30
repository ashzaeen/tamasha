# Integrator
Status: working
Now: 2026-12-30 09:55 UTC: main green (18/18 tasks); merged docs/art-style-guide (Artist, blocked); 48 open questions in docs/OPEN-QUESTIONS.md (2 partly answered by DECISIONS #3, #25).

## Progress
- [x] Run 2026-12-30 09:55: main green at ab4fa51, no fix needed
- [x] Merged docs/art-style-guide (Artist, Status: blocked on Gemini free-tier quota): art style guide v1 + artist status
- [x] Skipped murubbi/screens (Status: working, 1 commit ahead) and home/alive (nothing ahead)
- [x] docs/OPEN-QUESTIONS.md: first collection, rows 1-48 from home-builder, murubbi-engineer, murubbi-screens, networker, designer, artist. Merged duplicates: the `familyFriendly` prop (Home Builder + Murubbi Screens, row 1); the Artist's three image-generation rows into the run-3 quota row
- [x] AGENTS.md: listed the Networker's new env key EXPO_PUBLIC_JOIN_BASE_URL (AGENTS.md says to list every new key)

## Questions for the product manager
- Overlap: two art-only palettes in @tamasha/ui, `src/art/palette.ts` (Designer) and `src/scene/art.ts` (Home Builder). Options: fold into one art palette / keep both | Suggest: one palette module, next time someone touches either.
- Overlap: Home Builder and Murubbi Screens both need Family friendly passed to games and both propose an optional `familyFriendly` on GameScreenProps (Core contract). Needs your ruling (OPEN-QUESTIONS row 1).
- Overlap: Murubbi Screens is changing the Murubbi engine view (`MurubbiView.picked`, merged to main at fabf134 with a view test) and asks the Murubbi Engineer to review. Same area, but two builders editing engine.ts. The same merge added a Core change (games draw their own browser screens and open rooms), marked additive; worth a look since Networker owns joining.
- Mafia: no mafia/engine or mafia/screens branch on origin and no mafia-screens status file; Mafia last changed 2 hours ago (stage 1 engine). Murubbi Engineer and Networker branches are also gone from origin (work already on main).
- Artist is blocked: the Gemini key is on the free tier (HTTP 429). Enable billing on the key's Google project to unblock test images.
