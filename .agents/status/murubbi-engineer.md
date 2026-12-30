# Murubbi Engineer
Status: working
Now: Writing tests for host controls, end titles and hidden-information views

## Progress
- [x] Types, settings, presets (settings.test.ts)
- [x] Decks as data and the test deck (deck.test.ts)
- [x] Rounds, timers, missed-timer options, one phone (round.test.ts)
- [x] Player moves: Swap, Nalish, Ghush (moves.test.ts)
- [x] Group vote tests (judging.test.ts)
- [x] Twists tests (twists.test.ts)
- [x] Game end, sudden death tests (ending.test.ts)
- [x] Membership and pause tests (membership.test.ts)
- [ ] Host controls tests
- [ ] End titles tests
- [ ] Views with hidden-information tests

## Questions for the product manager
- Q: The spec says Nalish and Ghush are "once per game" under Player moves, but it also allows several bribes a round and has end titles for most bribes and best/worst Nalish record | Options: unlimited per player (once per round) / once per game each | Chose: unlimited, with a `moveLimit` setting (default none) so setting it to 1 gives once-per-game; titles only make sense with repeat use
- Q: Nalish needs a name picker; is the first tap locked before the name is chosen? | Options: one action with the accused name / two steps (tap locks, then name) | Chose: one action carrying the accused, valid inside the 5-second window; the first one counts
- Q: Who is "Aunty's Rival" (Lost to Aunty)? | Options: the Murubbi who picked her / every player when she wins | Chose: the Murubbi who picked her (in group vote, the voters who picked her)
- Q: Essay Writer is "longest custom answers": longest single answer or average? | Options: longest single answer / average length | Chose: longest single answer written by that player
- Q: Does a correct Nalish steal the Ghush bonus too? | Options: caller takes the whole award (2 for a bribed win) / caller takes 1 | Chose: caller takes the writer's whole award; the briber still paid
- Q: Does Murubbi Ashche! fit group vote or one phone? | Options: off in both / off in group vote only | Chose: off in both, as the spec table says No for one phone and the rules text says off in group vote
- Q: When a Murubbi disconnects, does the role pass or does the round wait? | Options: role passes to the next player (same as leaving) / round waits for them | Chose: passes to the next player, like leaving; the original player rejoins as a normal player
- Q: A tied group-vote win with several winners and Nalish | Options: no Nalish / correct if the caller names any winner and takes that winner's point | Chose: the second, so one rule covers every case
- Q: Who is the host-only game master in the player list? | Options: not in the list / flagged | Chose: `settings.hostId` marks them; setup leaves them out of play entirely
