# Mafia Screens
Status: working
Now: Phase 1, role help and how to play, then resume after close and host lock

## Progress
- [x] Backlog written (.agents/backlog/mafia-screens.md)
- [x] Players step: model + screen (add, rename, remove, numbered players, unique names, 5-20), both languages
- [x] Deal: pass-the-phone model + hold-to-reveal screen with redeal and host hand-off
- [x] Roles step (Party/Balanced from the engine), House rules step with PIN, real deal through engine.view, PIN unlock
- [x] One phone, human host is playable end to end: night script with result signals, morning news, discussion timer, vote, Proxy, Mayor, last words, end screen with all cards
- [x] Host Players grid (eliminate/revive/undo); two-target night picks
- [ ] Phase 1 remaining: lock on idle, role help, how to play, resume after close, swap roles, mode step
- [ ] Phase 2: stage 1 polish (replay, scoreboard, ghosts)
- [ ] Phase 3: stage 2 (all roles, app narrator on one phone, custom cards)
- [ ] Phase 4: everyone's phones, human host
- [ ] Phase 5: app narrator on phones, chats, wills

## Questions for the product manager
- Q: Which mode combos to offer before they are built? | Options: show all four, unbuilt ones marked "coming soon" / hide unbuilt | Chose: show all, unbuilt marked coming soon (not yet built)

- Q: How long is the last-words timer? | Options: 30 s / 45 s / 60 s / host setting | Chose: 30 s
- Q: Must Done wait until the player has held their card at least once? | Options: yes / no | Chose: yes, so a stray tap cannot skip someone

## Questions for the Mafia Engineer
- Tracker and Lookout results are shown to the host right after their pick, from a dry run of resolveNight with tonight's seed. A Lookout woken before a later visitor is recorded would miss that visit; today Lookout wakes last, so it is fine. Tell me if the script order changes.
- Party presets from 13 players up (Silencer, Old Hag, Cupid, Masons, Hammerer, Executioner) and Balanced from 13 (Masons) include roles not built yet, so those tables cannot be dealt; the Roles screen lists the missing cards and blocks Next. Fine for now, flagging in case a stage-1 fallback is wanted.
