# Mafia Engineer backlog

Area: games/mafia/src/engine. Public API stays additive. Spec: docs/games/mafia/Tamasha Mafia - Game Spec - v1.md.

## Stage 1 (done, on main)
- [x] 13 core roles, setups, house rules, night order, voting, wins, undo, views (DECISIONS #8-24)

## Stage 2: roles (each with tests naming the spec section, plus a view test)
- [x] Batch A: Escort, Bodyguard, Veteran, Tracker, Strongman, Consigliere, Serial Killer (+ Serial Killer win rules)
- [x] Batch B (redirects): Transporter, Mafia Driver, Witch (control); clash: Escort/Jailor on Witch or Transporter; Detective's target swapped
- [x] Batch C (block/protect): Jailor (block + protect + chat + execute), Town Silencer, Silencer, Old Hag (silenced/sent-away marks, vote ban)
- [x] Batch D (third party goals): Guardian Angel, Executioner (+ Jester conversion), Survivor, Amnesiac, Lone Wolf, Minion
- [x] Batch E (kill variants): Arsonist (douse/ignite, ignores protection), Hammerer (secret double vote), Jack of All Trades, Jack of All Scums, Witch potions
- [x] Batch F (aftermath): Cupid + lovers (both die; voted-out lover), Janitor, Forger, Retributionist, Medium, Cult Leader (recruits, win, leader death), Announcer, Little Girl, Masons
- [x] Clash table: turn each remaining it.todo into a real test as its roles land
- [x] Setups: all presets playable at 5-20 once every role is built

## Everyone's phones
- [x] Per-phone views: what each role may see and do at night
- [x] Secret night actions submitted from phones (actor-checked, no leaks)
- [x] Mafia live picks without names; Little Girl peek
- [x] Wills (280 chars) and forced end of night
- [x] Ghost Lounge data (chat, bets, reactions), role chats (Jailor, Medium, Masons, Mafia), live phone voting

## Later
- [x] Custom cards (rules side)
- [x] Story replay data (replay frames, scoreboard, awards, balance meter, setup warnings)
- [x] Load-shedding events, Prince and Tough Guy (spec "Add later")

## DECISIONS #30
- [x] Late-join hook: `mafiaEngine.join` adds a newcomer as a ghost (spec "Leavers and latecomers")
