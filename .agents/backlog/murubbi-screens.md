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
- [ ] Result: the Rishta Uncle phase currently only shows the question and waits for the timer (thumbs vote is in Phase 3)
- [ ] Best answers: show the answer inside the prompt instead of the raw blank
- [x] Group vote on one phone: count of three, host taps the result per player; result shows vote counts
- [ ] Sudden death round (tied leaders, non-tied Murubbi): the result screen announces it and the next round starts; check the round screens in a real tie
- [x] Settings sheet: Cards, Rounds, Twists, Room sections; every setting from the spec table; mid-game changes apply next round, mode and language locked
- [ ] Settings: twist points (adjustable) and presets inside the mid-game sheet; TV screen switch with everyone's phones
- [x] Saved setups and saved groups (on the device); custom cards remembered too
- [x] Custom cards: add prompts and answers before a game (on the device; upload per DECISIONS #2 waits for Core)
- [ ] Remove a card (game master): from the pick screen or the round menu
- [x] Game master controls: skip prompt, extend timer, restart round, adjust scores, end game
- [ ] Host-only game master
- [x] Tutorial: three skippable cards the first time; how to play from setup

## Phase 3: twists
- [ ] Twist entrance: 2-second takeover per twist, first-time explainer
- [ ] Current Gese blackout (cards flash once, go dark)
- [ ] Choto Bhai exposed card, Mehman Ashche hand pass, Bua swap notices
- [ ] Pasher Basar Aunty in the answers and Nalish picker, shame on win
- [ ] Rishta Uncle question and thumbs vote
- [ ] Murubbi Ashche! 5-second innocent swap (own phones)
- [ ] Fire a twist from the game master controls

## Phase 4: everyone's phones
- [ ] Host room from `@tamasha/core` net: lobby with QR and join list, approvals
- [ ] Player phone: prompt, hand, blank card, swap and Ghush, waiting with heckle reactions
- [ ] Murubbi phone: who is still choosing, reveal one by one, pick
- [ ] Nalish button and name picker on each phone
- [ ] Result and next-round on each phone
- [ ] Group vote on each phone
- [ ] TV page: prompt, timer, pending, one answer at a time, scoreboard strip, small QR, Murubbi character
- [ ] Joining mid-game, disconnect and rejoin, fewer than 3 pauses
- [ ] Hidden-information tests: each phone receives only its own view

## Phase 5: finish
- [ ] Shareable image of the top answer (names off by default)
- [ ] Avatars and selfies (on the phones only, deleted after the game)
- [ ] Sound board for the host-only game master
- [ ] Polish pass: motion, reduced motion, both languages on every screen
