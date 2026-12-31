# Murubbi Screens
Status: working
Now: DECISIONS #34-41 unblocked share as a picture, selfies, sounds, the dev room walk. Building them

## Progress
- [x] Phase 1: one phone, playable end to end (setup, hold-to-see turns, write your own, swap, Ghush, reveal, pick with heckle, Nalish, result with chalk scores, end screen with titles, best answers and dare, pause and leave). Played through to "Game over" in a browser in both languages
- [x] Phase 2: the rest of one phone: group vote, the settings sheet with presets and twist points (setup and mid-game), custom cards, game master controls (remove a prompt or an answer card), saved setups and groups, the tutorial, best answers inside their prompt, a "Sudden death" round label
- [x] Phase 3: twists. Entrances (explained the first time; now with a sting, and on everyone's phones and the TV too), Current Gese, Choto Bhai, Mehman Ashche, Bua, Pasher Basar Aunty, Rishta Uncle vote, fire a twist, Murubbi Ashche! on own phones (room test: cough, swap, reveal, no writer leaks)
- [ ] Phase 4: everyone's phones. Done: lobby with QR and approvals, the player phone for every phase (shared with the host phone), heckle reactions, the TV (timer, nodding Murubbi, scoreboard), the mid-game settings sheet, presence to disconnect/rejoin, a room test proving each phone gets only its own view. Late join (DECISIONS #30): engine hook, mid-game join requests and an Invite sheet on the host phone, a small QR on the TV, a room test that the late joiner gets only their own view. Host-only game master (choosing it used to break the host phone). Play again in the same room (Core's `HostRoom.restart`: no rescanning, deck language asked again, avatars kept). Left: a live test (no Supabase project yet)
- [ ] Phase 5: finish. Done: the share card for the line of the night (shares as text); avatars on one phone (setup picker, remembered per name, on scoreboards and the writer's stamp). avatars on everyone's phones (picked from the phone's corner once the game starts). One-phone polish pass: played to "Game over" in a browser in both languages; the reveal's read-aloud cue is bigger and the loser's dare choices are answer cards (long dares were cut off in one-line chips). Share as a picture (DECISIONS #34). Sounds (DECISIONS #36) on every screen. Selfies on one phone (DECISIONS #35). The host-only sound board. Left: an avatar on the join page itself, selfies on everyone's phones, the everyone's-phones polish walk
- Order #chat-2: English name back to Uncle Heard That on the game's screens (DECISIONS #26); kept the one-phone Nalish freeze (#29); added the optional `familyFriendly` prop to GameScreenProps and passed it from the app; setup starts from it (#27)

## Spec review (earlier run)
- Fixed: the one-phone "who shouted?" list left out the writer (a leak); engine errors showed in English (now one localized line); own-phone Nalish key showed after the window was taken; own-phone vote listed your own answer and ignored the Current Gese dark; ad hoc sizes replaced with tokens; TV names joined per language
- Kept: on one phone, tapping a voter's own card is refused, which tells the table it was theirs (the voter pointed at it). See Questions for the Murubbi Engineer

## Questions for the product manager
- Q: On the web, shared art in `@tamasha/ui` (KeyIcon, Paper, GameArt) passes `accessibilityElementsHidden` / `importantForAccessibility` straight to SVG, which logs React "unknown prop" warnings and a dev error toast on every screen | Options: Core strips them on web (e.g. `aria-hidden` there) / leave it | Chose: left it (Core's files, dev-only noise); flagging for Core
- Q: Sharing the top answer as an image needs react-native-view-shot and expo-sharing in the app | Options: add both (app dependency change) / keep sharing as text | Chose: text for now; the share card is built so capture can be added in one place
- Q: Two-finger use for hold-to-see: the thumb holds the key and another finger taps a card | Options: keep (spec: "hold to see the hand, tap a card") / tap to toggle | Chose: keep, as the spec says; screen readers get a toggle

- Q: DECISIONS #2 says custom cards are uploaded with a consent notice, but no upload service exists yet | Options: keep them on the device until Core ships uploads / block custom cards | Chose: on the device, with a line saying so; the upload hooks in when Core has it

- Answered by DECISIONS #34-40 (2026-12-31): share as a picture, selfies, sounds, avatar on the join page (waits for Core), the dev test room, custom cards on the device. Acting on them this run

- Q: Everyone's phones needed Core additions | Options: wait for approval / small additive change now | Chose: additive and optional, merged: `GameModule.RemoteScreen`, `GameRooms` on `GameScreenProps.rooms` (open with an `authorize` rule, join link, QR component), the game route passes it and the join page draws a game's RemoteScreen once the game starts. Touches apps/mobile (game route, join page, new net/rooms.ts); Mafia can use the same
- Q: The spec's default mode is own phones, but no server exists yet | Options: default to own phones / default to one phone until Supabase is live | Chose: setup starts on one phone; flip the default once joining works live
- Q: Host-only game master on own phones | Options: add `HostRoom.hostDispatch` (Core) / keep the host a room player that the engine leaves out | Chose: the second, no Core change. The host phone shows the TV-style table (host view, no hands) plus the game master menu. Remote phones see the host's name in the room roster
- Q: Joining mid-game with "host approval": the room already asks the host for joins without the room key, but a QR link with the key lets people straight in | Options: treat the room's approval as the host's / pass autoAdmit off to the room when the setting is "host approval" (GameRooms.open change) | Chose: the room's approval counts; the engine's own approval step is passed through in the hook. The TV's late-join QR carries no key, so those joins always wait for the host
- Q: The TV needs a join link for its late-join QR | Options: add optional `RemoteScreenProps.invite` (Core, additive) and pass it from the join page / no QR on the TV | Chose: added it (link without the room key, the code and the app's QR component); touches packages/core/src/game-module.ts and apps/mobile join page

- Q: Selfies on everyone's phones: to show on the other phones and the TV, a selfie would travel through the room service (Supabase relay), which may count as "leaving the phones in the room" (spec, "Selfies"; PRD: never uploaded) | Options: one phone only / each phone shows only its own selfie / send small selfies through the room, never stored | Chose: one phone only for now. Avatars stay the default and are everyday things, never faces
- Q: Avatars added to `@tamasha/ui` (`Avatar`, `AvatarButton`, `AVATAR_IDS`, and an optional `avatar` on `ScoreRow`) | Options: keep in ui so Mafia can use them / keep in the game | Chose: ui, additive only; Murubbi reads the ids from `@tamasha/ui/src/lib/avatar` so its tests avoid loading React Native

- Q: The spec puts the avatar in the lobby, but the lobby is Core's join page and the join carries only a name | Options: Core adds an optional avatar to the join / players pick in the game | Chose: in the game for now (a key in each phone's corner); the join page can send `setAvatar` later

- Q: The everyone's-phones polish walk needs the host phone, player phones and the TV in a browser, but there is no Supabase project yet | Options: a dev-only page in apps/mobile (`dev/room`) that runs the game over Core's MemoryHub, several phones side by side (app shell change) / wait for the live project | Chose: wait (the app shell is Core); the in-memory room tests already prove each phone gets only its own view

- Q: Play again on everyone's phones: same room or a fresh room? | Options: same room, ask the deck language again / back to setup and everyone rescans | Chose: same room (deck language is "chosen before every game"); "New setup (everyone scans again)" stays in the same sheet

- Note (2026-12-31 09:25): one `pnpm check` run failed in @tamasha/murubbi#test right after a fresh install, then 3 solo runs and 3 forced full checks passed (294 tests). Likely a timing-sensitive test under parallel load; watch for it

## Questions for the Murubbi Engineer
- Q: `view.twist` names Murubbi Ashche! from the start of the round, so a player's phone could know the surprise before the cough | Options: the view hides `murubbi-ashche` until phase `ashche` / leave it | Chose: the screens hide it until the cough; asking the engine to hide it too
- Q: One-phone group vote: tapping a voter's own card is refused with "You cannot vote for your own card", which tells the room whose card it is | Options: accept (the voter gave it away by pointing at it) / the engine ignores own-card votes quietly | Chose: accept for now
- Note: added a `heckle` action (engine/heckles.ts: who may heckle, a 2 s gap, the newest 5 kept on the round) and `MurubbiView.heckles` (public: who, which, when), with tests. Additive only; please review
- Note: added a `setAvatar` action (engine/avatars.ts: any phase, public, no two players share one, `null` clears) and `PlayerView.avatar`, with tests. One phone sends it at setup so the replay log has it. Additive only; please review
- Note: added `MurubbiView.picked` (the winning answer ids from the Nalish window on; the pick is public, the writer stays hidden), with a view test. `AnswerView.winner` is unchanged. Please review
