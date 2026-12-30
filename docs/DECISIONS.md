# Decisions

Product manager rulings that settle conflicts between documents, or fill gaps in them. A decision here wins over every v1 document until that document's next version takes it in.

| # | Date | Decision | Overrides | Owner affected |
| --- | --- | --- | --- | --- |
| 1 | 2026-12-30 | Every game joins other phones over the internet through Supabase. There is no local web server on the host phone. Game logic and secrets still stay on the host phone, and each screen is sent only what it may see. | Mafia spec v1: "Dealing on everyone's phones" step 1 and "Technical needs" (local web server, Wi-Fi or hotspot) | Mafia, Core |
| 2 | 2026-12-30 | Custom content in every game, Mafia cards included, is saved on the device and uploaded to our servers, with the consent notice, review and deletion rules from the PRD. | Mafia spec v1: "Custom cards stay on the device" | Mafia, Core |
| 3 | 2026-12-30 | The Family friendly switch lives on the home screen and is mirrored in Settings. Homepage owns it. | Design system v1: "family mode lives here" (Settings) | Homepage, Settings |
| 4 | 2026-12-30 | Shared code is one area, Core, owned by the product manager. | - | All |
| 5 | 2026-12-30 | Game 3 is called **Mafia** in docs and code (মাফিয়া in Bangla), matching the home mock. | PRD v1: "Para Mafia (working title)"; Mafia spec v1 title "Tamasha Mafia" | Mafia |
| 6 | 2026-12-30 | Ashtesi, Rastay gets its own full game spec before it is built, in the same style as the Murubbi spec. | - | Ashtesi, Rastay |
| 7 | 2026-12-30 | There is no fixed priority between the games: all three must be built. The working plan is Mafia first, then Murubbi Shune Felbe, then Ashtesi, Rastay. | PRD v1 "Milestones" 2-4 (Ashtesi, Rastay first, then Mafia, then Murubbi) | All |
| 8 | 2026-12-30 | Mafia: a blocked Godfather means no Mafia kill that night; no other member kills instead. | Mafia spec v1 silent | Mafia |
| 9 | 2026-12-30 | Mafia: a blocked blocker fails. Blocks resolve in wake order, and a blocker who was blocked earlier in the order does not block. | Mafia spec v1 silent | Mafia |
| 10 | 2026-12-30 | Mafia: a blocked player does not visit, so the Lookout does not see them. | Mafia spec v1 silent | Mafia |
| 11 | 2026-12-30 | Mafia: the Framer flips a reading: framed Town reads Anti-Town; framed Mafia, Godfather included, reads Town. | Mafia spec v1 silent | Mafia |
| 12 | 2026-12-30 | Mafia: each night attack takes one life. Two attackers on one Bulletproof player (or the Godfather with an extra life) in one night kill them. Only one death is announced. | Mafia spec v1 silent | Mafia |
| 13 | 2026-12-30 | Mafia: the Doctor's "not the same player twice in a row" resets after a night the Doctor was blocked or skipped. | Mafia spec v1 silent | Mafia |
| 14 | 2026-12-30 | Mafia: the Doctor's self-save is spent whenever the Doctor picks themselves, attacked or not. | Mafia spec v1 silent | Mafia |
| 15 | 2026-12-30 | Mafia: a Vigilante shot at a protected player is spent; only a block keeps it. | Mafia spec v1 silent | Mafia |
| 16 | 2026-12-30 | Mafia: the Mayor's vote counts 2 only after the Mayor has revealed. | Mafia spec v1 silent | Mafia |
| 17 | 2026-12-30 | Mafia: under Majority, a tie goes to a revote where a player still needs a majority; otherwise nobody leaves. | Mafia spec v1 house rules | Mafia |
| 18 | 2026-12-30 | Mafia: on one phone, every vote-out pauses for the host to record whether the Proxy steps in, so the table can't tell if a Proxy is alive. | Mafia spec v1 silent | Mafia |
| 19 | 2026-12-30 | Mafia: a Proxy who dies in someone's place is treated like any death: last words and card reveal follow the house rules. | Mafia spec v1 silent | Mafia |
| 20 | 2026-12-30 | Mafia: the Mafia cannot target their own members. | Mafia spec v1 silent | Mafia |
| 21 | 2026-12-30 | Mafia: the Godfather's extra life depends on the player count at the deal. | Mafia spec v1 silent | Mafia |
| 22 | 2026-12-30 | Mafia: the host can undo any action, up to the last 50. | Mafia spec v1 silent | Mafia |
| 23 | 2026-12-30 | Mafia: a Jester's win is shown to the host only until the game ends; the Jester joins the winners on the end screen. | Mafia spec v1 silent | Mafia |
| 24 | 2026-12-30 | Mafia: Balanced setup for 19 players is correct as written ("Same as 17, plus Bodyguard" with 4 Vanilla adds up to 19). | Resolves docs/README.md known gap | Mafia |
| 25 | 2026-12-30 | Mafia role cards must be richly artistic, never simple: dense, hand-crafted illustration on every card. The art is drawn mostly in code (SVG), with Gemini images only where code cannot do the job. Before any role card art is built, the product manager approves one style from three sample cards in different styles; every card then follows that style. | Art style guide v1 (flat sticker style for role cards) | Mafia, Art |
| 26 | 2026-12-30 | Murubbi Shune Felbe's English name is **Uncle Heard That**. Bangla screens say মুরুব্বি শুনে ফেলবে; English screens, meta and home's English card say Uncle Heard That. The game's own screens switch their English name back to match. | Answers OPEN-QUESTIONS #28 (game's own screens were using "Murubbi Shune Felbe" in English) | Murubbi, Home |
| 27 | 2026-12-30 | Games receive the home Family friendly switch: add an optional `familyFriendly` prop to `GameScreenProps` (approved additive Core change), passed by the app from the home setting. Each game uses it as its starting Family friendly value. | Spec silent; answers OPEN-QUESTIONS #12 | Core, Home, Mafia, Murubbi |
| 28 | 2026-12-30 | Murubbi: Nalish and Ghush can each be used once per round by each player, with no game-wide limit by default. The `moveLimit` setting stays so a host can make them once per game. | Murubbi spec v1 "Player moves" (once per game); answers OPEN-QUESTIONS #14 | Murubbi |
| 29 | 2026-12-30 | Murubbi, one phone: the 5-second Nalish window freezes as soon as someone taps Nalish, while the caller picks a name; "Nobody" resumes it. With everyone's phones the window stays a strict 5 seconds. | Murubbi spec v1 Nalish window (one phone); answers OPEN-QUESTIONS #27 | Murubbi |
| 30 | 2026-12-30 | Players may join a game already in progress on everyone's phones. Add a late-join hook to the Core game contract (approved Core change); a game that cannot take late joiners can refuse. Murubbi: a late joiner gets a hand next round. | Replaces the Networker's "deny late joins"; answers OPEN-QUESTIONS #33 | Core, Murubbi, Mafia |
| 31 | 2026-12-30 | The browser join page is hosted on GitHub Pages alongside the web build (under /tamasha/app) for now; `EXPO_PUBLIC_JOIN_BASE_URL` points there. An own domain may replace it later. | Answers OPEN-QUESTIONS #36 | Core |
