# Mafia Screens backlog

Owner: Mafia Screens agent (`mafia/screens`). Area: `games/mafia/src/` except `engine/`, plus additive components in `packages/ui`.
Spec: `docs/games/mafia/Tamasha Mafia - Game Spec - v1.md` (sections named in each item). DECISIONS.md #1, #2, #5 apply.

Rule for every item: flow logic in a pure, tested module under `games/mafia/src/flow/`; the screen is a thin view over it; both languages; tokens only; 44px targets; reduced motion respected.

## Phase 1: one phone, human host, playable end to end (spec "Screen flows: stage 1")

- [x] Backlog and status file
- [x] Players step model: add, rename, remove, numbered players ("Player 1"...), unique names, 5-20 (Setup step 2, Screen flows 1)
- [x] Players screen: add/remove names, no-names switch, count and errors, both languages
- [x] Deal model: "Pass to [name]", hold to see, Done, redeal, then host PIN unlock (Dealing on one phone 1-5)
- [x] Hold-to-reveal card: every card looks the same until held (Host control and peeking); screen with generic card faces
- [x] Mode step: one phone / everyone's phones, human host / app narrator; unbuilt combos marked coming soon (Setup step 1)
- [x] Roles step: Party / Balanced preset from the engine, deck by team, lopsided warning, setup checks incl. roles not built yet (Setup step 3)
- [x] Roles step: swap any role in a preset (−/+ per card, add any built card, Masons as a pair), lopsided warning, setup checks (Default setups: "The host can swap any role")
- [x] House rules step: every row of the House rules table with engine defaults, phones-only rows hidden on one phone, PIN entry (Setup step 4)
- [x] Remember last game's setup choices on the device: players, preset, swapped deck, house rules; not the PIN (Setup "last game's choices are remembered")
- [x] Wire Deal to engine dealing (card face from engine.view for that player only; redeal reshuffles in the engine)
- [x] PIN unlock after the deal (Dealing on one phone step 5)
- [x] Host lock: lock on background and after 5 min idle, reset PIN by a 3 s hold with a warning to the table (Host mode)
- [x] Night script: one role per screen, large script line, tap a target, Record; dead roles still called with a fake pause (Screen flows 5, Table rulings)
- [x] Detective/Lookout/Tracker/Consigliere result shown to the host right after the pick, with the thumbs gesture (Table rulings: Detective result)
- [x] Morning news: one headline at a time, deaths, Doctor save says nobody died (Screen flows 6)
- [x] Morning newspaper styling and cheeky para headlines from a pack, Family friendly aware (Drama: Morning newspaper)
- [x] Day screen: timer from house rules, +1 min, time's up, who is alive, talk-only day one (Screen flows 7)
- [x] Day: host tools behind the PIN on the table-safe screen (Screen flows 7)
- [x] Day: alarm sound at time up (Table rulings: Discussion timer), also at the end of last words; `playSound` in @tamasha/ui (DECISIONS #36)
- [x] Vote: host taps who is out or nobody; votes needed for majority; revealed Mayor counts extra; revote candidates (Voting, Screen flows 8)
- [x] Vote: reminders of who cannot vote (silenced, sent away) and the Hammerer's secret extra vote; marks on the day screen (Voting; Day step 2)
- [x] Proxy step-in before the reveal (every vote-out passes the same screen); Mayor reveal (Table rulings: Proxy; Roles: Mayor)
- [x] Last words timer for the voted-out player, 30 s (Table rulings: Last words)
- [x] Reveal / hide dead card per house rule (House rules)
- [x] End screen: winner, winners, every card, "Same players, deal again" / "Back to players" (Winning, Screen flows 9)
- [x] End screen as a full arrival scene; win alert before the recap (Winning; design system)
- [x] Host Players grid: tap to see card, eliminate / revive with confirm and undo, as an overlay from night and day (Host screens: Players)
- [x] Two-target night picks for Transporter, Mafia Driver and Witch (Night resolution order: Redirect)
- [x] Role card placeholder face for all 47 roles: team colour, art slot (ROLE_ART), name, power line and full description (PM order #chat-1, DECISIONS #25)
- [x] Role help: every card in the game with its description, from the Roles step and host tools (Beginners: Role help)
- [ ] Role card art per role once the PM approves a style (DECISIONS #25)
- [x] How to play screen for the game (both languages)
- [x] Resume after the app is closed: save after every action, reopen to the PIN (Saving and reconnecting; Done when)
- [x] Resume returns to the exact night call and keeps the discussion timer (today: night restarts at its intro with picks kept; the timer restarts)

## Phase 2: stage 1 polish

- [x] Story replay: tap through the deal, each night and day, then the end with awards (Drama: Story replay; Screen flows 9)
- [x] Night scoreboard across a hangout (by name, on this device; reset key); awards in the replay (Across a hangout)
- [x] Awards follow the Family friendly switch (DECISIONS #27 prop); awards on the end screen itself
- [x] Host Notes (per player + auto night log) and Markers (Host screens)
- [x] Sounds board and night ambient track (Host screens: Sounds; Table rulings: Night sound): board in host tools with a night sound switch; ambient loops on the host night screen, the narrated night and the phones host night
- [ ] Ghost Lounge QR on the morning screen after a death; ghost view (public only / all cards) (Ghost Lounge) [later: after the live room service exists, DECISIONS #41]
- [x] Shareable newspaper image (Drama: Morning newspaper; DECISIONS #34): "Share the paper" draws the headline card as a picture for the system share sheet (`shareViewAsImage` in @tamasha/ui); hidden on the web
- [x] 10-player deal and start within two minutes: measure and trim taps (Done when); "Same table again" skips to the PIN, time model test

## Phase 3: stage 2 (one phone, all roles, app narrator)

- [x] Night wake lines for every built night role; power choice (Jack of All Trades/Scums, Witch potions), Jailor execute, Arsonist ignite, Announcer note
- [x] Cupid lovers reveal: the held card at the deal shows who the card knows (Cupid's lovers, Mason partner, assigned player, Mafia teammates), from the seat's own view
- [x] Night screens for the remaining stage-2 roles as the engine adds them: every role the engine deals has a wake line; Forger writes the new will on one phone and on phones; Medium/Jailor chats on phones
- [x] App narrator on one phone: pass the phone each night, decoy questions for players without powers, same layout and length for every role (Night: one phone, app narrator); results round after the night resolves; no PIN; Jailor/Medium/Little Girl blocked; day shows nothing host-only
- [x] App narrator: resume mid-night returns to the same player (always at "Pass to", never mid-turn); past dawn the night is worked out again from the same seed
- [x] App narrator: remember the mode with the last setup; "Same table again" respects the mode
- [x] Load-shedding events: blackout night and Silent Day, random or host button (Drama); morning paper headline, power-cut note on the call, replay names the failed power
- [x] Practice game: two-minute guided round (Beginners), scripted through the real engine, from the Mode step
- [x] Balance meter on custom setups (Beginners)
- [x] Setup library: list, make your own, edit/copy/delete, share as a file (system share sheet), import by paste with preview, checks for table and mode (Setup library)
- [x] Setup library: open a .json setup file from the phone (DECISIONS #37; `pickTextFile` in @tamasha/ui), on setups and on My cards; paste stays as the fallback
- [ ] Setup library: app setups from packs [needs the Core pack service]
- [x] Custom cards editor: My cards (make, edit, delete on this phone): name, description, team, power (ready-made or free text, "Host only") (Custom cards)
- [x] Custom cards in a deck: add my cards on the Roles step, checks and balance meter count them, Host-only cards blocked with the app narrating, a library setup's cards join My cards, the dealt card shows the custom face (Custom cards)
- [x] Custom cards: photo on the card (DECISIONS #35; `pickPhoto` in @tamasha/ui): take or pick, square crop, kept in the app's files on this phone, shown on the dealt card; never in a shared card file or on players' phones
- [ ] Custom cards: drawn art on the card once the PM approves a style (DECISIONS #25)
- [x] Custom cards: share one card as a file (system share sheet), import by paste with a preview (Custom cards)
- [ ] Custom cards: share by QR code [needs an in-app QR scanner (expo-camera) approved; see status Questions]
- [ ] Custom cards: upload with the consent notice, review and deletion rules (DECISIONS #2) [needs the Core upload service; until then kept on the phone with a line saying so, DECISIONS #40 (done: My cards says so)]
- [x] Free-text powers as host tasks before the bulletin (Host mode): the card wakes last by its own name (dead holder: fake call), the host rules on it before the morning, on one phone and on phones

## Phase 4: stage 3 (everyone's phones, human host)

- [x] Lobby: QR join through the joining API (HostRoom), approve or keep out joiners, who is in, 5-20 gate, host seat with no card, then Roles and House rules for the joined count and start (Dealing on everyone's phones; DECISIONS #1)
- [x] Player phone home: hold to see my card (with who it knows), alive list, today's news; renders only engine.view for that player (RemoteScreen)
- [x] Ready gate before the first phase; host can skip the wait (engine `phone-ready`, Ready waits until the card was held, auto-start when all are ready)
- [x] Player night task: same layout and length for every role, no sounds or vibration (Player screens: Night); shared TurnForm with the narrated night
- [x] Mafia live picks and agreement; forced end picks randomly (Night: Mafia kill): Mafia phones keep the team panel after sending (live picks, agreed or not, change pick until dawn); host waits on members who disagree; engine `mafiaAgreement` + `forcedMafiaKill`
- [x] Public live vote with voters per name; host starts and ends the vote (Voting): host day screen shows counts, voters, who has not voted, End the vote
- [x] Host Night screen watching choices arrive live: who is still choosing (names only), Bring the morning, or force it with the random Mafia pick (Everyone's phones: Slow night)
- [x] Host Night on phones: blackout button (roll or cut, host sees the failed power), tonight's picks log for the host (folded by default)
- [x] Host Night on phones: free-text power rulings before the bulletin
- [x] Everyone's phones: save the room (HostSnapshot) after every change and resume after the host app closes (same code; phones with their token come back on their own)
- [x] Everyone's phones: same players deal again without rescanning (additive Core `HostRoom.restart`)
- [x] Rejoin by name, host approves the new device from a banner over every host screen; who is away shown (Saving and reconnecting)
- [x] Disconnect pause for the player with a skip button after a short wait (Everyone's phones: Disconnects): host sees who the game is paused for during the deal and night; Skip after 30 s sends nobody (or Ready) for them
- [x] Out-of-game reactions to the host with cooldown (Player screens): six reactions on a dead player's phone, a toast on the host phone, house rule "Reaction cooldown" 3/10/30 s (phones only)
- [x] Reaction sounds on the host phone (one sound per reaction)
- [x] Lobby and phones show the avatar each player picked on the join page (DECISIONS #38): joiners waiting and seats in the lobby, players' phones (alive list, table screen); engine carries `avatar` into the public view; PlayerCup takes an optional avatar badge
- [x] /dev/room walk (DECISIONS #39), human host and app narrator, both languages. Fixed: night results never reached players' phones (view `me.lastNight`, a "Your night" block on every living phone each morning); phones showed vote counts without voters (Player screens: Vote); phones and TV showed no recap at the end (winners, every card, Ghost Lounge bets)

## Phase 5: stage 4 (app narrator on phones, chats, wills)

- [x] App narrator on everyone's phones; creator sees own card plus pause and remove player (creator names themselves and plays; the creator's phone runs flow/autopilot; force a slow night; shared discussion timer on every phone; Proxy steps in from their phone)
- [x] App narrator on phones: every phone says what happened at each step (night eyes shut, the paper, the vote, the verdict, who is out with last words and the card if shown); text now, voice later
- [x] Chats: Jailor-prisoner, Medium-dead, Mason pair, Mafia full chat; typed and preset lines; close at dawn (phones send by chat kind, engine resolves the channel, so the prisoner never sees the Jailor's key)
- [x] Wills (280 chars), locked at death: will box on the player's phone, wills read with the morning paper (phones and host day screen) and for today's day deaths (Forger's rewrite is applied by the engine)
- [x] Little Girl peeking: hold to see picks (no names), warning chance grows with the hold, warned Mafia get one guess on their phones
- [x] Early vote: discussion ends when most living tap Ready to vote (engine `ready-to-vote`, phones' Ready key, count on the host's day screen)
- [x] Ghost Lounge on phones: a dead player's phone becomes the lounge (chat, bets on the Mafia, all cards if the host allows); bets shown on the end screen
