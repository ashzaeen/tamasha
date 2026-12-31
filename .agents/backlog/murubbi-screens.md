# Murubbi Screens backlog

Scope: every Murubbi Shune Felbe screen and flow in
`docs/games/murubbi-shune-felbe/Murubbi Shune Felbe - Game Spec - v1.md`, in both modes, built on the
engine in `games/murubbi/src/engine` and the components in `@tamasha/ui`.
Area: `games/murubbi/src/` except `engine/`, plus additive components in `packages/ui`.

## Phase 1: one phone, playable end to end
- [x] Copy file: every screen string in Bangla and English (`src/copy.ts`)
- [x] Host game hook: holds the full state, applies actions with a seeded rng and the clock, ticks once a second, keeps errors out of the UI (`src/flow/`)
- [x] Setup: mode, deck language (required every game), names (3-10, unique), preset chips, start
- [x] Prompt and turn: large prompt, Murubbi told to look away, hold-to-see hand with the player's name on the hold key, tap a card (two for two-blank prompts), confirm, cards hide on release
- [x] Answer timer on the coil, missed-timer outcome shown
- [x] Write your own (blank card adds 30 s on one phone), Ghush button, Swap (up to 3 cards, once a game)
- [x] Reveal: Murubbi taps through answers one by one; pick screen with the heckle after 30 s
- [x] Nalish: 5-second window, "who shouted?" then the name picker
- [x] Result: writer revealed with a stamp, points, chalk scoreboard, next Murubbi taps to start
- [x] End screen: winner, titles, best answers replay, loser's dare picked by the winner
- [x] Pause and leave-game confirm

