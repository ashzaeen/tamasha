# Mafia Engineer
Status: done
Now: nothing left; every backlog item is built and merged

## Progress
- [x] Stage 1 engine (13 roles) with DECISIONS #8-24
- [x] Stage 2 batch A: Escort, Bodyguard, Veteran, Tracker, Strongman, Consigliere, Serial Killer, Serial Killer win rules
- [x] Stage 2 batch B: Transporter, Mafia Driver, Witch (redirects)
- [x] Stage 2 batch C: Jailor, Town Silencer, Silencer, Old Hag
- [x] Stage 2 batch D: Guardian Angel, Executioner, Survivor, Amnesiac, Lone Wolf, Minion
- [x] Stage 2 batch E: Arsonist, Hammerer, Jack of All Trades, Jack of All Scums, Witch potions
- [x] Stage 2 batch F: Cupid, Janitor, Forger, Retributionist, Medium, Cult Leader, Announcer, Little Girl, Masons (all 47 roles built), everyone's-phones rules, custom cards, replay data (see .agents/backlog/mafia-engineer.md)

- [x] DECISIONS #30: late-join hook (`join`, `lateJoin`): newcomers enter as ghosts
- Order #chat-2: backlog covers the whole area and is on main; already built

## Notes for the Mafia Screens agent (additive API changes)
- New `BuiltRoleId`, `isBuiltRole`, `STAGE2_BUILT_ROLE_IDS`; `PlayerState.role` and view roles are now `BuiltRoleId`.
- `NightResult` gains `tracker` and `consigliere`; `DeathCause` gains `veteran`, `serial-killer`, `strongman`, `bodyguard`.
- `Outcome.result` gains `'third-party'` (Serial Killer win).
- Veteran goes on alert with a night action targeting themselves.

- Batch B API: `night-action` takes optional `second` (required for Transporter, Mafia Driver, Witch; `TWO_TARGET_ROLES`); `NightChoices.secondByActor`; `NightRecord.redirects`.
- Redirects ignore blocks, skip the Veteran's alert, and do not count as visits (Lookout/Tracker); Witch moves the victim's target onto the second player.

- Batch C API: `night-action.execute` (Jailor); `MafiaState.dayMarks`, `DayMark`, view `dayMarks`; `NightRecord.jailed`/`marks`; `NightResult` kind `jailed`; limits `jailor`, `townSilencer`, `silencer`, `oldHag`. Marked players cannot vote (tallyVotes refuses them).

- Batch D API: `PlayerState.assigned`, `assignGoals`, `countsAsMafia`, `AMNESIAC_FORBIDDEN`; view `me.assigned`; events `amnesiac-remembered` (public), `executioner-win`, `executioner-became-jester` (host); `NightRecord.remembered`. Executioner and Jester wins share `jesterWins`.

- Batch E API: `night-action.mode` (`PowerMode`, `MODAL_ROLES`), `execute` also ignites for the Arsonist (target null); `MafiaState.doused`; `PlayerState.used`; `VoteRound.shown` (public view shows a Hammerer as one vote); causes `arsonist`, `jack`, `poison`.

- Batch F API: `set-will` action and `wills`; `night-action.text` (Forger new will, Announcer note); `lovers`, `cult`, `cleaned` on state; view `me.lovers/partners/cult/will`, public `recapWills`; death event `will`; events `announcement`; cause `lover`; NightResult `recruited`; limits `janitor`, `forger`, `retributionist`. All roles in the spec are now built: `LATER_ROLE_IDS` is empty.

- Phones API: actions `phone-night-action` (sender is `from`; no-power roles are ignored silently), `phone-mafia-pick`, `phone-peek`, `phone-mafia-guess`, `force-end-night`. View `me.night` (a `NightTask`; `kind: 'fake'` for roles with nothing to do, same shape), `me.mafia`, `me.livePicks` (no names), `me.warned`; host view `pending`. Transport must forward `phone-*` actions only with `from` set to the authenticated sender.

- Chats/lounge/votes API: actions `chat` (`channel` `jail:<jailorId>`, `medium:<mediumId>`, `mason`, `mafia`; text or preset), `ghost-chat`, `ghost-react`, `ghost-bet`, `cast-vote`, `close-vote`. Views: `me.chats`, `me.lounge` (dead only), public `liveVotes`/`liveCounts`/`waitingToVote`/`betResults`; night record keeps `chats` for the replay. `CHAT_PRESETS`, `REACTIONS`, `REACTION_COOLDOWN_MS`.

