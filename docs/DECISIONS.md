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