## Phase 2: the rest of one phone
- [x] Result: the Rishta Uncle phase (thumbs vote landed in Phase 3)
- [x] Best answers: show the answer inside the prompt instead of the raw blank
- [x] Group vote on one phone: count of three, host taps the result per player; result shows vote counts
- [x] Sudden death round (tied leaders, non-tied Murubbi): the result screen announces it, every round screen says "Sudden death" while it is played
- [x] Settings sheet: Cards, Rounds, Twists, Room sections; every setting from the spec table; mid-game changes apply next round, mode and language locked
- [x] Settings: twist points (adjustable) and presets inside the mid-game sheet; TV screen switch with everyone's phones; Nalish and Ghush limit (DECISIONS #28); mid-game sheet on the everyone's-phones host
- [x] Saved setups and saved groups (on the device); custom cards remembered too
- [x] Custom cards: add prompts and answers before a game (on the device; upload per DECISIONS #2 waits for Core)
- [x] Remove a card (game master): the current prompt, from the game master menu (one phone)
- [x] Remove an answer card: the game master's list of deck cards played this round, from the host's full state (both modes)
- [x] Game master controls: skip prompt, extend timer, restart round, adjust scores, end game
- [x] Host-only game master (dropped: on one phone nobody sits out; it lives under everyone's phones in Phase 4)
- [x] Tutorial: three skippable cards the first time; how to play from setup

## Phase 3: twists
- [x] Twist entrance: 2-second takeover per twist, first-time explainer, with a sting (DECISIONS #36)
- [x] Twist entrance on everyone's phones and the TV (spec: "on the TV and phones"); Murubbi Ashche! bursts in with its cough, not when the round starts, so it stays a surprise
- [x] Current Gese blackout (cards flash once, go dark)
- [x] Choto Bhai exposed card, Mehman Ashche hand pass, Bua swap notices
- [x] Pasher Basar Aunty in the answers and Nalish picker, shame on win
- [x] Rishta Uncle question and thumbs vote
- [x] Murubbi Ashche! 5-second innocent swap (own phones): built on the player phone; a room test plays the cough, a swap and the reveal
- [x] Fire a twist from the game master controls

## Phase 4: everyone's phones
- [x] Host room from `@tamasha/core` net: lobby with QR and join list, approvals
- [x] Player phone: prompt, hand, write your own, swap and Ghush, waiting with who is still choosing
- [x] The answer timer coil on own phones
- [x] Waiting: heckle reactions (additive engine action `heckle`, keys on waiting phones, a bubble on every phone and the TV)
- [x] Murubbi phone: who is still choosing, reveal one by one, pick
- [x] Nalish button and name picker on each phone
- [x] Result and next-round on each phone (only the next Murubbi starts)
- [x] Group vote on each phone
- [x] TV page (first pass): prompt, pending, one answer at a time, winner, scoreboard strip
- [x] TV page: timer coil, animated Murubbi character (still under reduced motion), TV switch in settings
- [x] TV page: small QR for late joiners (DECISIONS #30; `RemoteScreenProps.invite`, passed by the join page)
- [x] Disconnect and rejoin follow the room's presence; fewer than 3 pauses (engine)
- [x] Joining mid-game (DECISIONS #30): `murubbiEngine.join` hook, host phone shows join requests mid-game and an Invite sheet with the QR, a late joiner's phone says their hand comes next round
- [x] Hidden-information tests: each phone receives only its own view (in-memory room test)
- [ ] Live test of everyone's phones on a real Supabase project (none exists yet)
- [x] Host-only game master on everyone's phones: the host stays a room player on the host phone but the engine leaves them out (setup), so no Core change was needed; the host phone shows the table like the TV with the game master menu, and the end screen with Play again
- [x] Play again in the same room on everyone's phones: Core's `HostRoom.restart`, no rescanning; the host phone asks only the deck language again (spec, "Settings": chosen before every game), keeps the other settings and pending changes, puts avatars back; "New setup" still opens a fresh room. In-memory room test
- [x] Murubbi Ashche! 5-second innocent swap: built on the player phone, proven in the in-memory room test (the live check rides on the live test above)

## Phase 5: finish
- [x] Shareable top answer: a share card on the end screen (names off by default) and a Share key sending the line as text
- [x] Share as an image (DECISIONS #34): the end screen's Share key sends the share card as a picture through `shareViewAsImage`; the web and a failed capture fall back to the text line
- [x] Avatars on one phone: drawn `Avatar` and `AvatarButton` in `@tamasha/ui` (12 everyday things, no faces), tap-to-cycle at setup (no two the same), remembered per name with saved groups, shown on the scoreboards and beside the writer's stamp
- [x] Avatars on everyone's phones: additive engine action `setAvatar` (public, no two the same), an avatar key in each phone's corner, on the TV and every scoreboard; one phone feeds the setup avatars through the same action
- [x] Avatar on the join page itself (DECISIONS #38): Core's join carries it; the engine takes a join avatar at setup, on a late join and after host approval (a duplicate or unknown id is dropped, the player can pick again from the corner); lobby cups show it; room test
- [x] Selfies on one phone (DECISIONS #35): an "Add selfies" sheet at setup (take one or pick from photos per typed name, remove), shown in place of the drawn avatar on scoreboards and stamps, kept beside the draft (never in saved setups, groups or the engine log), never on the share card, deleted when the table leaves the game or a name leaves the table. Native only (the key hides on the web); not yet tried on a device
- [ ] Selfies on everyone's phones: needs a ruling (a selfie would have to travel to the other phones and the TV through the room service)
- [x] Sounds (DECISIONS #36): a sting for twist entrances, the Murubbi Ashche! cough (new synthesised `cough` in `@tamasha/ui`, CC0, licence table updated), time-up, a gasp or boo for a Nalish, a clap for the writer, a drum roll for the end. The one phone plays them all; on everyone's phones the TV (or the host phone with the TV off) plays the table's, and each phone coughs. Cues are read from two views in a row (`flow/cues.ts`), tested
- [x] Sound board for the host-only game master (DECISIONS #36): cough, drum roll, drama, clap, laugh, gasp, boo and crow keys in the host phone's menu, through `playSound`
- [x] Polish pass: motion, reduced motion, both languages on every screen. One phone walked to "Game over" in a browser in both languages (setup, hold-to-see turn with a two-finger card tap, reveal, pick, Nalish, result, end with best answers, share card and dare). Fixed: the read-aloud cue on the reveal now reads at key size; the loser's dare choices are answer cards (they were one-line 12px chips that cut off long dares)
- [x] Polish pass on everyone's phones: walk the player phone, Murubbi phone and TV in a browser in both languages (the dev test room from DECISIONS #39 now exists). First walk (2026-12-31, Pura Pagol, host + 3 phones + TV): lobby, joins, deal, submitting, reveal, pick, the Nalish window (writer and Murubbi correctly get no Nalish key), result, both languages. Fixed: on a wide TV the writer's reveal and the "always on" scoreboard fell below the fold; the TV now uses two columns when it is wide. Second walk (2026-12-31, both languages): a twist round (Murubbi Ashche! fired from the game master menu, entrance on every phone and the TV, the swap window), a group-vote game to its vote and result, game over and Play again in the same room. Fixed: group vote stalled at the reveal (no phone had the Show key); group-vote turn screens said "Murubbi: " with no name; the TV stayed on the last result at game over; own phones said "Give the phone to the Murubbi"; the Ashche swap had no coil and its 2 s entrance ate the 5 s window (now 1 s, any timed entrance clears on a tap); a shared win ran off the end stamp; "1 points"
- [x] Group vote: show the winning answer's vote count on the result (only the losing answers showed theirs)
- [ ] Titles in a group-vote game: "Murubbi's Favourite" has no Murubbi to favour (ask the Murubbi Engineer for a group-vote name)
- [x] Hidden information: player phones and the TV no longer receive Murubbi Ashche! in `view.twist` before the cough (engine view change with a test; the screens already hid it)
- [x] TV: the 5-second Nalish window shows "Any Nalish?" and its coil (only the phones showed it)