- Later roles API: roles `prince`, `tough-guy` (Role help lines added in `src/lines/roles.ts` for the Screens agent's table); actions `trigger-blackout` (`random` rolls 1 in 4), `trigger-silent-day`; state `doomed`, `silentDay`; public view `silentDay`; Attack outcome `wounded`.

- Replay API: `buildReplay(state)` and public view `replay` (only when over); `scoreFor`, `addScores`, `awards`, `balanceMeter`, `setupWarnings`.

- Custom cards API: `CustomCard` (`id` `custom:<x>`, name, description, team, power `ready` role or `free-text`), `validateCustomCard`, `isHostOnly`, `hostOnlyCards`; `MafiaSettings.customCards` and `narrator`; deck counts may name `custom:` ids; `PlayerState.custom`; view `me.card`, `revealedCustom`, `CardReveal.custom`; host view `freeText` tasks; action `rule-free-text` (the night will not resolve until ruled); `validateSetup(roles, n, customCards)`.

## Questions for the product manager
- Q: Does the Strongman's kill replace the Mafia's team kill that night or add to it? | Options: adds a second kill / replaces the team kill | Chose: adds a second kill, spent once
- Q: Does a Bodyguard intercepting a Strongman attack still absorb it? | Options: yes / no, it pierces | Chose: yes, redirects are not protection
- Q: Serial Killer winning with one other player left: do both win? | Options: only the killer / both | Chose: only the killer
- Q: Do Transporter swaps count as visits for Lookout and Tracker? | Options: yes / no | Chose: no, to keep results simple
- Q: May a Transporter or Witch target themselves? | Options: yes / no | Chose: no
- Q: Must the Executioner be alive when their target is voted out to win? | Options: yes / no | Chose: yes
- Q: Do Lone Wolf and Mafia both win with two left (one each)? | Options: Lone Wolf only / both | Chose: Lone Wolf only
- Q: When only the Minion is left on the Mafia side, who wins? | Options: Town / Mafia | Chose: Town (Minion not counted as Mafia)
- Q: Which Mafia powers does Jack of All Scums mix? | Options: block, frame, read, strong kill / other | Chose: block, frame, read, strong kill (one use each)
- Q: Does the Bodyguard intercept Arsonist fire? | Options: yes / no | Chose: no (fire ignores protection)
- Q: Are Cupid's lovers told who each other is? | Options: only Cupid / lovers too | Chose: only Cupid (spec: "Cupid is told")
- Q: Can the Cult Leader recruit Mafia or Third Party players? | Options: anyone / Town only | Chose: anyone not already in the cult
- Q: How does the Mafia's team target follow their phone picks? | Options: most picks, first pick breaks ties / Godfather decides / must agree | Chose: most picks, first pick breaks ties
- Q: Peek warning chance | Options: 10% per second held, capped 90% / other | Chose: 10% per second, cap 90%
- Q: Reaction cooldown | Options: fixed 3 s / host setting | Chose: fixed 3 s constant for now (host setting can wrap it)
- Q: Tough Guy: when exactly does the delayed death land? | Options: end of the next day / start of next night | Chose: when the day after the attack ends
- Q: Does the Prince reveal themselves when spared? | Options: public event / stay hidden | Chose: public event (everyone sees nobody left)
- Q: Free-text power rule: any player or nobody as the target, and does the card count as a visit? | Options: host rules everything / automatic visit | Chose: host rules everything, no automatic visit
- Q: Should setup checks gate roles by mode (Jailor and Medium need phones; Little Girl needs a human host or phones)? | Options: gate in `validateSetup` / leave to screens | Chose: left to screens for now (engine has `narrator` only); free-text and reactions are gated
- Q: Is there a Ready action in the engine (start the game, end discussion on a majority)? | Options: engine action / transport | Chose: transport counts Ready taps and sends `start` or `start-vote`
- Q: Should a custom card with a Godfather or Minion power read Town? | Options: yes / team decides | Chose: team decides
- Q: Does the Janitor's cleaning last only for the body of that night? | Options: that night only / forever | Chose: forever once the target is picked (low risk)
- Q: A tied vote between a player and "nobody": revote among whom? | Options: player alone / player and nobody | Chose: unchanged (player alone); flagged by review
- Review fixes shipped: Little Girl catch pierces shields, Executioner converts on lover and Tough Guy deaths, Detective is not told of swaps, blackout fails the Strongman, wills show with the news and Forger edits stick, reactions need a human host.
- Q: Late joiner's seat | Options: dead Vanilla ghost seat / separate spectator list | Chose: dead Vanilla Townie seat (spec: newcomers join as ghosts until the next game)
