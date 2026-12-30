# Mafia Screens
Status: working
Now: Phase 1, host night script

## Progress
- [x] Backlog written (.agents/backlog/mafia-screens.md)
- [x] Players step: model + screen (add, rename, remove, numbered players, unique names, 5-20), both languages
- [x] Deal: pass-the-phone model + hold-to-reveal screen with redeal and host hand-off
- [x] Roles step (Party/Balanced from the engine), House rules step with PIN, real deal through engine.view, PIN unlock
- [ ] Phase 1: one phone, human host, playable end to end
- [ ] Phase 2: stage 1 polish (replay, scoreboard, ghosts)
- [ ] Phase 3: stage 2 (all roles, app narrator on one phone, custom cards)
- [ ] Phase 4: everyone's phones, human host
- [ ] Phase 5: app narrator on phones, chats, wills

## Questions for the product manager
- Q: Which mode combos to offer before they are built? | Options: show all four, unbuilt ones marked "coming soon" / hide unbuilt | Chose: show all, unbuilt marked coming soon (not yet built)

## Questions for the Mafia Engineer
- Party presets from 13 players up (Silencer, Old Hag, Cupid, Masons, Hammerer, Executioner) and Balanced from 13 (Masons) include roles not built yet, so those tables cannot be dealt; the Roles screen lists the missing cards and blocks Next. Fine for now, flagging in case a stage-1 fallback is wanted.
