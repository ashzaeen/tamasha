# Murubbi Screens
Status: working
Now: Phase 4, everyone's phones (host room, lobby, player phone)

## Progress
- [x] Phase 1: one phone, playable end to end (setup, hold-to-see turns, write your own, swap, Ghush, reveal, pick with heckle, Nalish, result with chalk scores, end screen with titles, best answers and dare, pause and leave). Played through to "Game over" in a browser in both languages
- [ ] Phase 2: the rest of one phone. Done: group vote on one phone, the settings sheet (setup and mid-game), custom cards, game master controls, saved setups and groups, the tutorial. Next: remove a card, sudden death check
- [ ] Phase 3: twists. Done on one phone: entrances (explained the first time), Current Gese, Choto Bhai, Mehman Ashche, Bua, Pasher Basar Aunty, Rishta Uncle vote, fire a twist. Left: Murubbi Ashche! (own phones only)
- [ ] Phase 4: everyone's phones
- [ ] Phase 5: finish

## Questions for the product manager
- Q: Passing the phone takes longer than the 5-second Nalish window on one phone | Options: freeze the window once someone taps "Nalish!" / keep it strict at 5 s | Chose: freeze it (the screen pauses the game while the caller picks a name, and "Nobody" resumes it), so the 5 seconds are for shouting, not passing
- Q: The game's English name: meta and the design system say "Uncle Heard That", but this builder's brief says the game is never called by any other name | Options: "Murubbi Shune Felbe" in both languages / keep "Uncle Heard That" in English | Chose: the game's own screens say "Murubbi Shune Felbe" in English; meta.ts (shown on home) is unchanged until you rule
- Q: The Family friendly switch lives on home (DECISIONS #3), but GameScreenProps does not pass it to games | Options: add `familyFriendly` to GameScreenProps (Core change) / games read it some other way | Chose: the game starts with Family friendly on (the default) until Core passes it in
- Q: Two-finger use for hold-to-see: the thumb holds the key and another finger taps a card | Options: keep (spec: "hold to see the hand, tap a card") / tap to toggle | Chose: keep, as the spec says; screen readers get a toggle

- Q: DECISIONS #2 says custom cards are uploaded with a consent notice, but no upload service exists yet | Options: keep them on the device until Core ships uploads / block custom cards | Chose: on the device, with a line saying so; the upload hooks in when Core has it

- Q: Twist entrances need a sound (spec: "with a sound on the TV and phones"), but the repo has no audio assets or audio library | Options: add expo-audio and commission sounds / ship silent with a buzz | Chose: a firm buzz and the takeover for now; sound waits for assets

## Questions for the Murubbi Engineer
- Q: One-phone group vote: tapping a voter's own card is refused with "You cannot vote for your own card", which tells the room whose card it is | Options: accept (the voter gave it away by pointing at it) / the engine ignores own-card votes quietly | Chose: accept for now
- Q: In the Nalish window no view says which answer won (the view test forbids `winner` before the writer reveal), but the pick is public and own-phones Nalish needs it | Options: set `winner: true` from the Nalish window on / keep it hidden | For now one phone remembers the pick on screen; own phones will need the view change
