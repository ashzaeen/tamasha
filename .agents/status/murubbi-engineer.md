# Murubbi Engineer
Status: done
Now: Order #chat-2 handled: backlog written, #29 freeze tested. Only launch content (from PM) remains.

## Progress
- Order #chat-2: wrote backlog covering the whole area; engine already complete, so status stays done pending launch content
- [x] Types, settings, the four presets, validation (settings.test.ts)
- [x] Decks as data, the spec's test deck in both languages, themes, family friendly and mature tags, built-in/custom/both, removed cards, reshuffle, two-blank prompts (deck.test.ts)
- [x] Rounds, anonymous shuffled answers, reveal, pick, scoring, refill, Murubbi rotation, host-only (round.test.ts)
- [x] Answer timer, missed-timer options, write-your-own, one phone (round.test.ts)
- [x] Swap, Nalish, Ghush (moves.test.ts)
- [x] Group vote (judging.test.ts)
- [x] Twists: master switch, toggles, frequency, one-phone availability, all seven effects (twists.test.ts)
- [x] Game end: points, rounds, endless, sudden death, negatives, dare (ending.test.ts)
- [x] Joining mid-game, disconnects, the Murubbi leaving, pause under 3 players (membership.test.ts)
- [x] Host controls (host.test.ts)
- [x] End titles from history (titles.test.ts)
- [x] Hidden-information views (view.test.ts), purity and replay (purity.test.ts), random play (fuzz.test.ts)
- [x] games/murubbi/AGENTS.md updated with the engine layout and how the Screen uses it

## Questions for the product manager
- Q: The spec says Nalish and Ghush are "once per game" under Player moves, but it also allows several bribes a round and has end titles for most bribes and best/worst Nalish record | Options: unlimited per player (once per round) / once per game each | Chose: unlimited, with a `moveLimit` setting (default none); set it to 1 for once per game. Titles only make sense with repeat use
- Q: Nalish needs a name picker; is the first tap locked before the name is chosen? | Options: one action with the accused name / two steps (tap locks, then name) | Chose: one action carrying the accused, valid inside the 5-second window; the first one counts
- Q: Who is "Aunty's Rival" (Lost to Aunty)? | Options: the Murubbi who picked her / every player when she wins | Chose: the Murubbi who picked her (in group vote, the voters who picked her)
- Q: Essay Writer is "longest custom answers": longest single answer or average? | Options: longest single answer / average length | Chose: longest single answer written by that player
- Q: Does a correct Nalish steal the Ghush bonus too? | Options: caller takes the whole award (2 for a bribed win) / caller takes 1 | Chose: caller takes the writer's whole award; the briber still paid
- Q: Does Murubbi Ashche! fit group vote or one phone? | Options: off in both / off in group vote only | Chose: off in both, as the table says No for one phone and the rules text says off in group vote
- Q: When a Murubbi disconnects (not leaves), does the role pass or does the round wait? | Options: role passes to the next player (same as leaving) / round waits for them | Chose: passes, like leaving; the original player rejoins as a normal player
- Q: A tied group-vote win and Nalish | Options: no Nalish / correct if the caller names any winner and takes that winner's point | Chose: the second, so one rule covers every case
- Q: How is the host-only game master marked? | Options: not in the player list / flagged | Chose: `settings.hostId` marks them and setup leaves them out of play (no hand, no score, no turn)
- Q: When is Ghush's point paid? | Options: at once / when the writer is revealed | Chose: at the writer reveal, so scoreboards never show who paid (the Murubbi must not learn it). The point still needs to be there when bribing
- Q: Sudden death rules | Options: normal round / no twists, Nalish or Ghush; if everyone is tied they vote | Chose: the second; a plain, quick tie-break judged by a non-tied Murubbi
- Q: Rishta Uncle and Pasher Basar Aunty content (questions, dares) lives in decks, so only placeholders exist | Options: placeholder in the test deck / hardcode | Chose: placeholders in the test deck as data (`rishtaQuestions`, `dares`), to be replaced with launch content
- Q: The 30-answer test deck cannot fill hands for 5 or more players | Options: error / deal what exists and reshuffle played cards | Chose: deal round-robin what exists; setup only needs 2 answers per player; launch decks (400 answers) are fine
