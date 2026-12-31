# Mafia Screens
Status: blocked
Now: 2026-12-31 17:30 UTC: /dev/room walk done and its three fixes merged; what is left waits on art style, Core services or Supabase (see Blocked on)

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
- [x] Story replay with awards; hangout scoreboard
- [x] Morning newspaper with para headlines; awards on the end screen; both follow Family friendly from home (DECISIONS #27)
- [x] Host Notes (note per player, night-by-night log) and Markers (auto from the game plus host tags), saved with the game
- [x] Host tools from the day screen ask for the PIN first
- [x] End: win alert on the full scene (sky, wall, crow), then the recap with awards, cards, scoreboard
- [x] Resume lands on the exact night call (results worked out again) and keeps the headline and discussion timer
- [x] Load-shedding: blackout night (roll or cut, host sees the failed power, paper says only "lights out", replay names it) and Silent Day
- [x] Same table again: a ready remembered setup skips to the PIN; 10 players deal and start within two minutes (time model test)
- [x] Balance meter on a swapped setup; practice game (two-minute guided round through the real engine)
- [x] One phone with the app narrating, end to end: private turns with decoys, a results round, no PIN, nothing host-only on the day screen; resume at the same player; mode remembered
- [x] Held card shows who it knows (Cupid's lovers, Masons, assigned player, Mafia teammates)
- [x] Setup library: make your own, edit, copy, delete, share as a file, import by paste with preview, checks
- [x] Everyone's phones, player side: RemoteScreen with card, night turn (shared TurnForm), news, live vote; host seat (engine hostId) and phone permissions
- [x] Everyone's phones, host side: lobby (QR, approve joiners, 5-20 gate, host seat), roles and rules for the joined count, start in the room, cards-out start, live night (who is still choosing, morning or force), live vote count with End the vote, Players tool, end screen; ready gate (phones tap Ready after holding their card, host can skip); away list and rejoin approvals during play; the room saves after every change and reopens after the app closes (same code, phones reconnect by token); disconnect pause with Skip after 30 s; Mafia live picks must agree (phones can change their pick until dawn; a forced night takes one of their picks at random); out-of-game reactions to the host with the host's cooldown; host night on phones has the blackout button and a folded log of tonight's picks; same players deal again in the same room
- [x] My cards: custom card editor (name, description, team, ready-made or Host-only free-text power); custom cards go into decks and show their own face when dealt; free-text powers wake by name and the host rules on them before the morning; share a card as a file and import it with a preview; wills on players' phones; night chats on players' phones; Ghost Lounge on dead players' phones, bets at the end; Little Girl peeking and the Mafia's guess; early vote; app narrator on everyone's phones (creator plays, autopilot, pause, remove, shared timer); Forger can forge (it could not before); Amnesiac and Retributionist can pick the dead on one phone (they could not before); a test checks every night role has something to pick; review fixes: the app narrator waits for the Mafia to agree, the creator's pause list hides who has a power, a peek is never free, resuming gives a Proxy a fresh window
- [x] Sounds (DECISIONS #36): shared `playSound` in @tamasha/ui with expo-audio and 14 sounds made from code (CC0, packages/ui/assets/sounds/LICENCE.md, make-sounds.py); time-up alarm, sounds board with night sound switch, night ambient on host nights, reaction sounds on the host phone
- [x] Open a setup or card file from the phone (DECISIONS #37), paste kept as fallback
- [x] Photos on custom cards (DECISIONS #35): camera or photo library, kept on this phone only
- [x] Share the morning paper as a picture (DECISIONS #34)
- [x] Join avatars (DECISIONS #38): lobby (joiners waiting, seats), players' phones (alive list, table screen)
- [x] /dev/room walk (DECISIONS #39) of everyone's phones, human host and app narrator, both languages. Fixed: players never saw their own night results (Detective, Lookout, Tracker, Consigliere, jailed, recruited); now every living phone gets a same-looking "Your night" block each morning (view `me.lastNight`, tested). Phones now list voters under each name. Phones and the TV now show the recap at the end (winners, every card, Ghost Lounge bets)
- [ ] Phase 2: Ghost Lounge QR on one phone waits for the live room service (DECISIONS #41)
- [ ] Phase 3: stage 2 (custom cards editor, free-text host tasks, open a setup file from the phone)
- [ ] Phase 4: everyone's phones, human host (lobby, ready gate, host live night and vote, disconnects, reactions)
- [ ] Phase 5: app narrator on phones, chats, wills

- Order #chat-1: role cards use a plain placeholder face (team colour, name, power, description) with an empty art slot; art drops into ROLE_ART per role later
- Order #chat-2: building one-phone screens first
- [x] DECISIONS #32: Strongman's kill replaces the team kill by default; house rule "The night the Strongman kills" switches it to an extra kill (engine `strongmanKill`, stage2a.test.ts)

## Blocked on
- Role card art and drawn art on custom cards: the PM's pick of a style (DECISIONS #25, order #chat-1).
- Share a card by QR: drawing one is possible (react-native-qrcode-svg is in the app), but reading one needs an in-app scanner (expo-camera, not approved); a card file can be 1-2 KB of Bangla text, too dense to scan reliably. Sharing as a file covers it for now.
- Custom card upload with consent (DECISIONS #2): the Core upload service.
- Ghost Lounge QR on one phone: built after the live room service (Supabase) exists (DECISIONS #41).

## Questions for the product manager
- Q: Sounds are made from code for now (CC0, packages/ui/assets/sounds). | Options: keep / swap in commissioned or licensed clips later (record the licence in LICENCE.md) | Chose: keep; any file can be replaced without code changes
- Q: Share a custom card by QR needs an in-app scanner. | Options: approve expo-camera for a scanner / keep sharing as a file | Chose: file for now
- Q: A custom card's photo on everyone's phones. | Options: host phone only (players see the plain face) / send a small copy to the holder's phone | Chose: host phone only for now: the photo stays on the phone that made it (DECISIONS #35 says photos never leave the room's phones; sending it through the room would pass it through the server)
- Q: Which mode combos to offer before they are built? | Options: show all four, unbuilt ones marked "coming soon" / hide unbuilt | Chose: show all, unbuilt marked coming soon (built)

- Q: How long is the last-words timer? | Options: 30 s / 45 s / 60 s / host setting | Chose: 30 s
- Q: Must Done wait until the player has held their card at least once? | Options: yes / no | Chose: yes, so a stray tap cannot skip someone

- Q: How long before the host screen locks when idle? | Options: 2 / 5 / 10 min | Chose: 5 min
- Q: Which markers can the host set by hand? | Options: the spec's five / those plus jailed and suspect | Chose: protected, checked, silenced, doused, lover, jailed, suspect; the app also fills in the ones it knows
- Q: How long is the hold that resets a forgotten PIN? | Options: 3 s / 5 s | Chose: 3 s

- Q: Sounds (time-up alarm, sounds board, night ambient) need an audio player and sound files; none exist in the repo yet. | Options: add expo-audio with a small `playSound` helper in @tamasha/ui plus bundled sound files / leave sounds until the Artist or Core adds audio | Chose: leave for now and build the rest; will add the helper in @tamasha/ui on a later run if nobody else has

- Q: With the app narrating on one phone, when does a Detective (or Lookout, Tracker) see their result? | Options: a second pass of the phone after the night resolves, everyone gets a same-looking results turn / at their own turn from a dry run (a Framer later in the order would be missed) / at their next night's turn | Chose: a second pass (results round), so results are right and nobody can tell who had news
- Q: With the app narrating, the Proxy and Mayor keys are seen by the whole table. | Options: show them whenever the deck has that card, naming nobody / show only when one can act | Chose: whenever the deck has it, naming nobody, so the key itself leaks nothing
- Q: On a player's turn, a Mafia member with their own power (Framer, Chatterbox) sees two lists; everyone else sees one. | Options: keep (the screen is private and every turn lasts at least 7 s) / give everyone a second decoy list | Chose: keep for now
- Q: Importing a setup file: the phone has no file picker yet. | Options: add expo-document-picker to open .json files / paste the file's text for now | Chose: paste for now; sharing uses the system share sheet. Will add the picker if you approve the dependency
- Q: Can a player vote for themselves on their own phone? | Options: yes (the engine allows it; a Jester may want to) / no | Chose: yes

- Q: On everyone's phones, does the host phone need the PIN and lock? | Options: no, it is the host's own phone / yes, as on one phone | Chose: no PIN on phones; the host keeps their phone. Will add the lock if you want it
- Q: "Same players, deal again" on everyone's phones. | Chose: added `HostRoom.restart(settings)` to Core (additive, tested in host-room.test.ts): deals the same setup to everyone in the room, no rescanning. Falls back to a fresh room if the room is gone. Networker: shout if you want it shaped differently
- Q: Mode step: everyone's phones with the app narrating. | Chose: built now (was coming soon)

- Q: A one-phone save and a room save both exist on launch. | Options: offer the one-phone game first / ask which | Chose: one-phone first; the room save stays until a game ends or the host taps New game
- Note (Core, additive): `GameRooms.open` takes an optional `restore` snapshot, and apps/mobile/src/net/rooms.ts passes it through to HostRoom.open (one line, needed for room resume)

- Q: How long before Skip shows for a dropped phone? | Options: 15 s / 30 s / 60 s | Chose: 30 s. Skip sends "nobody" for their power and Mafia pick (or Ready during the deal), the same thing their own phone would send

- Q: The spec gives reactions "a cooldown the host sets" but no options or default. | Options: 3/10/30 s, default 3 s / a free number | Chose: house rule "Reaction cooldown" 3, 10 or 30 s, default 3 s, everyone's phones only
- Q: Reactions are emoji only for now; sound reactions need audio. | Chose: emoji now, sounds with the audio helper later

- Q: A custom card is written in one language by its maker. | Options: one text used for both languages / ask for Bangla and English | Chose: one text for both; the maker writes in whichever language they like
- Q: How does the balance meter score a custom card? | Chose: as its ready power when that role is on the card's team, else as a plain Townie or Goon; a Third Party card is left out, like built Third Party roles

- Q: When does a free-text card wake on one phone? | Options: last, after the script / at a set place in the order | Chose: last, by its own name; a dead holder gets a fake call. The ruling is a note; the host applies any death or save with the Players tool

- Q: Early vote: does it also apply with a human host on phones? | Options: yes, the vote opens by itself / only with the app narrating | Chose: yes; the host can still start the vote any time. "Most" = more than half of the living

- Q: App narrator on phones: how long does the app wait at a verdict for a Proxy, and after the vote? | Options: 10 s and 8 s (30 s with last words) / longer | Chose: 10 s for the Proxy, 8 s after the vote, 30 s with last words. The creator can pause any time
- Q: App narrator on phones: when does the vote close? | Options: when every living voter has voted / at a vote timer | Chose: when every vote is in (or the creator pauses and removes a player who left)

- Q: While the creator pauses, players' phones keep counting down and early vote still works. | Options: freeze the clock on every phone (needs a pause flag in the engine) / leave it | Chose: leave for now; on resume the clock moves on by the pause and the step gets a fresh window

## Questions for the Mafia Engineer
- I added `lastNight` to the player view's `me` (the viewer's own results from the latest night, same swap rule as `results`), tested in engine/view.test.ts, so a phone can show the morning's result. Shout if you want it shaped differently.
- I added an optional `avatar` to PlayerState (copied by setup, redeal and late join) and to PublicPlayer in every view (DECISIONS #38; public, everyone saw it in the lobby), tested in engine/avatar.test.ts. Shout if you want it shaped differently.
- DECISIONS #32 (2026-12-31, you are done, so I made it): optional house rule `strongmanKill` ('replaces' default | 'extra'); on a night the Strongman's kill is carried out, the team kill does not land unless 'extra' (night.ts, tested in stage2a.test.ts). A blacked-out Strongman does not cancel the team kill.
- I added a `phone-ready` action (deal phase only, idempotent, cleared by a redeal) with `state.ready` and a public `ready` list in every view, tested in engine/ready.test.ts, for the spec's ready gate. Shout if you want it shaped differently.
- I added an optional `hostId` to MafiaSettings (setup leaves that seat out of the deal), with engine/hostSeat.test.ts. It lets a human host sit in the room on everyone's phones without playing, like Murubbi's host-only game master. Shout if you want it shaped differently.
- Tracker and Lookout results are shown to the host right after their pick, from a dry run of resolveNight with tonight's seed. A Lookout woken before a later visitor is recorded would miss that visit; today Lookout wakes last, so it is fine. Tell me if the script order changes.
- I added `mafiaAgreement` and `forcedMafiaKill` (engine/phones.ts, tested in engine/agreement.test.ts) and `agreed` on MafiaTask. `force-end-night` now takes one of the Mafia's picks at random when they have not agreed (spec "Night": Mafia kill); before, it used the most-picked target. One phone is unchanged (no phone picks). Shout if you want it shaped differently.
- I added an optional `reactionCooldown` house rule ('short' | 'medium' | 'long' = 3/10/30 s, default short) with `REACTION_COOLDOWNS` and `reactionCooldownMs`; ghostReact uses it (engine/reactions.test.ts). The defaults test in setups.test.ts now lists it.
- I added `willsOn` to the player view's `me` (the Wills house rule, not a secret) so a phone knows whether to offer the will box.
- I let `chat` take a channel kind ('jail' | 'medium') from a phone; sendChat resolves it to the sender's own channel (engine/chatKinds.test.ts). The player view never carries the jail channel key, which would name the Jailor.
- I added an early-vote action `ready-to-vote` (engine/earlyVote.ts, tested): more than half of the living ready opens the vote; `voteReady` in every view (public, like raised hands); state.voteReady is kept per day.
- I added `set-day-timer` (host phone sets when discussion ends; `dayEndsAt` in every view) so every phone shows the same clock.
- Review fix: the Little Girl's warning chance now follows her total time held tonight (phonePeek: each hold adds the chance between the time already held and the new total), so many short holds are as risky as one long one (engine/agreement.test.ts). Closed 2026-12-31 (you are done, so I made it): `phone-peek` takes an optional `holding` (true on press, false on release; omitted = holding, so older saves keep working), stored as `choices.peek.holding`; her view carries livePicks only while she holds (engine/phones.test.ts). Shout if you want it shaped differently.
- Resolved (2026-12-30 run check): every spec role is now built in the engine (LATER_ROLE_IDS is empty), so Party and Balanced presets from 13 players up deal normally; the earlier note about them being blocked no longer applies.
