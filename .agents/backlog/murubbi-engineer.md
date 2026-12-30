# Murubbi Engineer backlog

Area: games/murubbi/src/engine/. Every item checked below is built and tested on main.

## Phase 1: core rules
- [x] Types, settings, presets, validation
- [x] Decks as data, themes, family friendly and mature tags, custom cards, reshuffle
- [x] Rounds, anonymous shuffled answers, reveal, pick, scoring, refill, Murubbi rotation
- [x] Answer timer, missed-timer options, write-your-own, one phone
## Phase 2: everything else in the spec
- [x] Swap, Nalish, Ghush (DECISIONS #28: once per round, `moveLimit`)
- [x] Group vote
- [x] Twists and frequency, all seven effects
- [x] Game end: points, rounds, endless, sudden death, dare
- [x] Joining mid game, disconnects, the Murubbi leaving, pause under 3 players (DECISIONS #30: late joiner gets a hand next round)
- [x] Host controls, end titles, hidden-information views, purity, fuzz
- [x] One-phone Nalish freeze via pause/resume (DECISIONS #29), test added
## Phase 3: follow-ups
- [x] DECISIONS #26 to #31 reviewed: #27 (familyFriendly prop) and #26 (English name) are Screens and Core work, not engine
- [ ] Launch content (real decks, Rishta questions, dares) replaces the placeholder test deck when the PM supplies it
