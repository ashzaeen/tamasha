# Mafia Engineer backlog

Area: games/mafia/src/engine. Public API stays additive. Spec: docs/games/mafia/Tamasha Mafia - Game Spec - v1.md.

## Stage 1 (done, on main)
- [x] 13 core roles, setups, house rules, night order, voting, wins, undo, views (DECISIONS #8-24)

## Stage 2: roles (each with tests naming the spec section, plus a view test)
- [x] Batch A: Escort, Bodyguard, Veteran, Tracker, Strongman, Consigliere, Serial Killer (+ Serial Killer win rules)
- [x] Batch B (redirects): Transporter, Mafia Driver, Witch (control); clash: Escort/Jailor on Witch or Transporter; Detective's target swapped
- [x] Batch C (block/protect): Jailor (block + protect + chat + execute), Town Silencer, Silencer, Old Hag (silenced/sent-away marks, vote ban)
- [x] Batch D (third party goals): Guardian Angel, Executioner (+ Jester conversion), Survivor, Amnesiac, Lone Wolf, Minion
- [ ] Batch E (kill variants): Arsonist (douse/ignite, ignores protection), Hammerer (secret double vote), Jack of All Trades, Jack of All Scums, Witch potions
- [ ] Batch F (aftermath): Cupid + lovers (both die; voted-out lover), Janitor, Forger, Retributionist, Medium, Cult Leader (recruits, win, leader death), Announcer, Little Girl, Masons
- [ ] Clash table: turn each remaining it.todo into a real test as its roles land
- [ ] Setups: all presets playable at 5-20 once every role is built

## Everyone's phones
- [ ] Per-phone views: what each role may see and do at night
- [ ] Secret night actions submitted from phones (actor-checked, no leaks)
- [ ] Mafia live picks without names; Little Girl peek
- [ ] Wills (280 chars), Ghost Lounge data, forced end of night

## Later
- [ ] Custom cards (rules side)
- [ ] Story replay data
- [ ] Load-shedding events, Prince and Tough Guy (spec "Add later")
