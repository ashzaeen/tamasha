# Mafia Screens
Status: working
Now: Phase 2 next: 10-player deal timing; then Phase 3 load-shedding events and app narrator on one phone. Sounds wait on an audio player (see Questions)

## Progress
- [x] Backlog written (.agents/backlog/mafia-screens.md)
- [x] Players step: model + screen (add, rename, remove, numbered players, unique names, 5-20), both languages
- [x] Deal: pass-the-phone model + hold-to-reveal screen with redeal and host hand-off
- [x] Roles step (Party/Balanced from the engine), House rules step with PIN, real deal through engine.view, PIN unlock
- [x] One phone, human host is playable end to end: night script with result signals, morning news, discussion timer, vote, Proxy, Mayor, last words, end screen with all cards
- [x] Host Players grid (eliminate/revive/undo); two-target night picks
- [x] Role cards with the full description on every card (placeholder face per order #chat-1), role help, how to play
- [x] Night controls for every built role (power choice, execute, ignite, Announcer note); save and resume; host lock and PIN reset
- [x] Swap roles in a preset; remember the last setup; who-cannot-vote and Hammerer reminders
- [x] Mode step
- [ ] Phase 1 remaining (polish): mode step
- [x] Story replay with awards; hangout scoreboard
- [x] Morning newspaper with para headlines; awards on the end screen; both follow Family friendly from home (DECISIONS #27)
- [x] Host Notes (note per player, night-by-night log) and Markers (auto from the game plus host tags), saved with the game
- [x] Host tools from the day screen ask for the PIN first
- [x] End: win alert on the full scene (sky, wall, crow), then the recap with awards, cards, scoreboard
- [x] Resume lands on the exact night call (results worked out again) and keeps the headline and discussion timer
- [ ] Phase 2: stage 1 polish (scoreboard, notes, sounds, ghosts, newspaper)
- [ ] Phase 3: stage 2 (all roles, app narrator on one phone, custom cards)
- [ ] Phase 4: everyone's phones, human host
- [ ] Phase 5: app narrator on phones, chats, wills

- Order #chat-1: role cards use a plain placeholder face (team colour, name, power, description) with an empty art slot; art drops into ROLE_ART per role later
- Order #chat-2: building one-phone screens first

## Questions for the product manager
- Q: Which mode combos to offer before they are built? | Options: show all four, unbuilt ones marked "coming soon" / hide unbuilt | Chose: show all, unbuilt marked coming soon (built)

- Q: How long is the last-words timer? | Options: 30 s / 45 s / 60 s / host setting | Chose: 30 s
- Q: Must Done wait until the player has held their card at least once? | Options: yes / no | Chose: yes, so a stray tap cannot skip someone

- Q: How long before the host screen locks when idle? | Options: 2 / 5 / 10 min | Chose: 5 min
- Q: Which markers can the host set by hand? | Options: the spec's five / those plus jailed and suspect | Chose: protected, checked, silenced, doused, lover, jailed, suspect; the app also fills in the ones it knows
- Q: How long is the hold that resets a forgotten PIN? | Options: 3 s / 5 s | Chose: 3 s

- Q: Sounds (time-up alarm, sounds board, night ambient) need an audio player and sound files; none exist in the repo yet. | Options: add expo-audio with a small `playSound` helper in @tamasha/ui plus bundled sound files / leave sounds until the Artist or Core adds audio | Chose: leave for now and build the rest; will add the helper in @tamasha/ui on a later run if nobody else has

## Questions for the Mafia Engineer
- Tracker and Lookout results are shown to the host right after their pick, from a dry run of resolveNight with tonight's seed. A Lookout woken before a later visitor is recorded would miss that visit; today Lookout wakes last, so it is fine. Tell me if the script order changes.
- Party presets from 13 players up (Silencer, Old Hag, Cupid, Masons, Hammerer, Executioner) and Balanced from 13 (Masons) include roles not built yet, so those tables cannot be dealt; the Roles screen lists the missing cards and blocks Next. Fine for now, flagging in case a stage-1 fallback is wanted.
