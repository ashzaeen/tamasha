# Mafia Screens
Status: working
Now: Phase 1, mode step

## Progress
- [x] Backlog written (.agents/backlog/mafia-screens.md)
- [x] Players step: model + screen (add, rename, remove, numbered players, unique names, 5-20), both languages
- [x] Deal: pass-the-phone model + hold-to-reveal screen with redeal and host hand-off
- [ ] Phase 1: one phone, human host, playable end to end
- [ ] Phase 2: stage 1 polish (replay, scoreboard, ghosts)
- [ ] Phase 3: stage 2 (all roles, app narrator on one phone, custom cards)
- [ ] Phase 4: everyone's phones, human host
- [ ] Phase 5: app narrator on phones, chats, wills

## Questions for the product manager
- Q: Which mode combos to offer before they are built? | Options: show all four, unbuilt ones marked "coming soon" / hide unbuilt | Chose: show all, unbuilt marked coming soon (not yet built)

## Questions for the Mafia Engineer
- The engine on main is still the placeholder and `mafia/engine-stage1` is not pushed. Screens need, from `games/mafia/src/engine`: (1) role catalogue with LocalizedText names and team, (2) Party/Balanced preset lookup by player count, (3) MafiaSettings with the House rules table and defaults, (4) a deal action and a per-player view with the role card, (5) a night step list for the host script (role, prompt, valid targets, record action), (6) day/vote actions and win result. Screens build on the pure `flow/` models until then.
